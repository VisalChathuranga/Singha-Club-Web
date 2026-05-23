"use client";
import { Clock } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { useAvailableSlots, type AvailableSlot } from "@/lib/supabase/hooks";
import { formatTime } from "@/lib/booking/mock";
import { cn } from "@/lib/utils";

export function TimeSlotGrid({
  trackId,
  date,
  selectedIds,
  onToggle,
}: {
  trackId: string | null;
  date: Date;
  selectedIds: string[];
  onToggle: (slot: AvailableSlot) => void;
}) {
  const { t } = useT();
  const { slots, loading } = useAvailableSlots(trackId, date);

  return (
    <div className="rounded-2xl border border-border bg-gradient-card p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Clock className="h-4 w-4" />
        </span>
        <h2 className="text-base font-bold">{t.selectTimeSlot}</h2>
      </div>

      {loading ? (
        <div className="scrollbar-thin max-h-[480px] overflow-y-auto rounded-xl border border-border bg-card/30 p-2">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl border border-border bg-card/40"
              />
            ))}
          </div>
        </div>
      ) : slots.length === 0 ? (
        <div className="flex h-32 items-center justify-center rounded-xl border border-border bg-card/30 text-sm text-muted-foreground">
          {trackId ? "No slots available" : "Select a track first"}
        </div>
      ) : (
        <>
          <div className="scrollbar-thin max-h-[480px] overflow-y-auto rounded-xl border border-border bg-card/30 p-2">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {slots.map((s) => {
                const isSelected = selectedIds.includes(s.id);
                const disabled = s.status === "booked";
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => onToggle(s)}
                    className={cn(
                      "group relative rounded-xl border p-2.5 text-left transition-all",
                      "border-border bg-card/40 hover:bg-card/70",
                      disabled && "cursor-not-allowed opacity-40 line-through",
                      isSelected &&
                        "border-primary bg-primary/15 shadow-[var(--shadow-glow)] ring-1 ring-primary"
                    )}
                  >
                    <div className="text-[11px] font-semibold sm:text-xs">
                      {formatTime(s.start)}
                    </div>
                    <div className="text-[10px] text-muted-foreground sm:text-[11px]">
                      — {formatTime(s.end)}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-primary">
                        LKR {s.price.toLocaleString()}
                      </span>
                      {!disabled && (
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-0.5 text-[9px] font-semibold",
                            s.status === "limited"
                              ? "bg-warning/20 text-warning"
                              : "bg-primary/20 text-primary"
                          )}
                        >
                          {t.leftSlots(s.capacityLeft)}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
            <Legend color="bg-primary" label={t.available} />
            <Legend color="bg-warning" label={t.limited} />
            <Legend color="bg-muted" label={t.booked} />
            <p className="ml-auto text-[10px]">{t.legendNote}</p>
          </div>
        </>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn("h-2 w-2 rounded-full", color)} />
      {label}
    </span>
  );
}
