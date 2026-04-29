import { fetchHistory } from "@/lib/caixa-api";
import { Recomendacoes } from "./Recomendacoes";

export const revalidate = 21600;

export default async function Page() {
  const { draws, source } = await fetchHistory();
  return <Recomendacoes draws={draws} source={source} />;
}
