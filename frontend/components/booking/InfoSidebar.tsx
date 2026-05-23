"use client";
import { Clock, Tag, MapPin, Trophy, GraduationCap, Heart, Award, Home } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import type { ReactNode } from "react";

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-gradient-card p-4 shadow-[var(--shadow-card)] sm:p-5">
      {children}
    </div>
  );
}

function Row({
  icon,
  color,
  title,
  desc,
}: {
  icon: ReactNode;
  color: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl p-3 transition-all hover:bg-card/60">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
        style={{ background: `color-mix(in oklab, ${color} 18%, transparent)`, color }}
      >
        {icon}
      </span>
      <div className="leading-snug">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}

export function InfoSidebar() {
  const { t } = useT();
  return (
    <div className="space-y-5">
      <Card>
        <div className="space-y-1">
          <Row icon={<Clock className="h-5 w-5" />} color="oklch(0.78 0.22 145)" title={t.available247} desc={t.available247Desc} />
          <Row icon={<Tag className="h-5 w-5" />} color="oklch(0.7 0.18 240)" title={t.affordable} desc={t.affordableDesc} />
          <Row icon={<MapPin className="h-5 w-5" />} color="oklch(0.72 0.16 50)" title={t.nextToAmb} desc={t.nextToAmbDesc} />
          <Row icon={<Trophy className="h-5 w-5" />} color="oklch(0.7 0.2 305)" title={t.intlEquip} desc={t.intlEquipDesc} />
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center gap-2 px-1">
          <Award className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-bold uppercase tracking-wider">{t.aboutClub}</h3>
        </div>
        <div className="space-y-1">
          <Row icon={<GraduationCap className="h-5 w-5" />} color="oklch(0.78 0.22 145)" title={t.schools} desc={t.schoolsDesc} />
          <Row icon={<Heart className="h-5 w-5" />} color="oklch(0.72 0.22 0)" title={t.ladies} desc={t.ladiesDesc} />
          <Row icon={<Award className="h-5 w-5" />} color="oklch(0.7 0.18 240)" title={t.coachingTitle} desc={t.coachingDesc} />
          <Row icon={<Home className="h-5 w-5" />} color="oklch(0.72 0.16 50)" title={t.quality} desc={t.qualityDesc} />
        </div>
      </Card>
    </div>
  );
}