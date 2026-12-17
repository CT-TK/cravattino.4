"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { dict } from "@/lib/i18n";
import { anchors, artSvg } from "@/lib/art";
import { palette } from "@/lib/seed";
import type { Art, Locale } from "@/lib/types";
import ContactFields, { postQuote, Thanks, validateContact, type ContactErrors } from "./ContactFields";

type Kind = "tie" | "shirt" | "polo" | "vest" | "scarf";
const kinds: Kind[] = ["tie", "shirt", "polo", "vest", "scarf"];
const fabricsFor: Record<Kind, ("cotton" | "poly" | "silk" | "wool" | "pique")[]> = {
  tie: ["silk", "poly"],
  shirt: ["cotton", "poly"],
  polo: ["pique", "poly"],
  vest: ["wool", "poly"],
  scarf: ["silk", "poly", "wool"]
};
const sizesFor: Record<Kind, string[]> = {
  tie: ["one"],
  scarf: ["one"],
  shirt: ["S", "M", "L", "XL", "XXL"],
  polo: ["S", "M", "L", "XL", "XXL"],
  vest: ["46", "48", "50", "52", "54", "56"]
};
const positionsFor: Record<Kind, ("chest" | "center" | "low" | "sleeve")[]> = {
  tie: ["center", "low"],
  scarf: ["chest", "center", "low"],
  shirt: ["chest", "center", "sleeve"],
  polo: ["chest", "center", "sleeve"],
  vest: ["chest", "center"]
};
const colors = Object.values(palette);
const sizeFactor = { s: 0.75, m: 1, l: 1.35 } as const;
const MAX = 5 * 1024 * 1024;

export default function UniformBuilder({ locale }: { locale: Locale }) {
  const t = dict(locale);
  const u = t.uniform;
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<Kind>("tie");
  const [color, setColor] = useState(colors[0].id);
  const [fabric, setFabric] = useState(fabricsFor.tie[0]);
  const [logo, setLogo] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState("");
  const [position, setPosition] = useState(positionsFor.tie[0]);
  const [lsize, setLsize] = useState<keyof typeof sizeFactor>("m");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [errors, setErrors] = useState<ContactErrors & { qty?: string; logo?: string; deadline?: string }>({});
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "err"; msg?: string }>({ kind: "idle" });
  const [done, setDone] = useState("");
  const headRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const kept = useRef<Record<string, string>>({});

  const colorObj = colors.find((c) => c.id === color)!;
  const isPdf = logo?.type === "application/pdf";
  const svg = useMemo(() => artSvg(kind as Art, colorObj.hex), [kind, colorObj.hex]);
  const anchor = anchors[kind][position];
  const total = Object.values(qty).reduce((a, b) => a + (b || 0), 0);

  useEffect(() => {
    setFabric(fabricsFor[kind][0]);
    setPosition(positionsFor[kind][0]);
    setQty({});
  }, [kind]);

  useEffect(() => () => { if (logoUrl) URL.revokeObjectURL(logoUrl); }, [logoUrl]);

  const goto = (n: number) => {
    setStep(n);
    setTimeout(() => headRef.current?.focus(), 20);
  };

  const pickLogo = (f: File | null) => {
    setErrors((e) => ({ ...e, logo: undefined }));
    if (logoUrl) URL.revokeObjectURL(logoUrl);
    setLogoUrl("");
    if (!f) return setLogo(null);
    if (f.size > MAX || !["image/png", "image/jpeg", "image/webp", "application/pdf"].includes(f.type)) {
      setLogo(null);
      setErrors((e) => ({ ...e, logo: t.forms.errorFile }));
      return;
    }
    setLogo(f);
    if (f.type !== "application/pdf") setLogoUrl(URL.createObjectURL(f));
  };

  const next = () => {
    if (step === 2 && errors.logo) return;
    if (step === 4) {
      if (total < 1) {
        setErrors((e) => ({ ...e, qty: t.forms.errors.quantity }));
        document.getElementById(`q-${sizesFor[kind][0]}`)?.focus();
        return;
      }
      const f = formRef.current;
      if (f) {
        kept.current.deadline = (f.elements.namedItem("deadline") as HTMLInputElement)?.value || "";
        kept.current.notes = (f.elements.namedItem("notes") as HTMLTextAreaElement)?.value || "";
      }
    }
    setErrors((e) => ({ ...e, qty: undefined }));
    goto(step + 1);
  };

  async function renderPreview(): Promise<Blob | null> {
    try {
      const W = 600, H = 780;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#f0efec";
      ctx.fillRect(0, 0, W, H);
      const load = (src: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
      const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
      const base = await load(svgUrl);
      ctx.drawImage(base, 0, 0, W, H);
      URL.revokeObjectURL(svgUrl);
      if (logoUrl) {
        const img = await load(logoUrl);
        const w = (anchor.w * sizeFactor[lsize] / 200) * W;
        const h = w * (img.height / img.width);
        ctx.drawImage(img, (anchor.x / 200) * W - w / 2, (anchor.y / 260) * H - h / 2, w, h);
      }
      return await new Promise((res) => canvas.toBlob((b) => res(b), "image/png"));
    } catch {
      return null;
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const errs = validateContact(fd, locale);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus();
      setStatus({ kind: "err", msg: t.forms.errorGeneric });
      return;
    }
    setStatus({ kind: "sending" });
    const send = new FormData();
    for (const k of ["company", "name", "phone", "email", "city", "website"]) send.set(k, String(fd.get(k) || ""));
    send.set("consent", "yes");
    send.set("kind", "uniform");
    send.set("locale", locale);
    send.set("product", kind);
    send.set("color", colorObj.name_en);
    send.set("fabric", fabric);
    send.set("position", logo ? position : "");
    send.set("logo_size", logo ? lsize : "");
    send.set("quantities", JSON.stringify(qty));
    send.set("deadline", kept.current.deadline || "");
    send.set("notes", kept.current.notes || "");
    if (logo) send.set("logo", logo);
    const preview = await renderPreview();
    if (preview) send.set("preview", preview, "preview.png");
    const r = await postQuote(send, locale);
    if (r.ok) {
      setDone(r.number);
      setStatus({ kind: "idle" });
    } else {
      setStatus({ kind: "err", msg: r.msg });
    }
  }

  const reset = () => {
    setDone("");
    setStep(0);
    setQty({});
    pickLogo(null);
    kept.current = {};
  };

  const steps = u.steps;
  const sizeName = (s: string) => (s === "one" ? t.product.oneSize : s);

  return (
    <div className="builder">
      <div className="stage" aria-live="polite">
        <div>
          <div className="canvas">
            <div role="img" aria-label={`${u.previewTitle}: ${u.products[kind]}, ${locale === "ar" ? colorObj.name_ar : colorObj.name_en}${logo ? ", " + u.logo : ""}`} dangerouslySetInnerHTML={{ __html: svg }} />
            {logoUrl && (
              <img
                className="logo"
                src={logoUrl}
                alt=""
                style={{ left: `${(anchor.x / 200) * 100}%`, top: `${(anchor.y / 260) * 100}%`, width: `${((anchor.w * sizeFactor[lsize]) / 200) * 100}%` }}
              />
            )}
          </div>
          <p className="note">{u.previewNote}</p>
        </div>
      </div>

      <div className="panel">
        {done ? (
          <Thanks locale={locale} number={done} onAgain={reset} />
        ) : (
          <form ref={formRef} onSubmit={submit} noValidate>
            <ol className="steps" aria-hidden="true">{steps.map((s, i) => <li key={s} className={i <= step ? "done" : ""} />)}</ol>
            <p className="step-label">{u.stepOf(step + 1, steps.length)}</p>
            <h2 ref={headRef} tabIndex={-1} style={{ marginBottom: 20, outline: "none" }}>{steps[step]}</h2>

            {step === 0 && (
              <fieldset className="choice-grid">
                <legend className="sr-only">{steps[0]}</legend>
                {kinds.map((k) => (
                  <label key={k} className="choice">
                    <input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} />
                    <span><span className="ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: artSvg(k as Art, colorObj.hex) }} />{u.products[k]}</span>
                  </label>
                ))}
              </fieldset>
            )}

            {step === 1 && (
              <>
                <fieldset className="swatches">
                  <legend>{u.color}: <strong>{locale === "ar" ? colorObj.name_ar : colorObj.name_en}</strong></legend>
                  {colors.map((c) => (
                    <label key={c.id} className="swatch">
                      <input type="radio" name="color" value={c.id} checked={color === c.id} onChange={() => setColor(c.id)} />
                      <span style={{ background: c.hex }} />
                      <span className="sr-only">{locale === "ar" ? c.name_ar : c.name_en}</span>
                    </label>
                  ))}
                </fieldset>
                <fieldset className="sizes" aria-describedby="fabric-note">
                  <legend>{u.fabric}</legend>
                  {fabricsFor[kind].map((f) => (
                    <label key={f} className="size">
                      <input type="radio" name="fabric" value={f} checked={fabric === f} onChange={() => setFabric(f)} />
                      <span>{u.fabrics[f]}</span>
                    </label>
                  ))}
                </fieldset>
                <p id="fabric-note" className="hint" style={{ color: "var(--mute)", fontSize: ".85rem" }}>{u.fabricNote}</p>
              </>
            )}

            {step === 2 && (
              <>
                <div className="field">
                  <label htmlFor="logo">{u.logo} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
                  <p className="hint" id="logo-hint">{u.logoHint}</p>
                  <input id="logo" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" aria-describedby={errors.logo ? "logo-hint logo-err" : "logo-hint"} aria-invalid={!!errors.logo} onChange={(e) => pickLogo(e.target.files?.[0] || null)} />
                  {errors.logo && <p className="error" id="logo-err">{errors.logo}</p>}
                  {logo && <p className="hint">{logo.name} <button type="button" className="inline-link" onClick={() => { pickLogo(null); const el = document.getElementById("logo") as HTMLInputElement | null; if (el) el.value = ""; }}>{u.removeLogo}</button></p>}
                  {isPdf && <p className="hint">{u.logoPdf}</p>}
                  {!logo && <p className="hint">{u.noLogo}</p>}
                </div>
                {logo && (
                  <>
                    <fieldset className="sizes">
                      <legend>{u.position}</legend>
                      {positionsFor[kind].map((p) => (
                        <label key={p} className="size">
                          <input type="radio" name="position" value={p} checked={position === p} onChange={() => setPosition(p)} />
                          <span>{u.positions[p]}</span>
                        </label>
                      ))}
                    </fieldset>
                    <fieldset className="sizes">
                      <legend>{u.logoSize}</legend>
                      {(["s", "m", "l"] as const).map((s) => (
                        <label key={s} className="size">
                          <input type="radio" name="lsize" value={s} checked={lsize === s} onChange={() => setLsize(s)} />
                          <span>{u.sizes[s]}</span>
                        </label>
                      ))}
                    </fieldset>
                  </>
                )}
              </>
            )}

            {step === 3 && (
              <div className="summary">
                <dl>
                  <dt>{steps[0]}</dt><dd>{u.products[kind]}</dd>
                  <dt>{u.color}</dt><dd>{locale === "ar" ? colorObj.name_ar : colorObj.name_en}</dd>
                  <dt>{u.fabric}</dt><dd>{u.fabrics[fabric]}</dd>
                  <dt>{u.logo}</dt><dd>{logo ? `${logo.name} · ${u.positions[position]} · ${u.sizes[lsize]}` : "-"}</dd>
                </dl>
                <p style={{ margin: "12px 0 0", color: "var(--mute)" }}>{u.previewNote}</p>
              </div>
            )}

            {step === 4 && (
              <>
                <fieldset style={{ border: 0, padding: 0, margin: "0 0 18px" }} aria-describedby={errors.qty ? "qty-err" : undefined}>
                  <legend style={{ fontSize: ".9rem", fontWeight: 500, marginBottom: 10 }}>{u.qtyTitle}</legend>
                  <div className="qty-grid">
                    {sizesFor[kind].map((s) => (
                      <div className="field" key={s} style={{ marginBottom: 0 }}>
                        <label htmlFor={`q-${s}`}>{sizeName(s)}</label>
                        <input id={`q-${s}`} type="number" min={0} max={10000} inputMode="numeric" value={qty[s] ?? ""} onChange={(e) => setQty({ ...qty, [s]: Math.max(0, Math.min(10000, Number(e.target.value) || 0)) })} />
                      </div>
                    ))}
                  </div>
                  {errors.qty && <p className="error" id="qty-err" style={{ color: "var(--err)", fontSize: ".85rem" }}>{errors.qty}</p>}
                  <p style={{ marginTop: 12 }}>{u.total}: <strong>{total}</strong></p>
                </fieldset>
                <div className="field">
                  <label htmlFor="deadline">{t.forms.deadline} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
                  <input id="deadline" name="deadline" type="date" defaultValue={kept.current.deadline} min={new Date().toISOString().slice(0, 10)} />
                </div>
                <div className="field">
                  <label htmlFor="notes">{t.forms.notes} <span style={{ color: "var(--mute)", fontWeight: 400 }}>({t.forms.optional})</span></label>
                  <textarea id="notes" name="notes" maxLength={1500} defaultValue={kept.current.notes} />
                </div>
              </>
            )}

            {step === 5 && (
              <>
                <div aria-live="polite">{status.kind === "err" && <p className="form-status err">{status.msg}</p>}</div>
                <ContactFields locale={locale} errors={errors} company />
              </>
            )}

            <div className="nav-row">
              {step > 0 ? <button type="button" className="btn ghost" onClick={() => goto(step - 1)}>{u.back}</button> : <span />}
              {step < 5 ? (
                <button type="button" className="btn" onClick={next}>{u.continue}</button>
              ) : (
                <button type="submit" className="btn" disabled={status.kind === "sending"}>{status.kind === "sending" ? t.forms.sending : u.submit}</button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
