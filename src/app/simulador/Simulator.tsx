"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Draw } from "@/lib/types";
import { ALL_AGENTS, AgentId, runAgents } from "@/lib/agents";
import { BallRow } from "@/components/Ball";
import { SourceBadge } from "@/components/SourceBadge";
import { evenOddCounts, lowHighCounts, sumOf } from "@/lib/stats";
import { addRecommendation } from "@/lib/storage";

type Game = { id: number; numbers: number[]; agents: AgentId[] };

export function Simulator({
  draws,
  source,
  latestConcurso,
}: {
  draws: Draw[];
  source: "live" | "fallback";
  latestConcurso: number;
}) {
  const targetConcurso = latestConcurso + 1;
  const [savedId, setSavedId] = useState<string | null>(null);
  const [enabled, setEnabled] = useState<Set<AgentId>>(
    new Set(ALL_AGENTS.map((a) => a.id)),
  );
  const [count, setCount] = useState(5);
  const [games, setGames] = useState<Game[]>([]);
  const [seed, setSeed] = useState(0);

  function toggle(id: AgentId) {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  const enabledList = useMemo(() => Array.from(enabled) as AgentId[], [enabled]);

  function generate() {
    const out: Game[] = [];
    for (let i = 0; i < count; i++) {
      const { numbers } = runAgents(draws, enabledList);
      out.push({ id: Date.now() + i, numbers, agents: enabledList });
    }
    setGames(out);
    setSeed((s) => s + 1);
    setSavedId(null);
  }

  function saveRecommendation() {
    if (!games.length) return;
    const rec = addRecommendation({
      targetConcurso,
      knownLatestAtSave: latestConcurso,
      agents: enabledList,
      games: games.map((g) => g.numbers),
    });
    setSavedId(rec.id);
  }

  const backtest = useMemo(() => {
    if (!games.length || draws.length < 6) return null;
    const last = [...draws].sort((a, b) => b.concurso - a.concurso)[0];
    const set = new Set(last.dezenas);
    return games.map((g) => {
      const hits = g.numbers.filter((n) => set.has(n)).length;
      return { id: g.id, hits };
    });
  }, [games, draws]);

  return (
    <div className="grid gap-6">
      <section className="panel p-6 md:p-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Simulador <span className="text-[var(--accent)]">multi-agente</span>
            </h1>
            <p className="text-sm text-[var(--muted)] max-w-2xl">
              Escolha quais agentes participam do cardume e gere múltiplos jogos.
              Cada jogo é uma agregação dos votos. Histórico carregado: {draws.length} concursos.
            </p>
          </div>
          <SourceBadge source={source} />
        </div>

        <div className="mt-6 grid lg:grid-cols-3 gap-3">
          {ALL_AGENTS.map((a) => {
            const active = enabled.has(a.id);
            return (
              <button
                key={a.id}
                onClick={() => toggle(a.id)}
                className={`text-left panel p-4 transition-all ${active ? "ring-1 ring-[var(--accent)]/60" : "opacity-60 hover:opacity-100"}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{a.label}</span>
                  <span className={`chip ${active ? "!text-[var(--accent)]" : ""}`}>
                    {active ? "ativo" : "inativo"}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] mt-1">
                  {agentBlurb(a.id)}
                </p>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label className="text-sm text-[var(--muted)]">Quantos jogos:</label>
          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
            className="bg-[rgba(255,255,255,0.04)] border border-[var(--border)] rounded-lg px-3 py-1.5 w-20"
          />
          <button
            onClick={generate}
            disabled={enabledList.length === 0}
            className="btn btn-primary disabled:opacity-50"
          >
            Gerar jogos
          </button>
          {seed > 0 && (
            <span className="text-xs text-[var(--muted)]">geração #{seed}</span>
          )}
        </div>
      </section>

      {games.length > 0 && (
        <section className="panel p-6 md:p-8">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-xl font-semibold">Jogos gerados</h2>
              <p className="text-xs text-[var(--muted)] mt-1">
                Mire no concurso <span className="text-[var(--accent)]">{targetConcurso}</span>.
                Salve para confrontar com o resultado oficial depois — sem precisar apostar.
              </p>
            </div>
            <div className="flex gap-2 items-center">
              {savedId ? (
                <>
                  <span className="chip">
                    <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
                    salvo
                  </span>
                  <Link href="/recomendacoes" className="btn">Ver track record</Link>
                </>
              ) : (
                <button onClick={saveRecommendation} className="btn btn-primary">
                  Salvar recomendação
                </button>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-3 mt-3">
            <h2 className="sr-only">Jogos</h2>
            {backtest && (
              <span className="chip">
                Backtest no concurso mais recente · melhor:{" "}
                {Math.max(...backtest.map((b) => b.hits))} acerto(s)
              </span>
            )}
          </div>
          <div className="mt-4 grid gap-3">
            {games.map((g, i) => {
              const hits = backtest?.[i]?.hits ?? 0;
              const eo = evenOddCounts(g.numbers);
              const lh = lowHighCounts(g.numbers);
              return (
                <div key={g.id} className="panel p-4 flex flex-wrap items-center gap-4">
                  <span className="text-xs text-[var(--muted)] w-10">#{i + 1}</span>
                  <BallRow numbers={g.numbers} variant="accent" size="sm" />
                  <div className="flex-1" />
                  <div className="flex gap-2 flex-wrap">
                    <span className="chip">soma {sumOf(g.numbers)}</span>
                    <span className="chip">{eo.even}P/{eo.odd}I</span>
                    <span className="chip">{lh.low}↓/{lh.high}↑</span>
                    <span className={`chip ${hits >= 4 ? "!text-[var(--accent)]" : ""}`}>
                      {hits} acerto{hits === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function agentBlurb(id: AgentId): string {
  switch (id) {
    case "frequency": return "Privilegia dezenas que mais saíram historicamente.";
    case "overdue": return "Aposta nas dezenas mais atrasadas (ausentes há mais tempo).";
    case "random": return "Distribuição uniforme — baseline estatístico.";
    case "prime": return "Viés para números primos.";
    case "balance": return "Equilíbrio entre baixas/altas e pares/ímpares.";
    case "hot": return "Foca dezenas dos 10 últimos concursos.";
  }
}
