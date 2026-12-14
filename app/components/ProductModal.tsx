"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { activeVariants, brl, categoryIcon, contactLabel, contactLink, finalPrice, imageUrl, promoActive, timeLeft } from "@/lib/shop";
import { useShop } from "./ShopContext";
import { useNow } from "./useNow";

export default function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const now = useNow();
  const { add, setOpen, settings } = useShop();
  const variants = activeVariants(product);
  const first = variants.find((v) => v.stock > 0) ?? variants[0];
  const [vid, setVid] = useState(first?.id);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [added, setAdded] = useState(false);
  const variant = variants.find((v) => v.id === vid);
  const promo = promoActive(product, now);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const price = variant ? finalPrice(product, variant, now) : 0;
  const inStock = !!variant && variant.stock > 0;

  const addToQuote = () => {
    if (!variant) return;
    add({ productId: product.id, name: product.name, label: variant.label, price, qty });
    setAdded(true);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={product.name}>
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl animate-fade-up sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-700">
            {categoryIcon(product.category)} {product.category}
          </span>
          <button onClick={onClose} aria-label="Fechar" className="grid h-9 w-9 place-items-center rounded-full text-xl text-slate-500 hover:bg-slate-100">
            ×
          </button>
        </div>

        <div className="grid gap-6 p-5 md:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="relative grid aspect-square place-items-center overflow-hidden rounded-xl bg-slate-100">
              {product.images.length ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl(product.images[img])} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-8xl" aria-hidden>
                  {categoryIcon(product.category)}
                </span>
              )}
              {promo && <span className="absolute left-3 top-3 rounded-md bg-accent px-2.5 py-1 text-sm font-black text-ink">-{product.promo!.percent}%</span>}
            </div>
            {product.images.length > 1 && (
              <div className="mt-2 flex gap-2 overflow-x-auto">
                {product.images.map((id, k) => (
                  <button key={id} onClick={() => setImg(k)} className={`h-14 w-14 shrink-0 overflow-hidden rounded-md border-2 ${k === img ? "border-brand-700" : "border-transparent opacity-60"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl(id)} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col">
            {product.brand && product.brand !== "—" && <p className="text-sm font-semibold text-brand-700">{product.brand}</p>}
            <h2 className="text-2xl font-black text-ink">{product.name}</h2>
            {product.description && <p className="mt-1 text-sm text-slate-600">{product.description}</p>}

            {promo && (
              <div className="mt-3 flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 ring-1 ring-amber-200">
                <span className="text-sm font-bold text-amber-800">🔥 Oferta acaba em</span>
                <span className="font-mono text-sm font-bold tabular-nums text-ink">{timeLeft(product.promo!.endsAt, now)}</span>
              </div>
            )}

            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400">Opções</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {variants.map((v) => (
                <button
                  key={v.id}
                  onClick={() => (setVid(v.id), setQty(1), setAdded(false))}
                  className={`rounded-lg border-2 px-3 py-2 text-left text-sm transition ${
                    v.id === vid ? "border-brand-700 bg-brand-50 text-brand-900" : "border-slate-200 text-slate-700 hover:border-brand-300"
                  } ${v.stock === 0 ? "opacity-60" : ""}`}
                >
                  <span className="block font-semibold">{v.label}</span>
                  <span className="text-xs">{brl(finalPrice(product, v, now))}</span>
                  {v.stock === 0 && <span className="ml-1 text-xs text-red-500">· em falta</span>}
                </button>
              ))}
            </div>

            {variant?.specs && (
              <ul className="mt-3 space-y-0.5 text-sm text-slate-600">
                {variant.specs
                  .split("\n")
                  .filter(Boolean)
                  .map((s) => (
                    <li key={s}>▸ {s}</li>
                  ))}
              </ul>
            )}

            {variant && (
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <div className="flex items-end justify-between">
                  <div>
                    {promo && <p className="text-sm text-slate-400 line-through">{brl(variant.price)}</p>}
                    <p className="text-3xl font-black text-ink">{brl(price)}</p>
                    <p className={`text-xs font-semibold ${inStock ? "text-emerald-600" : "text-red-500"}`}>
                      {inStock ? (variant.stock <= 5 ? `Restam ${variant.stock}` : "Em estoque") : "Em falta: consulte prazo"}
                    </p>
                  </div>
                  <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                    <button onClick={() => setQty((x) => Math.max(1, x - 1))} className="h-10 w-10 text-lg text-brand-800" aria-label="Diminuir">
                      −
                    </button>
                    <span className="w-10 text-center font-bold tabular-nums">{qty}</span>
                    <button onClick={() => setQty((x) => x + 1)} className="h-10 w-10 text-lg text-brand-800" aria-label="Aumentar">
                      +
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-right text-sm text-slate-600">
                  Subtotal: <strong>{brl(price * qty)}</strong>
                </p>
              </div>
            )}

            <div className="mt-auto space-y-2 pt-5">
              {added ? (
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={onClose} className="rounded-lg border-2 border-brand-700 py-3 text-sm font-bold text-brand-800">
                    Continuar escolhendo
                  </button>
                  <button onClick={() => (onClose(), setOpen(true))} className="rounded-lg bg-brand-700 py-3 text-sm font-bold text-white">
                    Ver orçamento ✓
                  </button>
                </div>
              ) : (
                <button onClick={addToQuote} disabled={!variant} className="w-full rounded-lg bg-accent py-3.5 font-black text-ink shadow-md transition hover:brightness-105 disabled:opacity-50">
                  📋 Adicionar ao orçamento
                </button>
              )}
              <a
                href={contactLink(settings, variant ? `Olá, Casa Firme! Quero ${qty}× ${product.name} – ${variant.label}. Tem disponível?` : `Olá, Casa Firme! Tenho interesse em ${product.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-sm font-semibold text-brand-700 hover:underline"
              >
                ou pergunte direto pelo {contactLabel()} →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
