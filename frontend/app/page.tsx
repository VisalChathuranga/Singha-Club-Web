"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { Header } from "@/components/booking/Header";
import { BookingCalendar } from "@/components/booking/Calendar";
import { TimeSlotGrid } from "@/components/booking/TimeSlotGrid";
import { TrackPicker } from "@/components/booking/TrackPicker";
import { PriceSummary } from "@/components/booking/PriceSummary";
import { InfoSidebar } from "@/components/booking/InfoSidebar";
import { FooterStrip } from "@/components/booking/FooterStrip";
import { BookingForm, initialForm, isFormValid } from "@/components/booking/BookingForm";
import { useTracks, type AvailableSlot } from "@/lib/supabase/hooks";
import { submitBooking } from "@/lib/supabase/mutations";
import { formatLKR, EQUIPMENT, COACH_PRICE } from "@/lib/booking/mock";
import { useT } from "@/i18n/LanguageProvider";

export default function BookingPage() {
  const { t } = useT();
  const router = useRouter();
  const { tracks } = useTracks();
  const [date, setDate] = useState(() => new Date());
  const [selectedSlotIds, setSelectedSlotIds] = useState<string[]>([]);
  const [trackId, setTrackId] = useState<string | null>(null);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedSlotObjects, setSelectedSlotObjects] = useState<AvailableSlot[]>([]);

  const toggleSlot = (s: AvailableSlot) => {
    setSelectedSlotIds((prev) =>
      prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]
    );
    setSelectedSlotObjects((prev) => {
      const exists = prev.find((x) => x.id === s.id);
      if (exists) return prev.filter((x) => x.id !== s.id);
      return [...prev, s];
    });
  };

  const trackName = tracks.find((tr) => tr.id === trackId)?.track_name ?? null;

  const valid = isFormValid(form, selectedSlotObjects.length > 0, !!trackId);
  const total = selectedSlotObjects.reduce((s, x) => s + x.price, 0);

  const handleSubmit = async () => {
    if (!trackId) return;
    setSubmitting(true);
    setError(null);

    const result = await submitBooking(
      form,
      selectedSlotObjects.map((s) => ({
        trackId,
        start: s.start,
        end: s.end,
        price: s.price,
      })),
      trackId,
      date,
      form.proofFile
    );

    if ("error" in result) {
      setError(result.error);
      setSubmitting(false);
      return;
    }

    router.push(`/confirmation?id=${result.bookingReference}`);
  };

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-8">
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 50% at 50% -10%, var(--primary), transparent 70%)",
        }}
        aria-hidden
      />

      <main className="mx-auto max-w-[1480px] space-y-5 p-3 sm:p-5">
        <Header />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)_minmax(0,360px)]">
          <div className="order-2 lg:order-1">
            <BookingForm value={form} onChange={setForm} onSubmit={handleSubmit} canSubmit={valid && !submitting} />
          </div>
          <div className="order-1 space-y-5 lg:order-2">
            <BookingCalendar selected={date} onSelect={setDate} />
            <TrackPicker value={trackId} onChange={setTrackId} />
            <TimeSlotGrid
              trackId={trackId}
              date={date}
              selectedIds={selectedSlotIds}
              onToggle={toggleSlot}
            />
            <PriceSummary
              trackName={trackName}
              slots={selectedSlotObjects}
              date={date}
              equipment={form.equipment}
              coach={form.coach}
              promo={form.promo}
            />
          </div>
          <div className="order-3"><InfoSidebar /></div>
        </div>

        {error && (
          <div className="mx-auto max-w-md rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-center text-sm text-destructive">
            {error}
          </div>
        )}

        <FooterStrip />
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 p-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t.totalPrice}</p>
            <p className="text-base font-extrabold text-primary">{formatLKR(total)}</p>
          </div>
          <button
            type="button"
            disabled={!valid || submitting}
            onClick={handleSubmit}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-primary py-3 text-sm font-bold text-primary-foreground shadow-[var(--shadow-glow)] disabled:cursor-not-allowed disabled:bg-muted disabled:bg-none disabled:text-muted-foreground disabled:shadow-none"
          >
            <CalendarCheck className="h-4 w-4" />
            {submitting ? "Booking..." : t.bookNow}
          </button>
        </div>
      </div>
    </div>
  );
}
