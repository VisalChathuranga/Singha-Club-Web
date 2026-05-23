import { jsPDF } from "jspdf";
import { EQUIPMENT, COACH_PRICE } from "./mock";

type Addons = {
  equipment: string[];
  coach: boolean;
  promo: string;
};

type Slot = {
  track_name?: string;
  start_time: string;
  end_time: string;
  price_at_booking: number;
};

type PdfReceiptData = {
  bookingReference: string;
  customerName: string;
  customerNic: string;
  customerEmail?: string | null;
  customerWhatsapp: string;
  date: string;
  slots: Slot[];
  paymentMethod: "payment_proof" | "pay_on_arrival";
  addons: Addons;
};

export function generatePdfBase64(data: PdfReceiptData): string {
  const doc = new jsPDF("p", "mm", "a4");

  const bookingId = data.bookingReference;
  const addons = data.addons || { equipment: [], coach: false, promo: "" };
  const slots = data.slots || [];

  const subtotal = slots.reduce((sum, s) => sum + s.price_at_booking, 0);
  const equipTotal = (addons.equipment || []).reduce((sum, id) => {
    const it = EQUIPMENT.find((e) => e.id === id);
    return sum + (it?.price ?? 0);
  }, 0);
  const durationHrs = slots.length * 0.5;
  const coachTotal = addons.coach ? Math.ceil(durationHrs) * COACH_PRICE : 0;
  const beforeDiscount = subtotal + equipTotal + coachTotal;
  const validPromo = addons.promo?.trim().toUpperCase() === "SINGHA10";
  const discount = validPromo ? Math.round(beforeDiscount * 0.1) : 0;
  const totalPrice = beforeDiscount - discount;

  // --- Header Block ---
  doc.setFillColor(15, 23, 42); // Dark slate top header accent bar
  doc.rect(0, 0, 210, 8, "F");

  // Brand Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(15, 23, 42);
  doc.text("SINGHA SPORTS CLUB", 20, 25);

  // Brand Subtitle / Address
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text("Next to Amb Ground, Ambathale Road, Kandy 20000, Sri Lanka", 20, 31);
  doc.text("Web: singhaclub.lk | Email: info@singhaclub.lk", 20, 36);

  // Invoice Title (Right aligned)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(202, 138, 4); // Amber golden brand color
  doc.text("BOOKING RECEIPT", 190, 25, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Reference: ${bookingId}`, 190, 31, { align: "right" });
  
  const bookingDate = data.date 
    ? new Date(`${data.date}T00:00:00`).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US");
  doc.text(`Date: ${bookingDate}`, 190, 36, { align: "right" });

  // Horizontal Divider Line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.5);
  doc.line(20, 42, 190, 42);

  // --- Meta details columns ---
  // Column 1: Customer Details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("CUSTOMER DETAILS", 20, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105); // Slate-600
  doc.text(`Name: ${data.customerName || "N/A"}`, 20, 58);
  doc.text(`NIC: ${data.customerNic || "N/A"}`, 20, 63);
  doc.text(`Email: ${data.customerEmail || "N/A"}`, 20, 68);
  doc.text(`WhatsApp: ${data.customerWhatsapp || "N/A"}`, 20, 73);

  // Column 2: Booking Details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("BOOKING DETAILS", 110, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Booking Reference: ${bookingId}`, 110, 58);
  const paymentMethod = data.paymentMethod === "pay_on_arrival" 
    ? "Pay On Arrival" 
    : "Bank Transfer";
  doc.text(`Payment Option: ${paymentMethod}`, 110, 63);
  doc.text(`Payment Status: Pending Verification`, 110, 68);

  // Divider
  doc.line(20, 78, 190, 78);

  // --- Time Slots Table ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("BOOKED SLOTS & SCHEDULE", 20, 86);

  // Table Header Row
  doc.setFillColor(15, 23, 42);
  doc.rect(20, 91, 170, 8, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text("TRACK / SESSION", 23, 96.5);
  doc.text("TIME SLOT", 90, 96.5);
  doc.text("PRICE", 187, 96.5, { align: "right" });

  let currentY = 99;
  let rowIndex = 0;

  // Draw rows for Slots
  if (slots.length > 0) {
    slots.forEach((slot) => {
      if (rowIndex % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(20, currentY, 170, 7, "F");
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      doc.text(slot.track_name || "Unknown Track", 23, currentY + 5);
      doc.text(`${slot.start_time} - ${slot.end_time}`, 90, currentY + 5);
      const price = slot.price_at_booking ?? 0;
      doc.text(`LKR ${price.toLocaleString()}`, 187, currentY + 5, { align: "right" });

      doc.setDrawColor(241, 245, 249);
      doc.line(20, currentY + 7, 190, currentY + 7);
      currentY += 7;
      rowIndex++;
    });
  }

  // Draw rows for Equipment Rental
  if (addons.equipment && addons.equipment.length > 0) {
    addons.equipment.forEach((id) => {
      const item = EQUIPMENT.find((e) => e.id === id);
      if (rowIndex % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(20, currentY, 170, 7, "F");
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      
      const itemLabels: Record<string, string> = {
        bat: "Bat",
        pads: "Pads",
        helmet: "Helmet",
        ball: "Ball"
      };
      const label = itemLabels[id] || id.toUpperCase();
      doc.text(`Rental: ${label}`, 23, currentY + 5);
      doc.text("Equipment Rental", 90, currentY + 5);
      const price = item?.price ?? 0;
      doc.text(`LKR ${price.toLocaleString()}`, 187, currentY + 5, { align: "right" });

      doc.setDrawColor(241, 245, 249);
      doc.line(20, currentY + 7, 190, currentY + 7);
      currentY += 7;
      rowIndex++;
    });
  }

  // Draw row for Coach Service
  if (addons.coach) {
    if (rowIndex % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(20, currentY, 170, 7, "F");
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    doc.text("Service: Coach Required", 23, currentY + 5);
    doc.text(`Coach Fee (${Math.ceil(durationHrs)} hr)`, 90, currentY + 5);
    doc.text(`LKR ${coachTotal.toLocaleString()}`, 187, currentY + 5, { align: "right" });

    doc.setDrawColor(241, 245, 249);
    doc.line(20, currentY + 7, 190, currentY + 7);
    currentY += 7;
    rowIndex++;
  }

  if (rowIndex === 0) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text("No items found.", 23, currentY + 5);
    currentY += 7;
  }

  // --- Total Price block ---
  currentY += 6;
  doc.setDrawColor(226, 232, 240);
  doc.line(110, currentY, 190, currentY);

  // Subtotal
  currentY += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text("Subtotal:", 110, currentY);
  doc.text(`LKR ${beforeDiscount.toLocaleString()}`, 187, currentY, { align: "right" });

  // Discount
  if (discount > 0) {
    currentY += 6;
    doc.text(`Promo Discount (${addons.promo}):`, 110, currentY);
    doc.setTextColor(220, 38, 38);
    doc.text(`- LKR ${discount.toLocaleString()}`, 187, currentY, { align: "right" });
    doc.setTextColor(71, 85, 105);
  }

  currentY += 6;
  doc.setDrawColor(226, 232, 240);
  doc.line(110, currentY, 190, currentY);

  currentY += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("Grand Total:", 110, currentY);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(202, 138, 4); // Golden Amber
  doc.text(`LKR ${totalPrice.toLocaleString()}`, 187, currentY, { align: "right" });

  // --- Footer ---
  const footerY = 265;
  doc.setDrawColor(226, 232, 240);
  doc.line(20, footerY, 190, footerY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text("Thank you for your booking! Please present this receipt at the venue counter.", 105, footerY + 6, { align: "center" });
  doc.text("Singha Sports Club © 2026. All rights reserved.", 105, footerY + 11, { align: "center" });

  const dataUri = doc.output("datauristring");
  return dataUri.substring(dataUri.indexOf(",") + 1);
}
