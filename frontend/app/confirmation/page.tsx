"use client";
import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, ArrowLeft, Download } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { EQUIPMENT, COACH_PRICE } from "@/lib/booking/mock";

function Inner() {
  const { t } = useT();
  const params = useSearchParams();
  const bookingId = params.get("id") ?? "SSC-DEMO01";
  
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);

  // Parse addons from remarks
  let addons = { equipment: [] as string[], coach: false, promo: "" };
  if (details?.booking?.remarks) {
    try {
      addons = JSON.parse(details.booking.remarks);
    } catch (e) {
      console.error("Error parsing booking remarks:", e);
    }
  }

  const subtotal = details?.slots?.reduce((sum: number, s: any) => sum + s.price_at_booking, 0) || 0;
  const equipTotal = addons.equipment?.reduce((sum: number, id: string) => sum + (EQUIPMENT.find(e => e.id === id)?.price || 0), 0) || 0;
  const durationHrs = (details?.slots?.length || 0) * 0.5;
  const coachTotal = addons.coach ? Math.ceil(durationHrs) * COACH_PRICE : 0;
  const beforeDiscount = subtotal + equipTotal + coachTotal;
  const validPromo = addons.promo?.trim().toUpperCase() === "SINGHA10";
  const discount = validPromo ? Math.round(beforeDiscount * 0.1) : 0;
  const totalPrice = beforeDiscount - discount;

  useEffect(() => {
    if (bookingId) {
      setLoading(true);
      fetch(`/api/bookings/${bookingId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          setDetails(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error loading booking details:", err);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [bookingId]);

  const handleDownloadPdf = async () => {
    if (!details) return;

    setIsDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF("p", "mm", "a4");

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
      const bookingDate = details?.booking?.created_at 
        ? new Date(details.booking.created_at).toLocaleDateString("en-US", {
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
      doc.text(`Name: ${details.customer?.full_name || "N/A"}`, 20, 58);
      doc.text(`NIC: ${details.customer?.nic || "N/A"}`, 20, 63);
      doc.text(`Email: ${details.customer?.email || "N/A"}`, 20, 68);
      doc.text(`WhatsApp: ${details.customer?.whatsapp_number || "N/A"}`, 20, 73);

      // Column 2: Booking Details
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text("BOOKING DETAILS", 110, 52);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.text(`Booking Reference: ${bookingId}`, 110, 58);
      const paymentMethod = details.payment?.payment_method === "pay_on_arrival" 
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
      if (details.slots && details.slots.length > 0) {
        details.slots.forEach((slot: any) => {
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
        addons.equipment.forEach((id: string) => {
          const item = EQUIPMENT.find((e) => e.id === id);
          if (rowIndex % 2 === 1) {
            doc.setFillColor(248, 250, 252);
            doc.rect(20, currentY, 170, 7, "F");
          }

          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(51, 65, 85);
          doc.text(`Rental: ${(t.items as any)?.[id] || id.toUpperCase()}`, 23, currentY + 5);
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

      doc.save(`SinghaClub-Booking-${bookingId}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-5">
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.08]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 50% at 50% 0%, var(--primary), transparent 70%)",
        }}
        aria-hidden
      />
      <div className="w-full max-w-md rounded-3xl border border-border bg-gradient-card p-6 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-primary shadow-[var(--shadow-glow)]">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="text-xl font-extrabold">{t.confirmTitle}</h1>
        <p className="mt-1 text-xs text-muted-foreground">{t.confirmDesc}</p>

        {/* Dotted Dotted Physical Styled Receipt Card to download */}
        <div
          id="booking-receipt-card"
          className="my-5 rounded-2xl border border-dashed border-slate-300 bg-white text-slate-800 p-5 text-left shadow-sm"
        >
          <div className="text-center border-b border-dashed border-slate-200 pb-3 mb-3">
            <h2 className="text-base font-bold text-slate-900">{t.clubName}</h2>
            <p className="text-[9px] text-slate-400 font-medium leading-relaxed mt-0.5">
              {t.addressLine}
            </p>
          </div>

          <div className="space-y-1.5 text-[11px] leading-normal">
            <div className="flex justify-between">
              <span className="text-slate-400 font-medium">{t.bookingId}:</span>
              <span className="font-mono font-bold text-slate-900">{bookingId}</span>
            </div>

            {loading ? (
              <div className="py-10 text-center text-slate-400 text-xs font-medium">
                Loading receipt details...
              </div>
            ) : details ? (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">{t.name}:</span>
                  <span className="font-semibold text-slate-900">{details.customer?.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-medium">{t.nic}:</span>
                  <span className="font-semibold text-slate-900">{details.customer?.nic}</span>
                </div>
                {details.customer?.email && (
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">{t.email}:</span>
                    <span className="font-semibold text-slate-900">{details.customer?.email}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-dashed border-slate-200 pb-2 mb-2">
                  <span className="text-slate-400 font-medium">{t.whatsapp}:</span>
                  <span className="font-semibold text-slate-900">{details.customer?.whatsapp_number}</span>
                </div>

                <div className="border-b border-dashed border-slate-200 pb-2 mb-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Booked Time Slots
                  </span>
                  <div className="space-y-1">
                    {details.slots?.map((slot: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-[10px]">
                        <span className="text-slate-600">
                          {slot.track_name} ({slot.start_time} - {slot.end_time})
                        </span>
                        <span className="font-semibold text-slate-900">
                          LKR {slot.price_at_booking?.toLocaleString("en-US")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {addons.equipment?.length > 0 && (
                  <div className="border-b border-dashed border-slate-200 pb-2 mb-2">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Rented Equipment
                    </span>
                    <div className="space-y-1">
                      {addons.equipment.map((id) => {
                        const item = EQUIPMENT.find((e) => e.id === id);
                        return (
                          <div key={id} className="flex justify-between text-[10px]">
                            <span className="text-slate-600">
                              {(t.items as any)?.[id] || id.toUpperCase()}
                            </span>
                            <span className="font-semibold text-slate-900">
                              LKR {item?.price?.toLocaleString("en-US")}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {addons.coach && (
                  <div className="flex justify-between border-b border-dashed border-slate-200 pb-2 mb-2 text-[10px]">
                    <span className="text-slate-600">Coaching Service ({Math.ceil(durationHrs)} hr)</span>
                    <span className="font-semibold text-slate-900">
                      LKR {coachTotal.toLocaleString("en-US")}
                    </span>
                  </div>
                )}

                <div className="flex justify-between border-b border-dashed border-slate-200 pb-2 mb-2">
                  <span className="text-slate-400 font-medium">{t.payment}:</span>
                  <span className="font-semibold text-slate-900">
                    {details.payment?.payment_method === "pay_on_arrival" ? t.payOnArrival : t.bankTransfer}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between border-b border-dashed border-slate-200 pb-2 mb-2 text-[10px] text-rose-600 font-semibold">
                    <span>Discount (Promo {addons.promo})</span>
                    <span>- LKR {discount.toLocaleString("en-US")}</span>
                  </div>
                )}

                <div className="flex justify-between text-xs font-bold border-t border-dashed border-slate-200 pt-2 mt-2">
                  <span className="text-slate-900">{t.totalPrice}:</span>
                  <span className="text-slate-900 font-extrabold">
                    LKR {totalPrice.toLocaleString("en-US")}
                  </span>
                </div>
              </>
            ) : (
              <div className="py-10 text-center text-rose-500 text-xs font-medium">
                Failed to load receipt details.
              </div>
            )}
          </div>
        </div>

        {details && (
          <button
            onClick={handleDownloadPdf}
            disabled={isDownloading}
            className="mb-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:scale-[1.02] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            {isDownloading ? "Generating PDF..." : "Download Receipt (PDF)"}
          </button>
        )}

        <Link
          href="/"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-xs font-bold text-foreground transition-transform hover:scale-[1.02]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backHome}
        </Link>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
