/** Logo da loja fictícia: casa com telhado + tijolos. */
export function LogoMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect width="48" height="48" rx="10" fill="#1d4ed8" />
      <path d="M8 23 24 10l16 13" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="13" y="25" width="10" height="5" rx="1" fill="#fff" />
      <rect x="25" y="25" width="10" height="5" rx="1" fill="#fff" />
      <rect x="13" y="32" width="5" height="5" rx="1" fill="#93c5fd" />
      <rect x="20" y="32" width="10" height="5" rx="1" fill="#fff" />
      <rect x="32" y="32" width="3" height="5" rx="1" fill="#93c5fd" />
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className={`block text-2xl font-black uppercase tracking-tight ${light ? "text-white" : "text-brand-800"}`}>Casa Firme</span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${light ? "text-brand-200" : "text-slate-500"}`}>
          Materiais de construção
        </span>
      </span>
    </span>
  );
}
