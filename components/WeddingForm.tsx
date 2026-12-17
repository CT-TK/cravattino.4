"use client";
import { useState, type FormEvent } from "react";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import ContactFields, { postQuote, Thanks, validateContact, type ContactErrors } from "./ContactFields";

const itemKeys = ["ties", "bowties", "squares", "shirts", "vests", "cufflinks"] as const;

export default function WeddingForm({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const w = t.weddings;
  const [errors, setErrors] = useState<ContactErrors & { date?: string; people?: string }>({});
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "err"; msg?: string }>({ kind: "idle" });
  const [done, setDone] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const errs: typeof errors = validateContact(fd, locale);
    if (!fd.get("date")) errs.date = t.forms.errors.date;
    if (!(Number(fd.get("people")) >= 1)) errs.people = t.forms.errors.people;
    setErrors(errs);
    if (Object.keys(errs).length) {
      const order = ["date", "people", "name", "city", "phone", "email", "consent"];
      document.getElementById(order.find((k) => k in errs) || "")?.focus();
      setStatus({ kind: "err", msg: t.forms.errorGeneric });
      return;
    }
    setStatus({ kind: "sending" });
    fd.set("kind", "wedding");
    fd.set("locale", locale);
    fd.set("items", fd.getAll("item").join(","));
    fd.delete("item");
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
          <label htmlFor="date">{w.date}</label>
          <input id="date" name="date" type="date" min={new Date().toISOString().slice(0, 10)} aria-required="true" aria-invalid={!!errors.date} aria-describedby={errors.date ? "date-err" : undefined} />
          {errors.date && <p className="error" id="date-err">{errors.date}</p>}
        </div>
        <div className="field">
          <label htmlFor="people">{w.people}</label>
          <input id="people" name="people" type="number" min={1} max={200} inputMode="numeric" aria-required="true" aria-invalid={!!errors.people} aria-describedby={errors.people ? "people-err" : undefined} />
          {errors.people && <p className="error" id="people-err">{errors.people}</p>}
        </div>
      </div>
      <div className="field">
        <label htmlFor="theme">{w.theme} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
        <input id="theme" name="theme" type="text" maxLength={200} />
      </div>
      <fieldset className="sizes">
        <legend>{w.items}</legend>
        {itemKeys.map((k) => (
          <label key={k} className="size">
            <input type="checkbox" name="item" value={k} />
            <span>{w.itemList[k]}</span>
          </label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="sizes">{w.sizes} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
        <p className="hint" id="sizes-hint">{w.sizesHint}</p>
        <textarea id="sizes" name="sizes" maxLength={1500} aria-describedby="sizes-hint" />
      </div>
      <div className="field">
        <label htmlFor="notes">{t.forms.notes} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
        <textarea id="notes" name="notes" maxLength={1500} />
      </div>
      <ContactFields locale={locale} errors={errors} />
      <button type="submit" className="btn" disabled={status.kind === "sending"}>{status.kind === "sending" ? t.forms.sending : w.submit}</button>
    </form>
  );
}
