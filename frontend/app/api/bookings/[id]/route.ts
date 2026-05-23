import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = createAdminClient() as any;

    // 1. Fetch booking by reference
    const { data: booking, error: bookingError } = await supabase
      .from("bookings")
      .select("*")
      .eq("booking_reference", id)
      .maybeSingle();

    if (bookingError) {
      console.error("Booking fetch error:", bookingError);
      return NextResponse.json({ error: "Failed to load booking details" }, { status: 500 });
    }

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // 2. Fetch customer details
    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .select("*")
      .eq("nic", booking.customer_nic)
      .maybeSingle();

    if (customerError) {
      console.error("Customer fetch error:", customerError);
      return NextResponse.json({ error: "Failed to load customer details" }, { status: 500 });
    }

    // 3. Fetch booking slots
    const { data: slots, error: slotsError } = await supabase
      .from("booking_slots")
      .select("*")
      .eq("booking_id", booking.booking_id)
      .eq("slot_status", "active");

    if (slotsError) {
      console.error("Booking slots fetch error:", slotsError);
      return NextResponse.json({ error: "Failed to load booking slots" }, { status: 500 });
    }

    // 4. Fetch tracks to resolve track names
    const { data: tracks, error: tracksError } = await supabase
      .from("tracks")
      .select("id, track_name");

    const trackMap = new Map<string, string>();
    if (!tracksError && tracks) {
      tracks.forEach((track: any) => {
        trackMap.set(track.id, track.track_name);
      });
    }

    const resolvedSlots = (slots || []).map((slot: any) => ({
      ...slot,
      track_name: trackMap.get(slot.track_id) ?? "Unknown Track",
    }));

    // 5. Fetch payment info
    const { data: payment, error: paymentError } = await supabase
      .from("booking_payments")
      .select("*")
      .eq("booking_id", booking.booking_id)
      .maybeSingle();

    if (paymentError) {
      console.error("Payment fetch error:", paymentError);
    }

    return NextResponse.json({
      booking,
      customer,
      slots: resolvedSlots,
      payment,
    });
  } catch (err) {
    console.error("Booking API GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
