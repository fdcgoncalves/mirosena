type Props = { n: number; variant?: "default" | "accent" | "warm"; size?: "sm" | "md" | "lg" };

export function Ball({ n, variant = "default", size = "md" }: Props) {
  const sizeCls = size === "sm" ? "w-8 h-8 text-sm" : size === "lg" ? "w-12 h-12 text-lg" : "w-10 h-10";
  const variantCls =
    variant === "accent" ? "ball-accent" : variant === "warm" ? "ball-warm" : "";
  return (
    <span className={`ball ${variantCls} ${sizeCls}`}>
      {String(n).padStart(2, "0")}
    </span>
  );
}

export function BallRow({
  numbers,
  variant = "default",
  size = "md",
}: {
  numbers: number[];
  variant?: "default" | "accent" | "warm";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div className="flex gap-2 flex-wrap">
      {numbers.map((n) => (
        <Ball key={n} n={n} variant={variant} size={size} />
      ))}
    </div>
  );
}
