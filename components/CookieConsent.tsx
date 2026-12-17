"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

const COOKIE = "cv_consent";
const readConsent = () => document.cookie.split("; ").find((c) => c.startsWith(COOKIE + "="))?.split("=")[1] || "";

export default function CookieConsent({ locale, nonce }: { locale: Locale; nonce?: string }) {
  const t = dict(locale);
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState("");
  const firstBtn = useRef<HTMLButtonElement>(null);
  const analyticsSrc = process.env.NEXT_PUBLIC_ANALYTICS_SRC || "";
  const analyticsDomain = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN || "";

  useEffect(() => {
    const c = readConsent();
    setConsent(c);
    if (!c) setOpen(true);
    const reopen = () => {
      setOpen(true);
      setTimeout(() => firstBtn.current?.focus(), 30);
    };
    window.addEventListener("cv:cookie-settings", reopen);
    return () => window.removeEventListener("cv:cookie-settings", reopen);
  }, []);

  const choose = (v: "essential" | "analytics") => {
    const secure = location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${COOKIE}=${v}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax${secure}`;
    const hadAnalytics = consent === "analytics";
    setConsent(v);
    setOpen(false);
    if (hadAnalytics && v === "essential") location.reload();
  };

  return (
    <>
      {consent === "analytics" && analyticsSrc && (
        <Script src={analyticsSrc} data-domain={analyticsDomain || undefined} strategy="afterInteractive" nonce={nonce} />
      )}
      {open && (
        <section className="cookie" role="region" aria-labelledby="cookie-title">
          <h2 id="cookie-title">{t.cookie.title}</h2>
          <p>
            {t.cookie.text} <a href={`/${locale}/legal/cookies`}>{t.cookie.policy}</a>
          </p>
          <div className="actions">
            <button ref={firstBtn} type="button" className="btn" onClick={() => choose("essential")}>{t.cookie.essential}</button>
            {analyticsSrc && <button type="button" className="btn ghost" onClick={() => choose("analytics")}>{t.cookie.accept}</button>}
          </div>
        </section>
      )}
    </>
  );
}
