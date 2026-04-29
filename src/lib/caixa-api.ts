import type { Draw } from "./types";
import { FALLBACK_HISTORY } from "./fallback-history";

// Endpoints públicos conhecidos (em ordem de preferência).
const SOURCES = [
  "https://loteriascaixa-api.herokuapp.com/api/megasena",
  "https://loteriascaixa-api.onrender.com/api/megasena",
];

const LATEST_SOURCES = [
  "https://loteriascaixa-api.herokuapp.com/api/megasena/latest",
  "https://loteriascaixa-api.onrender.com/api/megasena/latest",
];

type RawDraw = {
  concurso: number;
  data: string; // dd/mm/yyyy
  dezenas: string[] | number[];
  acumulou?: boolean;
  valorAcumuladoConcurso_0_5?: number;
  valorAcumulado?: number;
  localGanhadores?: { municipio?: string; uf?: string }[];
};

function parseBrDate(s: string): string {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return s;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function normalize(raw: RawDraw): Draw {
  const dezenas = (raw.dezenas as Array<string | number>)
    .map((d) => Number(d))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);
  return {
    concurso: raw.concurso,
    data: /^\d{4}-\d{2}-\d{2}$/.test(raw.data) ? raw.data : parseBrDate(raw.data),
    dezenas,
    acumulou: raw.acumulou,
    valorAcumulado: raw.valorAcumulado ?? raw.valorAcumuladoConcurso_0_5,
  };
}

async function fetchJson<T>(url: string, ms = 6000): Promise<T> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, {
      signal: ctrl.signal,
      next: { revalidate: 60 * 60 * 6 }, // 6h cache
      headers: { Accept: "application/json" },
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as T;
  } finally {
    clearTimeout(t);
  }
}

export async function fetchHistory(): Promise<{ draws: Draw[]; source: "live" | "fallback" }> {
  for (const url of SOURCES) {
    try {
      const data = await fetchJson<RawDraw[]>(url, 8000);
      if (Array.isArray(data) && data.length > 0) {
        const draws = data
          .map(normalize)
          .filter((d) => d.dezenas.length === 6)
          .sort((a, b) => a.concurso - b.concurso);
        return { draws, source: "live" };
      }
    } catch {
      // tenta próximo
    }
  }
  return { draws: [...FALLBACK_HISTORY], source: "fallback" };
}

export async function fetchLatest(): Promise<{ draw: Draw; source: "live" | "fallback" }> {
  for (const url of LATEST_SOURCES) {
    try {
      const data = await fetchJson<RawDraw>(url, 6000);
      if (data && data.concurso) {
        return { draw: normalize(data), source: "live" };
      }
    } catch {
      // tenta próximo
    }
  }
  const last = FALLBACK_HISTORY[FALLBACK_HISTORY.length - 1];
  return { draw: last, source: "fallback" };
}
