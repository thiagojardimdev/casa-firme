import Link from "next/link";
import Header from "./components/Header";
import Products from "./components/Products";
import ContactForm from "./components/ContactForm";
import QuoteDrawer from "./components/QuoteDrawer";
import Logo from "./components/Logo";
import { ShopProvider } from "./components/ShopContext";
import { ContactButton, ContactInfo, QuoteButton } from "./components/StoreLinks";
import { DEMO } from "@/lib/shop";

const tiles = [
  ["🧱", "Cimento e argamassa", "Básico da obra"],
  ["🎨", "Tintas", "Látex, esmalte e massa"],
  ["🔲", "Pisos e revestimentos", "Porcelanatos e cerâmicas"],
  ["🚰", "Hidráulica", "Tubos, conexões e caixas"],
];

const steps = [
  ["1", "Escolha", "Navegue pelos produtos e escolha as opções."],
  ["2", "Monte a lista", "Adicione tudo ao seu orçamento, com as quantidades."],
  ["3", "Envie", "Mande a lista inteira com um toque e receba o valor final."],
  ["4", "Receba", "Entregamos na sua obra ou você retira na loja."],
];

const reviews = [
  ["Cliente Exemplo 1", "Fiz o orçamento da laje toda pelo site e no mesmo dia o material estava na obra."],
  ["Cliente Exemplo 2", "Ajudaram a escolher a cor da tinta e calcularam quantas latas eu precisava. Atendimento nota 10."],
  ["Cliente Exemplo 3", "Preço bom, entrega no horário combinado e o piso chegou sem nenhuma quebra."],
];

export default function Home() {
  return (
    <ShopProvider>
      <Header />
      <main id="inicio" className="flex-1">
        {/* BANNER */}
        <section className="bricks relative overflow-hidden bg-brand-800 text-white">
          <div className="pointer-events-none absolute -right-20 top-0 h-full w-1/2 skew-x-[-12deg] bg-brand-700/60" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:py-24">
            <div className="animate-fade-up">
              <p className="inline-block rounded bg-accent px-2.5 py-1 text-xs font-black uppercase tracking-widest text-ink">Loja fictícia · demonstração</p>
              <h1 className="mt-5 text-4xl font-black uppercase leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Construir bem
                <br />
                começa aqui.
              </h1>
              <p className="mt-5 max-w-lg text-lg text-brand-100">
                Materiais de construção, tintas e pisos para a sua obra. Monte o orçamento pelo site e receba o material na porta.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#produtos" className="rounded-lg bg-accent px-7 py-4 text-center font-black uppercase tracking-wide text-ink shadow-lg transition hover:brightness-105">
                  Montar orçamento
                </a>
                <ContactButton text="Olá, Casa Firme! Vim pelo site." className="rounded-lg border-2 border-white/40 px-7 py-4 text-center font-bold transition hover:bg-white/10" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 self-center">
              {tiles.map(([icon, title, sub], i) => (
                <a
                  key={title}
                  href="#produtos"
                  className="animate-fade-up group rounded-xl bg-white p-5 text-ink shadow-xl transition hover:-translate-y-1"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <span className="text-4xl transition group-hover:scale-110 inline-block">{icon}</span>
                  <p className="mt-3 font-black leading-tight">{title}</p>
                  <p className="text-xs text-slate-500">{sub}</p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* FAIXA DE BENEFÍCIOS */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-slate-200 px-5 sm:px-8 lg:grid-cols-4 lg:divide-x">
            {[
              ["🚚", "Entrega na obra", "Cidade e região"],
              ["🎨", "Tintas de primeira linha", "Cores preparadas na hora"],
              ["💳", "Facilidade no pagamento", "Pix, cartão e mais"],
              ["👷", "Atendimento de quem entende", "Ajuda no cálculo do material"],
            ].map(([icon, t, s]) => (
              <div key={t} className="flex items-center gap-3 py-5 lg:px-6">
                <span className="text-3xl">{icon}</span>
                <span>
                  <span className="block text-sm font-bold text-ink">{t}</span>
                  <span className="block text-xs text-slate-500">{s}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <Products />

        {/* COMO FUNCIONA / ENTREGAS */}
        <section id="entregas" className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col gap-2 border-b-4 border-brand-700 pb-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="text-3xl font-black uppercase tracking-tight text-ink sm:text-4xl">Como funciona</h2>
              <QuoteButton className="text-sm font-bold text-brand-700 hover:underline">Abrir meu orçamento →</QuoteButton>
            </div>
            <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([n, t, s]) => (
                <li key={n} className="relative rounded-xl bg-white p-6 shadow-sm">
                  <span className="absolute -top-4 left-6 grid h-9 w-9 place-items-center rounded-lg bg-brand-700 text-lg font-black text-white">{n}</span>
                  <h3 className="mt-3 text-lg font-black text-ink">{t}</h3>
                  <p className="mt-1 text-sm text-slate-600">{s}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl bg-brand-700 p-6 text-white sm:flex-row">
              <p className="text-lg font-bold">🚚 Entregamos areia, brita, cimento e tijolo direto na sua obra.</p>
              <ContactButton text="Olá, Casa Firme! Quero saber sobre entrega na obra." className="shrink-0 rounded-lg bg-accent px-5 py-3 font-black text-ink">
                Consultar entrega
              </ContactButton>
            </div>
          </div>
        </section>

        {/* DEPOIMENTOS */}
        <section id="depoimentos" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <div className="flex flex-col gap-2 border-b-4 border-brand-700 pb-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-3xl font-black uppercase tracking-tight text-ink sm:text-4xl">Quem constrói com a gente</h2>
            <p className="text-xs text-slate-400">Depoimentos fictícios, criados para a demonstração.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {reviews.map(([n, t]) => (
              <figure key={n} className="rounded-xl border-l-4 border-accent bg-slate-50 p-6">
                <p className="text-accent">★★★★★</p>
                <blockquote className="mt-2 text-slate-700">“{t}”</blockquote>
                <figcaption className="mt-4 text-sm font-bold text-ink">
                  {n} <span className="font-normal text-slate-500">· cliente fictício</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* CONTATO */}
        <section id="contato" className="bricks bg-brand-900 py-20 text-white">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-3">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tight">Fale com a Casa Firme</h2>
              <p className="mt-3 text-brand-200">Mande a lista da sua obra que a gente calcula e passa o melhor preço.</p>
              <div className="mt-8">
                <ContactInfo />
              </div>
            </div>
            <div className="rounded-xl bg-white/5 p-6 ring-1 ring-white/10">
              <ContactForm />
            </div>
            <div className="relative flex min-h-72 flex-col items-center justify-center gap-3 overflow-hidden rounded-xl bg-brand-800 px-6 text-center ring-1 ring-white/10">
              <svg viewBox="0 0 300 300" className="absolute inset-0 h-full w-full text-white/10" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <path d="M-10 90 H310 M-10 210 H310 M100 -10 V310 M220 -10 V310" stroke="currentColor" strokeWidth="12" fill="none" />
              </svg>
              <span className="relative text-4xl" aria-hidden="true">📍</span>
              <p className="relative text-lg font-black uppercase tracking-tight">Mapa ilustrativo</p>
              <p className="relative max-w-xs text-sm text-brand-200">A loja é fictícia. Num site de verdade, aqui entra o mapa do Google com o endereço.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-sm text-slate-500 sm:flex-row sm:px-8">
          <Logo />
          <p className="text-center">
            Casa Firme é uma loja fictícia, criada para demonstração. Produtos, preços e endereço são exemplos. Site por{" "}
            <a href={DEMO.site} className="font-semibold text-brand-700 hover:underline">
              {DEMO.autor}
            </a>
            .
          </p>
          <Link href="/admin" className="text-xs text-slate-400 hover:text-brand-700">
            Área da loja
          </Link>
        </div>
      </footer>
      <QuoteDrawer />
    </ShopProvider>
  );
}
