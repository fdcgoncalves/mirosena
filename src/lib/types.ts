export type Draw = {
  concurso: number;
  data: string; // ISO yyyy-mm-dd
  dezenas: number[]; // 6 numbers, sorted ascending, 1..60
  acumulou?: boolean;
  valorAcumulado?: number;
  cidade?: string;
};

export type AgentVote = {
  agent: string;
  label: string;
  description: string;
  numbers: number[];
  weights: Record<number, number>; // 1..60 -> weight
};

export type CollectivePrediction = {
  numbers: number[];
  scores: Record<number, number>;
  agents: AgentVote[];
};
