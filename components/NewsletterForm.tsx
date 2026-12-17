"use client";
import { useState, type FormEvent } from "react";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default function NewsletterForm({ locale, compact, idPrefix, whatsapp }: { locale: Locale; compact?: boolean; idPrefix: string; whatsapp: string }) {
  const t = dict(locale);
  const [state, setState] = useState<{ kind: "idle" | "sending" | "ok" | "err"; msg?: string }>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const id = (x: string) => `${idPrefix}-${x}`;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const errs: Record<string, string> = {};
    if (!String(fd.get("phone") || "").trim()) errs.phone = t.forms.errors.phone;
    if (!fd.get("consent")) errs.consent = t.forms.errors.consent;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(id(Object.keys(errs)[0]))?.focus();
      return;
    }
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: fd.get("name"), phone: fd.get("phone"), consent: true, locale, website: fd.get("website") }) });
      const json = await res.json().catch(() => ({}));
      if (res.status === 429) return setState({ kind: "err", msg: t.forms.errorRate });
      if (!res.ok) {
        if (json.field === "phone") {
          setErrors({ phone: t.forms.errors.phone });
          document.getElementById(id("phone"))?.focus();
        }
        return setState({ kind: "err", msg: t.forms.errorGeneric });
      }
      setState({ kind: "ok", msg: json.status === "exists" ? t.newsletter.exists : whatsapp ? t.newsletter.done(whatsapp) : t.newsletter.doneNoNumber });
    } catch {
      setState({ kind: "err", msg: t.forms.errorNetwork });
    }
  }

  if (state.kind === "ok") return <p className="form-status ok" role="status">{state.msg}</p>;

  return (
    <form onSubmit={submit} noValidate aria-describedby={compact ? undefined : id("lead")}>
      {!compact && <p id={id("lead")}>{t.newsletter.text}</p>}
      {compact && <p style={{ color: "var(--mute)" }}>{t.newsletter.text}</p>}
      <div aria-live="polite">{state.kind === "err" && <p className="form-status err">{state.msg}</p>}</div>
      <div className={compact ? "" : "row-2"}>
        <div className="field">
          <label htmlFor={id("name")}>{t.newsletter.name} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
          <input id={id("name")} name="name" type="text" autoComplete="name" maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor={id("phone")}>{t.newsletter.phone}</label>
          <input id={id("phone")} name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+961 70 000 000" dir="ltr" required aria-required="true" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? id("phone-err") : undefined} maxLength={24} />
          {errors.phone && <p className="error" id={id("phone-err")}>{errors.phone}</p>}
        </div>
      </div>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="check">
        <input id={id("consent")} name="consent" type="checkbox" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? id("consent-err") : undefined} />
        <label htmlFor={id("consent")}>
          {t.newsletter.consent} <a href={`/${locale}/legal/privacy`}>{t.forms.privacy}</a>
        </label>
      </div>
      {errors.consent && <p className="error" id={id("consent-err")} style={{ marginTop: -10, marginBottom: 14, color: "var(--err)", fontSize: ".85rem" }}>{errors.consent}</p>}
      <button type="submit" className="btn" disabled={state.kind === "sending"}>{state.kind === "sending" ? t.forms.sending : t.newsletter.submit}</button>
    </form>
  );
}
