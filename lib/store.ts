import { promises as fs } from "fs";
import path from "path";
import { seedProducts } from "./seed";
import type { Product, Settings } from "./types";
import { DEFAULT_SETTINGS } from "./shop";

// Redis (Upstash / Vercel Marketplace) quando configurado; senão, arquivo local.
const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const useRedis = !!(R_URL && R_TOKEN);
const DIR = process.env.VERCEL ? "/tmp/farmashop" : path.join(process.cwd(), "data");

async function redis<T>(...cmd: (string | number)[]): Promise<T> {
  const r = await fetch(R_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${R_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result as T;
}

async function readFile(name: string) {
  try {
    return await fs.readFile(path.join(DIR, name), "utf8");
  } catch {
    return null;
  }
}
async function writeFile(name: string, data: string) {
  const p = path.join(DIR, name);
  await fs.mkdir(path.dirname(p), { recursive: true });
  await fs.writeFile(p, data);
}

export async function getProducts(): Promise<Product[]> {
  const raw = useRedis ? await redis<string | null>("GET", "cl:products") : await readFile("products.json");
  if (raw) return JSON.parse(raw);
  const seed = seedProducts();
  await saveProducts(seed);
  return seed;
}

export async function saveProducts(list: Product[]) {
  const data = JSON.stringify(list);
  if (useRedis) await redis("SET", "cl:products", data);
  else await writeFile("products.json", data);
}

export const IMAGE_ID = /^[a-f0-9-]{36}$/;

export async function putImage(id: string, dataUrl: string) {
  if (useRedis) await redis("SET", `cl:img:${id}`, dataUrl);
  else await writeFile(`images/${id}.txt`, dataUrl);
}

export async function getImage(id: string) {
  if (!IMAGE_ID.test(id)) return null;
  return useRedis ? await redis<string | null>("GET", `cl:img:${id}`) : await readFile(`images/${id}.txt`);
}

export async function deleteImage(id: string) {
  if (!IMAGE_ID.test(id)) return;
  if (useRedis) await redis("DEL", `cl:img:${id}`);
  else await fs.rm(path.join(DIR, "images", `${id}.txt`), { force: true });
}

// Sanitiza o que chega do painel antes de salvar.
/* eslint-disable @typescript-eslint/no-explicit-any */
export function normalizeProduct(x: any, id: string): Product {
  const str = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);
  const num = (n: unknown) => {
    const v = Number(n);
    return Number.isFinite(v) && v >= 0 ? Math.round(v * 100) / 100 : 0;
  };
  const src: any[] = Array.isArray(x?.variants) ? x.variants : [];
  const percent = Math.min(90, Math.max(0, Math.round(num(x?.promo?.percent))));
  const ends = new Date(x?.promo?.endsAt ?? "");
  return {
    id,
    name: str(x?.name, 90) || "Produto sem nome",
    category: str(x?.category, 30) || "Outros",
    description: str(x?.description, 600),
    tag: str(x?.tag, 24),
    brand: str(x?.brand, 40),
    images: (Array.isArray(x?.images) ? x.images : []).filter((i: unknown) => typeof i === "string" && IMAGE_ID.test(i)).slice(0, 8),
    visible: x?.visible !== false,
    variants: src.slice(0, 12).map((v, i) => ({
      id: /^[\w-]{1,40}$/.test(String(v?.id ?? "")) ? String(v.id) : `v${Date.now().toString(36)}${i}`,
      label: str(v?.label, 60) || `Opção ${i + 1}`,
      enabled: v?.enabled !== false,
      price: num(v?.price),
      stock: Math.floor(num(v?.stock)),
      specs: str(v?.specs, 1500),
    })),
    promo: percent > 0 && !isNaN(ends.getTime()) ? { percent, endsAt: ends.toISOString() } : null,
    updatedAt: new Date().toISOString(),
  };
}

export async function getSettings(): Promise<Settings> {
  const raw = useRedis ? await redis<string | null>("GET", "cl:settings") : await readFile("settings.json");
  return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
}

export async function saveSettings(x: any): Promise<Settings> {
  const s: Settings = {
    whatsapp: String(x?.whatsapp ?? "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11),
    address: String(x?.address ?? "").trim().slice(0, 160) || DEFAULT_SETTINGS.address,
    hours: String(x?.hours ?? "").trim().slice(0, 160) || DEFAULT_SETTINGS.hours,
  };
  const data = JSON.stringify(s);
  if (useRedis) await redis("SET", "cl:settings", data);
  else await writeFile("settings.json", data);
  return s;
}
