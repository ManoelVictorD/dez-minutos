# Produto — Dez Minutos — o jogo de inspeção da casa contra a dengue

Dez Minutos — jogo web de inspeção da casa contra a dengue: percorra cômodos e quintal, ache e elimine os 13 focos baseados nas orientações públicas do Ministério da Saúde, com timer de 10 minutos (e modo rápido de 2), pontuação, dificuldades, explicação educativa por foco e placar local. 100% local, offline, sem conta.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.
