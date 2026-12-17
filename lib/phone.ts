export function normalizeLebanesePhone(raw: string): string | null {
  let d = (raw || "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("961")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  if (!/^\d{7,8}$/.test(d)) {
    const intl = (raw || "").replace(/[^\d]/g, "").replace(/^00/, "");
    return /^\d{8,15}$/.test(intl) ? "+" + intl : null;
  }
  return "+961" + d;
}

export const waDigits = (phone: string) => (phone || "").replace(/[^\d]/g, "");

export function waLink(phone: string, text: string) {
  const d = waDigits(phone);
  return d ? `https://wa.me/${d}?text=${encodeURIComponent(text)}` : "";
}
