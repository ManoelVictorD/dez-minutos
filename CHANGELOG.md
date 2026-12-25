# Changelog

Todas as mudanças relevantes deste projeto são registradas aqui.
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não publicado]

### Corrigido
- Expressões dos testes de interface com um espaço só após a vírgula,
  como no texto atual da tela, sem o espaço duplo que o lint reprova.

## [1.0.0] — 2026-12-13

### Adicionado

- Jogo completo de inspeção da casa contra a dengue: 5 cômodos, 13 focos
  baseados nas orientações públicas do Ministério da Saúde (fontes citadas
  com data; sem alegar lista oficial única de 13 focos) e 6 objetos seguros.
- Timer clássico de 10 minutos, modo rápido de 2 minutos e modo treino sem
  contagem regressiva; pausa, dicas limitadas por dificuldade.
- Três dificuldades (Fácil 8 focos / Normal 13 / Difícil 13 sem rótulos),
  pontuação com combo, penalidades e bônus de tempo.
- Explicação educativa ao eliminar (e ao errar) cada foco; guia dos 13 focos.
- Placar local (top 10) no aparelho, com nome sanitizado e parse defensivo.
- Acessibilidade: teclado completo, foco visível, `aria-live`, contraste
  alto, `prefers-reduced-motion`, pt-BR.
- Identidade própria verde-folha + coral + areia; demo jogável no GitHub Pages.
- CI completa da baseline (testes, gitleaks A51, audit, semgrep/codeql,
  dependency-review, console silencioso A39 jogando o fluxo), Pages,
  Scorecard, TruffleHog, ZAP, uptime, Socket, Dependabot, actions por SHA
  com `actions.lock`, `security.txt`.
