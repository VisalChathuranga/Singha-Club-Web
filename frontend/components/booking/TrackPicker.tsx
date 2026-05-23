"use client";
import { Layers } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { useTracks } from "@/lib/supabase/hooks";
import { cn } from "@/lib/utils";

export type TrackData = {
  id: string;
  name: string;
  description: string | null;
};

export function TrackPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (id: string) => void;
}) {
  const { t } = useT();
  const { tracks, loading } = useTracks();

  return (
    <div className="rounded-2xl border border-border bg-gradient-card p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Layers className="h-4 w-4" />
        </span>
        <h2 className="text-base font-bold">{t.track}</h2>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-border bg-card/40"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {tracks.map((tr) => {
            const selected = value === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => onChange(tr.id)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  "border-border bg-card/40 hover:bg-card/70",
                  selected &&
                    "border-primary bg-primary/10 shadow-[var(--shadow-glow)] ring-1 ring-primary"
                )}
              >
                <div className="mb-2 h-16 rounded-lg bg-gradient-to-br from-primary/30 via-primary/10 to-transparent" />
                <p className="text-sm font-bold">{tr.track_name}</p>
                {tr.description && (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {tr.description}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
