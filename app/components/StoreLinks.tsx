"use client";

import { useShop } from "./ShopContext";
import { contactLabel, contactLink, formatPhone } from "@/lib/shop";

/** Botão de contato que usa o WhatsApp cadastrado no painel. */
export function ContactButton({ text, className, children }: { text: string; className: string; children?: React.ReactNode }) {
  const { settings } = useShop();
  return (
    <a href={contactLink(settings, text)} target="_blank" rel="noopener noreferrer" className={className}>
      {children ?? `Falar pelo ${contactLabel()}`}
    </a>
  );
}

export function QuoteButton({ className, children }: { className: string; children: React.ReactNode }) {
  const { setOpen } = useShop();
  return (
    <button onClick={() => setOpen(true)} className={className}>
      {children}
    </button>
  );
}

export function ContactInfo() {
  const { settings } = useShop();
  const rows = [
    ["💬", "WhatsApp", settings.whatsapp ? formatPhone(settings.whatsapp) : "A confirmar", settings.whatsapp ? contactLink(settings, "Olá, Casa Firme! Vim pelo site.") : ""],
    ["📍", "Endereço", settings.address, ""],
    ["🕘", "Horário", settings.hours, ""],
  ];
  return (
    <ul className="space-y-4">
      {rows.map(([icon, label, value, href]) => (
        <li key={label}>
          <a href={href || undefined} target="_blank" rel="noopener noreferrer" className={`flex items-start gap-3 ${href ? "hover:underline" : "pointer-events-none"}`}>
            <span className="text-xl">{icon}</span>
            <span>
              <span className="block text-xs uppercase tracking-widest text-brand-200">{label}</span>
              <span className="block font-semibold text-white">{value}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
