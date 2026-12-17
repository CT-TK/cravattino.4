"use client";
import { useState, type FormEvent } from "react";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

export default function StopForm({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const phone = String(new FormData(e.currentTarget).get("phone") || "").trim();
    if (phone.replace(/\D/g, "").length < 7) {
      setErr(t.forms.errors.phone);
      document.getElementById("stop-phone")?.focus();
      return;
    }
    setErr("");
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter/stop", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ phone }) });
      const j = await res.json().catch(() => ({}));
      if (res.status === 429) setMsg({ ok: false, text: t.forms.errorRate });
      else if (!res.ok) setMsg({ ok: false, text: t.forms.errors.phone });
      else setMsg({ ok: true, text: j.status === "removed" ? t.newsletter.stopDone : t.newsletter.stopMissing });
    } catch {
      setMsg({ ok: false, text: t.forms.errorNetwork });
    }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} noValidate style={{ maxWidth: 480 }}>
      <div aria-live="polite">{msg && <p className={`form-status ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>}</div>
      <div className="field">
        <label htmlFor="stop-phone">{t.newsletter.phone}</label>
        <input id="stop-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={24} aria-invalid={!!err} aria-describedby={err ? "stop-err" : undefined} />
        {err && <p className="error" id="stop-err">{err}</p>}
      </div>
      <button className="btn" type="submit" disabled={busy}>{busy ? t.forms.sending : t.newsletter.stopSubmit}</button>
    </form>
  );
}
