import type { Product, Variant } from "./types";

let n = 0;
const v = (label: string, price: number, stock: number, specs = ""): Variant => ({ id: `v${++n}`, label, enabled: true, price, stock, specs });

export function seedProducts(): Product[] {
  n = 0;
  const now = new Date();
  const inDays = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();
  const p = (id: string, name: string, category: string, brand: string, description: string, variants: Variant[], extra: Partial<Product> = {}): Product => ({
    id,
    name,
    category,
    brand,
    description,
    variants,
    tag: "",
    images: [],
    visible: true,
    promo: null,
    updatedAt: now.toISOString(),
    ...extra,
  });

  return [
    p("cimento", "Cimento Portland", "Cimento e argamassa", "Várias marcas", "Cimento para concreto, reboco e assentamento.",
      [v("CP II – saco 50 kg", 38.9, 120, "Uso geral\nConcreto, reboco e contrapiso"), v("CP III – saco 50 kg", 39.9, 60, "Maior durabilidade\nFundações e obras úmidas")],
      { tag: "Mais vendido", promo: { percent: 5, endsAt: inDays(4) } }),
    p("argamassa", "Argamassa colante", "Cimento e argamassa", "Várias marcas", "Para assentar pisos e revestimentos.",
      [v("AC-I – saco 20 kg", 14.9, 80, "Áreas internas"), v("AC-II – saco 20 kg", 22.9, 50, "Áreas externas"), v("AC-III – saco 20 kg", 39.9, 30, "Porcelanato e áreas de alto tráfego")]),
    p("areia", "Areia", "Areia, pedra e tijolo", "—", "Areia lavada para concreto e reboco. Entregamos na obra.",
      [v("Média – metro cúbico (m³)", 140, 30, "Entrega na obra"), v("Fina – metro cúbico (m³)", 150, 20, "Ideal para reboco"), v("Saco 20 kg", 6.5, 100)]),
    p("brita", "Brita", "Areia, pedra e tijolo", "—", "Pedra britada para concreto e drenagem.",
      [v("Brita 1 – metro cúbico (m³)", 165, 20, "Entrega na obra"), v("Brita 0 – metro cúbico (m³)", 170, 15)]),
    p("tijolo", "Tijolo cerâmico 8 furos", "Areia, pedra e tijolo", "Cerâmica regional", "Tijolo para alvenaria de vedação.",
      [v("Milheiro (1.000 un.)", 890, 15, "9 × 19 × 29 cm\nEntrega na obra"), v("Unidade", 1.05, 3000)]),
    p("tinta", "Tinta acrílica Coral", "Tintas", "Coral", "Tinta acrílica lavável para paredes internas e externas.",
      [v("Galão 3,6 L – Branco", 89.9, 25, "Rende até 50 m² por demão"), v("Lata 18 L – Branco", 359.9, 12, "Rende até 250 m² por demão"), v("Galão 3,6 L – Cores (preparada na hora)", 109.9, 10)],
      { tag: "Oferta da semana", promo: { percent: 10, endsAt: inDays(6) } }),
    p("massa-corrida", "Massa corrida", "Tintas", "Coral", "Para nivelar e corrigir paredes internas antes da pintura.",
      [v("Galão 3,6 L", 39.9, 20), v("Lata 18 L", 129.9, 8)]),
    p("porcelanato", "Porcelanato acetinado 60×60", "Pisos e revestimentos", "Várias marcas", "Piso de alta resistência para sala, cozinha e varanda.",
      [v("Bege – caixa 1,44 m²", 79.9, 40, "Preço por caixa"), v("Cinza – caixa 1,44 m²", 84.9, 35, "Preço por caixa")], { tag: "Pisos" }),
    p("ceramica", "Piso cerâmico 45×45", "Pisos e revestimentos", "Várias marcas", "Bom custo-benefício para ambientes internos.",
      [v("Caixa 2,05 m²", 49.9, 60, "Preço por caixa")]),
    p("tubo-pvc", "Tubo PVC soldável", "Hidráulica", "Várias marcas", "Para água fria. Barra de 6 metros.",
      [v("20 mm – barra 6 m", 18.9, 50), v("25 mm – barra 6 m", 24.9, 50), v("50 mm – barra 6 m", 49.9, 20)]),
    p("tubo-esgoto", "Tubo PVC esgoto", "Hidráulica", "Várias marcas", "Para esgoto e águas pluviais. Barra de 6 metros.",
      [v("40 mm – barra 6 m", 29.9, 30), v("100 mm – barra 6 m", 79.9, 20)]),
    p("caixa-dagua", "Caixa d'água de polietileno", "Hidráulica", "Várias marcas", "Com tampa, resistente e atóxica.",
      [v("500 litros", 349.9, 6), v("1.000 litros", 489.9, 4)]),
    p("fio", "Fio flexível", "Elétrica", "Várias marcas", "Fio de cobre com isolamento antichama. Rolo de 100 m.",
      [v("1,5 mm² – rolo 100 m", 129.9, 15, "Iluminação"), v("2,5 mm² – rolo 100 m", 199.9, 15, "Tomadas"), v("4 mm² – rolo 100 m", 319.9, 8, "Chuveiro")]),
    p("disjuntor", "Disjuntor DIN", "Elétrica", "Várias marcas", "Proteção para o quadro de distribuição.",
      [v("Monopolar 20 A", 14.9, 40), v("Monopolar 32 A", 15.9, 30), v("Bipolar 40 A", 49.9, 15)]),
    p("lampada", "Lâmpada LED bulbo", "Elétrica", "Várias marcas", "Econômica, luz branca 6.500 K.",
      [v("9 W", 7.9, 100), v("12 W", 9.9, 80), v("Kit 10 un. – 9 W", 69.9, 10)]),
    p("vergalhao", "Vergalhão CA-50", "Ferragens", "Várias marcas", "Barra de 12 metros para estruturas de concreto.",
      [v("5/16\" (8 mm) – barra 12 m", 42.9, 60), v("3/8\" (10 mm) – barra 12 m", 64.9, 40)]),
    p("telha", "Telha de fibrocimento 6 mm", "Telhados", "Várias marcas", "Telha ondulada para coberturas.",
      [v("2,44 × 1,10 m", 59.9, 50), v("1,83 × 1,10 m", 46.9, 40)]),
    p("carrinho", "Carrinho de mão", "Ferramentas", "Várias marcas", "Caçamba reforçada, pneu com câmara.",
      [v("Caçamba metálica 60 L", 229.9, 5)]),
    p("ferramentas", "Ferramentas de pedreiro", "Ferramentas", "Várias marcas", "O básico para a sua obra.",
      [v("Colher de pedreiro 8\"", 24.9, 20), v("Desempenadeira de aço", 34.9, 15), v("Nível de alumínio 40 cm", 39.9, 10), v("Pá de bico", 49.9, 12)]),
  ];
}
