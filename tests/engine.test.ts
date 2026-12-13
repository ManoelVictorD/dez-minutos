import { describe, expect, it } from 'vitest';
import { FOCOS, focosDaPartida } from '../src/lib/dados';
import {
  clicarSeguro, conceito, criarJogo, dicasRestantes, formatarTempo,
  pedirDica, progresso, restantes, tentarEliminar, tick, totalFocos,
} from '../src/lib/engine';
import type { EstadoJogo } from '../src/lib/engine';

function eliminarTodos(estado: EstadoJogo): EstadoJogo {
  let e = estado;
  for (const f of focosDaPartida(e.dificuldade)) {
    e = tentarEliminar(e, f.id, f.indiceCorreto).estado;
  }
  return e;
}

describe('engine — partida', () => {
  it('cria jogo clássico com 600s e 13 focos no normal', () => {
    const e = criarJogo('normal', 'classico');
    expect(e.fase).toBe('jogando');
    expect(e.tempoRestanteSeg).toBe(600);
    expect(totalFocos(e)).toBe(13);
    expect(restantes(e)).toBe(13);
    expect(e.pontos).toBe(0);
  });
  it('modo rápido começa com 120s; treino sem contagem', () => {
    expect(criarJogo('normal', 'rapido').tempoRestanteSeg).toBe(120);
    expect(criarJogo('normal', 'treino').tempoRestanteSeg).toBeNull();
  });
  it('dificuldade/modo inválidos caem no padrão seguro', () => {
    const e = criarJogo('x' as never, 'y' as never);
    expect(e.dificuldade).toBe('normal');
    expect(e.modo).toBe('classico');
  });
  it('eliminar com ação certa pontua e registra explicação', () => {
    const e = criarJogo('normal', 'classico');
    const f = FOCOS[0];
    const { estado, resultado } = tentarEliminar(e, f.id, f.indiceCorreto);
    expect(resultado.tipo).toBe('eliminado');
    expect(estado.pontos).toBe(100);
    expect(estado.eliminados).toContain(f.id);
    expect(estado.combo).toBe(1);
    if (resultado.tipo === 'eliminado') expect(resultado.explicacao.length).toBeGreaterThan(40);
  });
  it('combo aumenta pontos dos acertos seguidos', () => {
    let e = criarJogo('normal', 'classico');
    e = tentarEliminar(e, FOCOS[0].id, FOCOS[0].indiceCorreto).estado;
    const r = tentarEliminar(e, FOCOS[1].id, FOCOS[1].indiceCorreto);
    expect(r.estado.pontos).toBe(100 + 110);
    expect(r.estado.melhorCombo).toBe(2);
  });
  it('ação errada penaliza, zera combo e não elimina', () => {
    let e = criarJogo('normal', 'classico');
    e = tentarEliminar(e, FOCOS[0].id, FOCOS[0].indiceCorreto).estado;
    const errada = (FOCOS[1].indiceCorreto + 1) % 3;
    const { estado, resultado } = tentarEliminar(e, FOCOS[1].id, errada);
    expect(resultado.tipo).toBe('erro');
    expect(estado.pontos).toBe(75);
    expect(estado.combo).toBe(0);
    expect(estado.eliminados).not.toContain(FOCOS[1].id);
    expect(estado.erros).toBe(1);
  });
  it('pontos nunca ficam negativos', () => {
    const e = criarJogo('dificil', 'rapido');
    const errada = (FOCOS[0].indiceCorreto + 1) % 3;
    expect(tentarEliminar(e, FOCOS[0].id, errada).estado.pontos).toBe(0);
  });
  it('eliminar todos vence e soma bônus de tempo', () => {
    let e = criarJogo('normal', 'classico');
    e = tick(e, 100); // restam 500s
    e = eliminarTodos(e);
    expect(e.fase).toBe('vitoria');
    expect(e.bonusTempo).toBe(1000);
    expect(progresso(e)).toBe(1);
    expect(restantes(e)).toBe(0);
  });
  it('vitória no treino não tem bônus de tempo', () => {
    const e = eliminarTodos(criarJogo('facil', 'treino'));
    expect(e.fase).toBe('vitoria');
    expect(e.bonusTempo).toBe(0);
    expect(e.eliminados).toHaveLength(8);
  });
  it('tempo esgotado é derrota', () => {
    let e = criarJogo('normal', 'rapido');
    e = tick(e, 119);
    expect(e.fase).toBe('jogando');
    e = tick(e, 1);
    expect(e.fase).toBe('derrota');
    expect(e.tempoRestanteSeg).toBe(0);
  });
  it('treino nunca perde por tempo', () => {
    const e = tick(criarJogo('normal', 'treino'), 3600);
    expect(e.fase).toBe('jogando');
    expect(e.tempoDecorridoSeg).toBe(3600);
  });
  it('tick após fim de partida não muda nada', () => {
    const e = eliminarTodos(criarJogo('facil', 'classico'));
    expect(tick(e, 10)).toBe(e);
  });
  it('objeto seguro no difícil custa 10; no normal, nada', () => {
    let e = criarJogo('dificil', 'classico');
    e = tentarEliminar(e, FOCOS[0].id, FOCOS[0].indiceCorreto).estado; // 130
    const r = clicarSeguro(e, 'rede');
    expect(r.resultado.tipo).toBe('seguro');
    expect(r.estado.pontos).toBe(120);
    const n = clicarSeguro(criarJogo('normal', 'classico'), 'rede');
    expect(n.estado.pontos).toBe(0);
    expect(n.estado.cliquesSeguros).toBe(1);
  });
  it('dicas: normal tem 3 e custa 15; difícil não tem; fácil ilimitada', () => {
    const n = criarJogo('normal', 'classico');
    expect(dicasRestantes(n)).toBe(3);
    const comPontos = tentarEliminar(n, FOCOS[0].id, FOCOS[0].indiceCorreto).estado;
    const { estado, dica } = pedirDica(comPontos);
    expect(dica).toBeTruthy();
    expect(estado.pontos).toBe(85);
    expect(dicasRestantes(estado)).toBe(2);
    expect(pedirDica(criarJogo('dificil', 'classico')).dica).toBeNull();
    expect(dicasRestantes(criarJogo('facil', 'classico'))).toBe(Number.POSITIVE_INFINITY);
  });
  it('formatarTempo formata mm:ss e rejeita lixo', () => {
    expect(formatarTempo(600)).toBe('10:00');
    expect(formatarTempo(119)).toBe('01:59');
    expect(formatarTempo(0)).toBe('00:00');
    expect(formatarTempo(-5)).toBe('--:--');
    expect(formatarTempo('abc')).toBe('--:--');
    expect(formatarTempo(Number.NaN)).toBe('--:--');
  });
  it('conceito diferencia vitória perfeita e derrota', () => {
    expect(conceito(eliminarTodos(criarJogo('facil', 'treino')))).toContain('perfeita');
    expect(conceito(tick(criarJogo('normal', 'rapido'), 200))).toContain('relógio venceu');
  });
});

describe('engine — fuzz de entrada (A46)', () => {
  const lixo: unknown[] = [null, undefined, 42, -1, 3.5, Number.NaN, {}, [], '', 'pneu', '__proto__', 'a'.repeat(5000)];
  it('tentarEliminar com lixo nunca quebra nem elimina', () => {
    const e = criarJogo('normal', 'classico');
    for (const id of lixo) {
      for (const idx of lixo) {
        const { estado, resultado } = tentarEliminar(e, id, idx);
        expect(estado.eliminados).toHaveLength(0);
        expect(['ignorado', 'erro']).toContain(resultado.tipo);
      }
    }
  });
  it('clicarSeguro com lixo é ignorado', () => {
    const e = criarJogo('normal', 'classico');
    for (const id of lixo) {
      const { estado } = clicarSeguro(e, id);
      expect(estado.pontos).toBe(0);
    }
  });
  it('tick com lixo não avança nem volta o relógio', () => {
    const e = criarJogo('normal', 'classico');
    for (const s of [null, '10', -100, 0, Number.NaN, Number.POSITIVE_INFINITY, {}]) {
      expect(tick(e, s).tempoRestanteSeg).toBe(600);
    }
  });
  it('sequência pseudo-aleatória de ações mantém invariantes', () => {
    let seed = 42;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    let e = criarJogo('dificil', 'classico');
    for (let i = 0; i < 500; i++) {
      const f = FOCOS[Math.floor(rand() * FOCOS.length)];
      const op = Math.floor(rand() * 5) - 1;
      e = tentarEliminar(e, f.id, op).estado;
      e = tick(e, Math.floor(rand() * 3));
      expect(e.pontos).toBeGreaterThanOrEqual(0);
      expect(new Set(e.eliminados).size).toBe(e.eliminados.length);
      expect(e.eliminados.length).toBeLessThanOrEqual(13);
      if (e.tempoRestanteSeg !== null) expect(e.tempoRestanteSeg).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('auditoria 13/12 — chaves herdadas não são dificuldade/modo', () => {
  it('criarJogo com __proto__/constructor/toString cai no padrão seguro', () => {
    for (const lixo of ['__proto__', 'constructor', 'toString', 'hasOwnProperty']) {
      const e = criarJogo(lixo as never, lixo as never);
      expect(e.dificuldade).toBe('normal');
      expect(e.modo).toBe('classico');
      expect(Number.isFinite(e.tempoRestanteSeg)).toBe(true);
      expect(dicasRestantes(e)).not.toBeNaN();
    }
  });
});
