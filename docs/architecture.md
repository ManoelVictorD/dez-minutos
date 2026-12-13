# Arquitetura — Dez Minutos

Site estático React 19 + TypeScript + Vite + Tailwind CSS 4, publicado no
GitHub Pages. Sem back-end, sem conta, sem chamada de rede em runtime.

- `src/lib/dados.ts` — cômodos, 13 focos (com fontes e ressalva de
  honestidade), objetos seguros, dificuldades e modos.
- `src/lib/engine.ts` — regras puras: criar partida, eliminar foco, objeto
  seguro, timer, dicas, pontuação/combo, vitória/derrota. Entrada inválida é
  ignorada sem quebrar o estado (fuzz em `tests/engine.test.ts`).
- `src/lib/storage.ts` — placar local defensivo: sanitização de nome,
  validação de cada campo, teto de 10 recordes (fuzz em `tests/storage.test.ts`).
- `src/App.tsx` — interface: abas Jogar / Guia dos focos / Recordes / Fontes,
  cena por cômodo com objetos posicionados, painel de inspeção com 3 ações,
  HUD (tempo, pontos, focos, combo), feedback `aria-live`.
- `scripts/console-check.mjs` — A39: Chromium headless joga o fluxo real e
  falha com qualquer mensagem de console.
