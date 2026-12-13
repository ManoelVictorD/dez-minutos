import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAVE_PLACAR, MAX_RECORDES, adicionarRecorde, lerPlacar, limparPlacar,
  parsePlacar, salvarPlacar, sanitizarNome, validarRecorde,
} from '../src/lib/storage';

const valido = {
  nome: 'Maria', pontos: 1500, dificuldade: 'normal', modo: 'classico',
  focos: 13, tempoSeg: 420, dataISO: '2026-12-13T12:00:00.000Z',
};

describe('storage — placar local', () => {
  beforeEach(() => { window.localStorage.clear(); });

  it('sanitiza nome removendo HTML e limitando tamanho', () => {
    expect(sanitizarNome('<script>alert(1)</script>')).not.toContain('<');
    expect(sanitizarNome('a'.repeat(100))).toHaveLength(24);
    expect(sanitizarNome('   ')).toBe('Anônimo');
    expect(sanitizarNome(42)).toBe('Anônimo');
    expect(sanitizarNome(null)).toBe('Anônimo');
  });
  it('valida recorde correto', () => {
    expect(validarRecorde(valido)?.nome).toBe('Maria');
  });
  it('rejeita recorde com campos inválidos', () => {
    expect(validarRecorde({ ...valido, pontos: -1 })).toBeNull();
    expect(validarRecorde({ ...valido, pontos: 'muito' })).toBeNull();
    expect(validarRecorde({ ...valido, dificuldade: 'impossivel' })).toBeNull();
    expect(validarRecorde({ ...valido, modo: 'infinito' })).toBeNull();
    expect(validarRecorde({ ...valido, focos: 99 })).toBeNull();
    expect(validarRecorde({ ...valido, dataISO: 'ontem' })).toBeNull();
    expect(validarRecorde(null)).toBeNull();
    expect(validarRecorde([valido])).toBeNull();
  });
  it('parse de lixo retorna placar vazio', () => {
    for (const lixo of ['', 'não é json', '{}', '42', null, undefined, 42, {}, 'x'.repeat(200000)]) {
      expect(parsePlacar(lixo)).toEqual([]);
    }
  });
  it('parse filtra inválidos e ordena por pontos', () => {
    const p = parsePlacar(JSON.stringify([
      { ...valido, nome: 'B', pontos: 100 },
      { lixo: true },
      { ...valido, nome: 'A', pontos: 900 },
    ]));
    expect(p.map((r) => r.nome)).toEqual(['A', 'B']);
  });
  it('adicionar respeita o teto de recordes', () => {
    let p = parsePlacar([]);
    for (let i = 0; i < 25; i++) p = adicionarRecorde(p, { ...valido, pontos: i * 10 });
    expect(p).toHaveLength(MAX_RECORDES);
    expect(p[0].pontos).toBe(240);
  });
  it('salva, lê e limpa no localStorage', () => {
    expect(salvarPlacar(parsePlacar([valido]))).toBe(true);
    expect(lerPlacar()).toHaveLength(1);
    limparPlacar();
    expect(lerPlacar()).toEqual([]);
    expect(window.localStorage.getItem(CHAVE_PLACAR)).toBeNull();
  });
  it('placar corrompido no storage não quebra a leitura', () => {
    window.localStorage.setItem(CHAVE_PLACAR, '{"__proto__":{"x":1}}');
    expect(lerPlacar()).toEqual([]);
  });
});

describe('storage — fuzz (A46)', () => {
  it('entradas pseudo-aleatórias nunca quebram o parse', () => {
    let seed = 7;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    for (let i = 0; i < 300; i++) {
      const item = {
        nome: rand() > 0.5 ? `<b>${rand()}</b>` : rand(),
        pontos: Math.floor(rand() * 200000) - 5000,
        dificuldade: ['facil', 'normal', 'dificil', 'x'][Math.floor(rand() * 4)],
        modo: ['classico', 'rapido', 'treino', 'x'][Math.floor(rand() * 4)],
        focos: Math.floor(rand() * 20),
        tempoSeg: Math.floor(rand() * 100000),
        dataISO: rand() > 0.5 ? '2026-12-13T00:00:00Z' : 'lixo',
      };
      const p = parsePlacar(JSON.stringify([item]));
      expect(p.length).toBeLessThanOrEqual(1);
      if (p[0]) {
        expect(p[0].nome).not.toContain('<');
        expect(p[0].pontos).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe('auditoria 13/12 — placar', () => {
  it('nome sem bidi/zero-width e sem partir surrogate', () => {
    expect(sanitizarNome('Ana\u202Eevil\u200B')).not.toMatch(/[\u202E\u200B]/);
    const cortado = sanitizarNome('a'.repeat(23) + '\u{1F600}\u{1F600}');
    expect(cortado).not.toMatch(/[\uD800-\uDBFF]$/);
  });
  it('recorde impossível é recusado', () => {
    const base = { nome: 'A', pontos: 100, dificuldade: 'facil', modo: 'classico', focos: 13, tempoSeg: 60, dataISO: new Date().toISOString() };
    expect(validarRecorde({ ...base, pontos: 100000 })).toBeNull();
    expect(validarRecorde({ ...base, dataISO: '9999-01-01T00:00:00.000Z' })).toBeNull();
    expect(validarRecorde(base)).not.toBeNull();
  });
});
