# mirosena

Simulador da Mega-Sena com um cardume de **agentes inspirados no [MiroFish](https://github.com/666ghj/MiroFish)**.
Cada agente vota em 6 dezenas usando uma estratégia diferente; um agregador
combina os votos e produz uma predição coletiva para o próximo concurso.

> Ferramenta educacional. Sorteios da Mega-Sena são independentes e
> uniformes — análises de frequência **não alteram** as probabilidades.

## Recursos

- **Painel** — último resultado oficial, contagem regressiva para o próximo
  sorteio e palpite coletivo dos agentes.
- **Simulador** — habilita/desabilita agentes, gera múltiplos jogos e mostra
  um backtest contra o concurso mais recente.
- **Estatísticas** — frequência por dezena, mapa de calor 1–60, dezenas
  atrasadas, distribuição da soma e razão pares/ímpares.
- **Histórico** — tabela dos últimos 100 concursos com soma, par/ímpar e
  baixas/altas.

## Agentes

| Agente          | Estratégia                                                  |
|-----------------|-------------------------------------------------------------|
| FrequencyFish   | privilegia dezenas mais frequentes no histórico             |
| OverdueFish     | privilegia dezenas mais atrasadas (ausentes há mais tempo)  |
| RandomFish      | distribuição uniforme — baseline                            |
| PrimeFish       | viés para números primos                                    |
| BalanceFish     | equilibra baixas/altas e pares/ímpares                      |
| HotStreakFish   | foca dezenas dos 10 últimos concursos                       |

## Stack

- Next.js 16 (App Router) · React 19 · TypeScript
- Tailwind v4
- Recharts para visualizações

## Dados

Consome a API pública do projeto
[`loterias-caixa-api`](https://loteriascaixa-api.herokuapp.com/swagger-ui/),
com fallback automático para `loteriascaixa-api.onrender.com` e, em último
caso, para um snapshot de demonstração embutido. Cache revalidado a cada 6h.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```
