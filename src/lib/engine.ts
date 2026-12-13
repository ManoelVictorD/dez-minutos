/**
 * engine.ts — regras puras do Dez Minutos (sem React, sem DOM).
 * Toda entrada inválida é rejeitada sem quebrar o estado (fuzz nos testes).
 */
import { DIFICULDADES, DISTRACOES, MODOS, focosDaPartida } from './dados';
import type { Dificuldade, Modo } from './dados';

export type Fase = 'jogando' | 'vitoria' | 'derrota';

export interface EstadoJogo {
  fase: Fase;
  dificuldade: Dificuldade;
  modo: Modo;
  /** segundos restantes; null no treino */
  tempoRestanteSeg: number | null;
  tempoDecorridoSeg: number;
  pontos: number;
  combo: number;
  melhorCombo: number;
  eliminados: string[];
  erros: number;
  cliquesSeguros: number;
  dicasUsadas: number;
  bonusTempo: number;
}

export function criarJogo(dificuldade: Dificuldade, modo: Modo): EstadoJogo {
  const dif = Object.hasOwn(DIFICULDADES, dificuldade) ? dificuldade : 'normal'; // auditoria 13/12: chave herdada (__proto__/constructor) não é dificuldade
  const md = Object.hasOwn(MODOS, modo) ? modo : 'classico';
  return {
    fase: 'jogando', dificuldade: dif, modo: md,
    tempoRestanteSeg: MODOS[md].segundos, tempoDecorridoSeg: 0,
    pontos: 0, combo: 0, melhorCombo: 0, eliminados: [],
    erros: 0, cliquesSeguros: 0, dicasUsadas: 0, bonusTempo: 0,
  };
}

export function totalFocos(estado: EstadoJogo): number {
  return focosDaPartida(estado.dificuldade).length;
}

export function restantes(estado: EstadoJogo): number {
  return Math.max(0, totalFocos(estado) - estado.eliminados.length);
}

export function progresso(estado: EstadoJogo): number {
  const t = totalFocos(estado);
  return t === 0 ? 1 : estado.eliminados.length / t;
}

export type ResultadoAcao =
  | { tipo: 'eliminado'; pontosGanhos: number; explicacao: string; vitoria: boolean }
  | { tipo: 'erro'; penalidade: number; explicacao: string }
  | { tipo: 'seguro'; penalidade: number; explicacao: string }
  | { tipo: 'ignorado'; motivo: string };

/** Tenta eliminar um foco escolhendo uma das 3 ações. */
export function tentarEliminar(
  estado: EstadoJogo, focoId: unknown, indiceOpcao: unknown,
): { estado: EstadoJogo; resultado: ResultadoAcao } {
  if (estado.fase !== 'jogando') return { estado, resultado: { tipo: 'ignorado', motivo: 'partida encerrada' } };
  if (typeof focoId !== 'string') return { estado, resultado: { tipo: 'ignorado', motivo: 'foco inválido' } };
  const foco = focosDaPartida(estado.dificuldade).find((f) => f.id === focoId);
  if (!foco) return { estado, resultado: { tipo: 'ignorado', motivo: 'foco fora da partida' } };
  if (estado.eliminados.includes(focoId)) return { estado, resultado: { tipo: 'ignorado', motivo: 'foco já eliminado' } };
  if (typeof indiceOpcao !== 'number' || !Number.isInteger(indiceOpcao) || indiceOpcao < 0 || indiceOpcao > 2) {
    return { estado, resultado: { tipo: 'ignorado', motivo: 'opção inválida' } };
  }
  const cfg = DIFICULDADES[estado.dificuldade];
  if (indiceOpcao !== foco.indiceCorreto) {
    const penalidade = Math.min(cfg.penalidadeErro, estado.pontos);
    return {
      estado: { ...estado, pontos: estado.pontos - penalidade, combo: 0, erros: estado.erros + 1 },
      resultado: {
        tipo: 'erro', penalidade,
        explicacao: `Essa ação não resolve: ${foco.explicacao}`,
      },
    };
  }
  const combo = estado.combo + 1;
  const pontosGanhos = cfg.pontosPorFoco + Math.min(combo - 1, 10) * 10;
  const eliminados = [...estado.eliminados, focoId];
  const vitoria = eliminados.length >= totalFocos(estado);
  const bonusTempo = vitoria && estado.tempoRestanteSeg !== null ? estado.tempoRestanteSeg * 2 : 0;
  return {
    estado: {
      ...estado, eliminados, combo,
      melhorCombo: Math.max(estado.melhorCombo, combo),
      pontos: estado.pontos + pontosGanhos + bonusTempo,
      bonusTempo, fase: vitoria ? 'vitoria' : 'jogando',
    },
    resultado: { tipo: 'eliminado', pontosGanhos, explicacao: foco.explicacao, vitoria },
  };
}

/** Clique em objeto seguro (distração). */
export function clicarSeguro(
  estado: EstadoJogo, distracaoId: unknown,
): { estado: EstadoJogo; resultado: ResultadoAcao } {
  if (estado.fase !== 'jogando') return { estado, resultado: { tipo: 'ignorado', motivo: 'partida encerrada' } };
  if (typeof distracaoId !== 'string') return { estado, resultado: { tipo: 'ignorado', motivo: 'objeto inválido' } };
  const d = DISTRACOES.find((x) => x.id === distracaoId);
  if (!d) return { estado, resultado: { tipo: 'ignorado', motivo: 'objeto desconhecido' } };
  const cfg = DIFICULDADES[estado.dificuldade];
  const penalidade = Math.min(cfg.penalidadeSeguro, estado.pontos);
  return {
    estado: { ...estado, pontos: estado.pontos - penalidade, cliquesSeguros: estado.cliquesSeguros + 1 },
    resultado: { tipo: 'seguro', penalidade, explicacao: d.explicacao },
  };
}

/** Avança o relógio. Segundos inválidos são ignorados (nunca negativos). */
export function tick(estado: EstadoJogo, segundos: unknown = 1): EstadoJogo {
  if (estado.fase !== 'jogando') return estado;
  if (typeof segundos !== 'number' || !Number.isFinite(segundos) || segundos <= 0) return estado;
  const passo = Math.min(Math.floor(segundos), 3600);
  if (passo <= 0) return estado;
  const decorrido = estado.tempoDecorridoSeg + passo;
  if (estado.tempoRestanteSeg === null) return { ...estado, tempoDecorridoSeg: decorrido };
  const restante = estado.tempoRestanteSeg - passo;
  if (restante <= 0) {
    return { ...estado, tempoRestanteSeg: 0, tempoDecorridoSeg: decorrido, fase: 'derrota' };
  }
  return { ...estado, tempoRestanteSeg: restante, tempoDecorridoSeg: decorrido };
}

export function dicasRestantes(estado: EstadoJogo): number {
  const total = DIFICULDADES[estado.dificuldade].dicas;
  if (total < 0) return Number.POSITIVE_INFINITY;
  return Math.max(0, total - estado.dicasUsadas);
}

/** Pede uma dica: aponta o cômodo e a pista do próximo foco restante. */
export function pedirDica(estado: EstadoJogo): { estado: EstadoJogo; dica: string | null } {
  if (estado.fase !== 'jogando' || dicasRestantes(estado) <= 0) return { estado, dica: null };
  const proximo = focosDaPartida(estado.dificuldade).find((f) => !estado.eliminados.includes(f.id));
  if (!proximo) return { estado, dica: null };
  const custo = estado.dificuldade === 'facil' ? 0 : 15;
  return {
    estado: { ...estado, dicasUsadas: estado.dicasUsadas + 1, pontos: Math.max(0, estado.pontos - custo) },
    dica: proximo.dica,
  };
}

export function formatarTempo(segundos: unknown): string {
  if (typeof segundos !== 'number' || !Number.isFinite(segundos) || segundos < 0) return '--:--';
  const s = Math.floor(segundos);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

/** Conceito final da vistoria, em linguagem de agente de endemias. */
export function conceito(estado: EstadoJogo): string {
  if (estado.fase === 'derrota') return 'O relógio venceu — mas cada foco que você aprendeu aqui é um foco a menos na sua casa.';
  if (estado.fase !== 'vitoria') return 'Vistoria em andamento.';
  if (estado.erros === 0 && estado.cliquesSeguros === 0) return 'Vistoria perfeita: olho de agente de endemias.';
  if (estado.erros <= 2) return 'Casa protegida: vistoria de quem já tem o hábito semanal.';
  return 'Casa protegida — na próxima semana, a vistoria sai ainda mais rápida.';
}
