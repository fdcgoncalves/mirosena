"use client";

import type { AgentId } from "./agents";

const KEY = "mirosena.recommendations.v1";

export type SavedRecommendation = {
  id: string;
  createdAt: string; // ISO
  targetConcurso: number;
  knownLatestAtSave: number;
  agents: AgentId[];
  games: number[][]; // cada jogo: 6 dezenas ordenadas
  note?: string;
};

function safeParse(raw: string | null): SavedRecommendation[] {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function loadAll(): SavedRecommendation[] {
  if (typeof window === "undefined") return [];
  return safeParse(window.localStorage.getItem(KEY));
}

export function saveAll(list: SavedRecommendation[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(list));
}

export function addRecommendation(
  input: Omit<SavedRecommendation, "id" | "createdAt">,
): SavedRecommendation {
  const rec: SavedRecommendation = {
    ...input,
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : Math.random().toString(36).slice(2),
    createdAt: new Date().toISOString(),
  };
  const list = loadAll();
  list.unshift(rec);
  saveAll(list);
  return rec;
}

export function removeRecommendation(id: string) {
  saveAll(loadAll().filter((r) => r.id !== id));
}

export function clearAll() {
  saveAll([]);
}
