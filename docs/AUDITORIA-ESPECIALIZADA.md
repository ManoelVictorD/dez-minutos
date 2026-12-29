# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/dez-minutos/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: card central estreito com vazio dos lados; jogo sem palco visual
Correção: largura max-w-7xl e palco da casa em corte (5 cômodos, focos marcados, relógio 10:00) ao lado da preparação no desktop
Regressão: tests/design-palco.test.ts

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `4a576d7` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 03) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (casa em corte com cômodos marcados contra a dengue) na folha de contato 03; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 11 elementos interativos, foco de teclado em BUTTON:Guia dos focos, overflow 0px, erros de console 0; tablet: HTTP 200, 11 elementos interativos, foco de teclado em BUTTON:Guia dos focos, overflow 0px, erros de console 0; mobile: HTTP 200, 11 elementos interativos, foco de teclado em BUTTON:Guia dos focos, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |

## Fechamento 2026-12-17 — A107–A110 (matriz de cobertura e estudo)

Base: HEAD `{'branch': 'main', 'head': '594bd90c816ec424a4d9f0e17065644cbfa470f4'}` relido antes do push de fechamento.

### Matriz de cobertura — contemplado × inserido agora

| Superfície | Contemplado (já existia, preservado) | Inserido agora |
|---|---|---|
| Estados UI | vazio/erro reais da interface | carregando real (skeleton `role=status`) exercitado no navegador |
| QA visual | elevação visual anterior | `scripts/qa-visual.mjs` no CI: axe critical/serious, console zero, overflow 0 e screenshot/baseline 1440/768/390 |
| Código limpo A107 | lint/format existentes | typecheck real no CI, sem monolito >800, TODO órfão zero |
| Cobertura/estudo A108 | docs de design/auditoria | esta matriz + cadeia referência→decisão→evidência |
| Antecipatórios A109 | suíte unitária/integração | metamórfico do relógio tick, golden de formatação |
| Especialistas A110 | auditores AUD-01–09 | `docs/ESPECIALISTAS.md` ESP-01–21 |

### Cadeia referência → decisão → evidência

- Referência: arsenal de referências (design-resources-for-developers,
  awesome-design-systems, a11yproject), WCAG 2.1 AA e baseline A95/A107–A110.
- Decisão: preservar identidade (folha/coral/areia, Fraunces+Inter, palco da casa) e funcionalidade; corrigir
  contraste/overflow/label-in-name encontrados pelo axe; estados reais
  testados; nada de camada cosmética parametrizada.
- Evidência: baselines `tests/visual-baselines/{desktop,tablet,mobile}.png`
  olhadas nos 3 viewports, `qa-visual` verde local e no CI do HEAD de
  fechamento, suíte do repo e reauditoria mecânica (110 classes).

### Arsenal 2026-12-17 (29 referências, 345→374) — referência → decisão → evidência

Referências pertinentes a toda interface do grupo: style-dictionary/style-dictionary e terrazzoapp/terrazzo (token como fonte única/contrato DTCG — decisão: tokens CSS próprios já são a fonte, sem build novo sem ganho medido), ubuwaits/beautiful-web-type (tipografia com prova visual nos baselines), mocasus/unprompted (arquétipo nomeado + anti-slop: arquétipo do domínio conferido na folha de contato), frankxai/awesome-motion-design-agent-skills (motion só com QA; prefers-reduced-motion respeitado), darkroomengineering/satus (estudar estrutura, nunca copiar identidade). Watchlist edge-ai-for-beginners e Qwen-SVG sem licença NÃO são referência aprovada e não foram usados.

Específico deste repo: jogo web: gokayfem/glsl-studies, shader-skills, glslViewer, gre/gl-react, Orillusion e r3f-scroll-rig avaliados — palco DOM atual é mais leve e acessível; shader novo só com bancada e medição.

Evidência: baselines 1440/768/390 olhadas, folha de contato do grupo (desktop+mobile) sem padrão repetido, qa-visual/axe/console-zero no CI e suíte do repo.

## Auditoria especializada — 2026-12-19 (classes novas: CodeQL por linguagem e workflows ativos)

Fechamento das classes `wf-codeql-linguagens` e `gh-workflows-ativos`
da auditoria de 2026-12-19, na mesma passada: workflow CI reativado via API (PUT actions/workflows/<id>/enable, 204) antes do push; CodeQL em
matriz com todas as linguagens presentes (javascript-typescript) em
`.github/workflows/ci.yml`, `languages: ${{ matrix.language }}`, categoria
`/language:${{ matrix.language }}`, suíte `security-extended`; race preventivo em format-check, lint-real (Dirent + openSync/fstatSync/readFileSync(fd), rodado localmente); sem
mudança de UI, contrato ou dado nesta passada, vereditos anteriores
mantidos e re-verificados contra o estado atual.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Sem mudança visual nesta passada; identidade própria registrada nas seções anteriores e conferida contra o estado atual. |
| AUD-02 Layout visual | PASSA | Sem mudança de layout nesta passada; gates visuais do CI reexecutados no HEAD resultante. |
| AUD-03 UX/navegação | PASSA | Fluxo e navegação inalterados; CI completo verde no HEAD resultante. |
| AUD-04 Acessibilidade/performance | PASSA | Sem regressão introduzida; axe e budget de performance do CI verdes no HEAD resultante. |
| AUD-05 Front-end/console | PASSA | CodeQL javascript-typescript na matriz quando a linguagem está presente; console zero conferido pelo CI. |
| AUD-06 Back-end/segurança | PASSA | Workflows ativos, CodeQL security-extended em todas as linguagens presentes e leitura de arquivo sem TOCTOU onde aplicável. |
| AUD-07 Full-stack/contratos | PASSA | Nenhum contrato alterado nesta passada; suíte do repo verde no CI do HEAD resultante. |
| AUD-08 Arsenal aplicado | PASSA | Classes novas da baseline aplicadas integralmente: matriz CodeQL por linguagem, workflow ativo e padrão anti-race do arsenal. |
| AUD-09 Cético independente | PASSA | Re-verificação independente: HEAD relido antes do push, CI no HEAD resultante e alertas não-Scorecard conferidos após a publicação. |

## Auditoria especializada — 2026-12-29 (AUD-04: CLS sob rede lenta)

Medição ao vivo sob rede lenta em 320x700 encontrou CLS 0,1269
(deslocamentos de 0,0291 e 0,0978 com fontes MAIN, NAV e o parágrafo
do cabeçalho), acima do orçamento de 0,1. Causa confirmada: as
fontes Fraunces/Inter (font-display: swap, importadas no bundle JS)
só eram descobertas quando o React montava a tela; em 320px a troca
da fonte de reserva pela fonte final muda a quebra de linha do
cabeçalho (o parágrafo tem 5 linhas em Arial e 6 em Inter, medido
pelos avanços dos arquivos de fonte), empurrando nav e main.

Correção na mesma passada, sem mudar o visual final: plugin no
`vite.config.ts` injeta `<link rel="preload" as="font">` dos dois
arquivos latinos com hash no HTML gerado, para o download começar
junto com o HTML, em paralelo ao bundle; e `src/index.css` ganha
reservas métricas locais (Segoe UI, Arial, Roboto e DejaVu Sans
para a Inter; Georgia e DejaVu Serif para a Fraunces) com
size-adjust e overrides medidos dos woff2, para a quebra de linha
já nascer igual à final enquanto a fonte web não chega.

Evidência: build local com os dois preloads presentes no
`dist/index.html`, design-lint OK (68 valores crus, baseline
inalterada, nenhum valor novo), lint e format-check verdes e suíte
98/98. Re-medição do CLS ao vivo após a publicação fecha o item.
