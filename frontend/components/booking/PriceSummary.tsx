"use client";
import { DollarSign } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { formatLKR, formatTime, EQUIPMENT, COACH_PRICE } from "@/lib/booking/mock";
import type { AvailableSlot } from "@/lib/supabase/hooks";

export function PriceSummary({
  trackName,
  slots,
  date,
  equipment,
  coach,
  promo,
}: {
  trackName: string | null;
  slots: AvailableSlot[];
  date: Date;
  equipment: string[];
  coach: boolean;
  promo: string;
}) {
  const { t } = useT();
  const slotsSorted = [...slots].sort((a, b) => a.startMin - b.startMin);
  const subtotal = slots.reduce((sum, s) => sum + s.price, 0);
  const equipTotal = equipment.reduce((sum, id) => {
    const it = EQUIPMENT.find((e) => e.id === id);
    return sum + (it?.price ?? 0);
  }, 0);
  const durationHrs = slots.length * 0.5;
  const coachTotal = coach ? Math.ceil(durationHrs) * COACH_PRICE : 0;
  const beforeDiscount = subtotal + equipTotal + coachTotal;
  const validPromo = promo.trim().toUpperCase() === "SINGHA10";
  const discount = validPromo ? Math.round(beforeDiscount * 0.1) : 0;
  const total = beforeDiscount - discount;

  const timeLabel =
    slotsSorted.length === 0
      ? "—"
      : `${formatTime(slotsSorted[0].start)} – ${formatTime(slotsSorted[slotsSorted.length - 1].end)}`;

  return (
    <div className="rounded-2xl border border-border bg-gradient-card p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <DollarSign className="h-4 w-4" />
        </span>
        <h2 className="text-base font-bold">{t.selectedSlot}</h2>
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs">
        <div>
          <p className="text-muted-foreground">{t.selectedTrack}</p>
          <p className="mt-1 font-semibold text-primary">{trackName ?? "—"}</p>
        </div>
        <div>
          <p className="text-muted-foreground">{t.selectedTime}</p>
          <p className="mt-1 font-semibold">
            {date.getDate()} {t.months[date.getMonth()].slice(0, 3)} {date.getFullYear()}
          </p>
          <p className="text-[11px] text-primary">{timeLabel}</p>
        </div>
        <div>
          <p className="text-muted-foreground">{t.duration}</p>
          <p className="mt-1 font-semibold">{durationHrs ? t.hours(durationHrs) : "—"}</p>
        </div>
      </div>

      <div className="my-4 h-px bg-border" />

      <div className="space-y-1.5 text-xs">
        <Row label={t.subtotal} value={formatLKR(subtotal)} />
        {equipTotal > 0 && <Row label={t.addOns} value={formatLKR(equipTotal)} />}
        {coachTotal > 0 && <Row label={t.coach} value={formatLKR(coachTotal)} />}
        {discount > 0 && (
          <Row label={`${t.discount} (${t.promoApplied})`} value={`− ${formatLKR(discount)}`} accent />
        )}
      </div>

      <div className="my-4 h-px bg-border" />

      <div className="flex items-end justify-between">
        <span className="text-base font-bold">{t.totalPrice}</span>
        <span className="text-xl font-extrabold text-primary">{formatLKR(total)}</span>
      </div>
      <p className="mt-1 text-center text-[11px] text-muted-foreground">{t.priceNote}</p>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={accent ? "font-semibold text-primary" : "font-medium"}>{value}</span>
    </div>
  );
}
