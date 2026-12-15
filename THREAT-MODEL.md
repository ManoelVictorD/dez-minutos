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

- **Canary token (A49) PLANTADA 13/12/2026:** https://canarytokens.com/terms/rrlf1nstnc18pxcx2frtgpam5/submit.aspx — alerta para o e-mail de monitoramento do mantenedor se acessada. Tipo URL (nunca credencial); nunca acessada por nós.

## Cobertura por catálogo de ameaças (A57–A64) — 13/12/2026

Fechamento da auditoria integral: cobertura declarada **por catálogo e por
superfície**, nunca absoluta. Catálogos: OWASP Top10 2025/ASVS 5/API 2023/
LLM+Agentic 2026/MCP, MITRE ATT&CK/ATLAS, CWE Top25 2025, NIST CSF2/SSDF/
AI RMF, CIS v8.1, CISA KEV, STRIDE/LINDDUN, SLSA v1.2, LGPD/ANPD.
Superfície deste repo: web.
Nível ASVS (A58): L1 aplicável (estático/sem login). Achado mapeia ASVS+OWASP+CWE.
Evidência automatizada presente: Gitleaks+TruffleHog `--results=verified,unknown` (action injeta `--fail`; repetir a flag quebra o CLI — provado em log 13/12); SBOM CycloneDX em CI; ZAP baseline agendado; fuzz em CI; uptime horário Pages (A28); console silencioso A39 em CI.
KEV∩inventário (A60): catálogo CISA KEV 2026.12.11 (11/12/2026) × alertas
Dependabot abertos = **0 matches** em 13/12/2026 (alertas abertos: 0).
SLSA (A61): sem release pública binária: N/A registrado (A61); SBOM em CI cobre o inventário. LLM/agente (A59): sem LLM/agente/MCP neste repo: linhas 14–17/36–37 N/A por superfície (A59).
Humano (A63): callback em número conhecido + dupla aprovação para mudança
sensível; voz/vídeo/rosto não autenticam. Resposta (A64): plano em
`INCIDENT-RESPONSE.md`; tabletop simulado registrado em 13/12/2026,
próximo trimestral até 2027-03-13; restore drill onde houver dados
persistentes (ver exceções/gatilhos neste documento, se houver).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline + evidência em CI (ver acima) |
| 4 | Injection | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 5 | XSS | aplicável | controles da baseline + evidência em CI (ver acima) |
| 6 | SSRF | N/A | superfície inexistente neste repo (backend/mcp) — nunca por improbabilidade |
| 7 | Auth quebrada/credential stuffing | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 11 | Desserialização/upload/path traversal | N/A | superfície inexistente neste repo (backend/desktop/mcp) — nunca por improbabilidade |
| 12 | XXE/zip-slip | N/A | superfície inexistente neste repo (backend/desktop) — nunca por improbabilidade |
| 13 | Rate limit/custo/DoS | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker/k8s) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud/k8s) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | N/A | superfície inexistente neste repo (desktop) — nunca por improbabilidade |
| 27 | Insider/offboarding | aplicável | controles da baseline + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | aplicável (minimizado) | Nome do placar é dado pessoal local minimizado, só no aparelho, sem envio; tratamento conforme registrado — não é superfície inexistente |
| 30 | Webhook replay/pagamento | N/A | superfície inexistente neste repo (pagamento) — nunca por improbabilidade |
| 31 | Race/TOCTOU | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 32 | DNS takeover/email spoof | aplicável | controles da baseline + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | aplicável | controles da baseline + evidência em CI (ver acima) |
| 34 | Extensão editor/navegador maliciosa | aplicável | controles da baseline + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | aplicável | controles da baseline + evidência em CI (ver acima) |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | N/A | superfície inexistente neste repo (backend/dados) — nunca por improbabilidade |
| 39 | Log forjado/ausente | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline + evidência em CI (ver acima) |
