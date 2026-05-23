import type { Database } from "./types";
import type { BookingFormState } from "@/components/booking/BookingForm";
import { EQUIPMENT, COACH_PRICE } from "@/lib/booking/mock";

type CustomerInsert = Database["public"]["Tables"]["customers"]["Insert"];
type BookingInsert = Database["public"]["Tables"]["bookings"]["Insert"];
type BookingSlotInsert = Database["public"]["Tables"]["booking_slots"]["Insert"];
type BookingPaymentInsert = Database["public"]["Tables"]["booking_payments"]["Insert"];

export type BookingSlotData = {
  trackId: string;
  start: string;
  end: string;
  price: number;
};

function generateBookingReference(): string {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SCB-${year}-${rand}`;
}

function mapPaymentMethod(method: "bank" | "card" | "arrival"): "payment_proof" | "pay_on_arrival" {
  if (method === "arrival") return "pay_on_arrival";
  return "payment_proof";
}

export async function submitBooking(
  form: BookingFormState,
  slots: BookingSlotData[],
  trackId: string,
  date: Date,
  proofFile?: File | null
): Promise<{ bookingReference: string } | { error: string }> {
  try {
    const dateStr = date.toISOString().split("T")[0];
    
    // Calculate total price including slots, equipment, coach, and discounts
    const subtotal = slots.reduce((sum, s) => sum + s.price, 0);
    const equipTotal = (form.equipment || []).reduce((sum, id) => {
      const it = EQUIPMENT.find((e) => e.id === id);
      return sum + (it?.price ?? 0);
    }, 0);
    const durationHrs = slots.length * 0.5;
    const coachTotal = form.coach ? Math.ceil(durationHrs) * COACH_PRICE : 0;
    const beforeDiscount = subtotal + equipTotal + coachTotal;
    const validPromo = form.promo?.trim().toUpperCase() === "SINGHA10";
    const discount = validPromo ? Math.round(beforeDiscount * 0.1) : 0;
    const total = beforeDiscount - discount;

    const bookingReference = generateBookingReference();

    const payload = {
      customer: {
        nic: form.nic,
        full_name: form.name,
        email: form.email,
        whatsapp_number: form.whatsapp,
      },
      booking: {
        booking_reference: bookingReference,
        customer_nic: form.nic,
        booking_date: dateStr,
        number_of_people: parseInt(form.people, 10),
        total_price: total,
        currency: "LKR",
        remarks: JSON.stringify({
          equipment: form.equipment,
          coach: form.coach,
          promo: form.promo,
        }),
      },
      slots: slots.map((s) => ({
        track_id: trackId,
        slot_date: dateStr,
        start_time: s.start,
        end_time: s.end,
        price_at_booking: s.price,
      })),
      payment: {
        payment_method: mapPaymentMethod(form.payment),
      },
    };

    let res: Response;

    if (proofFile) {
      const formData = new FormData();
      formData.append("data", JSON.stringify(payload));
      formData.append("proof", proofFile);
      res = await fetch("/api/bookings", { method: "POST", body: formData });
    } else {
      res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) {
      const data = await res.json();
      return { error: data.error || "Booking failed" };
    }

    const data = await res.json();
    return { bookingReference: data.bookingReference };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Network error" };
  }
}
