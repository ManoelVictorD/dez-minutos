# Modelo de ameaças — Dez Minutos

Jogo web 100% local (React + Vite, site estático no GitHub Pages, sem back-end,
sem service worker, sem conta). Baseline aplicada: seção 1 + seção 3 (site
estático / jogo single-player local) de `seguranca-baseline-projetos.md`
(A1–A54), com auditoria no método security-audit (A54): mapa de fronteiras,
caça guiada e verificação cética de cada achado.

## Ativos e fronteiras

- **Ativos:** integridade do código publicado; placar local do jogador
  (`localStorage`, só nome escolhido + pontos); confiança de quem joga
  (conteúdo de saúde pública não pode ser adulterado em silêncio).
- **Fronteiras:** navegador do jogador ↔ GitHub Pages (só arquivos estáticos);
  entrada do jogador (nome do placar, cliques, estado salvo) é **não confiável**
  e tratada como tal; nenhum dado sai do aparelho.
- **Fora de escopo:** servidor (não existe), autenticação (não existe),
  dados pessoais além do nome livre do placar local.

## Ameaças e controles

| Ameaça | Controle |
|---|---|
| XSS pelo nome do placar ou estado adulterado no `localStorage` | React escapa por padrão (sem `dangerouslySetInnerHTML`); `sanitizarNome` remove HTML/controle e limita a 24 chars; `parsePlacar` valida tipo, faixa e enum de cada campo; fuzz nos testes |
| Estado do jogo manipulado (pontos, timer) | Lógica pura em `engine.ts` rejeita ids/opções/tempos inválidos; pontos nunca negativos; impacto é só o placar local do próprio jogador |
| Script de terceiro / supply chain | Zero recurso externo em runtime; CSP `default-src 'self'` via `<meta>`; fontes locais; dependências auditadas (npm audit, Trivy, Socket Firewall, Dependabot, dependency-review, SBOM) |
| Clickjacking / framing | Frame-buster em `main.tsx` (Pages não permite header; diretiva de framing nunca vai para `<meta>` — A39) |
| Segredo vazado no repo | Gitleaks histórico completo com trava A51 (`[extend] useDefault = true`), TruffleHog `--verify`, secret scanning + push protection, pre-commit gitleaks |
| Workflow comprometido | Actions fixadas por SHA + `actions.lock` (transitivas), permissões mínimas por job, `persist-credentials: false`, timeouts, zizmor, CODEOWNERS nos workflows |
| Console vazando erro / página quebrada em silêncio | Console totalmente silencioso (A39) verificado em CI jogando o fluxo real em Chromium headless; uptime horário |
| Conteúdo de saúde incorreto ou com falsa chancela | Fontes gov.br citadas com data; rotulado como checklist baseado nas orientações públicas, sem alegar lista oficial de 13 focos; limites e encaminhamento à UBS na tela |

## Verificação

CI (lint, typecheck, testes, build, audit, gitleaks, trivy, semgrep, codeql,
dependency-review, sbom, actions.lock, zizmor, console-check), Pages, OSSF
Scorecard, secret-scan (TruffleHog), ZAP baseline (falha em HIGH), uptime,
Socket Firewall e Dependabot semanal. PRs do Dependabot não são mergeados
automaticamente.

## Riscos residuais conhecidos

- GitHub Pages não permite headers de segurança customizados: compensado com
  CSP via `<meta>`, frame-buster e ausência total de conteúdo de terceiros.
  Findings de header ausente no ZAP aparecem como MEDIUM/LOW e não falham o
  job (A43); HIGH sem correção exigiria registro aqui com plano.
- O placar local pode ser editado pelo próprio jogador no DevTools — aceito:
  é o aparelho dele, sem ranking público nem prêmio.

## Canary A49

Tentativa única de criação de token web em canarytokens.org em 13/12/2026:
a requisição não retornou (serviço sem resposta, nenhum arquivo de resposta
gerado) — evidência registrada no log do lote. Nenhuma URL canary foi
acessada. A URL entra no README/THREAT-MODEL quando o serviço responder;
a publicação não foi travada por isso (melhoria pendente, A49 é P2).
