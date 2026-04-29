"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Draw } from "@/lib/types";
import {
  SavedRecommendation,
  clearAll,
  loadAll,
  removeRecommendation,
} from "@/lib/storage";
import { BallRow } from "@/components/Ball";
import { SourceBadge } from "@/components/SourceBadge";

type Resolved = {
  rec: SavedRecommendation;
  status: "pending" | "resolved";
  draw?: Draw;
  hitsPerGame: number[];
  bestHits: number;
};

function resolve(rec: SavedRecommendation, drawByConcurso: Map<number, Draw>): Resolved {
  const draw = drawByConcurso.get(rec.targetConcurso);
  if (!draw) {
    return { rec, status: "pending", hitsPerGame: [], bestHits: 0 };
  }
  const set = new Set(draw.dezenas);
  const hits = rec.games.map((g) => g.filter((n) => set.has(n)).length);
  return {
    rec,
    status: "resolved",
    draw,
    hitsPerGame: hits,
    bestHits: hits.length ? Math.max(...hits) : 0,
  };
}

function fmtBR(d: string) {
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}

function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function hitChipClass(hits: number) {
  if (hits >= 4) return "!text-[var(--accent)]";
  if (hits >= 3) return "!text-[var(--accent-2)]";
  return "";
}

export function Recomendacoes({
  draws,
  source,
}: {
  draws: Draw[];
  source: "live" | "fallback";
}) {
  const [items, setItems] = useState<SavedRecommendation[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(loadAll());
    setLoaded(true);
  }, []);

  const drawByConcurso = useMemo(() => {
    const m = new Map<number, Draw>();
    for (const d of draws) m.set(d.concurso, d);
    return m;
  }, [draws]);

  const resolved = useMemo(
    () => items.map((r) => resolve(r, drawByConcurso)),
    [items, drawByConcurso],
  );

  const stats = useMemo(() => {
    const total = resolved.length;
    const done = resolved.filter((r) => r.status === "resolved");
    const pending = total - done.length;
    const totalGames = done.reduce((a, r) => a + r.hitsPerGame.length, 0);
    const totalHits = done.reduce(
      (a, r) => a + r.hitsPerGame.reduce((x, y) => x + y, 0),
      0,
    );
    const best = done.reduce((m, r) => Math.max(m, r.bestHits), 0);
    const counts = { 0: 0, 3: 0, 4: 0, 5: 0, 6: 0 } as Record<number, number>;
    for (const r of done) for (const h of r.hitsPerGame) {
      if (h >= 3) counts[h] = (counts[h] ?? 0) + 1;
    }
    const avgHits = totalGames ? totalHits / totalGames : 0;
    return { total, done: done.length, pending, totalGames, totalHits, best, avgHits, counts };
  }, [resolved]);

  function onRemove(id: string) {
    removeRecommendation(id);
    setItems(loadAll());
  }

  function onClearAll() {
    if (!confirm("Apagar todas as recomendações salvas?")) return;
    clearAll();
    setItems([]);
  }

  return (
    <div className="grid gap-6">
      <section className="panel p-6 md:p-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Track record
            </h1>
            <p className="text-sm text-[var(--muted)] max-w-2xl">
              Recomendações salvas no simulador, apontando para um concurso
              futuro. Quando o resultado oficial sair, a página resolve
              automaticamente os acertos por jogo — sem você precisar apostar.
            </p>
          </div>
          <SourceBadge source={source} />
        </div>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Stat label="Salvas" value={stats.total} />
          <Stat label="Pendentes" value={stats.pending} />
          <Stat label="Resolvidas" value={stats.done} />
          <Stat label="Melhor jogo" value={`${stats.best} acerto${stats.best === 1 ? "" : "s"}`} />
        </div>

        {stats.totalGames > 0 && (
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Jogos avaliados" value={stats.totalGames} />
            <Stat label="Acertos médios" value={stats.avgHits.toFixed(2)} />
            <Stat label="Quadras (4)" value={stats.counts[4] ?? 0} />
            <Stat label="Quinas (5) / Senas (6)" value={`${stats.counts[5] ?? 0} / ${stats.counts[6] ?? 0}`} />
          </div>
        )}
      </section>

      {!loaded ? (
        <section className="panel p-6 text-[var(--muted)] text-sm">Carregando…</section>
      ) : resolved.length === 0 ? (
        <section className="panel p-8 text-center">
          <p className="text-[var(--muted)]">Nada salvo ainda.</p>
          <Link href="/simulador" className="btn btn-primary mt-4 inline-flex">
            Ir para o simulador
          </Link>
        </section>
      ) : (
        <section className="grid gap-4">
          <div className="flex justify-end">
            <button onClick={onClearAll} className="btn text-xs">Limpar tudo</button>
          </div>
          {resolved.map((r) => (
            <RecCard key={r.rec.id} item={r} onRemove={onRemove} />
          ))}
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="panel p-3">
      <div className="text-xs text-[var(--muted)]">{label}</div>
      <div className="text-lg font-semibold tabular-nums">{value}</div>
    </div>
  );
}

function RecCard({ item, onRemove }: { item: Resolved; onRemove: (id: string) => void }) {
  const { rec, status, draw, hitsPerGame, bestHits } = item;
  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="chip">
            concurso alvo <strong className="text-foreground ml-1">{rec.targetConcurso}</strong>
          </span>
          <span className="chip">salvo em {fmtDateTime(rec.createdAt)}</span>
          <span className="chip">{rec.games.length} jogo{rec.games.length === 1 ? "" : "s"}</span>
          <span className="chip">{rec.agents.length} agente{rec.agents.length === 1 ? "" : "s"}</span>
          {status === "resolved" ? (
            <span className={`chip ${hitChipClass(bestHits)}`}>
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              resolvido · melhor {bestHits} acerto{bestHits === 1 ? "" : "s"}
            </span>
          ) : (
            <span className="chip">
              <span className="w-2 h-2 rounded-full bg-[var(--warn)]" />
              aguardando concurso {rec.targetConcurso}
            </span>
          )}
        </div>
        <button
          onClick={() => onRemove(rec.id)}
          className="btn text-xs"
          aria-label="Remover"
        >
          Remover
        </button>
      </div>

      {status === "resolved" && draw && (
        <div className="mt-4 panel p-4 bg-[rgba(77,208,168,0.04)]">
          <div className="text-xs text-[var(--muted)] mb-2">
            Resultado oficial · concurso {draw.concurso} · {fmtBR(draw.data)}
          </div>
          <BallRow numbers={draw.dezenas} />
        </div>
      )}

      <div className="mt-4 grid gap-2">
        {rec.games.map((g, i) => {
          const hits = hitsPerGame[i] ?? 0;
          const drawSet = new Set(draw?.dezenas ?? []);
          return (
            <div key={i} className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-[var(--muted)] w-10">#{i + 1}</span>
              <div className="flex gap-2 flex-wrap">
                {g.map((n) => (
                  <span
                    key={n}
                    className={`ball w-9 h-9 text-sm ${
                      status === "resolved" && drawSet.has(n) ? "ball-accent" : ""
                    }`}
                  >
                    {String(n).padStart(2, "0")}
                  </span>
                ))}
              </div>
              <div className="flex-1" />
              {status === "resolved" && (
                <span className={`chip ${hitChipClass(hits)}`}>
                  {hits} acerto{hits === 1 ? "" : "s"}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
