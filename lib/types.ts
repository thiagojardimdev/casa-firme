/** Opção de venda do produto: ex. "Saco 50 kg", "Lata 18 L – Branco", "Barra 6 m – 25 mm". */
export type Variant = {
  id: string;
  label: string;
  enabled: boolean;
  price: number;
  stock: number;
  specs: string;
};

export type Promo = { percent: number; endsAt: string } | null;

export type Product = {
  id: string;
  name: string;
  category: string;
  brand: string;
  description: string;
  tag: string;
  images: string[];
  visible: boolean;
  variants: Variant[];
  promo: Promo;
  updatedAt: string;
};

/** Dados da loja editáveis no painel. */
export type Settings = {
  whatsapp: string; // só dígitos, com DDD (ex.: 33999998888)
  address: string;
  hours: string;
};
