"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { CloseIcon, MenuIcon, SearchIcon, WhatsAppIcon } from "./Icons";

type Props = { locale: Locale; announcement: string; whatsappHref: string; categories: { href: string; name: string }[] };

export default function Header({ locale, announcement, whatsappHref, categories }: Props) {
  const t = dict(locale);
  const path = usePathname() || `/${locale}`;
  const other: Locale = locale === "en" ? "ar" : "en";
  const otherPath = path.replace(/^\/(en|ar)(?=\/|$)/, `/${other}`);
  const drawer = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [showBar, setShowBar] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("cv_bar") === "0") setShowBar(false);
    } catch {}
  }, []);

  useEffect(() => {
    drawer.current?.close();
  }, [path]);

  const hideBar = () => {
    setShowBar(false);
    try {
      sessionStorage.setItem("cv_bar", "0");
    } catch {}
  };

  const open = (focusSearch = false) => {
    drawer.current?.showModal();
    if (focusSearch) setTimeout(() => searchInput.current?.focus(), 30);
  };

  const setLang = () => {
    document.cookie = `cv_lang=${other}; path=/; max-age=31536000; samesite=lax`;
  };

  const L = (p: string) => `/${locale}${p}`;

  return (
    <>
      {showBar && announcement && (
        <div className="announce on-dark" role="region" aria-label={announcement}>
          <p style={{ margin: "0 auto" }}>{announcement}</p>
          <button type="button" onClick={hideBar} aria-label={t.dismiss}>×</button>
        </div>
      )}
      <header className="site-header">
        <div className="wrap bar">
          <div className="start">
            <button type="button" className="icon-btn" onClick={() => open()} aria-haspopup="dialog" aria-label={t.menu}>
              <MenuIcon /><span className="hide-sm" aria-hidden="true">{t.menu}</span>
            </button>
            <button type="button" className="icon-btn" onClick={() => open(true)} aria-haspopup="dialog" aria-label={t.search}>
              <SearchIcon /><span className="hide-sm" aria-hidden="true">{t.search}</span>
            </button>
          </div>
          <a className="wordmark" href={L("")} aria-label="Cravattino, home">CRAVATTINO</a>
          <div className="end">
            <a className="lang-link" href={otherPath} hrefLang={other} lang={other} onClick={setLang}>{t.otherLang}</a>
            <a className="icon-btn hide-sm" href={L("/contact")}>{t.contact}</a>
            {whatsappHref && (
              <a className="icon-btn" href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label={`${t.whatsapp} (opens in a new tab)`}>
                <WhatsAppIcon />
              </a>
            )}
          </div>
        </div>
      </header>

      <dialog ref={drawer} className="drawer" aria-label={t.menu}>
        <div className="inner">
          <button type="button" className="icon-btn close" onClick={() => drawer.current?.close()}>
            <CloseIcon /> {t.closeMenu}
          </button>
          <form role="search" action={L("/search")} method="get">
            <label htmlFor="drawer-q" className="sr-only">{t.search}</label>
            <input ref={searchInput} id="drawer-q" name="q" type="search" placeholder={t.searchPlaceholder} maxLength={80} />
            <button type="submit" className="icon-btn" aria-label={t.search}><SearchIcon /></button>
          </form>
          <nav aria-label={t.menu}>
            <ul>
              <li><a href={L("/new")}>{t.nav.newArrivals}</a></li>
              {categories.map((c) => <li key={c.href}><a href={L(c.href)}>{c.name}</a></li>)}
              <li><a href={L("/weddings")}>{t.nav.weddings}</a></li>
              <li><a href={L("/uniforms")}>{t.nav.uniforms}</a></li>
              <li><a href={L("/lookbook")}>{t.nav.lookbook}</a></li>
            </ul>
            <ul className="secondary">
              <li><a href={L("/about")}>{t.nav.about}</a></li>
              <li><a href={L("/contact")}>{t.nav.contact}</a></li>
            </ul>
          </nav>
        </div>
      </dialog>
    </>
  );
}
