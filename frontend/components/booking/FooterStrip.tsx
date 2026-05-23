"use client";
import { MapPin, Headphones, Map } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";

export function FooterStrip() {
  const { t } = useT();
  const items = [
    { icon: <Map className="h-5 w-5" />, title: t.googleLoc, desc: t.clickMap, color: "oklch(0.7 0.18 240)" },
    { icon: <Headphones className="h-5 w-5" />, title: t.needHelp, desc: t.callWa, color: "oklch(0.78 0.22 145)" },
    { icon: <MapPin className="h-5 w-5" />, title: t.address, desc: t.addressLine, color: "oklch(0.72 0.16 50)" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {items.map((it, i) => (
        <div
          key={i}
          className="flex items-start gap-3 rounded-2xl border border-border bg-gradient-card p-4 shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5"
        >
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            style={{ background: `color-mix(in oklab, ${it.color} 18%, transparent)`, color: it.color }}
          >
            {it.icon}
          </span>
          <div className="leading-snug">
            <p className="text-sm font-semibold">{it.title}</p>
            <p className="text-xs text-muted-foreground">{it.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}