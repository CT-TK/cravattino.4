import type { Art } from "./types";

const HEX = /^#[0-9a-fA-F]{6}$/;
export const safeHex = (h: string, fb = "#1F2A44") => (HEX.test(h || "") ? h : fb);

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

export const isLight = (hex: string) => {
  const n = parseInt(safeHex(hex).slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
};

export type Anchor = { x: number; y: number; w: number };
export const anchors: Record<string, Record<string, Anchor>> = {
  tie: { chest: { x: 100, y: 120, w: 30 }, center: { x: 100, y: 150, w: 36 }, low: { x: 100, y: 205, w: 34 }, sleeve: { x: 100, y: 120, w: 30 } },
  shirt: { chest: { x: 128, y: 108, w: 30 }, center: { x: 100, y: 140, w: 46 }, low: { x: 100, y: 200, w: 40 }, sleeve: { x: 40, y: 110, w: 22 } },
  polo: { chest: { x: 128, y: 108, w: 30 }, center: { x: 100, y: 140, w: 46 }, low: { x: 100, y: 200, w: 40 }, sleeve: { x: 42, y: 92, w: 20 } },
  vest: { chest: { x: 128, y: 112, w: 26 }, center: { x: 100, y: 150, w: 30 }, low: { x: 100, y: 200, w: 30 }, sleeve: { x: 72, y: 112, w: 26 } },
  scarf: { chest: { x: 100, y: 70, w: 34 }, center: { x: 100, y: 130, w: 40 }, low: { x: 80, y: 210, w: 30 }, sleeve: { x: 120, y: 210, w: 30 } }
};

export function artSvg(kind: Art, color: string, opts: { stripes?: boolean; title?: string } = {}) {
  const c = safeHex(color);
  const d = shade(c, -0.12);
  const l = shade(c, 0.1);
  const line = isLight(c) ? "#3a3a3a" : "#ffffff";
  const t = opts.title ? `<title>${opts.title.replace(/[<>&"]/g, "")}</title>` : "";
  const open = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260" role="img"${opts.title ? "" : ' aria-hidden="true"'}>${t}`;
  const stripe = opts.stripes
    ? `<defs><pattern id="st${c.slice(1)}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="${c}"/><rect width="3" height="14" fill="${line}" opacity=".55"/></pattern></defs>`
    : "";
  const fillTie = opts.stripes ? `url(#st${c.slice(1)})` : c;
  const body: Record<Art, string> = {
    tie: `${stripe}<path d="M88 28h24l6 22H82z" fill="${d}"/><path d="M84 50h32l18 150-34 32-34-32z" fill="${fillTie}"/><path d="M84 50h32l-4 10H88z" fill="${d}" opacity=".5"/>`,
    bowtie: `<path d="M30 100l58 22v16l-58 22c-8-8-10-52 0-60z" fill="${c}"/><path d="M170 100l-58 22v16l58 22c8-8 10-52 0-60z" fill="${c}"/><rect x="86" y="114" width="28" height="32" rx="6" fill="${d}"/>`,
    shirt: `<path d="M62 40l38 14 38-14 44 26-14 54-24-10v130H56V110l-24 10-14-54z" fill="${c}"/><path d="M62 40l38 30 38-30-12-6-26 14-26-14z" fill="${l}"/><path d="M100 70v170" stroke="${d}" stroke-width="2"/>${[96, 126, 156, 186, 216].map((y) => `<circle cx="100" cy="${y}" r="2.6" fill="${d}"/>`).join("")}`,
    polo: `<path d="M62 40l38 12 38-12 46 22-16 44-26-10v144H58V96l-26 10-16-44z" fill="${c}"/><path d="M76 38l24 30 24-30-10-4-14 12-14-12z" fill="${l}"/><path d="M100 68v42" stroke="${d}" stroke-width="2"/><circle cx="100" cy="82" r="2.6" fill="${d}"/><circle cx="100" cy="100" r="2.6" fill="${d}"/>`,
    jacket: `<path d="M58 36l42 20 42-20 44 30-10 168H24L14 66z" fill="${c}"/><path d="M58 36l42 60-14 40-34-74z" fill="${d}"/><path d="M142 36l-42 60 14 40 34-74z" fill="${d}"/><path d="M100 96v138" stroke="${shade(c, -0.25)}" stroke-width="2"/><circle cx="100" cy="160" r="3.5" fill="${shade(c, -0.3)}"/><circle cx="100" cy="190" r="3.5" fill="${shade(c, -0.3)}"/><path d="M128 136h26" stroke="${shade(c, -0.25)}" stroke-width="3"/>`,
    vest: `<path d="M64 40l36 40 36-40 20 30v170l-56-12-56 12V70z" fill="${c}"/><path d="M100 80v148" stroke="${d}" stroke-width="2"/>${[110, 136, 162, 188, 214].map((y) => `<circle cx="100" cy="${y}" r="3" fill="${d}"/>`).join("")}<path d="M66 150h22M112 150h22" stroke="${d}" stroke-width="2.5"/>`,
    scarf: `<path d="M60 40c30-14 50-14 80 0l-6 30c-22-10-46-10-68 0z" fill="${d}"/><path d="M66 70c22-10 46-10 68 0l-8 26c-16-8-36-8-52 0z" fill="${c}"/><path d="M74 96l26 4-6 150H58z" fill="${c}"/><path d="M106 100l20-4 18 154h-36z" fill="${l}"/>${[236, 242, 248].map((y) => `<path d="M58 ${y}h36M108 ${y}h36" stroke="${d}" stroke-width="1.5"/>`).join("")}`,
    pocket: `<rect x="34" y="120" width="132" height="110" fill="#2a2a2a"/><path d="M34 120h132" stroke="#111" stroke-width="3"/><path d="M58 122l20-64 22 30 22-40 20 74z" fill="${c}"/><path d="M78 58l22 64M122 48l-22 74" stroke="${d}" stroke-width="1.5"/>`,
    belt: `<path d="M30 140c0-40 140-40 140 0s-140 40-140 0z" fill="none" stroke="${c}" stroke-width="22"/><rect x="132" y="118" width="40" height="44" rx="4" fill="none" stroke="#9b9b9b" stroke-width="6"/><path d="M152 122v36" stroke="#9b9b9b" stroke-width="4"/>`,
    cufflinks: `<circle cx="70" cy="130" r="34" fill="${c}"/><circle cx="130" cy="130" r="34" fill="${c}"/><path d="M50 118c14 10 26 10 40 0M50 142c14-10 26-10 40 0M110 118c14 10 26 10 40 0M110 142c14-10 26-10 40 0" stroke="${l}" stroke-width="4" fill="none"/>`,
    trousers: `<path d="M56 30h88l12 210h-44l-12-150-12 150H44z" fill="${c}"/><path d="M56 30h88v14H56z" fill="${d}"/>`,
    giftbox: `<rect x="34" y="104" width="132" height="120" fill="#111"/><rect x="28" y="84" width="144" height="28" fill="#1c1c1c"/><rect x="92" y="84" width="16" height="140" fill="${c}"/><path d="M100 84c-30-40-60-20-40 0zM100 84c30-40 60-20 40 0z" fill="${c}"/><text x="100" y="178" text-anchor="middle" font-family="serif" font-size="13" letter-spacing="2" fill="#f2f2f2">CRAVATTINO</text>`
  };
  return `${open}${body[kind] || body.tie}</svg>`;
}
