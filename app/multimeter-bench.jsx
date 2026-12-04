'use client';

import { useState } from 'react';
import {
  initialMultimeterState,
  measureMultimeter,
  multimeterModes,
  multimeterTerminals,
  resistanceRanges,
} from './multimeter-model';
import './multimeter-bench.css';

const terminalPositions = {
  A: [52, 48],
  B: [52, 118],
  C: [152, 48],
  D: [315, 48],
  E: [315, 118],
};

const resultLabels = {
  blocked: 'Medição bloqueada',
  waiting: 'Preparação',
  measured: 'Leitura',
  open: 'Circuito aberto',
  'out-of-range': 'Fora da faixa',
};

function Multimeter({ state, result, update }) {
  const mode = multimeterModes.find(option => option.id === state.mode);
  const continuity = state.mode === 'continuity' && (result.status === 'measured' || result.status === 'open');

  function toggleCable(probe) {
    const key = probe + 'Plugged';
    update({ [key]: !state[key] });
  }

  return <section className="card multimeter-instrument">
    <div className="card-head"><h2>Multímetro digital</h2></div>
    <div className="multimeter-case">
      <div className="multimeter-screen" aria-hidden="true">
        <span>{mode.symbol} {continuity && (result.beep ? '· Bipe' : '· Sem bipe')}</span>
        <div><strong>{result.display}</strong>{result.unit && <b>{result.unit}</b>}</div>
      </div>
      <div className="multimeter-selector">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" className="multimeter-dial-rim" />
          {multimeterModes.map(option => <line key={option.id} x1="50" y1="7" x2="50" y2="12"
            transform={`rotate(${option.angle} 50 50)`} className="multimeter-dial-tick" />)}
          <circle cx="50" cy="50" r="31" className="multimeter-dial-center" />
          <path d="M50 25v12" transform={`rotate(${mode.angle} 50 50)`} className="multimeter-dial-needle" />
        </svg>
        <div className="multimeter-modes" role="group" aria-label="Modo do multímetro">
          {multimeterModes.map(option => <button type="button" key={option.id} aria-pressed={state.mode === option.id}
            onClick={() => update({ mode: option.id })}>
            <span aria-hidden="true">{option.symbol}</span>{option.label}
          </button>)}
        </div>
      </div>
      {state.mode === 'resistance' && <label className="multimeter-range">
        Faixa de resistência
        <select value={state.range} onChange={event => update({ range: Number(event.target.value) })}>
          {resistanceRanges.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>}
      <div className="multimeter-jacks" role="group" aria-label="Cabos conectados aos bornes">
        <button type="button" aria-pressed={state.blackPlugged} onClick={() => toggleCable('black')}>
          <i aria-hidden="true" /><span><b>COM</b><small>Cabo preto</small></span>
        </button>
        <button type="button" aria-pressed={state.redPlugged} onClick={() => toggleCable('red')}>
          <i aria-hidden="true" /><span><b>VΩ</b><small>Cabo vermelho</small></span>
        </button>
      </div>
    </div>
  </section>;
}

function MultimeterCircuit({ state, activeProbe, selectProbe, update }) {
  const { sourceConnected, resistorIsolated, black, red } = state;

  return <section className="card multimeter-circuit">
    <div className="card-head"><h2>Circuito de teste</h2><span className="board-name">Fonte de 5 V</span></div>
    <div className="multimeter-circuit-controls">
      <div className="multimeter-switches" role="group" aria-label="Montagem do circuito">
        <button type="button" className="secondary" data-on={sourceConnected}
          onClick={() => update({ sourceConnected: !sourceConnected })}>
          {sourceConnected ? 'Desconectar fonte' : 'Conectar fonte'}
        </button>
        <button type="button" className="secondary" data-on={resistorIsolated} disabled={sourceConnected}
          onClick={() => update({ resistorIsolated: !resistorIsolated })}>
          {resistorIsolated ? 'Reinstalar resistor' : 'Isolar resistor'}
        </button>
      </div>
      <p className="multimeter-probe-help">Escolha uma ponta e depois toque em um terminal do desenho.</p>
      <div className="multimeter-probe-controls">
        <div role="group" aria-label="Ponta ativa" className="multimeter-probes">
          {[
            { id: 'black', label: 'Preta' },
            { id: 'red', label: 'Vermelha' },
          ].map(probe => <button type="button" className="secondary" data-probe={probe.id} key={probe.id}
            aria-pressed={activeProbe === probe.id} onClick={() => selectProbe(probe.id)}>
            <i aria-hidden="true" />{probe.label} · {state[probe.id] ?? 'solta'}
          </button>)}
        </div>
        <button type="button" className="text-button" disabled={!black || !red}
          onClick={() => update({ black: red, red: black })}>Trocar pontas</button>
      </div>
      <figure className="multimeter-board">
        <div className="multimeter-wiring" role="group" aria-label="Terminais do circuito">
          <svg viewBox="0 0 368 160" preserveAspectRatio="none" aria-hidden="true">
            <path className="multimeter-wire multimeter-feed" data-powered={sourceConnected}
              d={resistorIsolated ? 'M52 48h43' : 'M52 48h100'} />
            {resistorIsolated && <path className="multimeter-wire" d="M116 48h36" />}
            <path className="multimeter-wire"
              d={resistorIsolated ? 'M315 48v25m0 24v21H52' : 'M315 48v70H52'} />
            <path className="multimeter-wire" d="M152 48h50m64 0h49" />
            <rect x="202" y="36" width="64" height="24" rx="5" className="multimeter-resistor" />
            <g className="multimeter-resistor-bands">
              <path d="M213 38v20m9-20v20" stroke="#c24d1f" />
              <path d="M231 38v20" stroke="#754428" />
              <path d="M253 38v20" stroke="#a47508" />
            </g>
            <text x="234" y="79" textAnchor="middle">330 Ω</text>
            <path className="multimeter-wire multimeter-feed" data-powered={sourceConnected}
              d={sourceConnected ? 'M52 48v30' : 'M52 48v8m0 0l12 10m-12 4v8'} />
            <path className="multimeter-wire" d="M39 78h26m-21 10h16m-8 0v30" />
            <text x="76" y="89">5 V</text>
          </svg>
          {Object.entries(terminalPositions).map(([terminal, [x, y]]) => {
            const hasBlack = black === terminal;
            const hasRed = red === terminal;
            return <button type="button" className="multimeter-contact" key={terminal}
              style={{ '--contact-x': `${x / 368 * 100}%`, '--contact-y': `${y / 160 * 100}%` }}
              data-row={y === 48 ? 'top' : 'bottom'} data-black={hasBlack} data-red={hasRed}
              aria-label={`${terminal}, ${multimeterTerminals[terminal]}${hasBlack ? ', ponta preta' : ''}${hasRed ? ', ponta vermelha' : ''}`}
              aria-pressed={state[activeProbe] === terminal}
              onClick={() => update({ [activeProbe]: state[activeProbe] === terminal ? null : terminal })}>
              <span className="multimeter-contact-point">{terminal}</span>
              <span className="multimeter-contact-label">{multimeterTerminals[terminal]}</span>
            </button>;
          })}
        </div>
        <figcaption>Fonte {sourceConnected ? 'conectada' : 'desconectada'} · Resistor {resistorIsolated ? 'isolado' : 'no circuito'}</figcaption>
      </figure>
    </div>
  </section>;
}

export default function MultimeterBench() {
  const [state, setState] = useState(initialMultimeterState);
  const [activeProbe, selectProbe] = useState('red');
  const result = measureMultimeter(state);
  const update = changes => setState(previous => ({ ...previous, ...changes }));

  function reset() {
    setState(initialMultimeterState);
    selectProbe('red');
  }

  return <article className="multimeter-bench">
    <div className="page-title">
      <h1>Como usar o multímetro</h1>
      <p>Meça tensão contínua, descubra o valor de um resistor e teste se um fio conduz.</p>
    </div>
    <div className="multimeter-grid">
      <Multimeter state={state} result={result} update={update} />
      <MultimeterCircuit state={state} activeProbe={activeProbe} selectProbe={selectProbe} update={update} />
    </div>
    <div className="multimeter-feedback" data-status={result.status}>
      <div role="status" aria-atomic="true">
        <strong>{resultLabels[result.status]}{result.display !== '—' && ` · ${result.display} ${result.unit}`}</strong>
        <p>{result.message}</p>
      </div>
      <button type="button" className="secondary" onClick={reset}>Reiniciar bancada</button>
    </div>
    <aside className="multimeter-exercises" aria-label="Experimentos sugeridos">
      <p><strong>Tensão de uma pilha.</strong> Com a fonte conectada, ponha a vermelha em A e a preta em B. Depois troque as pontas.</p>
      <p><strong>Valor de um resistor.</strong> Desconecte a fonte, isole o resistor e meça em Ω entre C e D. Compare as faixas de 200 Ω e 2 kΩ.</p>
      <p><strong>Teste de um cabo.</strong> Em Continuidade, desconecte a fonte e teste B e E. Depois isole o resistor e compare com B e D.</p>
    </aside>
    <p className="multimeter-note">Modelo ideal de baixa tensão. O bipe é indicado no visor e o limiar de continuidade varia entre aparelhos.</p>
  </article>;
}
