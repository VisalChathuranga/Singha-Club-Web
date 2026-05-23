"use client";
import { useState } from "react";
import {
  User,
  IdCard,
  Mail,
  Users,
  Tag,
  Wallet,
  UploadCloud,
  CalendarCheck,
  Lock,
  Phone,
  Trophy,
} from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { EQUIPMENT } from "@/lib/booking/mock";
import { cn } from "@/lib/utils";

export type BookingFormState = {
  name: string;
  nic: string;
  email: string;
  whatsapp: string;
  team: string;
  purpose: "practice" | "match" | "coaching" | "event" | null;
  people: string;
  equipment: string[];
  coach: boolean;
  promo: string;
  payment: "bank" | "card" | "arrival";
  proofFile: File | null;
  proofName: string | null;
  agree: boolean;
};

export const initialForm: BookingFormState = {
  name: "",
  nic: "",
  email: "",
  whatsapp: "",
  team: "",
  purpose: null,
  people: "",
  equipment: [],
  coach: false,
  promo: "",
  payment: "bank",
  proofFile: null,
  proofName: null,
  agree: false,
};

export function isFormValid(f: BookingFormState, hasSlot: boolean, hasTrack: boolean) {
  return (
    f.name.trim().length > 1 &&
    f.nic.trim().length >= 9 &&
    /\S+@\S+\.\S+/.test(f.email) &&
    f.whatsapp.trim().length >= 7 &&
    f.people !== "" &&
    f.agree &&
    hasSlot &&
    hasTrack
  );
}

export function BookingForm({
  value,
  onChange,
  onSubmit,
  canSubmit,
}: {
  value: BookingFormState;
  onChange: (next: BookingFormState) => void;
  onSubmit: () => void;
  canSubmit: boolean;
}) {
  const { t } = useT();
  const [drag, setDrag] = useState(false);

  const set = <K extends keyof BookingFormState>(k: K, v: BookingFormState[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <form
      className="rounded-2xl border border-border bg-gradient-card p-4 shadow-[var(--shadow-card)] sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (canSubmit) onSubmit();
      }}
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary">
          <User className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-bold">{t.yourDetails}</h2>
          <p className="text-[11px] text-muted-foreground">{t.yourDetailsHint}</p>
        </div>
      </div>

      <div className="space-y-3.5">
        <Field label={t.name} fieldId="booking-name">
          <InputBox icon={<User className="h-4 w-4" />}>
            <input
              id="booking-name"
              className="form-input"
              placeholder={t.namePh}
              value={value.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </InputBox>
        </Field>

        <Field label={t.nic} fieldId="booking-nic">
          <InputBox icon={<IdCard className="h-4 w-4" />}>
            <input
              id="booking-nic"
              className="form-input"
              placeholder={t.nicPh}
              value={value.nic}
              onChange={(e) => set("nic", e.target.value)}
            />
          </InputBox>
        </Field>

        <Field label={t.email} fieldId="booking-email">
          <InputBox icon={<Mail className="h-4 w-4" />}>
            <input
              id="booking-email"
              type="email"
              className="form-input"
              placeholder={t.emailPh}
              value={value.email}
              onChange={(e) => set("email", e.target.value)}
            />
          </InputBox>
        </Field>

        <Field label={t.whatsapp} fieldId="booking-whatsapp">
          <div className="flex gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card/40 px-3 text-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary">
                <Phone className="h-3 w-3" />
              </span>
              +94
            </div>
            <InputBox>
              <input
                id="booking-whatsapp"
                className="form-input"
                placeholder={t.whatsappPh}
                value={value.whatsapp}
                onChange={(e) => set("whatsapp", e.target.value)}
              />
            </InputBox>
          </div>
        </Field>

        <Field label={t.team} fieldId="booking-team">
          <InputBox icon={<Users className="h-4 w-4" />}>
            <input
              id="booking-team"
              className="form-input"
              placeholder={t.teamPh}
              value={value.team}
              onChange={(e) => set("team", e.target.value)}
            />
          </InputBox>
        </Field>

        <Field label={t.purpose}>
          <div className="grid grid-cols-2 gap-2">
            {(["practice", "match", "coaching", "event"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => set("purpose", p)}
                className={cn(
                  "rounded-xl border border-border bg-card/40 px-3 py-2 text-xs font-semibold transition-all hover:bg-card/70",
                  value.purpose === p &&
                    "border-primary bg-primary/15 text-primary shadow-[var(--shadow-glow)]"
                )}
              >
                {t.purposes[p]}
              </button>
            ))}
          </div>
        </Field>

        <Field label={t.people} fieldId="booking-people">
          <InputBox icon={<Users className="h-4 w-4" />}>
            <select
              id="booking-people"
              className="form-input bg-transparent"
              value={value.people}
              onChange={(e) => set("people", e.target.value)}
            >
              <option value="" className="bg-card">
                {t.selectPeople}
              </option>
              {Array.from({ length: 14 }, (_, i) => i + 2).map((n) => (
                <option key={n} value={n} className="bg-card">
                  {n}
                </option>
              ))}
            </select>
          </InputBox>
        </Field>

        <Field label={t.equipment}>
          <div className="grid grid-cols-2 gap-2">
            {EQUIPMENT.map((e) => {
              const on = value.equipment.includes(e.id);
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() =>
                    set(
                      "equipment",
                      on ? value.equipment.filter((x) => x !== e.id) : [...value.equipment, e.id]
                    )
                  }
                  className={cn(
                    "flex items-center justify-between rounded-xl border border-border bg-card/40 px-3 py-2 text-xs transition-all hover:bg-card/70",
                    on && "border-primary bg-primary/15 text-primary"
                  )}
                >
                  <span className="font-semibold">{t.items[e.id]}</span>
                  <span className="text-[10px] text-muted-foreground">+{e.price}</span>
                </button>
              );
            })}
          </div>
        </Field>

        <Field label={t.coach}>
          <button
            type="button"
            onClick={() => set("coach", !value.coach)}
            className={cn(
              "flex w-full items-center justify-between rounded-xl border border-border bg-card/40 px-3 py-2.5 text-sm transition-all",
              value.coach && "border-primary bg-primary/15 text-primary shadow-[var(--shadow-glow)]"
            )}
          >
            <span className="flex items-center gap-2 font-semibold">
              <Trophy className="h-4 w-4" />
              {value.coach ? "Yes" : "No"}
            </span>
            <span className="text-[11px] text-muted-foreground">{t.coachAdd}</span>
          </button>
        </Field>

        <Field label={t.promo} fieldId="booking-promo">
          <InputBox icon={<Tag className="h-4 w-4" />}>
            <input
              id="booking-promo"
              className="form-input uppercase"
              placeholder={t.promoPh}
              value={value.promo}
              onChange={(e) => set("promo", e.target.value)}
            />
          </InputBox>
        </Field>
      </div>

      <div className="my-5 h-px bg-border" />

      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Wallet className="h-4 w-4" />
        </span>
        <h3 className="text-sm font-bold">{t.payment}</h3>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {(["bank", "card", "arrival"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => set("payment", m)}
            className={cn(
              "rounded-xl border border-border bg-card/40 px-2 py-2 text-[11px] font-semibold transition-all hover:bg-card/70",
              value.payment === m && "border-primary bg-primary/15 text-primary shadow-[var(--shadow-glow)]"
            )}
          >
            {m === "bank" ? t.bankTransfer : m === "card" ? t.card : t.payOnArrival}
          </button>
        ))}
      </div>

      {value.payment === "bank" && (
        <p className="mt-2 rounded-lg border border-border bg-background/40 p-2 text-[11px] text-muted-foreground">
          {t.bankDetails}
        </p>
      )}

      <p className="mt-4 mb-2 text-xs font-medium text-muted-foreground">{t.uploadProof}</p>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) {
            onChange({ ...value, proofFile: f, proofName: f.name });
          }
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border bg-card/30 px-4 py-5 text-center transition-all hover:border-primary/50",
          drag && "border-primary bg-primary/10"
        )}
      >
        <UploadCloud className="h-6 w-6 text-primary" />
        <p className="text-xs">
          <span className="font-semibold text-primary">{t.clickUpload}</span>{" "}
          <span className="text-muted-foreground">{t.orDrag}</span>
        </p>
        <p className="text-[10px] text-muted-foreground">{t.uploadHint}</p>
        {value.proofName && (
          <p className="mt-1 text-[11px] font-semibold text-primary">{value.proofName}</p>
        )}
        <input
          type="file"
          className="hidden"
          accept=".jpg,.jpeg,.png,.pdf"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onChange({ ...value, proofFile: f, proofName: f.name });
          }}
        />
      </label>

      <label className="mt-4 flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
          checked={value.agree}
          onChange={(e) => set("agree", e.target.checked)}
        />
        <span>{t.agree}</span>
      </label>

      <button
        type="submit"
        disabled={!canSubmit}
        className={cn(
          "mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all",
          canSubmit
            ? "bg-gradient-primary text-primary-foreground shadow-[var(--shadow-glow)] hover:scale-[1.01]"
            : "cursor-not-allowed bg-muted text-muted-foreground"
        )}
      >
        <CalendarCheck className="h-4 w-4" />
        {t.bookNow}
      </button>

      <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        <Lock className="h-3 w-3 text-primary" />
        {t.secureNote}
      </p>
    </form>
  );
}

function Field({ label, fieldId, children }: { label: string; fieldId?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={fieldId} className="mb-1 block text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}

function InputBox({ icon, children }: { icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-card/40 px-3 py-2 transition-colors focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
      {icon && <span className="text-muted-foreground">{icon}</span>}
      {children}
    </div>
  );
}