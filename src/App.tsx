import { useEffect, useMemo, useRef, useState } from 'react';
import { COMODOS, DIFICULDADES, DISTRACOES, FOCOS, FONTES, MODOS, focosDaPartida } from './lib/dados';
import type { Dificuldade, Foco, Modo } from './lib/dados';
import {
  clicarSeguro, conceito, criarJogo, dicasRestantes, formatarTempo,
  pedirDica, progresso, restantes, tentarEliminar, tick, totalFocos,
} from './lib/engine';
import type { EstadoJogo } from './lib/engine';
import { adicionarRecorde, lerPlacar, limparPlacar, salvarPlacar, sanitizarNome } from './lib/storage';
import type { Recorde } from './lib/storage';

type Aba = 'jogar' | 'guia' | 'recordes' | 'fontes';
const ABAS: { id: Aba; rotulo: string }[] = [
  { id: 'jogar', rotulo: 'Jogar' },
  { id: 'guia', rotulo: 'Guia dos focos' },
  { id: 'recordes', rotulo: 'Recordes' },
  { id: 'fontes', rotulo: 'Fontes' },
];

export default function App() {
  const [aba, setAba] = useState<Aba>('jogar');
  const [dificuldade, setDificuldade] = useState<Dificuldade>('normal');
  const [modo, setModo] = useState<Modo>('classico');
  const [jogo, setJogo] = useState<EstadoJogo | null>(null);
  const [pausado, setPausado] = useState(false);
  const [comodoAtual, setComodoAtual] = useState('quintal');
  const [inspecionando, setInspecionando] = useState<Foco | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [dicaAtual, setDicaAtual] = useState<string>('');
  const [placar, setPlacar] = useState<Recorde[]>(() => lerPlacar());
  const [nome, setNome] = useState('');
  const [salvo, setSalvo] = useState(false);
  const painelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!jogo || jogo.fase !== 'jogando' || pausado) return;
    const id = window.setInterval(() => setJogo((j) => (j ? tick(j, 1) : j)), 1000);
    return () => window.clearInterval(id);
  }, [jogo?.fase, pausado]); // eslint-disable-line react-hooks/exhaustive-deps

  const focosPartida = useMemo(
    () => (jogo ? focosDaPartida(jogo.dificuldade) : focosDaPartida(dificuldade)),
    [jogo, dificuldade],
  );

  function comecar() {
    setJogo(criarJogo(dificuldade, modo));
    setPausado(false);
    setComodoAtual('quintal');
    setInspecionando(null);
    setSalvo(false);
    setDicaAtual('');
    setFeedback('Vistoria começada! Percorra os cômodos, toque nos objetos com água parada e escolha a ação que elimina cada foco.');
  }

  function escolherAcao(indice: number) {
    if (!jogo || !inspecionando || pausado) return; // pausa pausa de verdade (auditoria 13/12)
    const { estado, resultado } = tentarEliminar(jogo, inspecionando.id, indice);
    setJogo(estado);
    if (resultado.tipo === 'eliminado') {
      setFeedback(`Foco eliminado! +${resultado.pontosGanhos} pontos. ${resultado.explicacao}`);
      setInspecionando(null);
    } else if (resultado.tipo === 'erro') {
      setFeedback(`Não resolveu (−${resultado.penalidade} pontos). ${resultado.explicacao} Tente outra ação.`);
    }
  }

  function clicarDistracao(id: string) {
    if (!jogo || pausado) return;
    const { estado, resultado } = clicarSeguro(jogo, id);
    setJogo(estado);
    if (resultado.tipo === 'seguro') {
      setFeedback(resultado.penalidade > 0
        ? `Objeto seguro (−${resultado.penalidade} pontos). ${resultado.explicacao}`
        : `Objeto seguro. ${resultado.explicacao}`);
    }
  }

  function usarDica() {
    if (!jogo || pausado) return;
    const { estado, dica } = pedirDica(jogo);
    setJogo(estado);
    setDicaAtual(dica ? `Dica: ${dica}` : 'Sem dicas restantes nesta dificuldade.');
  }

  function salvarRecorde() {
    if (!jogo || salvo) return;
    const novo = adicionarRecorde(placar, {
      nome: sanitizarNome(nome),
      pontos: jogo.pontos,
      dificuldade: jogo.dificuldade,
      modo: jogo.modo,
      focos: jogo.eliminados.length,
      tempoSeg: jogo.tempoDecorridoSeg,
      dataISO: new Date().toISOString(),
    });
    setPlacar(novo);
    // Honestidade de estado (auditoria 13/12): se o storage falhar,
    // não afirmar que salvou.
    if (salvarPlacar(novo)) {
      setSalvo(true);
      setFeedback('Recorde salvo no placar local deste aparelho.');
    } else {
      setFeedback('Não foi possível salvar o recorde neste aparelho (armazenamento indisponível).');
    }
  }

  const restantesNoComodo = (comodoId: string) =>
    focosPartida.filter((f) => f.comodo === comodoId && !(jogo?.eliminados.includes(f.id))).length;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16">
      <header className="pt-8 pb-4 text-center">
        <p className="text-sm font-bold tracking-widest text-coral-700 uppercase">10 minutos por semana contra a dengue</p>
        <h1 className="font-display text-5xl font-black text-folha-900">Dez Minutos</h1>
        <p className="mx-auto mt-2 max-w-2xl text-folha-900">
          Percorra a casa e o quintal, ache os focos do <em>Aedes aegypti</em> e elimine
          cada um com a ação certa — antes que o relógio acabe. O que você aprende aqui,
          você faz na sua casa de verdade.
        </p>
      </header>

      <nav aria-label="Seções do jogo" role="tablist" className="mb-6 flex flex-wrap justify-center gap-2">
        {ABAS.map((a) => (
          <button
            key={a.id} type="button" role="tab" aria-selected={aba === a.id}
            onClick={() => setAba(a.id)}
            className={`rounded-full px-5 py-2 font-bold ${aba === a.id ? 'bg-folha-800 text-areia-50' : 'bg-areia-200 text-folha-900 hover:bg-areia-300'}`}
          >
            {a.rotulo}
          </button>
        ))}
      </nav>

      {aba === 'jogar' && (
        <main id="conteudo" tabIndex={-1}>
          {!jogo && (
            <section aria-label="Preparar a vistoria" className="grid gap-6 rounded-3xl border-2 border-folha-800 bg-areia-50 p-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <div>
              <h2 className="font-display text-2xl font-bold text-folha-900">Como jogar</h2>
              <ol className="mt-2 list-decimal space-y-1 pl-6 text-folha-900">
                <li>Escolha a dificuldade e o modo de relógio.</li>
                <li>Percorra os 5 cômodos e toque (ou use Tab + Enter) nos objetos suspeitos.</li>
                <li>Para cada foco, escolha a ação que realmente elimina o criadouro — ação errada custa pontos.</li>
                <li>Elimine todos os focos antes do tempo acabar. Combo de acertos seguidos vale pontos extras.</li>
              </ol>

              <fieldset className="mt-6">
                <legend className="font-bold text-folha-900">Dificuldade</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {(Object.keys(DIFICULDADES) as Dificuldade[]).map((d) => (
                    <label key={d} className={`cursor-pointer rounded-2xl border-2 p-3 ${dificuldade === d ? 'border-coral-600 bg-coral-100' : 'border-areia-300 bg-areia-100'}`}>
                      <input type="radio" name="dificuldade" value={d} checked={dificuldade === d}
                        onChange={() => setDificuldade(d)} className="mr-2" />
                      <span className="font-bold text-folha-900">{DIFICULDADES[d].rotulo}</span>
                      <span className="mt-1 block text-sm text-folha-900">{DIFICULDADES[d].descricao}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="font-bold text-folha-900">Relógio</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {(Object.keys(MODOS) as Modo[]).map((m) => (
                    <label key={m} className={`cursor-pointer rounded-2xl border-2 p-3 ${modo === m ? 'border-coral-600 bg-coral-100' : 'border-areia-300 bg-areia-100'}`}>
                      <input type="radio" name="modo" value={m} checked={modo === m}
                        onChange={() => setModo(m)} className="mr-2" />
                      <span className="font-bold text-folha-900">{MODOS[m].rotulo}</span>
                      <span className="mt-1 block text-sm text-folha-900">{MODOS[m].descricao}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <button type="button" onClick={comecar}
                className="mt-6 w-full rounded-2xl bg-coral-600 px-6 py-4 text-xl font-black text-white hover:bg-coral-700 sm:w-auto">
                Começar a inspeção
              </button>
              <p className="mt-3 text-sm text-folha-900">
                Jogo educativo baseado nas orientações públicas do Ministério da Saúde.
                Não substitui a vistoria real nem a visita do agente de endemias.
              </p>
              </div>
              {/* Palco da casa: o jogo abria num card central estreito, sem
                  palco visual (auditoria de design 16/12/2026). Corte da
                  casa com os 5 cômodos da vistoria e o relógio da campanha. */}
              <figure className="flex flex-col justify-center rounded-3xl bg-folha-800 p-5 text-areia-50" aria-label="Palco: corte da casa com os cinco cômodos da vistoria">
                <svg viewBox="0 0 420 300" role="img" aria-label="Casa em corte: quintal, cozinha, banheiro, quarto e sala, com focos de água parada marcados" className="w-full">
                  <polygon points="30,90 210,20 390,90" fill="#b3402a" />
                  <rect x="55" y="90" width="310" height="180" rx="6" fill="#f7efdc" />
                  <line x1="160" y1="90" x2="160" y2="270" stroke="#1d4d33" strokeWidth="4" />
                  <line x1="265" y1="90" x2="265" y2="270" stroke="#1d4d33" strokeWidth="4" />
                  <line x1="55" y1="180" x2="365" y2="180" stroke="#1d4d33" strokeWidth="4" />
                  <text x="80" y="118" fontSize="15" fontWeight="700" fill="#1d4d33">Quintal</text>
                  <text x="182" y="118" fontSize="15" fontWeight="700" fill="#1d4d33">Cozinha</text>
                  <text x="282" y="118" fontSize="15" fontWeight="700" fill="#1d4d33">Banheiro</text>
                  <text x="85" y="208" fontSize="15" fontWeight="700" fill="#1d4d33">Quarto</text>
                  <text x="215" y="208" fontSize="15" fontWeight="700" fill="#1d4d33">Sala</text>
                  <circle cx="105" cy="150" r="11" fill="#2e86ab" />
                  <circle cx="212" cy="150" r="11" fill="#2e86ab" />
                  <circle cx="315" cy="150" r="11" fill="#2e86ab" />
                  <circle cx="110" cy="240" r="11" fill="#2e86ab" />
                  <circle cx="300" cy="240" r="11" fill="#2e86ab" />
                  <text x="105" y="155" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">!</text>
                  <text x="212" y="155" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">!</text>
                  <text x="315" y="155" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">!</text>
                  <text x="110" y="245" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">!</text>
                  <text x="300" y="245" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">!</text>
                </svg>
                <figcaption className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-sm font-bold">5 cômodos, focos escondidos em cada um</span>
                  <span className="rounded-full bg-areia-50 px-3 py-1 font-mono text-lg font-black text-folha-900">10:00</span>
                </figcaption>
              </figure>
            </section>
          )}

          {jogo && (
            <section aria-label="Vistoria em andamento">
              <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-5" role="status" aria-label="Placar da vistoria">
                <div className="rounded-2xl bg-folha-800 p-3 text-center text-areia-50">
                  <div className="text-xs font-bold tracking-wide uppercase">Tempo</div>
                  <div className="font-mono text-2xl font-black">
                    {jogo.tempoRestanteSeg === null ? formatarTempo(jogo.tempoDecorridoSeg) : formatarTempo(jogo.tempoRestanteSeg)}
                  </div>
                </div>
                <div className="rounded-2xl bg-areia-50 p-3 text-center ring-2 ring-folha-800">
                  <div className="text-xs font-bold tracking-wide text-folha-800 uppercase">Pontos</div>
                  <div className="font-mono text-2xl font-black text-folha-900">{jogo.pontos}</div>
                </div>
                <div className="rounded-2xl bg-areia-50 p-3 text-center ring-2 ring-folha-800">
                  <div className="text-xs font-bold tracking-wide text-folha-800 uppercase">Focos eliminados</div>
                  <div className="font-mono text-2xl font-black text-folha-900">{jogo.eliminados.length}/{totalFocos(jogo)}</div>
                </div>
                <div className="rounded-2xl bg-areia-50 p-3 text-center ring-2 ring-folha-800">
                  <div className="text-xs font-bold tracking-wide text-folha-800 uppercase">Combo</div>
                  <div className="font-mono text-2xl font-black text-folha-900">×{jogo.combo}</div>
                </div>
                <div className="rounded-2xl bg-areia-50 p-3 text-center ring-2 ring-folha-800">
                  <div className="text-xs font-bold tracking-wide text-folha-800 uppercase">Restam</div>
                  <div className="font-mono text-2xl font-black text-coral-700">{restantes(jogo)}</div>
                </div>
              </div>

              <div className="mb-4 h-4 overflow-hidden rounded-full bg-areia-200" role="progressbar"
                aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progresso(jogo) * 100)}
                aria-label="Progresso da vistoria">
                <div className="h-full bg-folha-600 transition-all" style={{ width: `${progresso(jogo) * 100}%` }} />
              </div>

              {jogo.fase === 'jogando' && (
                <>
                  <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Cômodos da casa">
                    {COMODOS.map((c) => (
                      <button key={c.id} type="button" onClick={() => { setComodoAtual(c.id); setInspecionando(null); }}
                        aria-pressed={comodoAtual === c.id}
                        className={`rounded-full px-4 py-2 font-bold ${comodoAtual === c.id ? 'bg-coral-600 text-white' : 'bg-areia-200 text-folha-900 hover:bg-areia-300'}`}>
                        {c.nome} ({restantesNoComodo(c.id)})
                      </button>
                    ))}
                  </div>

                  <p className="mb-2 text-folha-900">
                    <strong>{COMODOS.find((c) => c.id === comodoAtual)?.nome}:</strong>{' '}
                    {COMODOS.find((c) => c.id === comodoAtual)?.descricao}
                  </p>

                  <div className={`cena ${comodoAtual === 'laje' ? 'cena-laje' : comodoAtual === 'quintal' ? 'cena-quintal' : ''}`}
                    aria-label={`Cena: ${COMODOS.find((c) => c.id === comodoAtual)?.nome}`}>
                    {focosPartida.filter((f) => f.comodo === comodoAtual).map((f) => {
                      const eliminado = jogo.eliminados.includes(f.id);
                      return (
                        <button key={f.id} type="button" disabled={eliminado}
                          className={`objeto-cena ${eliminado ? 'eliminado' : 'com-agua'}`}
                          style={{ left: `${f.x}%`, top: `${f.y}%` }}
                          aria-label={eliminado ? `${f.nome} — foco eliminado` : `Inspecionar: ${f.nome}`}
                          onClick={() => { if (pausado) return; setInspecionando(f); painelRef.current?.focus(); }}>
                          <span className="icone" aria-hidden="true">{eliminado ? '✅' : f.icone}</span>
                          {DIFICULDADES[jogo.dificuldade].mostraRotulos && (
                            <span className="rotulo">{eliminado ? 'Eliminado' : f.nome}</span>
                          )}
                        </button>
                      );
                    })}
                    {DISTRACOES.filter((d) => d.comodo === comodoAtual).map((d) => (
                      <button key={d.id} type="button" className="objeto-cena"
                        style={{ left: `${d.x}%`, top: `${d.y}%` }}
                        aria-label={`Inspecionar: ${d.nome}`}
                        onClick={() => clicarDistracao(d.id)}>
                        <span className="icone" aria-hidden="true">{d.icone}</span>
                        {DIFICULDADES[jogo.dificuldade].mostraRotulos && <span className="rotulo">{d.nome}</span>}
                      </button>
                    ))}
                  </div>

                  {inspecionando && (
                    <div ref={painelRef} tabIndex={-1} className="mt-4 rounded-3xl border-2 border-coral-600 bg-areia-50 p-5"
                      aria-label={`Inspecionando: ${inspecionando.nome}`}>
                      <h3 className="font-display text-xl font-bold text-folha-900">
                        <span aria-hidden="true">{inspecionando.icone} </span>{inspecionando.nome}
                      </h3>
                      <p className="mt-1 text-folha-900">{inspecionando.risco}</p>
                      <p className="mt-3 font-bold text-folha-900">Qual ação elimina este foco?</p>
                      <div className="mt-2 grid gap-2">
                        {inspecionando.opcoes.map((op, i) => (
                          <button key={op} type="button" onClick={() => escolherAcao(i)}
                            className="rounded-2xl bg-areia-100 px-4 py-3 text-left font-semibold text-folha-900 ring-2 ring-areia-300 hover:ring-folha-700">
                            {op}
                          </button>
                        ))}
                      </div>
                      <button type="button" onClick={() => setInspecionando(null)}
                        className="mt-3 font-bold text-coral-700 underline">Voltar sem agir</button>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => setPausado((p) => !p)}
                      className="rounded-full bg-folha-800 px-5 py-2 font-bold text-areia-50">
                      {pausado ? 'Continuar' : 'Pausar'}
                    </button>
                    <button type="button" onClick={usarDica} disabled={dicasRestantes(jogo) <= 0}
                      className="rounded-full bg-areia-200 px-5 py-2 font-bold text-folha-900 disabled:opacity-50">
                      Pedir dica ({dicasRestantes(jogo) === Number.POSITIVE_INFINITY ? 'ilimitadas' : dicasRestantes(jogo)})
                    </button>
                    <button type="button" onClick={() => { setJogo(null); setInspecionando(null); }}
                      className="rounded-full bg-areia-200 px-5 py-2 font-bold text-folha-900">
                      Desistir e voltar
                    </button>
                  </div>
                  {pausado && <p className="mt-2 font-bold text-coral-700">Vistoria pausada — relógio e ações parados. Toque em Continuar para retomar.</p>}
                  {dicaAtual && <p className="mt-2 font-semibold text-folha-800">{dicaAtual}</p>}
                </>
              )}

              {jogo.fase !== 'jogando' && (
                <div className="rounded-3xl border-2 border-folha-800 bg-areia-50 p-6 text-center">
                  <h2 className="font-display text-3xl font-black text-folha-900">
                    {jogo.fase === 'vitoria' ? 'Casa protegida! 🎉' : 'O tempo acabou ⏰'}
                  </h2>
                  <p className="mt-2 text-folha-900">{conceito(jogo)}</p>
                  <dl className="mx-auto mt-4 grid max-w-lg grid-cols-2 gap-2 text-left text-folha-900 sm:grid-cols-4">
                    <div><dt className="text-xs font-bold uppercase">Pontos</dt><dd className="font-mono text-xl font-black">{jogo.pontos}</dd></div>
                    <div><dt className="text-xs font-bold uppercase">Focos</dt><dd className="font-mono text-xl font-black">{jogo.eliminados.length}/{totalFocos(jogo)}</dd></div>
                    <div><dt className="text-xs font-bold uppercase">Melhor combo</dt><dd className="font-mono text-xl font-black">×{jogo.melhorCombo}</dd></div>
                    <div><dt className="text-xs font-bold uppercase">Bônus de tempo</dt><dd className="font-mono text-xl font-black">{jogo.bonusTempo}</dd></div>
                  </dl>
                  {jogo.fase === 'derrota' && (
                    <p className="mt-3 text-folha-900">
                      Ficaram {restantes(jogo)} foco(s):{' '}
                      {focosPartida.filter((f) => !jogo.eliminados.includes(f.id)).map((f) => f.nome).join('; ')}.
                    </p>
                  )}
                  {!salvo ? (
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                      <label htmlFor="nome-recorde" className="font-bold text-folha-900">Seu nome para o placar:</label>
                      <input id="nome-recorde" value={nome} onChange={(e) => setNome(e.target.value)}
                        maxLength={24} placeholder="Ex.: Maria"
                        className="rounded-xl bg-white px-3 py-2 text-folha-900 ring-2 ring-areia-300" />
                      <button type="button" onClick={salvarRecorde}
                        className="rounded-full bg-folha-800 px-5 py-2 font-bold text-areia-50">Salvar recorde</button>
                    </div>
                  ) : (
                    <p className="mt-4 font-bold text-folha-800">Recorde salvo! Veja na aba Recordes.</p>
                  )}
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button type="button" onClick={comecar}
                      className="rounded-full bg-coral-600 px-6 py-3 font-black text-white hover:bg-coral-700">Jogar de novo</button>
                    <button type="button" onClick={() => setJogo(null)}
                      className="rounded-full bg-areia-200 px-6 py-3 font-bold text-folha-900">Mudar dificuldade</button>
                  </div>
                  <p className="mt-4 text-sm text-folha-900">
                    Agora a parte que importa: reserve 10 minutos esta semana e faça esta
                    mesma vistoria na sua casa de verdade.
                  </p>
                </div>
              )}

              <div aria-live="polite" className="mt-4 rounded-2xl bg-folha-100 p-4 font-semibold text-folha-900">
                {feedback || 'Toque em um objeto para inspecionar.'}
              </div>
            </section>
          )}
        </main>
      )}

      {aba === 'guia' && (
        <main id="conteudo" tabIndex={-1}>
          <h2 className="font-display text-3xl font-black text-folha-900">Guia dos 13 focos</h2>
          <p className="mt-2 max-w-3xl text-folha-900">
            Checklist jogável <strong>baseado nas orientações públicas</strong> do Ministério da
            Saúde (10 passos, 01/02/2024; dez dicas, 03/11/2025) e da campanha dos
            10 minutos por semana (nov/2024). Não é uma lista oficial única de 13 itens
            da Fiocruz ou do Ministério — veja a aba Fontes.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {FOCOS.map((f, i) => (
              <article key={f.id} className="rounded-3xl bg-areia-50 p-4 ring-2 ring-areia-300">
                <h3 className="font-bold text-folha-900">
                  <span aria-hidden="true">{f.icone} </span>{i + 1}. {f.nome}
                  <span className="ml-2 rounded-full bg-folha-100 px-2 py-0.5 text-xs font-bold text-folha-800">
                    {COMODOS.find((c) => c.id === f.comodo)?.nome}
                  </span>
                </h3>
                <p className="mt-1 text-sm text-folha-900"><strong>Ação certa:</strong> {f.opcoes[f.indiceCorreto]}.</p>
                <p className="mt-1 text-sm text-folha-900">{f.explicacao}</p>
              </article>
            ))}
          </div>
        </main>
      )}

      {aba === 'recordes' && (
        <main id="conteudo" tabIndex={-1}>
          <h2 className="font-display text-3xl font-black text-folha-900">Recordes neste aparelho</h2>
          <p className="mt-2 text-folha-900">Placar 100% local: fica no seu navegador, nada sai daqui.</p>
          {placar.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-areia-50 p-4 font-semibold text-folha-900 ring-2 ring-areia-300">
              Nenhum recorde ainda. Faça a primeira vistoria!
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full rounded-2xl bg-areia-50 text-left text-folha-900 ring-2 ring-areia-300">
                <thead>
                  <tr className="border-b-2 border-areia-300">
                    <th className="p-3">#</th><th className="p-3">Nome</th><th className="p-3">Pontos</th>
                    <th className="p-3">Dificuldade</th><th className="p-3">Modo</th><th className="p-3">Focos</th><th className="p-3">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {placar.map((r, i) => (
                    <tr key={`${r.dataISO}-${i}`} className="border-b border-areia-200">
                      <td className="p-3 font-mono">{i + 1}</td>
                      <td className="p-3 font-bold">{r.nome}</td>
                      <td className="p-3 font-mono font-black">{r.pontos}</td>
                      <td className="p-3">{DIFICULDADES[r.dificuldade].rotulo.split(' — ')[0]}</td>
                      <td className="p-3">{MODOS[r.modo].rotulo.split(' — ')[0]}</td>
                      <td className="p-3 font-mono">{r.focos}</td>
                      <td className="p-3">{new Date(r.dataISO).toLocaleDateString('pt-BR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {placar.length > 0 && (
            <button type="button" onClick={() => { limparPlacar(); setPlacar([]); }}
              className="mt-4 rounded-full bg-areia-200 px-5 py-2 font-bold text-folha-900">
              Apagar placar local
            </button>
          )}
        </main>
      )}

      {aba === 'fontes' && (
        <main id="conteudo" tabIndex={-1} className="rounded-3xl bg-areia-50 p-6 ring-2 ring-areia-300">
          <h2 className="font-display text-3xl font-black text-folha-900">Fontes e limites</h2>
          <p className="mt-2 text-folha-900">
            A campanha dos <strong>10 minutos por semana</strong> é do Ministério da Saúde e da
            Secretaria de Comunicação Social: uma vistoria semanal interrompe o ciclo do
            <em> Aedes aegypti</em>, que leva de 7 a 10 dias do ovo ao mosquito adulto.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-folha-900">
            {FONTES.map((f) => (
              <li key={f.url}>
                <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-bold text-folha-800 underline">
                  {f.titulo}
                </a>{' '}— {f.data}. Consultado em 13/12/2026.
              </li>
            ))}
          </ul>
          <h3 className="mt-5 font-bold text-folha-900">O que este jogo é — e o que não é</h3>
          <ul className="mt-1 list-disc space-y-1 pl-6 text-folha-900">
            <li>É um jogo educativo: os 13 focos são um checklist baseado nas orientações públicas acima, não uma lista oficial única de 13 itens.</li>
            <li>Não substitui a vistoria real, o agente de endemias nem orientação médica. Febre e dor atrás dos olhos: procure a Unidade Básica de Saúde.</li>
            <li>Foco que você não consegue eliminar (terreno baldio, piscina abandonada): acione a vigilância em saúde ou a prefeitura.</li>
            <li>Sem conta, sem rastreamento: o placar fica só no seu aparelho.</li>
          </ul>
        </main>
      )}

      <footer className="mt-10 text-center text-sm text-folha-900">
        Dez Minutos — jogo educativo gratuito e de código aberto (MIT), feito por Manoel Victor Duarte.
        Reserve 10 minutos por semana: sua casa sem água parada é a melhor vacina contra o mosquito.
      </footer>
    </div>
  );
}
