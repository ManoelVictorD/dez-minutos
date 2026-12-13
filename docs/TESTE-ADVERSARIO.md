# Teste adversário — Dez Minutos

Método security-audit (A54): cada achado candidato foi tentado desprovar no
código real antes de virar correção ou registro.

- **XSS pelo nome do placar:** candidato rejeitado — React escapa texto, não há
  `dangerouslySetInnerHTML`, e `sanitizarNome` remove `<>&"'``\` e controles.
  Coberto por teste com `<script>`.
- **Estado adulterado no localStorage:** `parsePlacar` valida tipo/faixa/enum
  e descarta o resto; JSON gigante (>100 KB) é rejeitado; fuzz com 300 casos.
- **Manipular pontos/timer pelo DevTools:** possível no próprio aparelho, sem
  impacto em terceiros (sem ranking público). Aceito e registrado no
  THREAT-MODEL.
- **Ids/opções inválidos na engine:** fuzz com lixo (null, NaN, `__proto__`,
  string gigante) — tudo ignorado, invariantes mantidas em 500 ações
  pseudo-aleatórias.
- **Framing:** frame-buster + CSP via meta sem diretiva de framing (A39).
