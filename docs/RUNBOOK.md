# Runbook de operação: Dez Minutos

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Jogo educativo de inspeção da casa contra a dengue: 5 cômodos, focos do Aedes aegypti para achar e eliminar com a ação certa, guia dos focos e fontes oficiais. Site estático, sem conta e sem servidor; o placar fica no localStorage do aparelho, conforme o README.

## Subida local

- `npm ci --ignore-scripts` e `npm run dev` sobem o desenvolvimento
  (React 19, TypeScript e Vite, com base `/dez-minutos/`).
- Verificação: `npm test`, `npm run lint`, `npm run typecheck` e
  `npm run build`; o console silencioso se confere com
  `npm run console-check -- http://127.0.0.1:4173/dez-minutos/`.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml` (Deploy GitHub
  Pages), que roda `npm run build` e publica a pasta `dist` em
  https://manoelvictord.github.io/dez-minutos/ .
- Release sai por tag no padrão `v*.*.*`, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora contra o site publicado e abre
  issue automática em falha; o orçamento de erro mensal é de 1% das
  verificações de uptime, conforme `docs/SLO.md`.
- Antes de publicar: suíte verde, console silencioso e uma partida
  jogada só pelo teclado (Tab e Enter), com foco eliminado e foco com
  água distinguíveis sem depender só de cor.

## Incidente

- Conteúdo de saúde errado é o incidente grave: foco, ação certa ou fonte divergente das orientações do Ministério da Saúde citadas no README se corrige nos dados versionados, com a fonte conferida, e o jogo nunca apresenta a lista de focos como lista oficial única.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.
- O placar salvo no aparelho do jogador não é tocado por rollback, conforme `docs/ROLLBACK.md`: restaura-se só o site publicado.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
