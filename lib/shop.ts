import type { Product, Settings, Variant } from "./types";

export const STORE_NAME = "Casa Firme";
export const CITY = "Vale do Jequitinhonha – MG";

/** Loja fictícia: os pedidos de teste vão para o WhatsApp do estúdio que fez o site. */
export const DEMO = {
  autor: "Thiago Jardim",
  site: "https://www.thiagojardim.dev",
};

export const DEFAULT_SETTINGS: Settings = {
  whatsapp: "31983202569",
  address: "Av. dos Pedreiros, 800 (endereço fictício)",
  hours: "Seg. a sex. 7h às 18h · Sáb. 7h às 12h (exemplo)",
};

export const CATEGORY_ICONS: Record<string, string> = {
  "Cimento e argamassa": "🧱",
  "Areia, pedra e tijolo": "🪨",
  Tintas: "🎨",
  "Pisos e revestimentos": "🔲",
  Hidráulica: "🚰",
  Elétrica: "💡",
  Ferragens: "🔩",
  Ferramentas: "🛠️",
  Telhados: "🏠",
};
export const categoryIcon = (c: string) => CATEGORY_ICONS[c] ?? "🧰";

export const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const imageUrl = (id: string) => `/api/images/${id}`;

export const formatPhone = (d: string) =>
  d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d;

/** WhatsApp cadastrado no painel; sem ele, o número padrão da demonstração. */
export function contactLink(settings: Settings, text: string) {
  const numero = settings.whatsapp || DEFAULT_SETTINGS.whatsapp;
  return `https://wa.me/55${numero}?text=${encodeURIComponent(text)}`;
}
export const contactLabel = () => "WhatsApp";

export function promoActive(p: Product, now: number) {
  return !!p.promo && p.promo.percent > 0 && new Date(p.promo.endsAt).getTime() > now;
}
export function finalPrice(p: Product, v: Variant, now: number) {
  if (!promoActive(p, now)) return v.price;
  return Math.round(v.price * (1 - p.promo!.percent / 100) * 100) / 100;
}
export const activeVariants = (p: Product) => p.variants.filter((v) => v.enabled);
export function lowestPrice(p: Product, now: number) {
  const vs = activeVariants(p);
  if (!vs.length) return null;
  return Math.min(...vs.map((v) => finalPrice(p, v, now)));
}
export const totalStock = (p: Product) => activeVariants(p).reduce((s, v) => s + v.stock, 0);

export function timeLeft(endsAt: string, now: number) {
  let s = Math.max(0, Math.floor((new Date(endsAt).getTime() - now) / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s` : `${pad(h)}h ${pad(m)}m ${pad(s)}s`;
}
