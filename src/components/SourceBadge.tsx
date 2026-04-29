export function SourceBadge({ source }: { source: "live" | "fallback" }) {
  if (source === "live") {
    return (
      <span className="chip">
        <span className="w-2 h-2 rounded-full bg-[var(--accent)]" /> Caixa · ao vivo
      </span>
    );
  }
  return (
    <span className="chip" title="API da Caixa indisponível — usando snapshot de demonstração.">
      <span className="w-2 h-2 rounded-full bg-[var(--warn)]" /> dados de demonstração
    </span>
  );
}
