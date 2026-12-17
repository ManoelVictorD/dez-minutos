// Testes antecipatórios (A109): metamórfico do relógio + golden de formatação.
import { describe, expect, it } from 'vitest';
import { criarJogo, formatarTempo, tick } from '../src/lib/engine';

describe('antecipatórios', () => {
  it('metamórfico: tick(a) depois tick(b) equivale a tick(a+b) no tempo decorrido', () => {
    const base = criarJogo('normal', 'classico');
    const emDuas = tick(tick(base, 30), 45);
    const deUma = tick(base, 75);
    expect(emDuas.tempoDecorridoSeg).toBe(deUma.tempoDecorridoSeg);
    expect(emDuas.tempoRestanteSeg).toBe(deUma.tempoRestanteSeg);
  });
  it('golden: formatarTempo em marcos conhecidos', () => {
    expect(formatarTempo(600)).toBe('10:00');
    expect(formatarTempo(61)).toBe('01:01');
    expect(formatarTempo(0)).toBe('00:00');
  });
});
