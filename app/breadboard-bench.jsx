'use client';

import { useId, useRef, useState } from 'react';
import './breadboard-bench.css';

const banks = ['ABCDE', 'FGHIJ'];
const columns = banks.join('');
const rows = [1, 2, 3, 4];
const stages = [
  ['connections', 'Entender as conexões'],
  ['circuit', 'Montar o LED'],
];
const groundChoices = ['C3', 'H3', 'C4'];
const groundProblems = {
  '': 'Falta um fio do trilho GND até a fileira do cátodo.',
  H3: 'H3 fica do outro lado da canaleta e não se conecta a E3.',
  C4: 'C4 fica na linha 4 e não se conecta ao cátodo na linha 3.',
};
const railY = { '+': 42, '−': 310 };
const arrowMoves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function holeX(letter) {
  const column = columns.indexOf(letter);
  return 76 + column * 48 + (column >= 5 ? 16 : 0);
}

function holeY(row) {
  return 105 + (Number(row) - 1) * 48;
}

function holeBank(letter) {
  return columns.indexOf(letter) < 5 ? banks[0] : banks[1];
}

function point(x, y) {
  return { left: (x / 600) * 100 + '%', top: (y / 332) * 100 + '%' };
}

function connectionText(selected) {
  if (selected === '+' || selected === '−') {
    return `Os furos do trilho ${selected} estão ligados de ponta a ponta nesta protoboard. Uma tira de metal separada liga cada trilho.`;
  }

  const [letter, row] = selected;
  const bank = holeBank(letter);
  const holes = [...bank].map(column => column + row).join(', ');
  const opposite = (bank === banks[0] ? 'F' : 'E') + row;
  return `${holes} estão ligados pela mesma tira de metal. A canaleta separa esse grupo de ${opposite}.`;
}

function CircuitWiring({ ground, lit, resistor }) {
  const groundX = ground ? holeX(ground[0]) : 0;
  const groundY = ground ? holeY(ground[1]) : 0;

  return <g className="breadboard-wiring">
    <path className="breadboard-supply-wire" d="M76 42 H60 Q50 42 50 52 V95 Q50 105 60 105 H76" />
    <path className="breadboard-lead" d="M172 105 V153 M268 153 H278 L291 166 M268 201 H278 L291 187" />
    <rect className="breadboard-resistor" x="165" y="115" width="14" height="28" rx="5" />
    <g className="breadboard-resistor-bands" data-resistor={resistor}>
      <path d="M165 121 H179" />
      <path d="M165 127 H179" />
      <path d="M165 133 H179" />
      <path d="M165 139 H179" />
    </g>
    <path className="breadboard-led" data-lit={lit} data-resistor={resistor}
      d="M289 165 H302 A12 12 0 0 1 302 189 H289 Z" />
    <path className="breadboard-led-rim" d="M289 164 V190" />
    {ground && <path className="breadboard-return-wire" data-closed={ground === 'C3'}
      d={`M524 310 H548 q10 0 10 -10 V${groundY + 26} q0 -8 -8 -8 H${groundX + 7} q-7 0 -7 -7 V${groundY}`} />}
    <circle className="breadboard-supply-pin" cx="76" cy="42" r="4" />
    <circle className="breadboard-supply-pin" cx="76" cy="105" r="4" />
    {ground && <>
      <circle className="breadboard-return-pin" data-closed={ground === 'C3'} cx="524" cy="310" r="4" />
      <circle className="breadboard-return-pin" data-closed={ground === 'C3'} cx={groundX} cy={groundY} r="4" />
    </>}
  </g>;
}

function Breadboard({ selected, onSelect, ground, lit, resistor }) {
  const interactive = Boolean(onSelect);
  const [activeHole, setActiveHole] = useState('A1');

  function selectHole(hole) {
    setActiveHole(hole);
    onSelect(hole);
  }

  function moveHole(event, column, row) {
    const move = arrowMoves[event.key];
    if (!move) return;
    event.preventDefault();
    event.stopPropagation();

    const nextColumn = columns.indexOf(column) + move[0];
    const nextRow = row + move[1];
    if (!columns[nextColumn] || !rows.includes(nextRow)) return;

    const hole = columns[nextColumn] + nextRow;
    selectHole(hole);
    event.currentTarget.parentElement.querySelector(`[data-hole="${hole}"]`)?.focus();
  }

  function netFor(letter, row) {
    const bank = holeBank(letter);
    if (interactive) {
      const [activeLetter, activeRow] = selected;
      return bank === holeBank(activeLetter) && Number(activeRow) === row ? 'selected' : undefined;
    }
    if (bank === banks[0] && row === 3) return 'cathode';
    if (ground && bank === holeBank(ground[0]) && Number(ground[1]) === row) return 'wrong';
  }

  return <div className="breadboard-diagram">
    <div className="breadboard-channel" aria-hidden="true" />
    <span className="breadboard-channel-label" aria-hidden="true" style={point(300, 69)}>Canaleta</span>
    {Object.keys(railY).map(rail => {
      const positive = rail === '+';
      const label = positive ? 'Trilho + · 5 V' : 'Trilho − · GND';
      const line = <>
        <span className="breadboard-rail-caption">{label}</span>
        <span className="breadboard-rail-strip" aria-hidden="true">
          {[...columns].map(letter => <i key={letter} style={{ left: point(holeX(letter), 0).left }} />)}
        </span>
      </>;
      const railProps = {
        className: 'breadboard-rail',
        style: { top: ((railY[rail] - 26) / 332) * 100 + '%' },
        'data-polarity': positive ? 'positive' : 'negative',
      };
      return interactive
        ? <button key={rail} type="button" {...railProps} aria-pressed={selected === rail} onClick={() => onSelect(rail)}>{line}</button>
        : <div key={rail} {...railProps} aria-hidden="true">{line}</div>;
    })}
    <svg className="breadboard-strips" viewBox="0 0 600 332" aria-hidden="true">
      {rows.flatMap(row => banks.map(bank => <line key={bank + row}
        x1={holeX(bank[0])} x2={holeX(bank[4])} y1={holeY(row)} y2={holeY(row)}
        data-net={netFor(bank[0], row)} />))}
    </svg>
    {rows.flatMap(row => [...columns].map(letter => {
      const hole = letter + row;
      const holeProps = {
        className: 'breadboard-hole',
        'data-hole': hole,
        'data-net': netFor(letter, row),
        style: point(holeX(letter), holeY(row)),
      };
      const mark = <><span>{hole}</span><i /></>;
      return interactive
        ? <button key={hole} type="button" {...holeProps} aria-pressed={selected === hole}
            tabIndex={activeHole === hole ? 0 : -1}
            onClick={() => selectHole(hole)} onKeyDown={event => moveHole(event, letter, row)}>{mark}</button>
        : <span key={hole} {...holeProps} aria-hidden="true">{mark}</span>;
    }))}
    {!interactive && <svg className="breadboard-parts" viewBox="0 0 600 332" aria-hidden="true">
      <CircuitWiring ground={ground} lit={lit} resistor={resistor} />
    </svg>}
  </div>;
}

export default function BreadboardBench() {
  const id = useId();
  const tabs = useRef([]);
  const [stage, setStage] = useState('connections');
  const [selected, setSelected] = useState('A1');
  const [ground, setGround] = useState('');
  const [resistor, setResistor] = useState(330);
  const [powered, setPowered] = useState(false);
  const closed = ground === 'C3';
  const lit = powered && closed;
  const milliamps = (3000 / resistor).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

  function switchStage(index) {
    setStage(stages[index][0]);
    tabs.current[index]?.focus();
  }

  function onTabKey(event, index) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    switchStage(event.key === 'Home' ? 0 : event.key === 'End' ? stages.length - 1 : 1 - index);
  }

  return <article className="breadboard-bench">
    <div className="page-title">
      <h1>Da protoboard ao LED aceso</h1>
      <p>Veja quais furos se ligam por baixo da placa e use uma dessas conexões para fechar o circuito.</p>
    </div>
    <div className="breadboard-tabs" role="tablist" aria-label="Etapas da prática">
      {stages.map(([key, label], index) => <button key={key} type="button" role="tab"
        ref={node => { tabs.current[index] = node; }}
        id={id + '-' + key} aria-selected={stage === key}
        aria-controls={id + '-' + key + '-panel'} tabIndex={stage === key ? 0 : -1}
        onClick={() => setStage(key)} onKeyDown={event => onTabKey(event, index)}>{label}</button>)}
    </div>

    <section className="breadboard-panel" id={id + '-connections-panel'} role="tabpanel"
      aria-labelledby={id + '-connections'} hidden={stage !== 'connections'}>
      <figure className="breadboard-figure">
        <figcaption>Selecione um furo para revelar a tira de metal que o conecta aos outros.</figcaption>
        <Breadboard selected={selected} onSelect={setSelected} />
        <p className="breadboard-figure-note">Use as setas do teclado para explorar os furos.</p>
      </figure>
      <div className="breadboard-instructions">
        <h2>Teste com A1 e F1</h2>
        <p className="breadboard-feedback" role="status">{connectionText(selected)}</p>
        <p>Uma tira de metal faz o papel de um fio escondido. Ao mudar de A1 para B1, você continua na mesma tira.</p>
        <p>Os dois trilhos são separados. Nesta ilustração, cada trilho é contínuo. Em alguns modelos, o trilho tem uma divisão no meio. Confira com um multímetro e a placa sem alimentação.</p>
        <button type="button" className="primary breadboard-next" onClick={() => switchStage(1)}>Montar o LED</button>
      </div>
    </section>

    <section className="breadboard-panel" id={id + '-circuit-panel'} role="tabpanel"
      aria-labelledby={id + '-circuit'} hidden={stage !== 'circuit'}>
      <figure className="breadboard-figure">
        <figcaption>Circuito com 5 V do Arduino Uno</figcaption>
        <Breadboard ground={ground} lit={lit} resistor={resistor} />
        <ul className="breadboard-legend">
          <li><i className="breadboard-key-supply" aria-hidden="true" />Fio de 5 V até A1</li>
          <li><i className="breadboard-key-resistor" aria-hidden="true" />Resistor em C1 e C2</li>
          <li><i className="breadboard-key-led" aria-hidden="true" />LED em E2 (+) e E3 (−)</li>
          {ground && <li><i className="breadboard-key-ground" data-closed={closed} aria-hidden="true" />Fio do trilho GND até {ground}</li>}
        </ul>
      </figure>
      <div className="breadboard-instructions">
        <h2>Feche o caminho até GND</h2>
        <p>O cátodo (−) do LED está em <strong>E3</strong>. Escolha outro furo da mesma tira para ligar o retorno ao trilho GND do Uno.</p>
        <fieldset className="breadboard-controls" disabled={powered}>
          <legend>Onde ligar o retorno ao GND?</legend>
          <div className="actions">
            {groundChoices.map(hole => <button key={hole} type="button" className="secondary"
              aria-pressed={ground === hole} onClick={() => setGround(hole)}>{hole}</button>)}
          </div>
          <label htmlFor={id + '-resistor'}>Resistor em série</label>
          <select id={id + '-resistor'} value={resistor} onChange={event => setResistor(Number(event.target.value))}>
            <option value={330}>330 Ω</option>
            <option value={1000}>1 kΩ</option>
          </select>
        </fieldset>
        <div className="actions">
          <button type="button" className="primary" onClick={() => setPowered(value => !value)}>
            {powered ? 'Desligar alimentação' : 'Ligar 5 V'}
          </button>
          <span className="breadboard-led-status" data-lit={lit}>LED {lit ? 'aceso' : 'apagado'}</span>
        </div>
        <p className="breadboard-feedback" data-closed={closed} role="status">
          <strong>Circuito {closed ? 'fechado' : 'aberto'}.</strong>{' '}
          {!powered
            ? 'Alimentação desligada. Ligue 5 V para testar.'
            : lit
              ? `C3 e E3 compartilham a mesma tira. A corrente estimada é de ${milliamps} mA.`
              : `${groundProblems[ground]} Desligue a alimentação para mudar o fio.`}
        </p>
        <p>Com o circuito fechado e ligado, o LED vermelho tem uma queda de cerca de 2 V. O resistor recebe os 3 V restantes, então <strong>I ≈ (5 V − 2 V) ÷ R</strong>. Compare os dois resistores.</p>
        <p className="breadboard-figure-note">Como num abajur com o interruptor aberto, a lâmpada só acende quando há um caminho completo. Na montagem física, desconecte o USB antes de mudar os fios.</p>
      </div>
    </section>
  </article>;
}
