// Profundidade (auditoria 13/12, frente 3): progresso/restantes, teto de
// combo, relógio nas bordas, dicas, conceito, integridade das configs e
// placar nos limites de validação.
import { describe, expect, it } from 'vitest';
import { COMODOS, DIFICULDADES, DISTRACOES, FOCOS, MODOS, focosDaPartida } from '../src/lib/dados';
import type { Dificuldade, Modo } from '../src/lib/dados';
import {
  clicarSeguro, conceito, criarJogo, dicasRestantes, formatarTempo,
  pedirDica, progresso, restantes, tick, tentarEliminar, totalFocos,
} from '../src/lib/engine';
import type { EstadoJogo } from '../src/lib/engine';
import {
  adicionarRecorde, parsePlacar, sanitizarNome, validarRecorde, MAX_RECORDES,
} from '../src/lib/storage';

function eliminar(estado: EstadoJogo, focoId: string): EstadoJogo {
  const foco = FOCOS.find((f) => f.id === focoId);
  if (!foco) throw new Error(focoId);
  return tentarEliminar(estado, focoId, foco.indiceCorreto).estado;
}
function vencer(dificuldade: Dificuldade = 'normal', modo: Modo = 'treino'): EstadoJogo {
  let e = criarJogo(dificuldade, modo);
  for (const f of focosDaPartida(dificuldade)) e = eliminar(e, f.id);
  return e;
}
const recorde = (parcial: Record<string, unknown> = {}) => ({
  nome: 'Ana', pontos: 1000, dificuldade: 'normal', modo: 'classico',
  focos: 13, tempoSeg: 300, dataISO: new Date().toISOString(), ...parcial,
});

describe('engine — progresso e restantes', () => {
  it('começa 0, avança por foco e fecha em 1 na vitória', () => {
    let e = criarJogo('facil', 'treino');
    expect(totalFocos(e)).toBe(8);
    expect(restantes(e)).toBe(8);
    expect(progresso(e)).toBe(0);
    e = eliminar(e, focosDaPartida('facil')[0].id);
    expect(restantes(e)).toBe(7);
    expect(progresso(e)).toBeCloseTo(1 / 8);
    const v = vencer('facil');
    expect(progresso(v)).toBe(1);
    expect(restantes(v)).toBe(0);
  });
  it('foco fora da dificuldade fácil é ignorado, não eliminado', () => {
    const e = criarJogo('facil', 'treino');
    const fora = FOCOS.find((f) => !focosDaPartida('facil').some((x) => x.id === f.id));
    const r = tentarEliminar(e, fora?.id, fora?.indiceCorreto);
    expect(r.resultado.tipo).toBe('ignorado');
    expect(r.estado.eliminados).toHaveLength(0);
  });
  it('repetir foco eliminado e agir após vitória são ignorados', () => {
    const e = eliminar(criarJogo('normal', 'treino'), 'pneu');
    expect(tentarEliminar(e, 'pneu', 0).resultado.tipo).toBe('ignorado');
    const v = vencer();
    expect(tentarEliminar(v, 'pneu', 0).resultado.tipo).toBe('ignorado');
    expect(clicarSeguro(v, 'rede').resultado.tipo).toBe('ignorado');
    expect(pedirDica(v).dica).toBeNull();
  });
});

describe('engine — pontuação e combo', () => {
  it('bônus de combo tem teto (+100) mesmo em sequência longa', () => {
    let e = criarJogo('normal', 'treino');
    const ganhos: number[] = [];
    for (const f of focosDaPartida('normal')) {
      const r = tentarEliminar(e, f.id, f.indiceCorreto);
      if (r.resultado.tipo === 'eliminado') ganhos.push(r.resultado.pontosGanhos);
      e = r.estado;
    }
    expect(ganhos[0]).toBe(100);
    expect(ganhos[1]).toBe(110);
    expect(Math.max(...ganhos)).toBe(200); // 100 + teto de combo
    expect(e.melhorCombo).toBe(13);
  });
  it('erro zera combo mas preserva melhorCombo e eliminados', () => {
    let e = criarJogo('normal', 'treino');
    e = eliminar(e, 'pneu');
    e = eliminar(e, 'lona');
    const foco = FOCOS.find((f) => f.id === 'calha');
    const errada = ((foco?.indiceCorreto ?? 0) + 1) % 3;
    const r = tentarEliminar(e, 'calha', errada);
    expect(r.resultado.tipo).toBe('erro');
    expect(r.estado.combo).toBe(0);
    expect(r.estado.melhorCombo).toBe(2);
    expect(r.estado.eliminados).toHaveLength(2);
    expect(r.estado.erros).toBe(1);
  });
  it('clique seguro no fácil não penaliza nem zera combo', () => {
    let e = eliminar(criarJogo('facil', 'treino'), 'pneu');
    const r = clicarSeguro(e, 'bicicleta');
    expect(r.resultado.tipo).toBe('seguro');
    expect(r.estado.pontos).toBe(e.pontos);
    expect(r.estado.combo).toBe(1);
    expect(r.estado.cliquesSeguros).toBe(1);
    e = r.estado;
    expect(clicarSeguro(e, 'nao-existe').resultado.tipo).toBe('ignorado');
  });
});

describe('engine — relógio nas bordas', () => {
  it('tick exato no restante é derrota; um segundo antes não', () => {
    const e = criarJogo('normal', 'rapido'); // 120s
    expect(tick(e, 119).fase).toBe('jogando');
    expect(tick(e, 119).tempoRestanteSeg).toBe(1);
    const fim = tick(e, 120);
    expect(fim.fase).toBe('derrota');
    expect(fim.tempoRestanteSeg).toBe(0);
  });
  it('tick fracionário abaixo de 1s não avança; passo gigante é limitado', () => {
    const e = criarJogo('normal', 'classico');
    expect(tick(e, 0.5)).toBe(e);
    expect(tick(e, -10)).toBe(e);
    expect(tick(e, Number.NaN)).toBe(e);
    const treino = tick(criarJogo('normal', 'treino'), 999999);
    expect(treino.tempoDecorridoSeg).toBe(3600); // teto por tick
    expect(treino.fase).toBe('jogando');
  });
  it('bônus de tempo na vitória clássica é 2x o restante', () => {
    let e = tick(criarJogo('normal', 'classico'), 100); // restam 500
    for (const f of focosDaPartida('normal')) e = eliminar(e, f.id);
    expect(e.fase).toBe('vitoria');
    expect(e.bonusTempo).toBe(1000);
  });
  it('formatarTempo nas bordas', () => {
    expect(formatarTempo(0)).toBe('00:00');
    expect(formatarTempo(59.9)).toBe('00:59');
    expect(formatarTempo(600)).toBe('10:00');
    expect(formatarTempo(3599)).toBe('59:59');
    expect(formatarTempo(-1)).toBe('--:--');
    expect(formatarTempo('10:00')).toBe('--:--');
    expect(formatarTempo(null)).toBe('--:--');
  });
});

describe('engine — dicas e conceito', () => {
  it('dica aponta próximo foco, custa 15 sem deixar pontos negativos', () => {
    const e = criarJogo('normal', 'treino');
    const r = pedirDica(e);
    expect(r.dica).toBe(focosDaPartida('normal')[0].dica);
    expect(r.estado.dicasUsadas).toBe(1);
    expect(r.estado.pontos).toBe(0); // tinha 0: não fica negativo
    expect(dicasRestantes(r.estado)).toBe(2);
  });
  it('dicas esgotam no normal e são ilimitadas no fácil', () => {
    let e = criarJogo('normal', 'treino');
    for (let i = 0; i < 3; i += 1) e = pedirDica(e).estado;
    expect(dicasRestantes(e)).toBe(0);
    expect(pedirDica(e).dica).toBeNull();
    expect(dicasRestantes(criarJogo('facil', 'treino'))).toBe(Number.POSITIVE_INFINITY);
    expect(dicasRestantes(criarJogo('dificil', 'treino'))).toBe(0);
  });
  it('conceito diferencia perfeita, com poucos erros, com muitos e derrota', () => {
    expect(conceito(vencer())).toContain('perfeita');
    expect(conceito({ ...vencer(), erros: 2 })).toContain('hábito semanal');
    expect(conceito({ ...vencer(), erros: 5 })).toContain('mais rápida');
    expect(conceito({ ...vencer(), cliquesSeguros: 1 })).not.toContain('perfeita');
    expect(conceito(tick(criarJogo('normal', 'rapido'), 120))).toContain('relógio venceu');
    expect(conceito(criarJogo('normal', 'treino'))).toContain('andamento');
  });
});

describe('dados — integridade das configurações', () => {
  it('dificuldades coerentes: pontos sobem, dicas descem, fácil sem penalidade segura', () => {
    expect(DIFICULDADES.facil.totalFocos).toBe(8);
    expect(DIFICULDADES.normal.totalFocos).toBe(FOCOS.length);
    expect(DIFICULDADES.dificil.pontosPorFoco).toBeGreaterThan(DIFICULDADES.normal.pontosPorFoco);
    expect(DIFICULDADES.dificil.mostraRotulos).toBe(false);
    expect(DIFICULDADES.facil.penalidadeSeguro).toBe(0);
    expect(MODOS.treino.segundos).toBeNull();
  });
  it('focosDaPartida devolve cópia: mutar não contamina o catálogo', () => {
    const lista = focosDaPartida('normal');
    lista.pop();
    expect(FOCOS).toHaveLength(13);
    expect(focosDaPartida('normal')).toHaveLength(13);
    const facil = focosDaPartida('facil');
    expect(facil.every((f) => FOCOS.some((x) => x.id === f.id))).toBe(true);
  });
  it('distrações em cômodos existentes e dentro da cena', () => {
    const comodos = new Set(COMODOS.map((c) => c.id));
    for (const d of DISTRACOES) {
      expect(comodos.has(d.comodo), d.id).toBe(true);
      expect(d.x).toBeGreaterThanOrEqual(0);
      expect(d.x).toBeLessThanOrEqual(100);
      expect(d.y).toBeGreaterThanOrEqual(0);
      expect(d.y).toBeLessThanOrEqual(100);
      expect(d.explicacao.length).toBeGreaterThan(10);
    }
  });
});

describe('storage — limites do recorde', () => {
  it('aceita fronteiras exatas e rejeita um além', () => {
    expect(validarRecorde(recorde({ pontos: 10000, focos: 13, tempoSeg: 7200 }))).not.toBeNull();
    expect(validarRecorde(recorde({ pontos: 10001 }))).toBeNull();
    expect(validarRecorde(recorde({ focos: 14 }))).toBeNull();
    expect(validarRecorde(recorde({ tempoSeg: 7201 }))).toBeNull();
    expect(validarRecorde(recorde({ pontos: -1 }))).toBeNull();
    expect(validarRecorde(recorde({ pontos: 99.9 }))?.pontos).toBe(99);
  });
  it('data antiga demais ou futura demais é rejeitada', () => {
    expect(validarRecorde(recorde({ dataISO: '2019-12-31T00:00:00.000Z' }))).toBeNull();
    const futuro = new Date(Date.now() + 2 * 86_400_000).toISOString();
    expect(validarRecorde(recorde({ dataISO: futuro }))).toBeNull();
    expect(validarRecorde(recorde({ dataISO: 'não é data' }))).toBeNull();
    expect(validarRecorde(recorde({ dificuldade: '__proto__' }))).toBeNull();
    expect(validarRecorde(recorde({ modo: 'infinito' }))).toBeNull();
  });
  it('nome só de HTML/controle vira Anônimo; nome longo corta em 24', () => {
    expect(sanitizarNome('<script></script>')).not.toContain('<');
    expect(sanitizarNome('<<<>>>')).toBe('Anônimo');
    expect(sanitizarNome('')).toBe('Anônimo');
    expect(sanitizarNome(42)).toBe('Anônimo');
    expect([...sanitizarNome('a'.repeat(50))]).toHaveLength(24);
  });
  it('parsePlacar: string gigante, não-lista e corte em 10 ordenado', () => {
    expect(parsePlacar('x'.repeat(100001))).toEqual([]);
    expect(parsePlacar('{"a":1}')).toEqual([]);
    expect(parsePlacar(null)).toEqual([]);
    const muitos = Array.from({ length: 15 }, (_, i) => recorde({ nome: `J${i}`, pontos: i * 100 }));
    const placar = parsePlacar(JSON.stringify(muitos));
    expect(placar).toHaveLength(MAX_RECORDES);
    expect(placar[0].pontos).toBe(1400);
    expect(placar.at(-1)?.pontos).toBe(500);
  });
  it('adicionarRecorde inválido mantém placar válido ordenado', () => {
    const atual = parsePlacar([recorde({ pontos: 500 })]);
    const depois = adicionarRecorde(atual, { lixo: true });
    expect(depois).toHaveLength(1);
    expect(depois[0].pontos).toBe(500);
    const comNovo = adicionarRecorde(atual, recorde({ nome: 'Bia', pontos: 900 }));
    expect(comNovo.map((r) => r.nome)).toEqual(['Bia', 'Ana']);
  });
});
