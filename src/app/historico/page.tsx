import { fetchHistory } from "@/lib/caixa-api";
import { BallRow } from "@/components/Ball";
import { SourceBadge } from "@/components/SourceBadge";
import { evenOddCounts, lowHighCounts, sumOf } from "@/lib/stats";

export const revalidate = 21600;

function formatBR(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y}`;
}

export default async function Page() {
  const { draws, source } = await fetchHistory();
  const sorted = [...draws].sort((a, b) => b.concurso - a.concurso).slice(0, 100);

  return (
    <div className="grid gap-6">
      <section className="panel p-6 md:p-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Histórico
            </h1>
            <p className="text-sm text-[var(--muted)]">
              Últimos {sorted.length} concursos (de {draws.length} disponíveis).
            </p>
          </div>
          <SourceBadge source={source} />
        </div>
      </section>

      <section className="panel p-3 md:p-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-[var(--muted)]">
            <tr className="text-left">
              <th className="px-3 py-2 font-medium">Concurso</th>
              <th className="px-3 py-2 font-medium">Data</th>
              <th className="px-3 py-2 font-medium">Dezenas</th>
              <th className="px-3 py-2 font-medium hidden md:table-cell">Soma</th>
              <th className="px-3 py-2 font-medium hidden md:table-cell">P/Í</th>
              <th className="px-3 py-2 font-medium hidden lg:table-cell">↓/↑</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((d) => {
              const eo = evenOddCounts(d.dezenas);
              const lh = lowHighCounts(d.dezenas);
              return (
                <tr key={d.concurso} className="border-t border-[var(--border)]">
                  <td className="px-3 py-3 font-mono">{d.concurso}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{formatBR(d.data)}</td>
                  <td className="px-3 py-3"><BallRow numbers={d.dezenas} size="sm" /></td>
                  <td className="px-3 py-3 hidden md:table-cell tabular-nums">{sumOf(d.dezenas)}</td>
                  <td className="px-3 py-3 hidden md:table-cell">{eo.even}/{eo.odd}</td>
                  <td className="px-3 py-3 hidden lg:table-cell">{lh.low}/{lh.high}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
