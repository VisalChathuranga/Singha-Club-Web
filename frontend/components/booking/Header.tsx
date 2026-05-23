"use client";
import { Clock } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { LanguageToggle } from "./LanguageToggle";

export function Header() {
  const { t } = useT();
  return (
    <header className="relative overflow-hidden rounded-3xl border border-border bg-gradient-card shadow-[var(--shadow-card)]">
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at top, color-mix(in oklab, var(--primary) 35%, transparent) 0%, transparent 60%)",
        }}
        aria-hidden
      />
      <div className="relative flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-primary/60 bg-background/40 shadow-[var(--shadow-glow)]">
            <CricketLogo />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.clubName}</h1>
            <p className="text-sm font-medium text-primary sm:text-base">{t.tagline}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/70 px-4 py-2 backdrop-blur">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-primary">
              <Clock className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold">{t.available247}</p>
              <p className="text-[11px] text-muted-foreground">{t.available247Desc}</p>
            </div>
          </div>
          <LanguageToggle />
        </div>
      </div>
    </header>
  );
}

function CricketLogo() {
  return (
    <svg viewBox="0 0 64 64" className="h-10 w-10" fill="none">
      <ellipse cx="32" cy="32" rx="26" ry="11" stroke="currentColor" strokeWidth="2.5" className="text-primary" />
      <g className="text-primary">
        <path d="M28 16 L42 50" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle cx="40" cy="48" r="3" fill="currentColor" />
        <circle cx="26" cy="14" r="2.5" fill="currentColor" />
      </g>
    </svg>
  );
}