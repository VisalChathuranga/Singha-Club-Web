"use client";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { useMemo, useState } from "react";
import { useT } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

type DayState = "available" | "limited" | "full" | "past";

function getDayState(d: Date): DayState {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (d < today) return "past";
  const seed = (d.getDate() * 7 + d.getMonth() * 13) % 10;
  if (seed < 1) return "full";
  if (seed < 3) return "limited";
  return "available";
}

export function BookingCalendar({
  selected,
  onSelect,
}: {
  selected: Date;
  onSelect: (d: Date) => void;
}) {
  const { t } = useT();
  const [view, setView] = useState(() => new Date(selected.getFullYear(), selected.getMonth(), 1));

  const cells = useMemo(() => {
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    const arr: Date[] = [];
    for (let i = 0; i < startOffset; i++) {
      arr.push(new Date(view.getFullYear(), view.getMonth(), -startOffset + i + 1));
    }
    for (let d = 1; d <= daysInMonth; d++) arr.push(new Date(view.getFullYear(), view.getMonth(), d));
    let extra = 1;
    while (arr.length < 42) {
      arr.push(new Date(view.getFullYear(), view.getMonth() + 1, extra++));
    }
    return arr.slice(0, 42);
  }, [view]);

  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  return (
    <div className="rounded-2xl border border-border bg-gradient-card p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <CalendarDays className="h-4 w-4" />
        </span>
        <h2 className="text-base font-bold">{t.selectDate}</h2>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-sm font-semibold sm:text-base">
          {t.months[view.getMonth()]} {view.getFullYear()}
        </p>
        <button
          type="button"
          onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-muted-foreground sm:text-xs">
        {t.weekdays.map((w) => (
          <div key={w} className="py-1">{w}</div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          const inMonth = d.getMonth() === view.getMonth();
          const state = getDayState(d);
          const isSelected = sameDay(d, selected);
          const dotColor =
            state === "available" ? "bg-primary" : state === "limited" ? "bg-warning" : state === "full" ? "bg-destructive" : "";
          const disabled = state === "past";
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(d)}
              className={cn(
                "relative aspect-square rounded-lg text-sm font-medium transition-all",
                !inMonth && "opacity-30",
                disabled && "cursor-not-allowed opacity-25",
                !isSelected && !disabled && "hover:bg-card text-foreground",
                isSelected && "bg-primary text-primary-foreground shadow-[var(--shadow-glow)] font-bold"
              )}
            >
              {d.getDate()}
              {!isSelected && dotColor && inMonth && !disabled && (
                <span className={cn("absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full", dotColor)} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}