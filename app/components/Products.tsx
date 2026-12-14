"use client";

import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import { brl, categoryIcon, imageUrl, lowestPrice, promoActive, timeLeft, totalStock } from "@/lib/shop";
import ProductModal from "./ProductModal";
import { useShop } from "./ShopContext";
import { useNow } from "./useNow";

export default function Products() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [open, setOpen] = useState<Product | null>(null);
  const [onlyPromo, setOnlyPromo] = useState(false);
  const { search, setSearch } = useShop();
  const now = useNow();

  useEffect(() => {
    fetch("/api/products", { cache: "no-store" })
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  const cats = useMemo(() => Array.from(new Set((products ?? []).map((p) => p.category))), [products]);
  const q = search.trim().toLowerCase();
  const isCat = cats.some((c) => c.toLowerCase() === q);
  const list = (products ?? []).filter((p) => {
    if (onlyPromo && !promoActive(p, now)) return false;
    if (!q) return true;
    if (isCat) return p.category.toLowerCase() === q;
    return [p.name, p.category, p.brand, ...p.variants.map((v) => v.label)].some((t) => t.toLowerCase().includes(q));
  });

  return (
    <section id="produtos" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
      <div className="flex flex-col gap-2 border-b-4 border-brand-700 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-3xl font-black uppercase tracking-tight text-ink sm:text-4xl">Produtos</h2>
        <p className="text-sm text-slate-500">Escolha a opção, adicione ao orçamento e envie sua lista completa.</p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[15rem_1fr]">
        <aside className="min-w-0 lg:sticky lg:top-36 lg:self-start">
          <p className="mb-3 hidden text-xs font-bold uppercase tracking-widest text-slate-400 lg:block">Departamentos</p>
          <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:gap-0.5 lg:overflow-visible">
            {["Todos", ...cats].map((c) => {
              const active = c === "Todos" ? !q : c.toLowerCase() === q;
              return (
                <li key={c} className="shrink-0">
                  <button
                    onClick={() => setSearch(c === "Todos" ? "" : c)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                      active ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-brand-50 lg:bg-transparent"
                    }`}
                  >
                    <span aria-hidden>{c === "Todos" ? "🏗️" : categoryIcon(c)}</span>
                    {c}
                  </button>
                </li>
              );
            })}
          </ul>
          <label className="mt-4 hidden items-center gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-900 ring-1 ring-amber-200 lg:flex">
            <input type="checkbox" checked={onlyPromo} onChange={(e) => setOnlyPromo(e.target.checked)} className="h-4 w-4 accent-amber-500" />
            🔥 Só ofertas
          </label>
        </aside>

        <div className="min-w-0">
          {q && !isCat && (
            <p className="mb-4 text-sm text-slate-600">
              Resultados para <strong>“{search}”</strong>{" "}
              <button onClick={() => setSearch("")} className="ml-2 text-brand-700 underline">
                limpar
              </button>
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products === null && Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-slate-100" />)}

            {list.map((p) => {
              const low = lowestPrice(p, now);
              const promo = promoActive(p, now);
              const soldOut = totalStock(p) === 0;
              return (
                <button
                  key={p.id}
                  onClick={() => setOpen(p)}
                  className="group animate-fade-up flex gap-4 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-brand-600 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  <div className="relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-100">
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={imageUrl(p.images[0])} alt={p.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-5xl transition group-hover:scale-110" aria-hidden>
                        {categoryIcon(p.category)}
                      </span>
                    )}
                    {promo && <span className="absolute left-0 top-0 rounded-br-lg bg-accent px-2 py-0.5 text-xs font-black text-ink">-{p.promo!.percent}%</span>}
                    {soldOut && <span className="absolute inset-0 grid place-items-center bg-white/80 text-xs font-bold uppercase text-slate-600">Em falta</span>}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">{p.brand && p.brand !== "—" ? p.brand : p.category}</span>
                    <h3 className="font-bold leading-snug text-ink">{p.name}</h3>
                    {p.tag && !promo && <span className="mt-1 w-fit rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-800">{p.tag}</span>}
                    {promo && <span className="mt-1 font-mono text-[11px] tabular-nums text-amber-700">⏱ {timeLeft(p.promo!.endsAt, now)}</span>}
                    <div className="mt-auto flex items-end justify-between pt-2">
                      {low !== null && (
                        <span className="text-xs text-slate-500">
                          a partir de
                          <span className="block text-lg font-extrabold text-ink">{brl(low)}</span>
                        </span>
                      )}
                      <span className="rounded-md bg-brand-700 px-2.5 py-1.5 text-xs font-bold text-white transition group-hover:bg-brand-800">+ Orçar</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {products !== null && list.length === 0 && (
            <div className="rounded-xl bg-slate-50 py-12 text-center text-slate-500">
              Não achou o que procura? Temos muito mais na loja: fale com a gente. 👷
            </div>
          )}
          <p className="mt-6 text-xs text-slate-400">Preços e estoque sujeitos a alteração. Imagens ilustrativas.</p>
        </div>
      </div>

      {open && <ProductModal product={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
