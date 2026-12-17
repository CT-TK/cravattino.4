"use client";
export default function CookieSettingsButton({ label }: { label: string }) {
  return <button type="button" className="linkish" onClick={() => window.dispatchEvent(new Event("cv:cookie-settings"))}>{label}</button>;
}
