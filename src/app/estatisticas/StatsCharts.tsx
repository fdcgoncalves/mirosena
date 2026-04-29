"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const ACCENT = "#4dd0a8";
const ACCENT_2 = "#6aa9ff";
const WARM = "#ffb86b";

type FreqDatum = { n: number; v: number };

function NumberHeatmap({ data, max }: { data: FreqDatum[]; max: number }) {
  return (
    <div className="grid grid-cols-10 gap-1.5">
      {data.map(({ n, v }) => {
        const t = max ? v / max : 0;
        const bg = `rgba(77, 208, 168, ${0.12 + t * 0.85})`;
        return (
          <div
            key={n}
            className="aspect-square rounded-md flex items-center justify-center text-xs font-medium border border-[var(--border)]"
            style={{ background: bg }}
            title={`Dezena ${n}: ${v} aparições`}
          >
            {String(n).padStart(2, "0")}
          </div>
        );
      })}
    </div>
  );
}

export function StatsCharts({
  freqData,
  overdueData,
  sums,
  evenOdd,
}: {
  freqData: FreqDatum[];
  overdueData: FreqDatum[];
  sums: { sum: number; count: number }[];
  evenOdd: { label: string; count: number }[];
}) {
  const maxFreq = Math.max(...freqData.map((d) => d.v), 1);
  const maxOverdue = Math.max(...overdueData.map((d) => d.v), 1);

  return (
    <div className="grid gap-6">
      <section className="panel p-6">
        <h2 className="font-semibold mb-1">Frequência por dezena</h2>
        <p className="text-xs text-[var(--muted)] mb-4">
          Quantas vezes cada número (1–60) saiu no histórico considerado.
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={freqData}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="n" interval={4} stroke="#9aa3b2" tick={{ fontSize: 11 }} />
              <YAxis stroke="#9aa3b2" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "#0d1220", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                labelFormatter={(l) => `Dezena ${l}`}
                formatter={(v) => [Number(v), "aparições"] as [number, string]}
              />
              <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                {freqData.map((d) => (
                  <Cell
                    key={d.n}
                    fill={d.v === maxFreq ? ACCENT : ACCENT_2}
                    fillOpacity={0.4 + (d.v / maxFreq) * 0.6}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="font-semibold mb-1">Mapa de calor 1–60</h2>
        <p className="text-xs text-[var(--muted)] mb-4">
          Verde mais intenso = dezena mais frequente.
        </p>
        <NumberHeatmap data={freqData} max={maxFreq} />
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <div className="panel p-6">
          <h2 className="font-semibold mb-1">Dezenas atrasadas</h2>
          <p className="text-xs text-[var(--muted)] mb-4">
            Concursos sem aparecer (a partir do mais recente).
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overdueData}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="n" interval={4} stroke="#9aa3b2" tick={{ fontSize: 11 }} />
                <YAxis stroke="#9aa3b2" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#0d1220", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                  labelFormatter={(l) => `Dezena ${l}`}
                  formatter={(v) => [Number(v), "concursos ausente"] as [number, string]}
                />
                <Bar dataKey="v" radius={[4, 4, 0, 0]}>
                  {overdueData.map((d) => (
                    <Cell key={d.n} fill={WARM} fillOpacity={0.3 + (d.v / maxOverdue) * 0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel p-6">
          <h2 className="font-semibold mb-1">Distribuição da soma</h2>
          <p className="text-xs text-[var(--muted)] mb-4">
            Soma das 6 dezenas em cada concurso (agrupado a cada 20).
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sums}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="sum" stroke="#9aa3b2" tick={{ fontSize: 11 }} />
                <YAxis stroke="#9aa3b2" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: "#0d1220", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                  labelFormatter={(l) => `Faixa ${l}`}
                  formatter={(v) => [Number(v), "concursos"] as [number, string]}
                />
                <Bar dataKey="count" fill={ACCENT_2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="panel p-6">
        <h2 className="font-semibold mb-1">Pares vs ímpares</h2>
        <p className="text-xs text-[var(--muted)] mb-4">
          Distribuição de pares/ímpares por concurso.
        </p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={evenOdd}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="label" stroke="#9aa3b2" tick={{ fontSize: 11 }} />
              <YAxis stroke="#9aa3b2" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: "#0d1220", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                formatter={(v) => [Number(v), "concursos"] as [number, string]}
              />
              <Bar dataKey="count" fill={ACCENT} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
