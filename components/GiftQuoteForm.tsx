"use client";
import { useState, type FormEvent } from "react";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import ContactFields, { postQuote, Thanks, validateContact, type ContactErrors } from "./ContactFields";

export default function GiftQuoteForm({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const g = t.gifts;
  const [errors, setErrors] = useState<ContactErrors & { gift_qty?: string }>({});
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "err"; msg?: string }>({ kind: "idle" });
  const [done, setDone] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const errs: typeof errors = validateContact(fd, locale);
    if (!(Number(fd.get("gift_qty")) >= 1)) errs.gift_qty = t.forms.errors.quantity;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(["gift_qty", "name", "city", "phone", "email", "consent"].find((k) => k in errs) || "")?.focus();
      setStatus({ kind: "err", msg: t.forms.errorGeneric });
      return;
    }
    setStatus({ kind: "sending" });
    fd.set("kind", "gift");
    fd.set("locale", locale);
    fd.set("consent", "yes");
    const r = await postQuote(fd, locale);
    if (r.ok) {
      setDone(r.number);
      setStatus({ kind: "idle" });
    } else setStatus({ kind: "err", msg: r.msg });
  }

  if (done) return <Thanks locale={locale} number={done} onAgain={() => setDone("")} />;

  return (
    <form onSubmit={submit} noValidate>
      <div aria-live="polite">{status.kind === "err" && <p className="form-status err">{status.msg}</p>}</div>
      <div className="row-2">
        <div className="field">
          <label htmlFor="gift_qty">{g.quantity}</label>
          <input id="gift_qty" name="gift_qty" type="number" min={1} max={10000} inputMode="numeric" aria-required="true" aria-invalid={!!errors.gift_qty} aria-describedby={errors.gift_qty ? "gq-err" : undefined} />
          {errors.gift_qty && <p className="error" id="gq-err">{errors.gift_qty}</p>}
        </div>
        <div className="field">
          <label htmlFor="budget">{g.budget} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
          <input id="budget" name="budget" type="number" min={0} max={100000} inputMode="decimal" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="deadline">{t.forms.deadline} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
        <input id="deadline" name="deadline" type="date" min={new Date().toISOString().slice(0, 10)} />
      </div>
      <div className="field">
        <label htmlFor="notes">{t.forms.notes} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
        <textarea id="notes" name="notes" maxLength={1500} />
      </div>
      <ContactFields locale={locale} errors={errors} company />
      <button type="submit" className="btn" disabled={status.kind === "sending"}>{status.kind === "sending" ? t.forms.sending : g.submit}</button>
    </form>
  );
}
