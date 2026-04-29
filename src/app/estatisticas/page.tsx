import { fetchHistory } from "@/lib/caixa-api";
import { SourceBadge } from "@/components/SourceBadge";
import { StatsCharts } from "./StatsCharts";
import {
  evenOddDistribution,
  frequencyMap,
  overdueMap,
  sumDistribution,
} from "@/lib/stats";

export const revalidate = 21600;

export default async function Page() {
  const { draws, source } = await fetchHistory();
  const freq = frequencyMap(draws);
  const overdue = overdueMap(draws);
  const sums = sumDistribution(draws);
  const evenOdd = evenOddDistribution(draws);

  const freqData = Object.entries(freq).map(([n, v]) => ({ n: Number(n), v }));
  const overdueData = Object.entries(overdue).map(([n, v]) => ({ n: Number(n), v }));

  return (
    <div className="grid gap-6">
      <section className="panel p-6 md:p-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
              Estatísticas
            </h1>
            <p className="text-sm text-[var(--muted)]">
              Análise sobre {draws.length} concursos.
            </p>
          </div>
          <SourceBadge source={source} />
        </div>
      </section>

      <StatsCharts
        freqData={freqData}
        overdueData={overdueData}
        sums={sums}
        evenOdd={evenOdd}
      />
    </div>
  );
}
