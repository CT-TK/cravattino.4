import { dict } from "@/lib/i18n";
import type { Locale, Settings } from "@/lib/types";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./Icons";
import FooterNewsletter from "./FooterNewsletter";
import CookieSettingsButton from "./CookieSettingsButton";

export default function Footer({ locale, s, waHref }: { locale: Locale; s: Settings; waHref: string }) {
  const t = dict(locale);
  const L = (p: string) => `/${locale}${p}`;
  const b = s.business;
  const address = locale === "ar" ? b.address_ar || b.address_en : b.address_en;
  const socials = [
    { href: s.social.instagram, label: "Instagram", icon: <InstagramIcon /> },
    { href: s.social.tiktok, label: "TikTok", icon: <TikTokIcon /> },
    { href: s.social.facebook, label: "Facebook", icon: <FacebookIcon /> }
  ].filter((x) => /^https:\/\//.test(x.href));
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <h2>{t.newsletter.title}</h2>
            <FooterNewsletter locale={locale} whatsapp={s.whatsapp} />
            {socials.length > 0 && (
              <>
                <h2 className="sr-only">{t.footer.social}</h2>
                <div className="social">
                  {socials.map((x) => (
                    <a key={x.label} href={x.href} target="_blank" rel="noopener noreferrer" aria-label={`${x.label} (opens in a new tab)`}>{x.icon}</a>
                  ))}
                </div>
              </>
            )}
          </div>
          <nav aria-labelledby="f-contact">
            <h2 id="f-contact">{t.footer.contact}</h2>
            <ul>
              {waHref && <li><a href={waHref} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a></li>}
              {b.phone && <li><a href={`tel:${b.phone.replace(/[^\d+]/g, "")}`}>{b.phone}</a></li>}
              {b.email && <li><a href={`mailto:${b.email}`}>{b.email}</a></li>}
              <li><a href={L("/contact")}>{t.contact}</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-services">
            <h2 id="f-services">{t.footer.services}</h2>
            <ul>
              <li><a href={L("/uniforms")}>{t.nav.uniforms}</a></li>
              <li><a href={L("/weddings")}>{t.nav.weddings}</a></li>
              <li><a href={L("/gifts")}>{t.nav.giftSets}</a></li>
              <li><a href={L("/legal/delivery")}>{t.footer.delivery}</a></li>
              <li><a href={L("/legal/returns")}>{t.footer.returns}</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-about">
            <h2 id="f-about">{t.footer.about}</h2>
            <ul>
              <li><a href={L("/about")}>{t.nav.about}</a></li>
              <li><a href={L("/lookbook")}>{t.nav.lookbook}</a></li>
              <li><a href={L("/newsletter/stop")}>{t.footer.stop}</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-legal">
            <h2 id="f-legal">{t.footer.legal}</h2>
            <ul>
              <li><a href={L("/legal/privacy")}>{t.footer.privacy}</a></li>
              <li><a href={L("/legal/terms")}>{t.footer.terms}</a></li>
              <li><a href={L("/legal/cookies")}>{t.footer.cookies}</a></li>
              <li><CookieSettingsButton label={t.cookie.settings} /></li>
            </ul>
          </nav>
        </div>
        <div className="bottom">
          <p>
            © {b.legal_name || b.trade_name || "Cravattino"} {new Date().getFullYear()}. {t.footer.rights}
            {b.cr_number && <> · {t.footer.cr} {b.cr_number}</>}
            {address && <> · {address}</>}
          </p>
          <p>{t.footer.deliveringTo}</p>
        </div>
      </div>
    </footer>
  );
}
