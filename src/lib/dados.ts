/**
 * dados.ts — os 13 focos, os cômodos e as distrações do Dez Minutos.
 *
 * FONTES (verificadas em 2026-12-13):
 * - Ministério da Saúde, "Confira 10 passos para eliminar focos do
 *   mosquito da dengue" (gov.br, publicado em 01/02/2024).
 * - Ministério da Saúde, "Dez dicas para eliminar focos do mosquito da
 *   dengue" (gov.br, publicado em 03/11/2025).
 * - Secretaria de Comunicação Social, "Dez minutos por semana:
 *   mobilização nacional reforça combate à dengue" (gov.br, nov/2024).
 *
 * HONESTIDADE: não foi confirmada uma lista oficial única de "13 focos"
 * publicada pela Fiocruz ou pelo Ministério da Saúde. Os 13 itens abaixo
 * são BASEADOS nas orientações públicas dessas fontes (caixa d'água,
 * calhas, pratos de planta, pneus, garrafas, bandeja da geladeira,
 * bebedouros, ralos, lixo, piscina, lonas etc.), organizados como
 * checklist jogável. O jogo rotula isso na tela de Fontes.
 */

export type Dificuldade = 'facil' | 'normal' | 'dificil';
export type Modo = 'classico' | 'rapido' | 'treino';

export interface Comodo { id: string; nome: string; descricao: string }

export const COMODOS: Comodo[] = [
  { id: 'quintal', nome: 'Quintal', descricao: 'Onde a chuva encontra pneu, garrafa e lona.' },
  { id: 'varanda', nome: 'Varanda e plantas', descricao: 'Pratinhos e bebedouros escondem água limpa.' },
  { id: 'cozinha', nome: 'Cozinha e área de serviço', descricao: 'Bandeja da geladeira e balde esquecido.' },
  { id: 'banheiro', nome: 'Banheiro', descricao: 'Ralo e vaso sem uso também criam mosquito.' },
  { id: 'laje', nome: 'Laje e telhado', descricao: 'Caixa d’água e calha: o topo da casa.' },
];

export interface Foco {
  id: string; nome: string; comodo: string;
  x: number; y: number; icone: string; risco: string;
  opcoes: [string, string, string]; indiceCorreto: 0 | 1 | 2;
  explicacao: string; dica: string;
}

export const FOCOS: Foco[] = [
  { id: 'caixa-dagua', nome: 'Caixa d’água destampada', comodo: 'laje', x: 22, y: 30, icone: '🛢️',
    risco: 'A tampa está deslocada e a água parada lá dentro é um criadouro enorme e protegido do sol.',
    opcoes: ['Jogar um copo de água sanitária e deixar aberta', 'Tampar e vedar a caixa d’água', 'Cobrir com um pano fino'], indiceCorreto: 1,
    explicacao: 'Caixas d’água, tonéis e reservatórios devem ficar bem tampados e vedados — é o passo 1 das orientações do Ministério da Saúde. Sem acesso à água, a fêmea do Aedes não põe ovos.',
    dica: 'Olhe para cima: o maior reservatório da casa.' },
  { id: 'calha', nome: 'Calha entupida de folhas', comodo: 'laje', x: 72, y: 24, icone: '🍂',
    risco: 'Folhas seguram uma lâmina de água na calha depois de cada chuva.',
    opcoes: ['Limpar a calha e desobstruir a saída de água', 'Esperar a próxima chuva lavar', 'Colocar uma tela por cima das folhas'], indiceCorreto: 0,
    explicacao: 'Calhas e lajes precisam ficar limpas, sem folhas acumulando água. A vistoria semanal inclui o telhado — é onde quase ninguém olha.',
    dica: 'Na beira do telhado, onde a chuva escorre.' },
  { id: 'prato-planta', nome: 'Pratinho de vaso com água', comodo: 'varanda', x: 18, y: 62, icone: '🪴',
    risco: 'O pratinho do vaso está cheio de água limpa há dias.',
    opcoes: ['Trocar a água uma vez por mês', 'Regar menos a planta', 'Retirar a água e encher o pratinho de areia'], indiceCorreto: 2,
    explicacao: 'Areia no pratinho absorve a água e impede a postura de ovos. O Ministério da Saúde recomenda areia nos vasos de plantas — ou eliminar o pratinho.',
    dica: 'Perto das plantas, bem no chão.' },
  { id: 'bebedouro-pet', nome: 'Bebedouro do cachorro', comodo: 'varanda', x: 74, y: 66, icone: '🐶',
    risco: 'A água do bebedouro está parada e as paredes estão escorregadias de limo — ovos grudam ali.',
    opcoes: ['Só completar a água quando baixar', 'Trocar a água e esfregar as paredes do bebedouro', 'Colocar o bebedouro no sol'], indiceCorreto: 1,
    explicacao: 'Higienizar bebedouros de animais é um dos 10 passos oficiais: trocar a água e esfregar as paredes remove os ovos que grudam no recipiente.',
    dica: 'Quem tem quatro patas bebe aqui.' },
  { id: 'pneu', nome: 'Pneu velho no quintal', comodo: 'quintal', x: 16, y: 58, icone: '🛞',
    risco: 'O pneu guarda água da chuva por dentro, na sombra — o criadouro clássico.',
    opcoes: ['Descartar no serviço de limpeza urbana ou guardar coberto', 'Virar o pneu de lado', 'Furar o pneu com um prego'], indiceCorreto: 0,
    explicacao: 'Pneus devem ser descartados junto ao serviço de limpeza urbana; se for guardar, só em local coberto e protegido da água. Virar de lado não resolve: a água continua dentro.',
    dica: 'Redondo, preto e esquecido no canto.' },
  { id: 'garrafa-pet', nome: 'Garrafas PET de boca para cima', comodo: 'quintal', x: 44, y: 70, icone: '🍾',
    risco: 'Três garrafas vazias de boca para cima juntaram água da chuva.',
    opcoes: ['Deixar para encher e reaproveitar depois', 'Tampar as garrafas com água dentro', 'Esvaziar e guardar de boca para baixo (ou descartar)'], indiceCorreto: 2,
    explicacao: 'Esvaziar garrafas PET, potes e vasos e guardá-los de boca para baixo faz parte da campanha dos 10 minutos. Recipiente pequeno também cria mosquito — até uma tampinha.',
    dica: 'Transparente, leve e cheia de chuva.' },
  { id: 'lona', nome: 'Lona com poça em cima', comodo: 'quintal', x: 78, y: 44, icone: '⛺',
    risco: 'A lona que cobre o entulho formou uma poça no meio.',
    opcoes: ['Esticar bem a lona para não formar poças', 'Dobrar a lona com a água dentro', 'Colocar um balde embaixo da poça'], indiceCorreto: 0,
    explicacao: 'Lonas usadas para cobrir objetos ou entulho devem ficar bem esticadas para não formar poças. Água parada sobre a lona é criadouro igual a qualquer outro.',
    dica: 'Cobertura que virou piscina rasa.' },
  { id: 'piscina', nome: 'Piscina sem tratamento', comodo: 'quintal', x: 62, y: 78, icone: '🏊',
    risco: 'A piscina está descoberta e sem tratamento há semanas.',
    opcoes: ['Jogar um pouco de sal na água', 'Manter a água tratada e coberta quando não estiver em uso', 'Esvaziar só até a metade'], indiceCorreto: 1,
    explicacao: 'Piscinas devem ficar com a água tratada e cobertas quando não usadas. Piscina abandonada é um dos maiores focos de um bairro — se não der para tratar, acione a vigilância em saúde.',
    dica: 'Azul, grande e abandonada.' },
  { id: 'bandeja-geladeira', nome: 'Bandeja da geladeira', comodo: 'cozinha', x: 24, y: 52, icone: '🧊',
    risco: 'A bandeja coletora atrás da geladeira está cheia de água.',
    opcoes: ['Retirar a água acumulada e lavar a bandeja com água e sabão', 'Empurrar a geladeira para a parede', 'Desligar a geladeira à noite'], indiceCorreto: 0,
    explicacao: 'Retirar a água da bandeja externa da geladeira e lavá-la com água e sabão é um dos 10 passos oficiais — é o foco que quase ninguém lembra dentro de casa.',
    dica: 'Atrás do eletrodoméstico mais frio da casa.' },
  { id: 'balde', nome: 'Balde com água na área de serviço', comodo: 'cozinha', x: 70, y: 68, icone: '🪣',
    risco: 'O balde ficou cheio depois da faxina, parado há dias.',
    opcoes: ['Cobrir o balde com um prato', 'Deixar para a próxima faxina', 'Esvaziar e guardar o balde de boca para baixo'], indiceCorreto: 2,
    explicacao: 'Baldes e recipientes devem ficar virados de boca para baixo. Água de faxina esquecida por uma semana completa o ciclo do mosquito, que leva de 7 a 10 dias.',
    dica: 'Sobrou da faxina do fim de semana.' },
  { id: 'ralo', nome: 'Ralo do banheiro sem tela', comodo: 'banheiro', x: 30, y: 74, icone: '🕳️',
    risco: 'O ralo pouco usado acumula água e não tem tela de proteção.',
    opcoes: ['Jogar perfume no ralo', 'Limpar o ralo, manter fechado ou com tela', 'Colocar um tapete por cima'], indiceCorreto: 1,
    explicacao: 'Tampar ralos e pias e mantê-los limpos (com tela quando possível) está nas orientações oficiais. Ralo de banheiro pouco usado é foco frequente dentro de casa.',
    dica: 'No chão, onde a água do banho escorre.' },
  { id: 'vaso-sanitario', nome: 'Vaso sanitário sem uso', comodo: 'banheiro', x: 72, y: 46, icone: '🚽',
    risco: 'O banheiro de visitas não é usado há semanas e a tampa ficou aberta.',
    opcoes: ['Manter tampado e renovar a água toda semana', 'Dar descarga uma vez por mês', 'Colocar uma planta dentro do vaso'], indiceCorreto: 0,
    explicacao: 'Vasos sanitários fora de uso devem ficar tampados, com a água renovada semanalmente. A vistoria de 10 minutos passa também pelo banheiro que ninguém usa.',
    dica: 'O banheiro de visitas guarda um segredo.' },
  { id: 'lixo-entulho', nome: 'Sacos de lixo abertos e entulho', comodo: 'quintal', x: 30, y: 30, icone: '🗑️',
    risco: 'Sacos abertos e latas no entulho juntam água da chuva.',
    opcoes: ['Amontoar tudo num canto só', 'Queimar o entulho no quintal', 'Amarrar bem os sacos, descartar o lixo e não acumular entulho'], indiceCorreto: 2,
    explicacao: 'Amarrar bem os sacos de lixo, descartar resíduos corretamente e não acumular sucata e entulho são passos oficiais. Lata vazia no entulho vira criadouro em uma chuva.',
    dica: 'O canto que todo mundo finge que não vê.' },
];

export interface Distracao {
  id: string; nome: string; comodo: string; x: number; y: number; icone: string; explicacao: string;
}

export const DISTRACOES: Distracao[] = [
  { id: 'rede', nome: 'Rede de descanso seca', comodo: 'varanda', x: 46, y: 34, icone: '🧶', explicacao: 'Rede seca não acumula água — não é foco. Bom olho, mas siga procurando água parada.' },
  { id: 'bicicleta', nome: 'Bicicleta encostada', comodo: 'quintal', x: 90, y: 70, icone: '🚲', explicacao: 'A bicicleta não guarda água. Atenção só se houver pneu velho solto por perto — esse sim é foco.' },
  { id: 'fogao', nome: 'Fogão limpo e seco', comodo: 'cozinha', x: 48, y: 36, icone: '🍳', explicacao: 'Fogão seco não cria mosquito. Na cozinha, o foco escondido costuma ser a bandeja da geladeira.' },
  { id: 'espelho', nome: 'Espelho do banheiro', comodo: 'banheiro', x: 50, y: 26, icone: '🪞', explicacao: 'Espelho não acumula água. No banheiro, olhe para baixo: ralo e vaso sem uso.' },
  { id: 'antena', nome: 'Antena no telhado', comodo: 'laje', x: 48, y: 52, icone: '📡', explicacao: 'Antena não guarda água. Na laje, os focos são a caixa d’água e a calha.' },
  { id: 'sofa', nome: 'Sofá da varanda', comodo: 'varanda', x: 88, y: 30, icone: '🛋️', explicacao: 'Sofá seco e coberto não é foco. Se ficar na chuva e encharcar, aí sim vira problema.' },
];

export interface ConfigDificuldade {
  rotulo: string; descricao: string; totalFocos: number;
  pontosPorFoco: number; penalidadeErro: number; penalidadeSeguro: number;
  dicas: number; mostraRotulos: boolean;
}

export const DIFICULDADES: Record<Dificuldade, ConfigDificuldade> = {
  facil: { rotulo: 'Fácil — primeira vistoria', descricao: '8 focos, rótulos visíveis e dicas ilimitadas. Para aprender o caminho.', totalFocos: 8, pontosPorFoco: 80, penalidadeErro: 15, penalidadeSeguro: 0, dicas: -1, mostraRotulos: true },
  normal: { rotulo: 'Normal — os 13 focos', descricao: 'Os 13 focos completos, 3 dicas e penalidade por ação errada.', totalFocos: 13, pontosPorFoco: 100, penalidadeErro: 25, penalidadeSeguro: 0, dicas: 3, mostraRotulos: true },
  dificil: { rotulo: 'Difícil — olho de agente', descricao: '13 focos sem rótulos, sem dicas e clique em objeto seguro custa pontos.', totalFocos: 13, pontosPorFoco: 130, penalidadeErro: 40, penalidadeSeguro: 10, dicas: 0, mostraRotulos: false },
};

export interface ConfigModo { rotulo: string; descricao: string; segundos: number | null }

export const MODOS: Record<Modo, ConfigModo> = {
  classico: { rotulo: 'Clássico — 10 minutos', descricao: 'O tempo da campanha: 10 minutos por semana para vistoriar a casa inteira.', segundos: 600 },
  rapido: { rotulo: 'Rápido — 2 minutos', descricao: 'Para quem já decorou a casa: os mesmos focos, relógio apertado.', segundos: 120 },
  treino: { rotulo: 'Treino — sem relógio', descricao: 'Sem contagem regressiva: aprenda cada foco no seu ritmo.', segundos: null },
};

export function focosDaPartida(dificuldade: Dificuldade): Foco[] {
  if (dificuldade !== 'facil') return [...FOCOS];
  const ids = ['prato-planta', 'pneu', 'garrafa-pet', 'bandeja-geladeira', 'ralo', 'caixa-dagua', 'balde', 'bebedouro-pet'];
  return FOCOS.filter((f) => ids.includes(f.id));
}

export const FONTES = [
  { titulo: 'Ministério da Saúde — Confira 10 passos para eliminar focos do mosquito da dengue', data: 'publicado em 01/02/2024 (gov.br)', url: 'https://www.gov.br/saude/pt-br/assuntos/noticias/2024/fevereiro/confira-10-passos-para-eliminar-focos-do-mosquito-da-dengue' },
  { titulo: 'Ministério da Saúde — Dez dicas para eliminar focos do mosquito da dengue', data: 'publicado em 03/11/2025 (gov.br)', url: 'https://www.gov.br/saude/pt-br/assuntos/noticias/2025/novembro/dez-dicas-para-eliminar-focos-do-mosquito-da-dengue/' },
  { titulo: 'Secretaria de Comunicação Social — Dez minutos por semana: mobilização nacional reforça combate à dengue', data: 'novembro de 2024 (gov.br)', url: 'https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2024/11/dez-minutos-por-semana-mobilizacao-nacional-reforca-combate-a-dengue' },
] as const;
