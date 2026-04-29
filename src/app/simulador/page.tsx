import { fetchHistory } from "@/lib/caixa-api";
import { Simulator } from "./Simulator";

export const revalidate = 21600;

export default async function Page() {
  const { draws, source } = await fetchHistory();
  const latestConcurso = draws.reduce((m, d) => Math.max(m, d.concurso), 0);
  return (
    <Simulator
      draws={draws}
      source={source}
      latestConcurso={latestConcurso}
    />
  );
}
