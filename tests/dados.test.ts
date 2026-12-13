import { describe, expect, it } from 'vitest';
import { COMODOS, DIFICULDADES, DISTRACOES, FOCOS, FONTES, MODOS, focosDaPartida } from '../src/lib/dados';

describe('dados dos focos', () => {
  it('tem exatamente 13 focos', () => { expect(FOCOS).toHaveLength(13); });
  it('ids únicos', () => { expect(new Set(FOCOS.map((f) => f.id)).size).toBe(13); });
  it('todo foco está num cômodo existente', () => {
    const ids = new Set(COMODOS.map((c) => c.id));
    for (const f of FOCOS) expect(ids.has(f.comodo)).toBe(true);
  });
  it('todo cômodo tem pelo menos um foco', () => {
    for (const c of COMODOS) expect(FOCOS.some((f) => f.comodo === c.id)).toBe(true);
  });
  it('cada foco tem 3 opções distintas e índice correto válido', () => {
    for (const f of FOCOS) {
      expect(f.opcoes).toHaveLength(3);
      expect(new Set(f.opcoes).size).toBe(3);
      expect(f.indiceCorreto).toBeGreaterThanOrEqual(0);
      expect(f.indiceCorreto).toBeLessThanOrEqual(2);
    }
  });
  it('a resposta correta não está sempre na mesma posição', () => {
    const posicoes = new Set(FOCOS.map((f) => f.indiceCorreto));
    expect(posicoes.size).toBe(3);
  });
  it('cada foco tem explicação educativa e dica não vazias', () => {
    for (const f of FOCOS) {
      expect(f.explicacao.length).toBeGreaterThan(40);
      expect(f.dica.length).toBeGreaterThan(5);
      expect(f.risco.length).toBeGreaterThan(10);
    }
  });
  it('posições dentro da cena (0–100%)', () => {
    for (const f of [...FOCOS, ...DISTRACOES]) {
      expect(f.x).toBeGreaterThan(0); expect(f.x).toBeLessThan(100);
      expect(f.y).toBeGreaterThan(0); expect(f.y).toBeLessThan(100);
    }
  });
  it('distrações têm ids distintos dos focos', () => {
    const idsFocos = new Set(FOCOS.map((f) => f.id));
    for (const d of DISTRACOES) expect(idsFocos.has(d.id)).toBe(false);
  });
  it('fácil tem 8 focos; normal e difícil têm 13', () => {
    expect(focosDaPartida('facil')).toHaveLength(8);
    expect(focosDaPartida('normal')).toHaveLength(13);
    expect(focosDaPartida('dificil')).toHaveLength(13);
    expect(DIFICULDADES.facil.totalFocos).toBe(8);
  });
  it('clássico é 10 minutos e rápido é 2 minutos', () => {
    expect(MODOS.classico.segundos).toBe(600);
    expect(MODOS.rapido.segundos).toBe(120);
    expect(MODOS.treino.segundos).toBeNull();
  });
  it('fontes são gov.br com data', () => {
    expect(FONTES.length).toBeGreaterThanOrEqual(3);
    for (const f of FONTES) {
      expect(f.url).toContain('gov.br');
      expect(f.data.length).toBeGreaterThan(5);
    }
  });
});
