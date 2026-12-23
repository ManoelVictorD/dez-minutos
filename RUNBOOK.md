# Runbook de operação: Dez Minutos

Derivado do README, dos workflows e de `docs/ROLLBACK.md` e `docs/SLO.md`. Nada inventado.

## Escopo
Jogo educativo de inspeção da casa contra a dengue: 5 cômodos, focos do Aedes aegypti, guia e fontes oficiais. Site estático, sem conta nem servidor; placar no localStorage do aparelho.

## Subida local
- `npm ci --ignore-scripts`, `npm run dev` (React, TypeScript, Vite, base `/dez-minutos/`).
- Verificação: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` e `npm run console-check -- http://127.0.0.1:4173/dez-minutos/`.

## Publicação
- Push na `main` dispara `pages.yml`, que builda e publica `dist` em https://manoelvictord.github.io/dez-minutos/ .
- Release por tag `v*.*.*`, pelo `release.yml`.

## Saúde e verificação
- `uptime.yml` de hora em hora, issue automática em falha, orçamento de erro de 1% (`docs/SLO.md`).
- Antes de publicar: suíte verde, console silencioso e partida só pelo teclado, com foco eliminado e foco com água distinguíveis sem depender só de cor.

## Incidente
- Conteúdo de saúde errado é o grave: corrija nos dados versionados com a fonte do Ministério da Saúde conferida; a lista de focos nunca é apresentada como lista oficial única.
- Registre observação, commit e horário antes de corrigir; correção pelo fluxo normal, com CI verde, nunca edição direta no publicado.
- Segredo exposto nunca em issue pública: canal privado de `SECURITY.md` e `INCIDENT-RESPONSE.md`.

## Rollback
- Última tag boa em Releases; no Pages, redeploy do commit dela, sem tocar dado do usuário (`docs/ROLLBACK.md`); o placar no aparelho não é tocado.
- Verifique página abrindo, console limpo e suíte verde; registre causa no `CHANGELOG.md`.

## Contatos e papéis
- Mantenedor: `ManoelVictorD` no GitHub. Bug e dúvida: templates de issue, sem dado pessoal. Segurança: relato privado de `SECURITY.md`.
- Sem plantão, telefone nem e-mail publicados; não prometa prazo fora de `SUPPORT.md` ou `docs/SLO.md`.
