import { generatePdfBase64 } from "../booking/pdfGenerator";

type ReceiptPaymentMethod = "bank" | "card" | "arrival";

type ReceiptPayload = {
  whatsappNumber: string | null | undefined;
  customerName: string;
  customerNic: string;
  customerEmail?: string | null;
  bookingReference: string;
  trackName: string;
  date: string;
  slots: { start: string; end: string; price: number }[];
  totalPrice: number;
  paymentMethod: ReceiptPaymentMethod;
  addons: {
    equipment: string[];
    coach: boolean;
    promo: string;
  };
};

function normalizeSriLankanWhatsAppChatId(phoneNumber: string): string | null {
  const digits = phoneNumber.replace(/\D/g, "");

  if (!digits) return null;

  if (digits.startsWith("94")) {
    return `${digits}@c.us`;
  }

  const localNumber = digits.startsWith("0") ? digits.slice(1) : digits;
  return `94${localNumber}@c.us`;
}

function formatReceiptDate(date: string): string {
  const dateObj = new Date(`${date}T00:00:00`);

  if (Number.isNaN(dateObj.getTime())) {
    return date;
  }

  return dateObj.toLocaleDateString("en-GB", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatReceiptMessage(payload: ReceiptPayload): string {
  const slotLines = payload.slots
    .map((slot) => `  - ${slot.start} - ${slot.end}   LKR ${slot.price.toLocaleString("en-US")}`)
    .join("\n");

  const paymentLabels: Record<ReceiptPaymentMethod, string> = {
    bank: "Bank Transfer",
    card: "Card Payment",
    arrival: "Pay on Arrival",
  };

  return (
    `*Singha Club - Booking Confirmed!*\n\n` +
    `Reference: *${payload.bookingReference}*\n` +
    `Name: ${payload.customerName}\n` +
    `Track: ${payload.trackName}\n` +
    `Date: ${formatReceiptDate(payload.date)}\n\n` +
    `*Time Slots:*\n${slotLines}\n\n` +
    `*Total: LKR ${payload.totalPrice.toLocaleString("en-US")}*\n` +
    `Payment: ${paymentLabels[payload.paymentMethod]}\n\n` +
    `Please check the attached PDF invoice for receipt breakdowns.\n` +
    `Thank you for booking with Singha Club!`
  );
}

export async function sendWhatsAppReceipt(payload: ReceiptPayload): Promise<void> {
  const baseUrl = process.env.OPENWA_URL;
  const apiKey = process.env.OPENWA_API_KEY;
  const sessionId = process.env.OPENWA_SESSION_ID;

  if (!baseUrl || !apiKey || !sessionId) {
    console.warn("[WhatsApp] Missing OPENWA env vars; skipping receipt");
    return;
  }

  if (!payload.whatsappNumber) {
    console.warn("[WhatsApp] Missing customer WhatsApp number; skipping receipt");
    return;
  }

  const chatId = normalizeSriLankanWhatsAppChatId(payload.whatsappNumber);

  if (!chatId) {
    console.warn("[WhatsApp] Invalid customer WhatsApp number; skipping receipt");
    return;
  }

  try {
    // Generate the PDF invoice Base64 string
    const pdfBase64 = generatePdfBase64({
      bookingReference: payload.bookingReference,
      customerName: payload.customerName,
      customerNic: payload.customerNic,
      customerEmail: payload.customerEmail,
      customerWhatsapp: payload.whatsappNumber,
      date: payload.date,
      slots: payload.slots.map((s) => ({
        track_name: payload.trackName,
        start_time: s.start,
        end_time: s.end,
        price_at_booking: s.price,
      })),
      paymentMethod: payload.paymentMethod === "arrival" ? "pay_on_arrival" : "payment_proof",
      addons: payload.addons,
    });

    const response = await fetch(`${baseUrl}/api/sessions/${sessionId}/messages/send-document`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        chatId,
        base64: pdfBase64,
        mimetype: "application/pdf",
        filename: `SinghaClub-Booking-${payload.bookingReference}.pdf`,
        caption: formatReceiptMessage(payload),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[WhatsApp] Failed to send PDF receipt document:", errorText);
    }
  } catch (error) {
    console.error("[WhatsApp] Error generating or sending PDF document receipt:", error);
  }
}
