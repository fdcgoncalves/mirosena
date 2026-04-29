import type { Draw } from "./types";

export const RANGE = Array.from({ length: 60 }, (_, i) => i + 1);

export function frequencyMap(draws: Draw[]): Record<number, number> {
  const m: Record<number, number> = {};
  for (const n of RANGE) m[n] = 0;
  for (const d of draws) for (const n of d.dezenas) m[n] += 1;
  return m;
}

// Quantos concursos atrás cada dezena saiu pela última vez (a partir do
// concurso mais recente). Quanto maior o valor, mais "atrasada".
export function overdueMap(draws: Draw[]): Record<number, number> {
  const sorted = [...draws].sort((a, b) => b.concurso - a.concurso);
  const m: Record<number, number> = {};
  for (const n of RANGE) m[n] = sorted.length; // pior caso
  for (let i = 0; i < sorted.length; i++) {
    for (const n of sorted[i].dezenas) {
      if (m[n] === sorted.length) m[n] = i;
    }
  }
  return m;
}

export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

export const PRIMES = RANGE.filter(isPrime);

export function sumOf(numbers: number[]): number {
  return numbers.reduce((a, b) => a + b, 0);
}

export function evenOddCounts(numbers: number[]): { even: number; odd: number } {
  let even = 0, odd = 0;
  for (const n of numbers) (n % 2 === 0 ? even++ : odd++);
  return { even, odd };
}

export function lowHighCounts(numbers: number[]): { low: number; high: number } {
  let low = 0, high = 0;
  for (const n of numbers) (n <= 30 ? low++ : high++);
  return { low, high };
}

export function sumDistribution(draws: Draw[]): { sum: number; count: number }[] {
  const buckets: Record<number, number> = {};
  for (const d of draws) {
    const s = sumOf(d.dezenas);
    const bucket = Math.floor(s / 20) * 20;
    buckets[bucket] = (buckets[bucket] ?? 0) + 1;
  }
  return Object.entries(buckets)
    .map(([k, v]) => ({ sum: Number(k), count: v }))
    .sort((a, b) => a.sum - b.sum);
}

export function evenOddDistribution(draws: Draw[]): { label: string; count: number }[] {
  const buckets: Record<string, number> = {};
  for (const d of draws) {
    const { even, odd } = evenOddCounts(d.dezenas);
    const k = `${even}P/${odd}I`;
    buckets[k] = (buckets[k] ?? 0) + 1;
  }
  return Object.entries(buckets).map(([label, count]) => ({ label, count }));
}
