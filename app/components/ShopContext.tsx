"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Settings } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/shop";

export type QuoteItem = { key: string; productId: string; name: string; label: string; price: number; qty: number };

type Ctx = {
  settings: Settings;
  items: QuoteItem[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: Omit<QuoteItem, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  search: string;
  setSearch: (v: string) => void;
};

const ShopCtx = createContext<Ctx | null>(null);
const STORAGE = "casafirme-orcamento";

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => {});
    // Lê o orçamento salvo depois da hidratação (localStorage só existe no navegador).
    Promise.resolve().then(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE) || "[]");
        if (Array.isArray(saved)) setItems(saved);
      } catch {}
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE, JSON.stringify(items));
  }, [items, loaded]);

  const add = useCallback((item: Omit<QuoteItem, "key">) => {
    const key = `${item.productId}:${item.label}`;
    setItems((list) => {
      const found = list.find((i) => i.key === key);
      if (found) return list.map((i) => (i.key === key ? { ...i, qty: i.qty + item.qty, price: item.price } : i));
      return [...list, { ...item, key }];
    });
  }, []);
  const setQty = useCallback((key: string, qty: number) => setItems((l) => l.map((i) => (i.key === key ? { ...i, qty: Math.max(1, qty) } : i))), []);
  const remove = useCallback((key: string) => setItems((l) => l.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      settings,
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      total: items.reduce((s, i) => s + i.qty * i.price, 0),
      open,
      setOpen,
      add,
      setQty,
      remove,
      clear,
      search,
      setSearch,
    }),
    [settings, items, open, add, setQty, remove, clear, search]
  );
  return <ShopCtx.Provider value={value}>{children}</ShopCtx.Provider>;
}

export function useShop() {
  const c = useContext(ShopCtx);
  if (!c) throw new Error("useShop fora do ShopProvider");
  return c;
}
