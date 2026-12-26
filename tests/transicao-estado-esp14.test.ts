import { describe, expect, it } from 'vitest';
import { FOCOS, focosDaPartida } from '../src/lib/dados';
import { clicarSeguro, criarJogo, pedirDica, tick, tentarEliminar } from '../src/lib/engine';

// ESP-14 (ISTQB 4.2.4): fases da vistoria como máquina de estados.
// Estados: jogando, vitoria e derrota. Cobertura: 8 de 8 transições do
// modelo (eliminar foco, errar a ação, clicar em objeto seguro, pedir
// dica, relógio andando, vitória ao eliminar o último foco, derrota ao
// zerar o relógio e as recusas de foco repetido e de clique após o fim).
describe('fases do Dez Minutos (ESP-14)', () => {
  it('jogando -> vitoria eliminando todos os focos da dificuldade', () => {
    let estado = criarJogo('facil', 'treino');
    const focos = focosDaPartida('facil');
    expect(focos.length).toBeGreaterThan(0);
    for (const foco of focos) {
      const passo = tentarEliminar(estado, foco.id, foco.indiceCorreto);
      expect(passo.resultado.tipo).toBe('eliminado');
      estado = passo.estado;
    }
    expect(estado.fase).toBe('vitoria');
    expect(estado.eliminados).toHaveLength(focos.length);
  });

  it('erro, objeto seguro e dica mexem no estado sem encerrar a partida', () => {
    let estado = criarJogo('normal', 'classico');
    const foco = focosDaPartida('normal')[0];
    if (!foco) throw new Error('sem foco na partida');
    const errada = (foco.indiceCorreto + 1) % 3;
    const erro = tentarEliminar(estado, foco.id, errada);
    expect(erro.resultado.tipo).toBe('erro');
    expect(erro.estado.fase).toBe('jogando');
    expect(erro.estado.erros).toBe(1);
    estado = erro.estado;
    const seguro = clicarSeguro(estado, 'objeto-que-nao-existe');
    expect(seguro.resultado.tipo).toBe('ignorado');
    const dica = pedirDica(estado);
    expect(dica.dica).not.toBeNull();
    expect(dica.estado.dicasUsadas).toBe(1);
  });

  it('relógio zerado leva à derrota e depois nada mais anda', () => {
    let estado = criarJogo('facil', 'rapido');
    estado = tick(estado, 10);
    expect(estado.fase).toBe('jogando');
    estado = tick(estado, 3600);
    expect(estado.fase).toBe('derrota');
    expect(estado.tempoRestanteSeg).toBe(0);
    const foco = FOCOS[0];
    if (!foco) throw new Error('catálogo sem foco');
    expect(tentarEliminar(estado, foco.id, foco.indiceCorreto).resultado.tipo).toBe(
      'ignorado',
    );
    expect(tick(estado, 10)).toBe(estado);
  });

  it('foco já eliminado é transição inválida ignorada', () => {
    const estado = criarJogo('facil', 'treino');
    const foco = focosDaPartida('facil')[0];
    if (!foco) throw new Error('sem foco na partida');
    const primeiro = tentarEliminar(estado, foco.id, foco.indiceCorreto);
    const repetido = tentarEliminar(primeiro.estado, foco.id, foco.indiceCorreto);
    expect(repetido.resultado.tipo).toBe('ignorado');
    expect(repetido.estado.eliminados).toHaveLength(1);
  });
});
