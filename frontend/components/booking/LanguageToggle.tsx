"use client";
import { useT } from "@/i18n/LanguageProvider";
import { cn } from "@/lib/utils";

export function LanguageToggle() {
  const { lang, setLang } = useT();
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-card/60 p-1 backdrop-blur">
      {(["en", "si"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          className={cn(
            "px-3 py-1 text-xs font-semibold rounded-full transition-all",
            lang === l
              ? "bg-primary text-primary-foreground shadow-[var(--shadow-glow)]"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {l === "en" ? "EN" : "සිං"}
        </button>
      ))}
    </div>
  );
}