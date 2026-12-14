"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import type { Product, Settings, Variant } from "@/lib/types";
import { DEFAULT_SETTINGS, activeVariants, brl, categoryIcon, formatPhone, imageUrl, promoActive, timeLeft, totalStock } from "@/lib/shop";
import { useNow } from "../components/useNow";
import Logo from "../components/Logo";

type Toast = { id: number; text: string; kind: "ok" | "err" };

const inputCls =
  "w-full rounded-lg border border-brand-200 bg-white px-3.5 py-2.5 text-ink placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

export default function AdminPage() {
  const [auth, setAuth] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/auth")
      .then((r) => r.json())
      .then((j) => setAuth(!!j.ok))
      .catch(() => setAuth(false));
  }, []);
  const logout = useCallback(() => setAuth(false), []);

  if (auth === null) return <div className="grid min-h-screen place-items-center text-slate-500">Carregando…</div>;
  return auth ? <Dashboard onLogout={logout} /> : <Login onLogin={() => setAuth(true)} />;
}

/* ───────── Login ───────── */

function Login({ onLogin }: { onLogin: () => void }) {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const r = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ user, password }) });
    setLoading(false);
    if (r.ok) onLogin();
    else setError((await r.json().catch(() => ({}))).error ?? "Não foi possível entrar");
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100 px-5">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-brand-300/30 blur-3xl" />
      <form onSubmit={submit} className="relative w-full max-w-sm animate-fade-up rounded-3xl bg-white p-8 shadow-2xl shadow-brand-700/10 ring-1 ring-brand-100">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-ink">Área da loja</h1>
        <p className="mt-1 text-sm text-slate-500">Entre para gerenciar produtos, preços, estoque, ofertas e dados da loja.</p>
        <label className="mt-6 block">
          <span className="mb-1.5 block text-sm text-slate-700">Usuário</span>
          <input value={user} onChange={(e) => setUser(e.target.value)} autoComplete="username" className={inputCls} autoFocus />
        </label>
        <label className="mt-4 block">
          <span className="mb-1.5 block text-sm text-slate-700">Senha</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" className={inputCls} />
        </label>
        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
        <button disabled={loading} className="mt-6 w-full rounded-xl bg-brand-700 py-3 font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60">
          {loading ? "Entrando…" : "Entrar"}
        </button>
        <Link href="/" className="mt-4 block text-center text-sm text-slate-500 hover:text-brand-700">
          ← Voltar para o site
        </Link>
      </form>
    </main>
  );
}

/* ───────── Dashboard ───────── */

const newVariant = (label = ""): Variant => ({ id: `n${Math.random().toString(36).slice(2, 9)}`, label, enabled: true, price: 0, stock: 0, specs: "" });

const emptyProduct = (): Product => ({
  id: "",
  name: "",
  category: "Cimento e argamassa",
  brand: "",
  description: "",
  tag: "",
  images: [],
  visible: true,
  promo: null,
  updatedAt: "",
  variants: [newVariant()],
});

function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("Todas");
  const [onlyLow, setOnlyLow] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const now = useNow();

  const toast = useCallback((text: string, kind: Toast["kind"] = "ok") => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => {
    fetch("/api/products?all=1", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) return onLogout();
      setProducts(await r.json());
      setLoading(false);
    });
  }, [onLogout]);

  const save = async (p: Product, quiet = false) => {
    const isNew = !p.id;
    const r = await fetch(isNew ? "/api/products" : `/api/products/${p.id}`, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(p),
    });
    if (r.status === 401) {
      onLogout();
      return false;
    }
    if (!r.ok) {
      toast("Erro ao salvar o produto", "err");
      return false;
    }
    const saved: Product = await r.json();
    setProducts((list) => (isNew ? [saved, ...list] : list.map((x) => (x.id === saved.id ? saved : x))));
    if (!quiet) toast(isNew ? "Produto cadastrado!" : "Alterações salvas!");
    return true;
  };

  const remove = async (p: Product) => {
    if (!confirm(`Excluir "${p.name}"? Essa ação não pode ser desfeita.`)) return;
    const r = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
    if (!r.ok) return toast("Erro ao excluir", "err");
    setProducts((l) => l.filter((x) => x.id !== p.id));
    toast("Produto excluído");
  };

  const adjustStock = (p: Product, v: Variant, delta: number) => {
    const next = { ...p, variants: p.variants.map((x) => (x.id === v.id ? { ...x, stock: Math.max(0, x.stock + delta) } : x)) };
    setProducts((l) => l.map((x) => (x.id === p.id ? next : x)));
    save(next, true);
  };

  const toggleVisible = (p: Product) => {
    const next = { ...p, visible: !p.visible };
    setProducts((l) => l.map((x) => (x.id === p.id ? next : x)));
    save(next, true).then((ok) => ok && toast(next.visible ? "Produto visível no site" : "Produto oculto do site"));
  };

  const logout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    onLogout();
  };

  const cats = useMemo(() => ["Todas", ...Array.from(new Set(products.map((p) => p.category)))], [products]);
  const q = query.trim().toLowerCase();
  const list = products.filter(
    (p) =>
      (cat === "Todas" || p.category === cat) &&
      (!q || p.name.toLowerCase().includes(q)) &&
      (!onlyLow || activeVariants(p).some((v) => v.stock <= 3))
  );

  const lowCount = products.reduce((s, p) => s + activeVariants(p).filter((v) => v.stock <= 3).length, 0);
  const stats = [
    { label: "Produtos no site", value: products.filter((p) => p.visible).length, icon: "🛍️" },
    { label: "Unidades em estoque", value: products.reduce((s, p) => s + totalStock(p), 0), icon: "📦" },
    { label: "Estoque baixo / em falta", value: lowCount, icon: "⚠️" },
    { label: "Ofertas ativas", value: products.filter((p) => promoActive(p, now)).length, icon: "💜" },
  ];

  return (
    <div className="min-h-screen bg-brand-50/60">
      <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/90 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full bg-brand-100 px-2.5 py-1 text-xs font-medium text-brand-800 sm:inline">Área da loja</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-brand-50 hover:text-brand-800">
              Ver site ↗
            </a>
            <button onClick={logout} className="rounded-lg px-3 py-2 text-sm text-slate-600 ring-1 ring-brand-200 hover:bg-brand-50">
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">Olá! 👋</h1>
            <p className="mt-1 text-slate-600">Tudo o que você mudar aqui aparece no site na hora.</p>
          </div>
          <button onClick={() => setEditing(emptyProduct())} className="rounded-xl bg-brand-700 px-5 py-3 font-semibold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-600">
            + Novo produto
          </button>
        </div>

        <StoreSettings toast={toast} onLogout={onLogout} />

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-white p-5 ring-1 ring-brand-100">
              <span className="text-2xl">{s.icon}</span>
              <p className="mt-3 text-3xl font-bold text-ink">{loading ? "–" : s.value}</p>
              <p className="text-sm text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="🔍  Buscar produto…" className={`${inputCls} lg:max-w-xs`} />
          <div className="flex gap-2 overflow-x-auto">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${cat === c ? "bg-brand-700 text-white" : "bg-white text-slate-600 ring-1 ring-brand-100 hover:ring-brand-300"}`}
              >
                {c}
              </button>
            ))}
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm text-slate-600 lg:ml-auto">
            <input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} className="h-4 w-4 accent-brand-700" />
            Só estoque baixo
          </label>
        </div>

        <div className="mt-6 space-y-3">
          {loading && Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white ring-1 ring-brand-100" />)}

          {list.map((p) => (
            <div key={p.id} className={`flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-brand-100 transition hover:ring-brand-300 xl:flex-row xl:items-center ${p.visible ? "" : "opacity-60"}`}>
              <div className="flex min-w-0 items-center gap-4 xl:w-80 xl:shrink-0">
                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-50">
                  {p.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imageUrl(p.images[0])} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-3xl">{categoryIcon(p.category)}</span>
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-ink">{p.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-slate-500">{p.category}</span>
                    {p.brand && <span className="text-xs text-slate-400">· {p.brand}</span>}
                    {!p.visible && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] text-slate-600">Oculto</span>}
                    {promoActive(p, now) && (
                      <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-800">
                        -{p.promo!.percent}% · {timeLeft(p.promo!.endsAt, now)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-wrap gap-2">
                {activeVariants(p).map((v) => (
                  <div key={v.id} className={`flex items-center gap-3 rounded-xl px-3 py-2 ${v.stock <= 3 ? "bg-amber-50 ring-1 ring-amber-200" : "bg-brand-50"}`}>
                    <div className="min-w-0">
                      <p className="max-w-[10rem] truncate text-xs text-slate-500" title={v.label}>
                        {v.label}
                      </p>
                      <p className="text-sm font-semibold text-ink">{brl(v.price)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => adjustStock(p, v, -1)} className="grid h-7 w-7 place-items-center rounded-md bg-white text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100" aria-label="Diminuir estoque">
                        −
                      </button>
                      <span className={`w-8 text-center text-sm font-bold tabular-nums ${v.stock === 0 ? "text-red-500" : "text-ink"}`}>{v.stock}</span>
                      <button onClick={() => adjustStock(p, v, 1)} className="grid h-7 w-7 place-items-center rounded-md bg-white text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100" aria-label="Aumentar estoque">
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Switch checked={p.visible} onChange={() => toggleVisible(p)} label="No site" />
                <button onClick={() => setEditing(structuredClone(p))} className="rounded-lg bg-brand-100 px-4 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-200">
                  Editar
                </button>
                <button onClick={() => remove(p)} className="rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-red-50 hover:text-red-500" aria-label="Excluir">
                  🗑
                </button>
              </div>
            </div>
          ))}

          {!loading && list.length === 0 && <p className="py-10 text-center text-slate-500">Nenhum produto encontrado.</p>}
        </div>
      </main>

      {editing && (
        <Editor
          initial={editing}
          categories={cats.filter((c) => c !== "Todas")}
          onClose={() => setEditing(null)}
          onSave={async (p) => (await save(p)) && setEditing(null)}
          toast={toast}
        />
      )}

      <div className="pointer-events-none fixed bottom-5 right-5 z-[80] space-y-2">
        {toasts.map((t) => (
          <div key={t.id} className={`animate-fade-up rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl ${t.kind === "ok" ? "bg-emerald-600" : "bg-red-500"}`}>
            {t.kind === "ok" ? "✓ " : "⚠ "}
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}

function StoreSettings({ toast, onLogout }: { toast: (t: string, k?: Toast["kind"]) => void; onLogout: () => void }) {
  const [s, setS] = useState<Settings>(DEFAULT_SETTINGS);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((j: Settings) => {
        setS(j);
        if (!j.whatsapp) setOpen(true);
      });
  }, []);
  const save = async () => {
    setSaving(true);
    const r = await fetch("/api/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    setSaving(false);
    if (r.status === 401) return onLogout();
    if (!r.ok) return toast("Erro ao salvar os dados da loja", "err");
    setS(await r.json());
    toast("Dados da loja atualizados no site!");
    setOpen(false);
  };
  return (
    <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-brand-100">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between text-left">
        <span>
          <span className="font-semibold text-ink">🏬 Dados da loja</span>
          <span className="block text-sm text-slate-500">
            WhatsApp: {s.whatsapp ? formatPhone(s.whatsapp) : <strong className="text-amber-600">não cadastrado (o site usa o número da demonstração)</strong>} · Horário: {s.hours}
          </span>
        </span>
        <span className="text-brand-700">{open ? "▲" : "Editar ▼"}</span>
      </button>
      {open && (
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="WhatsApp da loja (com DDD)">
            <input value={s.whatsapp} onChange={(e) => setS({ ...s, whatsapp: e.target.value })} className={inputCls} placeholder="33 9 9999-9999" inputMode="tel" />
          </Field>
          <Field label="Endereço">
            <input value={s.address} onChange={(e) => setS({ ...s, address: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Horário de funcionamento">
            <input value={s.hours} onChange={(e) => setS({ ...s, hours: e.target.value })} className={inputCls} placeholder="Seg a Sex 7h–18h · Sáb 7h–12h" />
          </Field>
          <div className="sm:col-span-3 flex justify-end">
            <button onClick={save} disabled={saving} className="rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
              {saving ? "Salvando…" : "Salvar dados da loja"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label?: string }) {
  return (
    <button type="button" onClick={onChange} className="flex items-center gap-2 text-sm text-slate-600" role="switch" aria-checked={checked}>
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-brand-600" : "bg-slate-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-[1.375rem]" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}

/* ───────── Editor ───────── */

async function resizeImage(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.85);
}

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function Editor({
  initial,
  categories,
  onClose,
  onSave,
  toast,
}: {
  initial: Product;
  categories: string[];
  onClose: () => void;
  onSave: (p: Product) => Promise<unknown>;
  toast: (t: string, k?: Toast["kind"]) => void;
}) {
  const [p, setP] = useState<Product>(initial);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newCat, setNewCat] = useState(false);
  const allCats = Array.from(new Set([...categories, "Cimento e argamassa", "Areia, pedra e tijolo", "Tintas", "Pisos e revestimentos", "Hidráulica", "Elétrica", "Ferragens", "Ferramentas", "Telhados"]));

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const setVariant = (id: string, patch: Partial<Variant>) => setP((x) => ({ ...x, variants: x.variants.map((v) => (v.id === id ? { ...v, ...patch } : v)) }));
  const addVariant = () => setP((x) => ({ ...x, variants: [...x.variants, newVariant()] }));
  const removeVariant = (id: string) => setP((x) => ({ ...x, variants: x.variants.filter((v) => v.id !== id) }));

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    const ids: string[] = [];
    for (const f of Array.from(files).slice(0, 8 - p.images.length)) {
      try {
        const dataUrl = await resizeImage(f);
        const r = await fetch("/api/images", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl }) });
        if (!r.ok) throw new Error();
        ids.push((await r.json()).id);
      } catch {
        toast(`Não foi possível enviar ${f.name}`, "err");
      }
    }
    setP((x) => ({ ...x, images: [...x.images, ...ids] }));
    setUploading(false);
    if (ids.length) toast(`${ids.length} foto${ids.length > 1 ? "s" : ""} adicionada${ids.length > 1 ? "s" : ""}`);
  };

  const makeCover = (id: string) => setP((x) => ({ ...x, images: [id, ...x.images.filter((i) => i !== id)] }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!p.name.trim()) return toast("Informe o nome do produto", "err");
    if (!p.variants.length || p.variants.some((v) => !v.label.trim())) return toast("Toda opção precisa de um nome (ex.: Saco 50 kg)", "err");
    if (!p.variants.some((v) => v.enabled)) return toast("Deixe pelo menos uma opção ativa", "err");
    setSaving(true);
    await onSave(p);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-brand-900/40 backdrop-blur-sm" onClick={onClose} />
      <form onSubmit={submit} className="relative flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl animate-[slide-in_.25s_ease-out]">
        <div className="flex items-center justify-between border-b border-brand-100 px-6 py-4">
          <h2 className="text-lg font-bold text-ink">{p.id ? "Editar produto" : "Novo produto"}</h2>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-xl text-slate-400 hover:bg-brand-50 hover:text-ink" aria-label="Fechar">
            ×
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          <section>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-700">Fotos</h3>
            <div className="mt-3 grid grid-cols-4 gap-3">
              {p.images.map((id, k) => (
                <div key={id} className="group relative aspect-square overflow-hidden rounded-xl ring-1 ring-brand-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imageUrl(id)} alt="" className="h-full w-full object-cover" />
                  {k === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-brand-700 px-1.5 py-0.5 text-[10px] font-bold text-white">CAPA</span>}
                  <div className="absolute inset-0 flex items-end justify-center gap-1 bg-black/50 p-1.5 opacity-0 transition group-hover:opacity-100">
                    {k > 0 && (
                      <button type="button" onClick={() => makeCover(id)} className="rounded bg-white/90 px-1.5 py-1 text-[10px] text-ink">
                        Capa
                      </button>
                    )}
                    <button type="button" onClick={() => set("images", p.images.filter((i) => i !== id))} className="rounded bg-red-500 px-1.5 py-1 text-[10px] text-white">
                      Remover
                    </button>
                  </div>
                </div>
              ))}
              {p.images.length < 8 && (
                <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border-2 border-dashed border-brand-200 text-center text-xs text-slate-500 transition hover:border-brand-500 hover:text-brand-700">
                  <span>
                    {uploading ? (
                      "Enviando…"
                    ) : (
                      <>
                        <span className="block text-2xl">＋</span>Adicionar
                      </>
                    )}
                  </span>
                  <input type="file" accept="image/*" multiple className="hidden" disabled={uploading} onChange={(e) => (upload(e.target.files), (e.target.value = ""))} />
                </label>
              )}
            </div>
            <p className="mt-2 text-xs text-slate-500">Até 8 fotos. A primeira é a capa exibida no site.</p>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-700">Informações</h3>
            <Field label="Nome do produto *">
              <input value={p.name} onChange={(e) => set("name", e.target.value)} className={inputCls} placeholder="Ex.: Cimento Portland" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Categoria">
                {newCat ? (
                  <input value={p.category} onChange={(e) => set("category", e.target.value)} className={inputCls} placeholder="Nova categoria" autoFocus />
                ) : (
                  <select value={p.category} onChange={(e) => (e.target.value === "__new" ? (setNewCat(true), set("category", "")) : set("category", e.target.value))} className={inputCls}>
                    {allCats.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                    <option value="__new">+ Nova categoria…</option>
                  </select>
                )}
              </Field>
              <Field label="Marca">
                <input value={p.brand} onChange={(e) => set("brand", e.target.value)} className={inputCls} placeholder="Ex.: Coral, Tigre, Votoran" />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Selo (opcional)">
                <input value={p.tag} onChange={(e) => set("tag", e.target.value)} className={inputCls} placeholder="Ex.: Mais vendido" maxLength={24} />
              </Field>
              <div className="flex items-end pb-2">
                <Switch checked={p.visible} onChange={() => set("visible", !p.visible)} label="Mostrar no site" />
              </div>
            </div>
            <Field label="Descrição">
              <textarea value={p.description} onChange={(e) => set("description", e.target.value)} rows={3} className={`${inputCls} resize-none`} />
            </Field>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-700">Opções, preços e estoque</h3>
              <button type="button" onClick={addVariant} className="rounded-lg bg-brand-100 px-3 py-1.5 text-xs font-semibold text-brand-800 hover:bg-brand-200">
                + Adicionar opção
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500">Ex.: “Saco 50 kg”, “Lata 18 L – Branco”, “25 mm – barra 6 m”, “Metro cúbico (m³)”.</p>
            <div className="mt-3 space-y-3">
              {p.variants.map((v) => (
                <div key={v.id} className={`rounded-2xl p-4 ring-1 transition ${v.enabled ? "bg-brand-50/60 ring-brand-200" : "bg-slate-50 ring-slate-200"}`}>
                  <div className="flex items-center gap-3">
                    <input value={v.label} onChange={(e) => setVariant(v.id, { label: e.target.value })} className={`${inputCls} font-semibold`} placeholder="Nome da opção" />
                    <Switch checked={v.enabled} onChange={() => setVariant(v.id, { enabled: !v.enabled })} />
                    {p.variants.length > 1 && (
                      <button type="button" onClick={() => removeVariant(v.id)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500" aria-label="Remover opção">
                        🗑
                      </button>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Field label="Preço (R$)">
                      <input type="number" min={0} step="0.01" value={v.price || ""} onChange={(e) => setVariant(v.id, { price: Number(e.target.value) })} className={inputCls} />
                    </Field>
                    <Field label="Estoque">
                      <input type="number" min={0} step={1} value={v.stock} onChange={(e) => setVariant(v.id, { stock: Number(e.target.value) })} className={inputCls} />
                    </Field>
                  </div>
                  <div className="mt-3">
                    <Field label="Detalhes (um por linha)">
                      <textarea value={v.specs} onChange={(e) => setVariant(v.id, { specs: e.target.value })} rows={2} className={`${inputCls} resize-none text-sm`} placeholder={"Rende 50 m²\nEntrega na obra"} />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-brand-700">Oferta temporária</h3>
              <Switch checked={!!p.promo} onChange={() => set("promo", p.promo ? null : { percent: 10, endsAt: new Date(Date.now() + 3 * 86400000).toISOString() })} />
            </div>
            {p.promo && (
              <div className="mt-3 grid gap-4 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-200 sm:grid-cols-2">
                <Field label="Desconto (%)">
                  <input type="number" min={1} max={90} value={p.promo.percent} onChange={(e) => set("promo", { ...p.promo!, percent: Number(e.target.value) })} className={inputCls} />
                </Field>
                <Field label="Termina em">
                  <input
                    type="datetime-local"
                    value={toLocalInput(p.promo.endsAt)}
                    onChange={(e) => e.target.value && set("promo", { ...p.promo!, endsAt: new Date(e.target.value).toISOString() })}
                    className={inputCls}
                  />
                </Field>
                <p className="text-xs text-slate-600 sm:col-span-2">O desconto vale para todas as opções. Quando o prazo acaba, o preço volta ao normal sozinho.</p>
              </div>
            )}
          </section>
        </div>

        <div className="flex gap-3 border-t border-brand-100 px-6 py-4">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl py-3 font-semibold text-slate-600 ring-1 ring-brand-200 hover:bg-brand-50">
            Cancelar
          </button>
          <button disabled={saving || uploading} className="flex-[2] rounded-xl bg-brand-700 py-3 font-semibold text-white shadow-lg shadow-brand-700/25 transition hover:bg-brand-600 disabled:opacity-60">
            {saving ? "Salvando…" : p.id ? "Salvar alterações" : "Cadastrar produto"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-slate-600">{label}</span>
      {children}
    </label>
  );
}
