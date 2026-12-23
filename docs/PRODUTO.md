# Produto: Dez Minutos: o jogo de inspeção da casa contra a dengue

Dez Minutos: jogo web de inspeção da casa contra a dengue: percorra cômodos e quintal, ache e elimine os 13 focos baseados nas orientações públicas do Ministério da Saúde, com timer de 10 minutos (e modo rápido de 2), pontuação, dificuldades, explicação educativa por foco e placar local. 100% local, offline, sem conta.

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

## Árvore de oportunidade e solução (OST, A131)

North Star registrada nesta seção: partidas concluídas com os focos eliminados pela ação correta e a vistoria real da casa feita depois do jogo. É definição registrada a partir da dor e das funcionalidades reais deste repositório, sem telemetria afirmada e sem número de uso inventado.

Resultado buscado, ligado à North Star: A campanha dos 10 minutos semanais vira hábito porque a pessoa aprendeu onde olhar, inclusive no foco escondido que costuma ficar.

Oportunidades, a partir da dor real:

1. Quase ninguém sabe onde procurar foco do Aedes em casa, e o que fica é o escondido: bandeja da geladeira, ralo de banheiro de visitas, calha com folhas.
2. Campanha informa o tempo, 10 minutos por semana, mas não treina o olhar cômodo a cômodo.
3. Ação errada no foco, como só jogar água fora sem esfregar onde o ovo gruda, dá sensação de tarefa cumprida sem eliminar o criadouro.

Soluções comparadas:

| Solução | Veredito | Motivo |
|---|---|---|
| Jogo de inspeção em 5 cômodos com 13 focos baseados em orientação pública, escolha da ação correta, timer da campanha e explicação por foco (adotada) | Adotada | Treina onde olhar e o que fazer, com dificuldade e relógio que espelham a vistoria real. |
| Lista textual dos focos para imprimir | Descartada como solução única | Lista não treina busca no cômodo nem corrige a ação errada na hora. |
| Realidade aumentada apontando a câmera para a casa | Adiada | Exige permissão de câmera e reconhecimento confiável; o jogo por cômodos já ensina o roteiro sem esse risco. |
| Ranking nacional online de jogadores | Descartada | Conta e dado pessoal sem ganho de prevenção, contra a promessa local e sem conta. |

Teste de suposição: Suposição: errar a ação e ler a explicação fixa o foco escondido melhor que acertar de primeira. Teste: segunda partida de jogadores novos comparando acerto nos focos escondidos com a primeira. Limiar declarado como hipótese: pelo menos 7 em 10 melhoram nos focos escondidos e terminam dentro do relógio clássico ou perto dele. Abaixo disso, dicas e explicação dos escondidos são reforçadas.

## Classificação de Kano (A158)

Origem declarada: hipótese registrada a partir do README e das funcionalidades reais do repositório, sem amostra de clientes e sem coeficiente de satisfação ou de insatisfação inventado. Coeficiente só entra quando houver o par de perguntas funcional e disfuncional aplicado a amostra real. Regra: funcionalidade Obrigatória incompleta reprova o lançamento; Indiferente ou Reversa não entram sem justificativa registrada.

| Funcionalidade | Classe de Kano | Justificativa |
|---|---|---|
| Explicação educativa por foco, no acerto e no erro | Obrigatória | Sem o porquê, o jogo vira caça ao clique e não muda a vistoria real. |
| Honestidade sobre os 13 focos serem checklist baseado em orientação pública | Obrigatória | Inventar chancela oficial de lista única seria falsa autoridade em saúde. |
| Jogo completo pelo teclado, com Tab e Enter | Obrigatória | Inspeção treinada só com mouse exclui quem navega por teclado. |
| Dificuldades com número de focos, dicas e custo de clique errado | Unidimensional | Desafio calibrado sustenta repetição e aprendizado. |
| Relógio clássico de 10 minutos, rápido de 2 e treino sem contagem | Unidimensional | Tempo da campanha vira referência corporal da vistoria. |
| Guia dos 13 focos consultável sem jogar | Atrativa | Serve na vistoria real, com o celular na mão, sem abrir partida. |
| Combo de acertos seguidos e bônus de tempo | Atrativa | Recompensa vistoria completa e rápida, o comportamento desejado. |
| Placar local com nome salvo no aparelho | Indiferente | Motiva alguns, mas não ensina foco nem ação. |
| Punição que apaga o progresso ao errar um foco | Reversa | Frustração abandona o treino; erro precisa ensinar, não expulsar. |
