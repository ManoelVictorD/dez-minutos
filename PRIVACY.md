# Privacidade — Dez Minutos — o jogo de inspeção da casa contra a dengue

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.
## Registro das operações (art. 37, ESP-13, 2026-12-26)

Conferido em `src/lib/storage.ts` e `src/lib/engine.ts`: a partida roda
no aparelho, sem conta e sem envio, e o único texto livre é o apelido
que a pessoa digita para o placar local.

| Operação | Dados | Finalidade | Base legal | Compartilhamento | Retenção e medidas |
|---|---|---|---|---|---|
| Placar local | Apelido saneado, pontos, focos, tempo e data da partida | Mostrar os melhores resultados no aparelho | Tarefa pedida pela pessoa (art. 7º, V) | Nenhum: `localStorage` local, no máximo 10 recordes | Até limpar o placar ou os dados do site; recorde validado ao ler |
| Partida em andamento | Focos eliminados, erros, dicas e relógio, só em memória | Conduzir a vistoria | Tarefa pedida pela pessoa (art. 7º, V) | Nenhum | Some ao fechar a aba |

Apelido é opcional e fica no aparelho; não há controlador recebendo
esse dado. Se um dia houver placar online, este registro muda antes.
