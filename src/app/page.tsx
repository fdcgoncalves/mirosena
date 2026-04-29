import Link from "next/link";
import { fetchHistory, fetchLatest } from "@/lib/caixa-api";
import { runAgents } from "@/lib/agents";
import { BallRow } from "@/components/Ball";
import { Countdown } from "@/components/Countdown";
import { SourceBadge } from "@/components/SourceBadge";
import { frequencyMap, overdueMap } from "@/lib/stats";

export const revalidate = 21600; // 6h

function formatBR(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

export default async function Home() {
  const [{ draw: latest, source: latestSource }, { draws, source: histSource }] =
    await Promise.all([fetchLatest(), fetchHistory()]);

  const source = latestSource === "live" || histSource === "live" ? "live" : "fallback";
  const { numbers: prediction, votes } = runAgents(draws);

  const freq = frequencyMap(draws);
  const overdue = overdueMap(draws);
  const top5Hot = Object.entries(freq)
    .map(([n, v]) => ({ n: Number(n), v }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 5);
  const top5Cold = Object.entries(overdue)
    .map(([n, v]) => ({ n: Number(n), v }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 5);

  return (
    <div className="grid gap-6">
      <section className="panel p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
            Painel <span className="text-[var(--accent)]">mirosena</span>
          </h1>
          <SourceBadge source={source} />
        </div>
        <p className="text-[var(--muted)] max-w-2xl">
          Um cardume de agentes — cada um com uma estratégia diferente — vota em 6
          dezenas. A predição coletiva combina os votos e produz um palpite para
          o próximo concurso. <em>Entretenimento, não conselho financeiro.</em>
        </p>

        <div className="grid md:grid-cols-2 gap-4 mt-6">
          <div className="panel p-5">
            <div className="text-xs uppercase tracking-wider text-[var(--muted)]">
              Próximo sorteio
            </div>
            <div className="mt-2"><Countdown /></div>
          </div>
          <div className="panel p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-wider text-[var(--muted)]">
                Concurso {latest.concurso} · {formatBR(latest.data)}
              </div>
              {latest.acumulou !== undefined && (
                <span className="chip">{latest.acumulou ? "acumulou" : "premiado"}</span>
              )}
            </div>
            <div className="mt-3"><BallRow numbers={latest.dezenas} /></div>
          </div>
        </div>
      </section>

      <section className="panel p-6 md:p-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-semibold">Predição coletiva</h2>
            <p className="text-sm text-[var(--muted)]">
              Agregação de {votes.length} agentes ativos sobre {draws.length} concursos.
            </p>
          </div>
          <Link href="/simulador" className="btn btn-primary">Personalizar no simulador</Link>
        </div>
        <div className="mt-5">
          <BallRow numbers={prediction} variant="accent" size="lg" />
        </div>

        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {votes.map((v) => (
            <div key={v.agent} className="panel p-4">
              <div className="flex items-center justify-between">
                <div className="font-medium">{v.label}</div>
                <span className="chip">agente</span>
              </div>
              <p className="text-xs text-[var(--muted)] mt-1">{v.description}</p>
              <div className="mt-3"><BallRow numbers={v.numbers} size="sm" /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-2 gap-4">
        <div className="panel p-6">
          <h3 className="font-semibold">Top 5 quentes (mais frequentes)</h3>
          <p className="text-xs text-[var(--muted)] mb-3">Acumulado em todo o histórico.</p>
          <ul className="space-y-2">
            {top5Hot.map(({ n, v }) => (
              <li key={n} className="flex items-center gap-3">
                <span className="ball ball-accent w-9 h-9 text-sm">{String(n).padStart(2, "0")}</span>
                <span className="text-sm flex-1">saiu {v} vez{v === 1 ? "" : "es"}</span>
                <span className="text-xs text-[var(--muted)]">{((v / draws.length) * 100).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="panel p-6">
          <h3 className="font-semibold">Top 5 frias (mais atrasadas)</h3>
          <p className="text-xs text-[var(--muted)] mb-3">Concursos sem aparecer.</p>
          <ul className="space-y-2">
            {top5Cold.map(({ n, v }) => (
              <li key={n} className="flex items-center gap-3">
                <span className="ball ball-warm w-9 h-9 text-sm">{String(n).padStart(2, "0")}</span>
                <span className="text-sm flex-1">{v} concurso{v === 1 ? "" : "s"} ausente</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
