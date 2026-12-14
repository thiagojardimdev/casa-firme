"use client";

import { useState } from "react";
import Logo from "./Logo";
import { useShop } from "./ShopContext";
import { CATEGORY_ICONS, contactLabel, contactLink } from "@/lib/shop";

const sections = [
  { id: "produtos", label: "Produtos" },
  { id: "entregas", label: "Entregas" },
  { id: "depoimentos", label: "Clientes" },
  { id: "contato", label: "Contato" },
];

export default function Header() {
  const { count, setOpen, search, setSearch, settings } = useShop();
  const [menu, setMenu] = useState(false);

  const goSearch = (e: React.FormEvent) => {
    e.preventDefault();
    document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-5 sm:px-8">
        <a href="#inicio" aria-label="Casa Firme – início" className="shrink-0">
          <Logo />
        </a>

        <form onSubmit={goSearch} className="relative mx-auto hidden w-full max-w-xl md:block">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="O que você precisa para a sua obra? Ex.: cimento, tinta, tubo…"
            className="w-full rounded-lg border-2 border-brand-100 bg-slate-50 py-3 pl-4 pr-28 text-sm outline-none transition focus:border-brand-600 focus:bg-white"
          />
          <button className="absolute right-1.5 top-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">Buscar</button>
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <a
            href={contactLink(settings, "Olá, Casa Firme! Vim pelo site.")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-right text-xs leading-tight text-slate-500 lg:block"
          >
            Atendimento
            <span className="block text-sm font-bold text-brand-800">{contactLabel()}</span>
          </a>
          <button onClick={() => setOpen(true)} className="relative flex items-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-bold text-ink shadow-md transition hover:brightness-105">
            <span aria-hidden>📋</span>
            <span className="hidden sm:inline">Meu orçamento</span>
            {count > 0 && (
              <span key={count} className="animate-pop grid h-6 min-w-6 place-items-center rounded-full bg-brand-800 px-1.5 text-xs text-white">
                {count}
              </span>
            )}
          </button>
          <button onClick={() => setMenu((v) => !v)} aria-label="Menu" aria-expanded={menu} className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 md:hidden">
            {menu ? "✕" : "☰"}
          </button>
        </div>
      </div>

      <nav className="bg-brand-800 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-5 sm:px-8">
          {Object.entries(CATEGORY_ICONS).map(([c, icon]) => (
            <a
              key={c}
              href="#produtos"
              onClick={() => setSearch(c)}
              className="flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-brand-100 transition hover:bg-brand-900 hover:text-white"
            >
              <span aria-hidden>{icon}</span>
              {c}
            </a>
          ))}
        </div>
      </nav>

      {menu && (
        <div className="border-t border-slate-100 bg-white px-5 pb-5 md:hidden">
          <form onSubmit={(e) => (goSearch(e), setMenu(false))} className="mt-4">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar produto…" className="w-full rounded-lg border-2 border-brand-100 px-4 py-3 text-sm outline-none focus:border-brand-600" />
          </form>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={() => setMenu(false)} className="block rounded-lg bg-brand-50 px-4 py-3 text-center font-medium text-brand-900">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
