"use client";

import { useEffect, useState } from "react";

/** Relógio que atualiza a cada `ms` (para contagens regressivas de promoções). */
export function useNow(ms = 1000) {
  // Começa em 0 para não usar o relógio durante a pré-renderização no servidor.
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
