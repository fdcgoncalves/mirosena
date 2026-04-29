import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mirosena · Simulador Mega-Sena com agentes MiroFish",
  description:
    "Simule o próximo resultado da Mega-Sena com um time de agentes inspirados no MiroFish, análise estatística e visualizações dos sorteios oficiais.",
};

const NAV = [
  { href: "/", label: "Painel" },
  { href: "/simulador", label: "Simulador" },
  { href: "/recomendacoes", label: "Track record" },
  { href: "/estatisticas", label: "Estatísticas" },
  { href: "/historico", label: "Histórico" },
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="sticky top-0 z-30 backdrop-blur border-b border-[var(--border)] bg-[rgba(7,9,15,0.7)]">
          <div className="max-w-6xl mx-auto px-5 py-3 flex items-center justify-between gap-6">
            <Link href="/" className="flex items-center gap-2">
              <span className="inline-block w-7 h-7 rounded-full bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)]" />
              <span className="font-semibold tracking-tight text-lg">
                miro<span className="text-[var(--accent)]">sena</span>
              </span>
              <span className="chip ml-2 hidden sm:inline-flex">multi-agente</span>
            </Link>
            <nav className="flex gap-1 text-sm">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="px-3 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="flex-1 w-full max-w-6xl mx-auto px-5 py-8">{children}</main>
        <footer className="border-t border-[var(--border)] py-6 text-xs text-[var(--muted)]">
          <div className="max-w-6xl mx-auto px-5 flex flex-col gap-1">
            <p>
              Mirosena é uma ferramenta educacional. Sorteios da Mega-Sena são
              independentes e estatisticamente uniformes — nenhuma análise de
              frequência altera as probabilidades do próximo concurso (1 em
              50.063.860 para a sena).
            </p>
            <p>
              Inspirado no projeto open-source{" "}
              <a className="underline hover:text-[var(--accent)]" href="https://github.com/666ghj/MiroFish" target="_blank" rel="noreferrer">MiroFish</a>{" "}
              · Dados públicos da Caixa Econômica Federal.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
