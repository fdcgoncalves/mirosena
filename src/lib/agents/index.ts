import type { AgentVote, Draw } from "../types";
import { RANGE, frequencyMap, overdueMap, PRIMES } from "../stats";

function pickWeighted(weights: Record<number, number>, k = 6, rng = Math.random): number[] {
  const pool = RANGE.map((n) => ({ n, w: Math.max(0, weights[n] ?? 0) + 1e-9 }));
  const picked: number[] = [];
  for (let i = 0; i < k; i++) {
    const total = pool.reduce((a, b) => a + b.w, 0);
    let r = rng() * total;
    let idx = 0;
    for (let j = 0; j < pool.length; j++) {
      r -= pool[j].w;
      if (r <= 0) { idx = j; break; }
    }
    picked.push(pool[idx].n);
    pool.splice(idx, 1);
  }
  return picked.sort((a, b) => a - b);
}

function normalize(weights: Record<number, number>): Record<number, number> {
  const max = Math.max(...Object.values(weights), 1);
  const out: Record<number, number> = {};
  for (const n of RANGE) out[n] = (weights[n] ?? 0) / max;
  return out;
}

export function frequencyFish(draws: Draw[], rng = Math.random): AgentVote {
  const freq = frequencyMap(draws);
  const weights: Record<number, number> = {};
  for (const n of RANGE) weights[n] = (freq[n] ?? 0) ** 1.5;
  const numbers = pickWeighted(weights, 6, rng);
  return {
    agent: "frequency",
    label: "FrequencyFish",
    description: "Privilegia dezenas que mais saíram historicamente.",
    numbers,
    weights: normalize(weights),
  };
}

export function overdueFish(draws: Draw[], rng = Math.random): AgentVote {
  const overdue = overdueMap(draws);
  const weights: Record<number, number> = {};
  for (const n of RANGE) weights[n] = (overdue[n] ?? 0) ** 1.4 + 1;
  const numbers = pickWeighted(weights, 6, rng);
  return {
    agent: "overdue",
    label: "OverdueFish",
    description: "Aposta nas dezenas mais atrasadas (não saem há mais tempo).",
    numbers,
    weights: normalize(weights),
  };
}

export function randomFish(_draws: Draw[], rng = Math.random): AgentVote {
  const weights: Record<number, number> = {};
  for (const n of RANGE) weights[n] = 1;
  const numbers = pickWeighted(weights, 6, rng);
  return {
    agent: "random",
    label: "RandomFish",
    description: "Distribuição uniforme — baseline estatístico.",
    numbers,
    weights: normalize(weights),
  };
}

export function primeFish(_draws: Draw[], rng = Math.random): AgentVote {
  const weights: Record<number, number> = {};
  for (const n of RANGE) weights[n] = PRIMES.includes(n) ? 4 : 1;
  const numbers = pickWeighted(weights, 6, rng);
  return {
    agent: "prime",
    label: "PrimeFish",
    description: "Viés para números primos.",
    numbers,
    weights: normalize(weights),
  };
}

export function balanceFish(_draws: Draw[], rng = Math.random): AgentVote {
  // 3 baixas (1-30) e 3 altas (31-60); dentro dessas, equilibrar par/ímpar.
  const lowOdd = RANGE.filter((n) => n <= 30 && n % 2 === 1);
  const lowEven = RANGE.filter((n) => n <= 30 && n % 2 === 0);
  const highOdd = RANGE.filter((n) => n > 30 && n % 2 === 1);
  const highEven = RANGE.filter((n) => n > 30 && n % 2 === 0);
  const sample = (arr: number[], k: number) => {
    const c = [...arr];
    const out: number[] = [];
    for (let i = 0; i < k && c.length; i++) {
      const idx = Math.floor(rng() * c.length);
      out.push(c.splice(idx, 1)[0]);
    }
    return out;
  };
  const numbers = [
    ...sample(lowOdd, 2),
    ...sample(lowEven, 1),
    ...sample(highOdd, 1),
    ...sample(highEven, 2),
  ].sort((a, b) => a - b);
  const weights: Record<number, number> = {};
  for (const n of RANGE) weights[n] = numbers.includes(n) ? 1 : 0.2;
  return {
    agent: "balance",
    label: "BalanceFish",
    description: "Força equilíbrio entre baixas/altas e pares/ímpares.",
    numbers,
    weights: normalize(weights),
  };
}

export function hotStreakFish(draws: Draw[], rng = Math.random): AgentVote {
  const recent = [...draws].sort((a, b) => b.concurso - a.concurso).slice(0, 10);
  const freq = frequencyMap(recent);
  const weights: Record<number, number> = {};
  for (const n of RANGE) weights[n] = (freq[n] ?? 0) * 3 + 1;
  const numbers = pickWeighted(weights, 6, rng);
  return {
    agent: "hot",
    label: "HotStreakFish",
    description: "Foca dezenas dos 10 últimos concursos.",
    numbers,
    weights: normalize(weights),
  };
}

export const ALL_AGENTS = [
  { id: "frequency", run: frequencyFish, label: "FrequencyFish" },
  { id: "overdue", run: overdueFish, label: "OverdueFish" },
  { id: "random", run: randomFish, label: "RandomFish" },
  { id: "prime", run: primeFish, label: "PrimeFish" },
  { id: "balance", run: balanceFish, label: "BalanceFish" },
  { id: "hot", run: hotStreakFish, label: "HotStreakFish" },
] as const;

export type AgentId = (typeof ALL_AGENTS)[number]["id"];

export function aggregate(votes: AgentVote[]): { numbers: number[]; scores: Record<number, number> } {
  const scores: Record<number, number> = {};
  for (const n of RANGE) scores[n] = 0;
  for (const v of votes) {
    for (const n of v.numbers) scores[n] += 1;
    for (const n of RANGE) scores[n] += (v.weights[n] ?? 0) * 0.3;
  }
  const numbers = RANGE
    .map((n) => ({ n, s: scores[n] }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 6)
    .map((x) => x.n)
    .sort((a, b) => a - b);
  return { numbers, scores };
}

export function runAgents(
  draws: Draw[],
  enabled: AgentId[] = ALL_AGENTS.map((a) => a.id),
  rng: () => number = Math.random,
): { votes: import("../types").AgentVote[]; numbers: number[]; scores: Record<number, number> } {
  const set = new Set<string>(enabled);
  const votes = ALL_AGENTS.filter((a) => set.has(a.id)).map((a) => a.run(draws, rng));
  const { numbers, scores } = aggregate(votes);
  return { votes, numbers, scores };
}
