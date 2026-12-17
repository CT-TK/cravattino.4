"use client";
import type { InputHTMLAttributes } from "react";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export type ContactErrors = Partial<Record<"name" | "phone" | "email" | "city" | "consent", string>>;

export function validateContact(fd: FormData, locale: Locale): ContactErrors {
  const t = dict(locale).forms.errors;
  const e: ContactErrors = {};
  if (!String(fd.get("name") || "").trim()) e.name = t.name;
  const phone = String(fd.get("phone") || "").replace(/[^\d+]/g, "");
  if (phone.replace(/\D/g, "").length < 7) e.phone = t.phone;
  const email = String(fd.get("email") || "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = t.email;
  if (!String(fd.get("city") || "").trim()) e.city = t.city;
  if (!fd.get("consent")) e.consent = t.consent;
  return e;
}

function Field({ id, label, error, hint, optional, t, ...rest }: { id: string; label: string; error?: string; hint?: string; optional?: boolean; t: ReturnType<typeof dict> } & InputHTMLAttributes<HTMLInputElement>) {
  const desc = [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>
        {label} {optional && <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span>}
      </label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      <input id={id} aria-invalid={!!error} aria-describedby={desc} aria-required={!optional} {...rest} />
      {error && <p className="error" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

export default function ContactFields({ locale, errors, company, companyRequired }: { locale: Locale; errors: ContactErrors & { company?: string }; company?: boolean; companyRequired?: boolean }) {
  const t = dict(locale);
  return (
    <>
      {company && <Field t={t} id="company" name="company" label={t.forms.company} type="text" autoComplete="organization" maxLength={120} optional={!companyRequired} error={errors.company} />}
      <div className="row-2">
        <Field t={t} id="name" name="name" label={t.forms.name} type="text" autoComplete="name" maxLength={80} error={errors.name} />
        <Field t={t} id="city" name="city" label={t.forms.city} type="text" autoComplete="address-level2" maxLength={80} error={errors.city} />
      </div>
      <Field t={t} id="phone" name="phone" label={t.forms.phone} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={24} placeholder="+961 70 000 000" hint={t.forms.phoneHint} error={errors.phone} />
      <Field t={t} id="email" name="email" label={t.forms.email} type="email" autoComplete="email" dir="ltr" maxLength={120} optional error={errors.email} />
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="check">
        <input id="consent" name="consent" type="checkbox" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-err" : undefined} />
        <label htmlFor="consent">
          {t.forms.consentQuote} <a href={`/${locale}/legal/privacy`} target="_blank" rel="noopener">{t.forms.privacy}</a>
        </label>
      </div>
      {errors.consent && <p className="error" id="consent-err" style={{ color: "var(--err)", fontSize: ".85rem", marginTop: -10 }}>{errors.consent}</p>}
    </>
  );
}

export async function postQuote(fd: FormData, locale: Locale): Promise<{ ok: true; number: string } | { ok: false; msg: string; field?: string }> {
  const t = dict(locale).forms;
  try {
    const res = await fetch("/api/quote", { method: "POST", body: fd });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.number) return { ok: true, number: json.number };
    if (res.status === 429) return { ok: false, msg: t.errorRate };
    if (json.error === "file") return { ok: false, msg: t.errorFile, field: "logo" };
    return { ok: false, msg: t.errorGeneric, field: json.field };
  } catch {
    return { ok: false, msg: t.errorNetwork };
  }
}

export function Thanks({ locale, number, onAgain }: { locale: Locale; number: string; onAgain: () => void }) {
  const t = dict(locale).forms;
  return (
    <div role="status" tabIndex={-1} ref={(el) => el?.focus()} style={{ outline: "none" }}>
      <h2 style={{ marginBottom: 12 }}>{t.thanksTitle}</h2>
      <p>{t.thanksText(number)}</p>
      <button type="button" className="btn ghost" onClick={onAgain}>{t.another}</button>
    </div>
  );
}
