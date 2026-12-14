"use client";

import { useEffect, useState } from "react";
import { useShop } from "./ShopContext";
import { brl, contactLabel, contactLink } from "@/lib/shop";

export default function QuoteDrawer() {
  const { open, setOpen, items, setQty, remove, clear, total, settings } = useShop();
  const [name, setName] = useState("");
  const [delivery, setDelivery] = useState("Entrega na obra");

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  if (!open) return null;

  const text = [
    `Olá, Casa Firme! ${name.trim() ? `Sou ${name.trim()} e ` : ""}gostaria de um orçamento:`,
    "",
    ...items.map((i) => `• ${i.qty}× ${i.name} – ${i.label} (${brl(i.price)} cada)`),
    "",
    `Total estimado: ${brl(total)}`,
    `Recebimento: ${delivery}`,
  ].join("\n");

  const send = () => {
    window.open(contactLink(settings, text), "_blank", "noopener");
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true" aria-label="Meu orçamento">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-[slide-in_.25s_ease-out]">
        <div className="flex items-center justify-between bg-brand-800 px-6 py-5 text-white">
          <div>
            <h2 className="text-lg font-bold">📋 Meu orçamento</h2>
            <p className="text-xs text-brand-200">Monte sua lista e envie de uma vez</p>
          </div>
          <button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-full text-xl hover:bg-white/10" aria-label="Fechar">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div>
              <p className="text-5xl">🧱</p>
              <p className="mt-4 font-semibold text-ink">Seu orçamento está vazio</p>
              <p className="mt-1 text-sm text-slate-500">Escolha os produtos e toque em “Adicionar ao orçamento”.</p>
              <button onClick={() => setOpen(false)} className="mt-6 rounded-lg bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white">
                Ver produtos
              </button>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.key} className="flex gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{i.name}</p>
                    <p className="text-sm text-slate-500">{i.label}</p>
                    <p className="mt-1 text-sm font-semibold text-brand-800">{brl(i.price * i.qty)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center rounded-lg border border-slate-200">
                      <button onClick={() => setQty(i.key, i.qty - 1)} className="h-8 w-8 text-brand-800" aria-label="Diminuir">
                        −
                      </button>
                      <input
                        value={i.qty}
                        onChange={(e) => setQty(i.key, Number(e.target.value.replace(/\D/g, "")) || 1)}
                        className="w-10 text-center text-sm font-semibold tabular-nums outline-none"
                        inputMode="numeric"
                        aria-label="Quantidade"
                      />
                      <button onClick={() => setQty(i.key, i.qty + 1)} className="h-8 w-8 text-brand-800" aria-label="Aumentar">
                        +
                      </button>
                    </div>
                    <button onClick={() => remove(i.key)} className="text-xs text-slate-400 hover:text-red-500">
                      Remover
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-slate-200 bg-slate-50 px-6 py-5">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome (opcional)" className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-600" />
              <div className="grid grid-cols-2 gap-2">
                {["Entrega na obra", "Retirar na loja"].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDelivery(d)}
                    className={`rounded-lg border-2 py-2 text-sm font-medium transition ${delivery === d ? "border-brand-700 bg-brand-50 text-brand-900" : "border-slate-200 text-slate-600"}`}
                  >
                    {d === "Entrega na obra" ? "🚚 " : "🏬 "}
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex items-end justify-between">
                <span className="text-sm text-slate-500">Total estimado</span>
                <span className="text-2xl font-extrabold text-ink">{brl(total)}</span>
              </div>
              <button onClick={send} className="w-full rounded-lg bg-brand-700 py-3.5 font-bold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-800">
                Enviar orçamento pelo {contactLabel()}
              </button>
              <button onClick={clear} className="w-full text-center text-xs text-slate-400 hover:text-red-500">
                Limpar orçamento
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
