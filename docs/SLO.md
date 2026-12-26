# SLO e recuperação — Dez Minutos — o jogo de inspeção da casa contra a dengue

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.
## Orçamento de erro da vistoria (ESP-10, 2026-12-26)

O serviço é a partida jogável no celular: foco que não clica, relógio
que não anda ou ação certa marcada como errada ensinam a vistoria
errada. SLO: 99% das verificações de disponibilidade e da suíte do
motor verdes em janela móvel de 28 dias, orçamento de 1%. O mantenedor
apura a cada rotação e registra o consumo neste arquivo.

Com o orçamento estourado, param as mudanças de conteúdo e de cena:
nenhum cômodo novo, nenhum foco novo e nenhum ajuste de dificuldade ou
de penalidade até a janela voltar ao limite. Exceções nomeadas:
correção urgente de foco impossível de eliminar ou de explicação que
ensina o contrário da prevenção, e correção de segurança. A retomada é
decisão do mantenedor com a apuração anotada, nunca silêncio do monitor.
