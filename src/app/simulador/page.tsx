import { fetchHistory } from "@/lib/caixa-api";
import { Simulator } from "./Simulator";

export const revalidate = 21600;

export default async function Page() {
  const { draws, source } = await fetchHistory();
  return <Simulator draws={draws} source={source} />;
}
