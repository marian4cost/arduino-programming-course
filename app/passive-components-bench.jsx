'use client';

import { useId, useState } from 'react';
import './passive-components-bench.css';

const colors = {
  marrom: '#783b26',
  preto: '#202023',
  vermelho: '#b8282b',
  laranja: '#e77829',
  amarelo: '#f4c536',
  violeta: '#7242a4',
  dourado: '#ba923b',
};

const resistors = [
  { digits: [3, 3], multiplier: 10, bands: ['laranja', 'laranja', 'marrom'], sample: 326 },
  { digits: [1, 0], multiplier: 100, bands: ['marrom', 'preto', 'vermelho'], sample: 984 },
  { digits: [4, 7], multiplier: 100, bands: ['amarelo', 'violeta', 'vermelho'], sample: 4650 },
  { digits: [1, 0], multiplier: 1000, bands: ['marrom', 'preto', 'laranja'], sample: 10120 },
];

const scales = [
  { label: '200 Ω', maximum: 199.9, unit: 'Ω', divisor: 1, decimals: 1 },
  { label: '2 kΩ', maximum: 1999, unit: 'kΩ', divisor: 1000, decimals: 3 },
  { label: '20 kΩ', maximum: 19990, unit: 'kΩ', divisor: 1000, decimals: 2 },
  { label: '200 kΩ', maximum: 199900, unit: 'kΩ', divisor: 1000, decimals: 1 },
];

const tolerance = 0.05;
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

function resistorValue({ digits, multiplier }) {
  return Number(digits.join('')) * multiplier;
}

function formatResistance(value) {
  return value >= 1000 ? `${number.format(value / 1000)} kΩ` : `${number.format(value)} Ω`;
}

function meterReading(value, scale) {
  if (value > scale.maximum) return 'OL';
  return `${(value / scale.divisor).toLocaleString('pt-BR', {
    minimumFractionDigits: scale.decimals,
    maximumFractionDigits: scale.decimals,
  })} ${scale.unit}`;
}

function ResistorDrawing({ bands }) {
  const id = useId();
  const body = `${id}-body`;
  const positions = [148, 192, 236, 302];

  return <svg viewBox="0 0 460 152" role="img" aria-label={`Resistor. Da esquerda para a direita, faixas ${bands.join(', ')}.`}>
    <defs>
      <linearGradient id={body} x2="0" y2="1">
        <stop stopColor="#ffdfad" />
        <stop offset=".47" stopColor="#dfb67d" />
        <stop offset="1" stopColor="#b2814c" />
      </linearGradient>
    </defs>
    <path d="M30 96 H124 M336 96 H430" stroke="#abbacf" strokeWidth="8" strokeLinecap="round" />
    <path d="M30 94 H124 M336 94 H430" stroke="#d5dfec" strokeWidth="2" strokeLinecap="round" />
    <path d="M127 68 H151 Q166 68 179 76 H281 Q296 68 309 68 H333 Q354 68 354 96 Q354 124 333 124 H309 Q296 124 281 116 H179 Q166 124 151 124 H127 Q106 124 106 96 Q106 68 127 68Z" fill={`url(#${body})`} stroke="#8c6239" strokeWidth="2" />
    {bands.map((color, index) => <g key={index}>
      <path d={`M${positions[index]} 51 V${index === 0 || index === 3 ? 68 : 76}`} stroke="#b3c4de" strokeWidth="1.5" strokeDasharray="3 3" />
      <text x={positions[index]} y="40" fill="#e7efff" textAnchor="middle">{index + 1}ª</text>
      <path d={`M${positions[index]} ${index === 0 || index === 3 ? '69 V123' : '77 V115'}`} stroke={colors[color]} strokeWidth={index === 3 ? '16' : '13'} />
    </g>)}
    <path d="M131 76 H147 M176 83 H278 M313 76 H328" stroke="#fff1c8" opacity=".39" strokeWidth="2" fill="none" strokeLinecap="round" />
  </svg>;
}

export function ResistorBench() {
  const id = useId();
  const [resistorIndex, setResistorIndex] = useState(0);
  const [scaleIndex, setScaleIndex] = useState(1);
  const resistor = resistors[resistorIndex];
  const nominal = resistorValue(resistor);
  const bands = [...resistor.bands, 'dourado'];
  const reading = meterReading(resistor.sample, scales[scaleIndex]);

  return <article className="passive-bench">
    <div className="page-title">
      <h1>Resistor no multímetro</h1>
      <p>Leia as faixas e escolha uma escala que comporte o valor do resistor.</p>
    </div>
    <section className="card passive-bench__layout">
      <div className="passive-bench__column">
        <label className="passive-bench__field" htmlFor={`${id}-resistor`}>
          Resistor de quatro faixas
          <select id={`${id}-resistor`} value={resistorIndex} onChange={event => setResistorIndex(Number(event.target.value))}>
            {resistors.map((part, index) => <option key={part.sample} value={index}>{formatResistance(resistorValue(part))}</option>)}
          </select>
        </label>
        <figure className="passive-bench__figure passive-bench__figure--resistor">
          <ResistorDrawing bands={bands} />
          <figcaption>Comece pelo lado oposto à faixa dourada.</figcaption>
        </figure>
        <dl className="passive-bench__bands">
          {[['1º dígito', resistor.digits[0]], ['2º dígito', resistor.digits[1]], ['Multiplicador', `× ${number.format(resistor.multiplier)}`], ['Tolerância', '± 5%']].map(([label, value], index) => <div key={label}>
            <dt><i style={{ '--band': colors[bands[index]] }} aria-hidden="true" /> {label}</dt>
            <dd>{bands[index]} <strong>{value}</strong></dd>
          </div>)}
        </dl>
        <div className="passive-bench__calculation" aria-live="polite">
          <strong>{resistor.digits.join('')} × {number.format(resistor.multiplier)} Ω = {number.format(nominal)} Ω</strong>
          <span>Faixa esperada com ± 5% de {number.format(nominal * (1 - tolerance))} a {number.format(nominal * (1 + tolerance))} Ω.</span>
        </div>
      </div>
      <div className="passive-bench__column">
        <label className="passive-bench__field" htmlFor={`${id}-scale`}>
          Escala do multímetro
          <select id={`${id}-scale`} value={scaleIndex} onChange={event => setScaleIndex(Number(event.target.value))}>
            {scales.map(({ label }, index) => <option key={label} value={index}>{label}</option>)}
          </select>
        </label>
        <div className="passive-bench__meter" role="status" aria-atomic="true">
          <span>Leitura simulada</span>
          <strong>{reading}</strong>
          <small>{reading === 'OL' ? 'Acima do limite. Selecione uma escala maior.' : `Amostra de ${number.format(resistor.sample)} Ω, arredondada conforme a escala.`}</small>
        </div>
        <div className="theory-table-wrap">
          <table className="theory-table passive-bench__table">
            <caption>Leituras da mesma amostra nas quatro escalas</caption>
            <thead><tr><th scope="col">Escala</th><th scope="col">Limite em Ω</th><th scope="col">Visor</th></tr></thead>
            <tbody>{scales.map((scale, index) => <tr key={scale.label} data-selected={index === scaleIndex}>
              <th scope="row">{scale.label}</th><td>{number.format(scale.maximum)}</td><td>{meterReading(resistor.sample, scale)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </div>
    </section>
    <aside className="everyday"><strong>Da gaveta ao circuito</strong>
      <p>Confira o resistor antes de colocá-lo em série com um LED. Na bancada, desligue a alimentação e meça a peça isolada, com pelo menos um terminal desconectado do circuito. As faixas indicam o valor nominal, e a medida de uma peça real pode variar dentro da tolerância. Use a menor escala que comporte a leitura para ver mais detalhe.</p>
    </aside>
  </article>;
}

const capacitorScenarios = [
  {
    label: '5 V com polaridade correta', voltage: 5, reversed: false,
    heading: 'Dentro da tensão nominal',
    result: 'Com o positivo no potencial maior e 5 V abaixo dos 16 V nominais, o capacitor pode se carregar até a tensão da fonte.',
    damage: false,
  },
  {
    label: '5 V com polaridade invertida', voltage: 5, reversed: true,
    heading: 'Risco por polaridade invertida',
    result: 'O terminal positivo está no potencial menor. A inversão pode aumentar a corrente de fuga, aquecer o componente e provocar falha, inclusive ruptura.',
    damage: true,
  },
  {
    label: '24 V acima da tensão nominal', voltage: 24, reversed: false,
    heading: 'Risco por sobretensão',
    result: 'A polaridade está correta, mas 24 V excedem os 16 V nominais. A sobretensão pode danificar a camada isolante e provocar falha, inclusive ruptura.',
    damage: true,
  },
];

function CapacitorDrawing({ scenario, powered }) {
  const id = useId();
  const fill = `${id}-can`;
  const high = powered ? '#bd5135' : '#52697b';
  const low = powered ? '#247c99' : '#52697b';
  const left = scenario.reversed ? low : high;
  const right = scenario.reversed ? high : low;

  return <svg viewBox="0 0 460 256" className="passive-bench__capacitor" data-damage={powered && scenario.damage} role="img" aria-label={`Capacitor eletrolítico de 100 microfarads e 16 volts. Terminal positivo à esquerda, negativo à direita. ${scenario.label}.`}>
    <defs>
      <linearGradient id={fill}>
        <stop stopColor="#25394e" />
        <stop offset=".36" stopColor="#4c6381" />
        <stop offset="1" stopColor="#162339" />
      </linearGradient>
    </defs>
    <path d="M205 175 V207 H88" fill="none" stroke={left} strokeWidth="4" strokeLinejoin="round" />
    <path d="M255 175 V207 H372" fill="none" stroke={right} strokeWidth="4" strokeLinejoin="round" />
    <g fill="#121d32" strokeWidth="2">
      <circle cx="88" cy="207" r="7" stroke={left} />
      <circle cx="372" cy="207" r="7" stroke={right} />
    </g>
    <g textAnchor="middle">
      <text x="88" y="232" fill={left}>{scenario.reversed ? '0 V' : `+${scenario.voltage} V`}</text>
      <text x="372" y="232" fill={right}>{scenario.reversed ? `+${scenario.voltage} V` : '0 V'}</text>
      <text className="capacitor-terminal-sign" x="205" y="229" fill="#fff">+</text>
      <text className="capacitor-terminal-sign" x="255" y="229" fill="#fff">−</text>
    </g>
    <path d="M170 77 H290 V168 C290 188 170 188 170 168 Z" fill={`url(#${fill})`} stroke="#7993b1" strokeWidth="2" />
    <path d="M255 77 H278 V174 Q267 178 255 178 Z" fill="#c4d3e7" />
    <path d="M261 101 H272 M261 122 H272 M261 143 H272 M261 164 H272" stroke="#344862" strokeWidth="2.5" strokeLinecap="round" />
    <text x="181" y="127" fill="#fff">100 µF</text>
    <text x="181" y="151" fill="#fff">16 V</text>
    <ellipse cx="230" cy="77" rx="59" ry="16" fill="#25384b" stroke="#7993b1" strokeWidth="2" />
    <g className="passive-bench__vent">
      <ellipse cx="230" cy="77" rx="59" ry="16" fill="#c0cddd" stroke="#eff4fd" strokeWidth="2" />
      <path d="M206 72 L254 82 M254 72 L206 82" stroke="#5a7390" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    <g className="passive-bench__plume" fill="none" stroke="#ffb585" strokeLinecap="round">
      <path d="M213 75 Q197 65 193 48 M230 71 Q224 53 230 36 M248 74 Q261 62 265 50" strokeWidth="3" />
      <path d="M178 51 l-8 -9 M213 34 l-4 -10 M253 33 l5 -9 M277 56 l9 -7" strokeWidth="4" />
    </g>
  </svg>;
}

export function CapacitorBench() {
  const id = useId();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [run, setRun] = useState(0);
  const scenario = capacitorScenarios[scenarioIndex];
  const powered = run > 0;

  return <article className="passive-bench">
    <div className="page-title">
      <h1>Polaridade e tensão do capacitor</h1>
      <p>Compare três ligações de um capacitor eletrolítico de 100 µF e 16 V.</p>
    </div>
    <section className="card passive-bench__layout">
      <figure className="passive-bench__figure passive-bench__figure--capacitor">
        <CapacitorDrawing key={run} scenario={scenario} powered={powered} />
        <figcaption>Neste eletrolítico, a faixa com sinais de menos identifica o terminal negativo.</figcaption>
      </figure>
      <div className="passive-bench__column">
        <label className="passive-bench__field" htmlFor={`${id}-scenario`}>
          Ligação da fonte
          <select id={`${id}-scenario`} value={scenarioIndex} onChange={event => { setScenarioIndex(Number(event.target.value)); setRun(0); }}>
            {capacitorScenarios.map(({ label }, index) => <option key={label} value={index}>{label}</option>)}
          </select>
        </label>
        <div className="actions">
          <button type="button" className="primary" onClick={() => setRun(previous => previous + 1)}>Simular alimentação</button>
          <button type="button" className="secondary" onClick={() => setRun(0)} disabled={!powered}>Reiniciar</button>
        </div>
        <div className="passive-bench__result" data-risk={powered && scenario.damage} role="status" aria-atomic="true">
          <strong>{powered ? scenario.heading : 'Fonte desligada'}</strong>
          <p>{powered ? scenario.result : 'Observe os terminais do componente e os potenciais da fonte antes de simular.'}</p>
        </div>
        <p className="passive-bench__note">A abertura da tampa ilustra uma possível ruptura. O tempo e as condições de falha variam com o componente e o circuito. Não reproduza a inversão ou a sobretensão na bancada.</p>
      </div>
    </section>
    <aside className="everyday"><strong>Do filtro de alimentação à prática RC</strong>
      <p>Um capacitor pode suavizar variações rápidas na alimentação. A capacitância é a carga armazenada por volt, <b>C = Q / V</b>. Na prática de carga e descarga, com 10 kΩ e 100 µF, a constante de tempo é τ = RC = 1 s.</p>
    </aside>
  </article>;
}
