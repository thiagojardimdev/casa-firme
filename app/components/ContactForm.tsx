"use client";

import { FormEvent, useState } from "react";
import { useShop } from "./ShopContext";
import { contactLabel, contactLink } from "@/lib/shop";

export default function ContactForm() {
  const { settings } = useShop();
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState("Orçamento de material");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (nome.trim().length < 2 || msg.trim().length < 5) return setErr("Preencha seu nome e a mensagem.");
    const text = `Olá, Casa Firme! Sou ${nome.trim()}.\n*${tipo}*\n\n${msg.trim()}`;
    window.open(contactLink(settings, text), "_blank", "noopener");
    setErr("");
    setMsg("");
  };

  const input = "w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-white placeholder-brand-200 outline-none transition focus:border-white focus:bg-white/15";

  return (
    <form onSubmit={submit} noValidate className="space-y-3">
      <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" className={input} />
      <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={`${input} [&>option]:text-ink`}>
        <option>Orçamento de material</option>
        <option>Dúvida sobre produto</option>
        <option>Entrega na obra</option>
        <option>Outro assunto</option>
      </select>
      <textarea value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} placeholder="Ex.: Preciso de 20 sacos de cimento e 2 m³ de areia para entregar na quinta." className={`${input} resize-none`} />
      {err && <p className="text-sm text-amber-300">{err}</p>}
      <button className="w-full rounded-lg bg-accent py-3.5 font-black text-ink transition hover:brightness-105">Enviar pelo {contactLabel()}</button>
    </form>
  );
}
