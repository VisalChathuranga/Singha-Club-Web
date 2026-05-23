import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendWhatsAppReceipt } from "@/lib/whatsapp/sendReceipt";
import type { Database } from "@/lib/supabase/types";

const supabase = createAdminClient() as any;

type BookingPayload = {
  customer: {
    nic: string;
    full_name: string;
    email: string;
    whatsapp_number: string;
  };
  booking: {
    booking_reference: string;
    customer_nic: string;
    booking_date: string;
    number_of_people: number;
    total_price: number;
    currency: string;
    remarks?: string;
  };
  slots: {
    track_id: string;
    slot_date: string;
    start_time: string;
    end_time: string;
    price_at_booking: number;
  }[];
  payment: {
    payment_method: "payment_proof" | "pay_on_arrival";
  };
};

async function resolveTrackName(trackId: string): Promise<string> {
  const { data, error } = await supabase
    .from("tracks")
    .select("*")
    .eq("id", trackId)
    .maybeSingle();

  if (error) {
    console.error("Track lookup error:", error);
  }

  const track = data as Database["public"]["Tables"]["tracks"]["Row"] | null;
  return track?.track_name ?? "Unknown track";
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    let body: BookingPayload;
    let proofFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      body = JSON.parse(formData.get("data") as string);
      proofFile = formData.get("proof") as File | null;
    } else {
      body = await request.json();
    }

    // Validate required fields
    if (!body.customer?.nic || !body.customer?.full_name) {
      return NextResponse.json({ error: "Customer name and NIC are required" }, { status: 400 });
    }
    if (!body.booking?.booking_reference || !body.booking?.booking_date) {
      return NextResponse.json({ error: "Booking reference and date are required" }, { status: 400 });
    }
    if (!body.slots?.length) {
      return NextResponse.json({ error: "At least one slot is required" }, { status: 400 });
    }

    // 1. Upsert customer
    const { error: customerError } = await (supabase.from("customers") as any)
      .upsert(
        {
          nic: body.customer.nic,
          full_name: body.customer.full_name,
          email: body.customer.email || null,
          whatsapp_number: body.customer.whatsapp_number || null,
        },
        { onConflict: "nic" }
      );

    if (customerError) {
      console.error("Customer upsert error:", customerError);
      return NextResponse.json({ error: "Failed to save customer" }, { status: 500 });
    }

    // 2. Create booking
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .insert({
        booking_reference: body.booking.booking_reference,
        customer_nic: body.booking.customer_nic,
        booking_date: body.booking.booking_date,
        number_of_people: body.booking.number_of_people,
        total_price: body.booking.total_price,
        currency: body.booking.currency || "LKR",
        status: "submitted",
        remarks: body.booking.remarks || null,
      })
      .select("booking_id")
      .single();

    if (bookingError) {
      console.error("Booking insert error:", bookingError);
      return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
    }

    // 3. Create booking slots
    const slotInserts = body.slots.map((s) => ({
      booking_id: booking.booking_id,
      track_id: s.track_id,
      slot_date: s.slot_date,
      start_time: s.start_time,
      end_time: s.end_time,
      price_at_booking: s.price_at_booking,
      slot_status: "active" as const,
    }));

    const { error: slotsError } = await supabase
      .from("booking_slots")
      .insert(slotInserts);

    if (slotsError) {
      console.error("Booking slots insert error:", slotsError);
      return NextResponse.json({ error: "Failed to save booking slots" }, { status: 500 });
    }

    // 4. Upload payment proof if provided
    let paymentProofPath: string | null = null;
    if (proofFile && body.payment.payment_method === "payment_proof") {
      const ext = proofFile.name.split(".").pop() || "jpg";
      const filePath = `${body.booking.booking_reference}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("payment-proofs")
        .upload(filePath, proofFile);

      if (uploadError) {
        console.error("File upload error:", uploadError);
        // Continue without failing — admin can request proof later
      } else {
        paymentProofPath = filePath;
      }
    }

    // 5. Create payment record
    const { error: paymentError } = await supabase
      .from("booking_payments")
      .insert({
        booking_id: booking.booking_id,
        payment_method: body.payment.payment_method,
        payment_proof_path: paymentProofPath,
      });

    if (paymentError) {
      console.error("Payment insert error:", paymentError);
      return NextResponse.json({ error: "Failed to save payment info" }, { status: 500 });
    }

    const trackName = await resolveTrackName(body.slots[0].track_id);

    // Decode addons from remarks JSON metadata
    let addons = { equipment: [], coach: false, promo: "" };
    if (body.booking.remarks) {
      try {
        addons = JSON.parse(body.booking.remarks);
      } catch (e) {
        console.error("Error decoding remarks in API route:", e);
      }
    }

    sendWhatsAppReceipt({
      whatsappNumber: body.customer.whatsapp_number,
      customerName: body.customer.full_name,
      customerNic: body.customer.nic,
      customerEmail: body.customer.email,
      bookingReference: body.booking.booking_reference,
      trackName,
      date: body.booking.booking_date,
      slots: body.slots.map((slot) => ({
        start: slot.start_time,
        end: slot.end_time,
        price: slot.price_at_booking,
      })),
      totalPrice: body.booking.total_price,
      paymentMethod: body.payment.payment_method === "pay_on_arrival" ? "arrival" : "bank",
      addons,
    }).catch((error) => console.error("[WhatsApp] receipt error:", error));

    return NextResponse.json({
      bookingReference: body.booking.booking_reference,
      bookingId: booking.booking_id,
    });
  } catch (err) {
    console.error("Booking API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
