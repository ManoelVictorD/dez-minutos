// A46 — fuzzing do motor do jogo (baseline): ações aleatórias hostis
// (ids inventados, índices fora da faixa, tempos absurdos, chaves
// herdadas) nunca podem quebrar o estado nem violar os invariantes
// (pontos/combo/tempo finitos e não negativos, progresso entre 0 e 1).
// RNG determinístico com semente fixa: falha reproduz sempre igual.
// FUZZ_RUNS escala as partidas (padrão 1000; o job de CI usa 5000).
import { describe, it, expect } from 'vitest';
import {
  criarJogo, tentarEliminar, clicarSeguro, tick, pedirDica,
  formatarTempo, progresso, restantes, conceito,
} from '../src/lib/engine';
import type { EstadoJogo } from '../src/lib/engine';

const RUNS = Number(process.env.FUZZ_RUNS ?? 1000);

function rng(semente: number) {
  let h = semente >>> 0;
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h ^= h >>> 13;
    return (h >>> 0) / 4294967295;
  };
}

const HOSTIS: unknown[] = [
  '__proto__', 'constructor', '', 'x'.repeat(500), null, undefined,
  Number.NaN, Number.POSITIVE_INFINITY, -1, 0, 1e9, {}, [], '<script>',
];

function invariantes(e: EstadoJogo): void {
  expect(['jogando', 'vitoria', 'derrota']).toContain(e.fase);
  for (const n of [e.pontos, e.combo, e.melhorCombo, e.erros, e.cliquesSeguros, e.dicasUsadas, e.tempoDecorridoSeg]) {
    expect(Number.isFinite(n)).toBe(true);
    expect(n).toBeGreaterThanOrEqual(0);
  }
  if (e.tempoRestanteSeg !== null) {
    expect(Number.isFinite(e.tempoRestanteSeg)).toBe(true);
    expect(e.tempoRestanteSeg).toBeGreaterThanOrEqual(0);
  }
  expect(progresso(e)).toBeGreaterThanOrEqual(0);
  expect(progresso(e)).toBeLessThanOrEqual(1);
  expect(restantes(e)).toBeGreaterThanOrEqual(0);
  expect(typeof conceito(e)).toBe('string');
}

describe('fuzz do motor (A46)', () => {
  it(`${RUNS} partidas com ações hostis mantêm os invariantes`, () => {
    const aleatorio = rng(42);
    const dificuldades = ['facil', 'normal', 'dificil', '__proto__', 'constructor'] as const;
    const modos = ['classico', 'rapido', 'treino', '__proto__'] as const;
    for (let partida = 0; partida < RUNS; partida += 1) {
      let estado = criarJogo(
        dificuldades[Math.floor(aleatorio() * dificuldades.length)] as never,
        modos[Math.floor(aleatorio() * modos.length)] as never,
      );
      invariantes(estado);
      for (let passo = 0; passo < 40; passo += 1) {
        const sorteio = aleatorio();
        const hostil = HOSTIS[Math.floor(aleatorio() * HOSTIS.length)];
        if (sorteio < 0.4) {
          estado = tentarEliminar(estado, hostil, hostil).estado;
        } else if (sorteio < 0.55) {
          estado = clicarSeguro(estado, hostil).estado;
        } else if (sorteio < 0.75) {
          estado = tick(estado, hostil);
        } else if (sorteio < 0.9) {
          estado = pedirDica(estado).estado;
        } else {
          expect(typeof formatarTempo(hostil)).toBe('string');
        }
        invariantes(estado);
      }
    }
  });
});
