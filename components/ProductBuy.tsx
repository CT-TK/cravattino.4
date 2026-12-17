"use client";
import { useRef, useState } from "react";
import { dict } from "@/lib/i18n";
import type { Color, Locale } from "@/lib/types";
import { CloseIcon, WhatsAppIcon } from "./Icons";

type Props = { locale: Locale; name: string; colors: Color[]; sizes: string[]; guide: "shirt" | "suit" | "belt" | "none"; waNumber: string; url: string };

export default function ProductBuy({ locale, name, colors, sizes, guide, waNumber, url }: Props) {
  const t = dict(locale);
  const [color, setColor] = useState(colors[0]?.id || "");
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [qty, setQty] = useState(1);
  const [needSize, setNeedSize] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null);
  const colorObj = colors.find((c) => c.id === color);
  const colorName = colorObj ? (locale === "ar" ? colorObj.name_ar : colorObj.name_en) : "-";

  const digits = waNumber.replace(/[^\d]/g, "");
  const order = () => {
    if (sizes.length && !size) {
      setNeedSize(true);
      document.querySelector<HTMLInputElement>('input[name="size"]')?.focus();
      return;
    }
    const text = t.product.waMessage(name, colorName, sizes.length ? size : t.product.oneSize, qty, url);
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div>
      {colors.length > 0 && (
        <fieldset className="swatches">
          <legend>{t.product.color}: <strong>{colorName}</strong></legend>
          {colors.map((c) => (
            <label key={c.id} className="swatch">
              <input type="radio" name="color" value={c.id} checked={color === c.id} onChange={() => setColor(c.id)} />
              <span style={{ background: c.hex }} />
              <span className="sr-only">{locale === "ar" ? c.name_ar : c.name_en}</span>
            </label>
          ))}
        </fieldset>
      )}
      {sizes.length > 0 && (
        <fieldset className="sizes" aria-describedby={needSize ? "size-err" : undefined}>
          <legend>{t.product.size}</legend>
          {sizes.map((s) => (
            <label key={s} className="size">
              <input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setNeedSize(false); }} />
              <span dir="ltr">{s}</span>
            </label>
          ))}
          {needSize && <p id="size-err" role="alert" style={{ width: "100%", color: "var(--err)", fontSize: ".85rem", margin: "6px 0 0" }}>{t.product.chooseSize}</p>}
        </fieldset>
      )}
      {guide !== "none" && (
        <p style={{ marginTop: -8 }}>
          <button type="button" className="inline-link" onClick={() => dlg.current?.showModal()} aria-haspopup="dialog">{t.product.sizeGuide}</button>
        </p>
      )}
      <div>
        <label htmlFor="qty" style={{ display: "block", fontSize: ".9rem", marginBottom: 10 }}>{t.product.quantity}</label>
        <div className="qty">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="−1" aria-controls="qty">−</button>
          <input id="qty" type="number" min={1} max={99} value={qty} onChange={(e) => setQty(Math.min(99, Math.max(1, Number(e.target.value) || 1)))} inputMode="numeric" />
          <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="+1" aria-controls="qty">+</button>
        </div>
      </div>
      {digits ? (
        <button type="button" className="btn block" onClick={order}>
          <WhatsAppIcon /> {t.product.order}
          <span className="sr-only"> (opens WhatsApp in a new tab)</span>
        </button>
      ) : (
        <p className="demo">{t.product.orderMissing}</p>
      )}

      <dialog ref={dlg} className="modal" aria-labelledby="sg-title">
        <div className="inner">
          <div className="top">
            <h2 id="sg-title">{t.product.sizeGuideTitle}</h2>
            <button type="button" className="icon-btn" onClick={() => dlg.current?.close()} aria-label={t.product.close}><CloseIcon /></button>
          </div>
          {guide === "shirt" && (
            <table className="table">
              <thead><tr>{t.sizeTable.shirtHead.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>{t.sizeTable.shirtRows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i} dir="ltr">{c}</td>))}</tr>)}</tbody>
            </table>
          )}
          {guide === "suit" && (
            <table className="table">
              <thead><tr>{t.sizeTable.suitHead.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>{t.sizeTable.suitRows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i} dir="ltr">{c}</td>))}</tr>)}</tbody>
            </table>
          )}
          <h3>{t.product.measureTitle}</h3>
          <p>{guide === "shirt" ? t.product.measureShirt : guide === "suit" ? t.product.measureSuit : t.product.measureBelt}</p>
        </div>
      </dialog>
    </div>
  );
}
