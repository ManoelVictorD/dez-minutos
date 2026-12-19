# Dez Minutos — o jogo de inspeção da casa contra a dengue

**Jogue agora:** https://manoelvictord.github.io/dez-minutos/

A campanha do Ministério da Saúde diz que **10 minutos por semana** bastam para
vistoriar a casa e eliminar os focos do *Aedes aegypti*, o mosquito que transmite
dengue, zika e chikungunya. O problema: quase ninguém sabe *onde* olhar — e o
foco que fica é justamente o escondido (a bandeja da geladeira, o ralo do
banheiro de visitas, a calha cheia de folhas).

O **Dez Minutos** transforma essa vistoria em jogo: você percorre 5 cômodos
(quintal, varanda e plantas, cozinha e área de serviço, banheiro, laje e
telhado), inspeciona os objetos, e para cada foco escolhe a ação que realmente
elimina o criadouro. Acertou, aprende o porquê; errou, aprende também — com a
explicação na tela.

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-baselines/desktop.png)

## Como jogar

1. Escolha a **dificuldade**: Fácil (8 focos, dicas ilimitadas), Normal (os 13
   focos, 3 dicas) ou Difícil (13 focos sem rótulos, sem dicas, clique em objeto
   seguro custa pontos).
2. Escolha o **relógio**: Clássico (10 minutos, o tempo da campanha), Rápido
   (2 minutos) ou Treino (sem contagem regressiva).
3. Toque nos objetos suspeitos de cada cômodo (ou navegue com **Tab + Enter** —
   o jogo é totalmente jogável pelo teclado) e escolha a ação certa entre 3.
4. **Pontuação:** cada foco vale 80/100/130 pontos conforme a dificuldade;
   acertos seguidos formam combo com bônus; ação errada custa pontos; terminar
   antes do relógio soma bônus de tempo (2 pontos por segundo restante).
5. No fim, salve seu nome no **placar local** (fica só no seu aparelho) e —
   o mais importante — faça a mesma vistoria na sua casa de verdade.

Também há um **Guia dos 13 focos** para consultar sem jogar e uma aba de
**Fontes** com as referências oficiais.

## Fontes e honestidade sobre os "13 focos"

Verificado em 13/12/2026:

- Ministério da Saúde — *Confira 10 passos para eliminar focos do mosquito da
  dengue* (gov.br, publicado em 01/02/2024).
- Ministério da Saúde — *Dez dicas para eliminar focos do mosquito da dengue*
  (gov.br, publicado em 03/11/2025).
- Secretaria de Comunicação Social — *Dez minutos por semana: mobilização
  nacional reforça combate à dengue* (gov.br, novembro de 2024).

**Não foi confirmada uma lista oficial única de "13 focos"** publicada pela
Fiocruz ou pelo Ministério da Saúde. Os 13 itens do jogo são um checklist
jogável **baseado nas orientações públicas** dessas fontes (caixa d'água,
calhas, pratos de planta, pneus, garrafas PET, lona, piscina, bandeja da
geladeira, balde, ralo, vaso sem uso, bebedouro de animal, lixo e entulho).
O jogo rotula isso na tela, sem inventar chancela oficial.

## Limites

- Jogo **educativo**: não substitui a vistoria real, a visita do agente de
  endemias nem orientação médica. Com febre e dor atrás dos olhos, procure a
  Unidade Básica de Saúde.
- Foco que você não consegue eliminar (terreno baldio, piscina abandonada):
  acione a vigilância em saúde ou a prefeitura da sua cidade.
- Sem conta, sem rastreamento, sem servidor: o placar fica no `localStorage`
  do seu navegador e pode ser apagado na aba Recordes.

## Acessibilidade

- Jogável 100% pelo teclado (Tab + Enter), foco visível forte, `aria-live`
  anunciando cada resultado, barra de progresso acessível.
- Contraste alto (verde-folha/coral/areia), alvos de toque grandes,
  `prefers-reduced-motion` respeitado, pt-BR em toda a interface.

## Desenvolvimento

```bash
npm ci
npm run dev        # desenvolvimento
npm test           # testes (Vitest): lógica, timer, pontuação, fuzz, UI
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run build      # build de produção (Vite)
npm run console-check -- http://127.0.0.1:4173/dez-minutos/  # console silencioso (A39)
```

Stack: React 19 + TypeScript + Vite + Tailwind CSS 4, fontes locais
(Fontsource), nenhum recurso de terceiros em tempo de execução. A lógica do
jogo é pura e testável (`src/lib/engine.ts`), os dados e fontes vivem em
`src/lib/dados.ts` e o placar defensivo em `src/lib/storage.ts`.

## Segurança

Jogo 100% local e estático, publicado no GitHub Pages. CSP via `<meta>`,
frame-buster, console totalmente silencioso verificado em CI, Gitleaks com
trava A51, TruffleHog, Semgrep + CodeQL, Trivy, ZAP, OSSF Scorecard, Socket
Firewall, SBOM CycloneDX, actions fixadas por SHA com `actions.lock`.
Detalhes em [SECURITY.md](SECURITY.md) e [THREAT-MODEL.md](THREAT-MODEL.md).

- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/terms/rrlf1nstnc18pxcx2frtgpam5/submit.aspx — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor. Tipo URL, nunca credencial; a URL nunca é acessada por nós.

## Licença

MIT — veja [LICENSE](LICENSE). Feito por Manoel Victor Duarte.


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).

## Como usar

```bash
npm ci --ignore-scripts
npm run dev
```

Testes: rode a suíte do repositório antes de qualquer mudança (comando no `package.json`/CI). Contribuição: veja `CONTRIBUTING.md`.
