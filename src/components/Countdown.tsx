"use client";

import { useEffect, useState } from "react";

// Próximo sorteio: terças, quintas e sábados às 20h (horário de Brasília).
function nextDraw(now: Date): Date {
  const d = new Date(now.getTime());
  // Lidar com fuso de Brasília (-03:00) usando UTC para evitar surpresas.
  for (let i = 0; i < 14; i++) {
    const candidate = new Date(d.getTime() + i * 24 * 3600 * 1000);
    const dow = candidate.getUTCDay(); // 0=dom..6=sab
    // 23 UTC ≈ 20h Brasília (sem horário de verão atualmente).
    candidate.setUTCHours(23, 0, 0, 0);
    if ([2, 4, 6].includes(dow) && candidate.getTime() > now.getTime()) {
      return candidate;
    }
  }
  return d;
}

export function Countdown() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <span className="text-[var(--muted)]">—</span>;
  const target = nextDraw(now);
  const diff = Math.max(0, target.getTime() - now.getTime());
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff / 3600000) % 24);
  const m = Math.floor((diff / 60000) % 60);
  const s = Math.floor((diff / 1000) % 60);
  return (
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-mono tabular-nums">
        {d}d {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:
        {String(s).padStart(2, "0")}
      </span>
      <span className="text-xs text-[var(--muted)]">
        até {target.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" })}
      </span>
    </div>
  );
}
