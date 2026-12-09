'use client';

import { useId, useState } from 'react';
import {
  baudProfile, clearTxComplete, createRx, createTx, frame8N1, readRx,
  receiveFrame, runLedCommand, rxStatus, stepTx, tryWriteTx, txStatus, UART_RX_CAPACITY,
} from './uart-model';
import './activity-guide.css';
import './uart-bench.css';

const frameLabels = ['Start', 'b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'Stop'];
const hex = byte => `0x${byte.toString(16).toUpperCase().padStart(2, '0')}`;
const bit = flag => Number(flag);
const parseByte = value => /^\d+$/.test(value) && Number(value) <= 255 ? Number(value) : null;
const displayNumber = (value, digits = 0) => value.toLocaleString('pt-BR', {
  minimumFractionDigits: digits,
  maximumFractionDigits: digits,
});

const modes = {
  frame: {
    Bench: FrameBench,
    title: 'Anatomia de um quadro',
    label: '8N1',
    goal: 'Leia os bits na ordem em que saem de TX.',
    steps: ['Selecione A (65) e compare a escrita binária com os rótulos b0 a b7 na onda.', 'Digite 0 no campo decimal e observe o nível no start, nos oito dados e no stop.', 'Experimente 255 ou escreva um caractere no campo ASCII.'],
    observe: 'A linha começa em repouso alto, desce no start e transmite o bit menos significativo primeiro. Em 8N1, cada byte ocupa dez tempos de bit.',
  },
  baud: {
    Bench: BaudBench,
    title: 'Relógio, divisor e taxa real',
    label: 'ATmega328P · 16 MHz',
    goal: 'Calcule a taxa produzida pelo divisor inteiro.',
    steps: ['Selecione o perfil 9600 normal e confira UBRR0 = 103.', 'Passe a 115200 duplo, com UBRR0 = 16, e compare o erro e a duração do quadro.', 'Volte ao modo normal mantendo 115200 baud. Compare o sinal e o tamanho do desvio.'],
    observe: 'UBRR0 é inteiro. A taxa configurada pode ficar acima ou abaixo do alvo mesmo com um relógio ideal de 16 MHz.',
  },
  tx: {
    Bench: TxBench,
    title: 'Do UDR0 ao fio',
    label: 'TX · D1',
    goal: 'Diferencie espaço para escrever e transmissão concluída.',
    steps: ['Escreva A e, antes de avançar, tente escrever B. Confira a tentativa BUSY e o byte preservado em UDR0.', 'Avance um bit. Com UDRE0 = 1 e TXC0 = 0, tente escrever B de novo.', 'Avance até os bits de stop dos dois quadros. Confira quando TXC0 sobe e depois limpe a flag.'],
    observe: 'UDRE0 libera a escrita assim que o byte vai ao deslocador. TXC0 só é sinalizado quando todo o quadro sai e não há outro byte aguardando.',
  },
  rx: {
    Bench: RxBench,
    title: 'Recepção e flags',
    label: 'RX · D0',
    goal: 'Associe o status ao próximo byte da fila.',
    steps: ['Leia com a fila vazia. Injete 0 com stop válido e leia de novo para comparar com 0x00.', 'Desmarque o stop válido e injete A. Confira FE0 antes de ler UDR0. Depois restaure o stop válido.', 'Injete três quadros sem ler. Libere uma posição, injete outro quadro e leia até encontrar DOR0.'],
    observe: 'RXC0 indica dados disponíveis. Salve UCSR0A antes de ler UDR0, porque consumir o byte avança a fila e muda o status à vista.',
  },
  project: {
    Bench: ProjectBench,
    title: 'Terminal de comandos do LED',
    label: 'Uno R3 · 9600 · 8N1',
    goal: 'Teste o protocolo de controle e consulta do LED externo.',
    steps: ['Envie L, ?, D e ? nessa ordem. Compare as respostas com o LED do circuito.', 'Envie CR + LF e X. Veja quando o terminal recebe uma resposta.', 'Envie L com stop inválido e use «Conferir testes» para verificar os seis critérios.'],
    observe: 'Os comandos válidos retornam o estado do LED. Uma quebra de linha fica sem resposta, X retorna E e um quadro com erro é descartado.',
  },
};

function ByteEditor({ value, onChange }) {
  const id = useId();
  const [asciiError, setAsciiError] = useState(false);
  const byte = parseByte(value);
  const ascii = byte !== null && byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '';

  function changeAscii(text) {
    const code = text.charCodeAt(0);
    if (text.length === 1 && !(code >= 32 && code <= 126)) {
      setAsciiError(true);
      return;
    }
    setAsciiError(false);
    onChange(text === '' ? '' : String(code));
  }

  return <div className="uart-fields">
    <label className="uart-field">Byte decimal (0–255)
      <input type="text" inputMode="numeric" value={value} maxLength={3} aria-invalid={byte === null}
        aria-describedby={byte === null ? `${id}-decimal-error` : undefined}
        onChange={event => { setAsciiError(false); onChange(event.target.value); }} />
      {byte === null && <small id={`${id}-decimal-error`}>Use um número inteiro de 0 a 255.</small>}
    </label>
    <label className="uart-field">Caractere ASCII
      <input type="text" value={ascii} maxLength={1} autoComplete="off" spellCheck={false}
        aria-invalid={asciiError} aria-describedby={`${id}-ascii-help`}
        onFocus={event => event.currentTarget.select()} onChange={event => changeAscii(event.target.value)} />
      <small id={`${id}-ascii-help`}>{asciiError ? 'Use um caractere ASCII imprimível.' : 'De espaço (32) a ~ (126).'}</small>
    </label>
  </div>;
}

function BytePresets({ onChange }) {
  return <div className="actions">
    <button type="button" className="secondary" onClick={() => onChange('0')}>0x00</button>
    <button type="button" className="secondary" onClick={() => onChange('65')}>A</button>
    <button type="button" className="secondary" onClick={() => onChange('66')}>B</button>
    <button type="button" className="secondary" onClick={() => onChange('255')}>0xFF</button>
  </div>;
}

function Waveform({ byte, activeBit }) {
  const bits = frame8N1(byte);
  const start = 48;
  const width = 35;
  const y = value => value === 1 ? 44 : 87;
  const end = start + bits.length * width;
  const points = [
    `16,${y(1)}`, `${start},${y(1)}`,
    ...bits.flatMap((value, index) => [`${start + index * width},${y(value)}`, `${start + (index + 1) * width},${y(value)}`]),
    `427,${y(1)}`,
  ].join(' ');
  const bitSequence = bits.map((value, index) => `${frameLabels[index]} ${value}`).join(', ');

  return <figure className="uart-figure">
    <svg viewBox="0 0 443 130" role="img" aria-label={`Quadro 8N1 de ${hex(byte)}. ${bitSequence}.`}>
      {activeBit !== undefined && <rect className="uart-wave-active" x={start + activeBit * width} y="4" width={width} height="112" rx="4" />}
      <path className="uart-wave-grid" d={`M16 ${y(1)}H427M16 ${y(0)}H427`} />
      {Array.from({ length: bits.length + 1 }, (_, index) => <path key={index} className="uart-wave-grid" d={`M${start + index * width} 24V99`} />)}
      <polyline className="uart-wave-line" points={points} />
      <text x="16" y="15" textAnchor="middle">Idle</text>
      {bits.map((value, index) => <g key={frameLabels[index]} textAnchor="middle">
        <text x={start + (index + 0.5) * width} y="17">{frameLabels[index]}</text>
        <text className="uart-wave-bit" x={start + (index + 0.5) * width} y="114">{value}</text>
      </g>)}
      <text x={end + 22} y="15" textAnchor="middle">Idle</text>
    </svg>
    <figcaption>Repouso em 1. Start em 0, oito dados de b0 a b7 e stop em 1.</figcaption>
  </figure>;
}

function FrameBench() {
  const [value, setValue] = useState('65');
  const byte = parseByte(value);
  return <>
    <ByteEditor value={value} onChange={setValue} />
    <BytePresets onChange={setValue} />
    {byte !== null && <>
      <Waveform byte={byte} />
      <dl className="measurements uart-measurements">
        <div><dt>Hexadecimal</dt><dd>{hex(byte)}</dd></div>
        <div><dt>Binário (b7 a b0)</dt><dd>{byte.toString(2).padStart(8, '0')}</dd></div>
        <div><dt>Bits por quadro</dt><dd>10</dd></div>
      </dl>
    </>}
  </>;
}

function BaudBench() {
  const [target, setTarget] = useState(9600);
  const [doubleSpeed, setDoubleSpeed] = useState(false);
  const profile = baudProfile(target, doubleSpeed);
  const selectPreset = baud => {
    setTarget(baud);
    setDoubleSpeed(baud === 115200);
  };

  return <>
    <div className="actions">
      <button type="button" className="secondary" onClick={() => selectPreset(9600)}>9600 normal</button>
      <button type="button" className="secondary" onClick={() => selectPreset(115200)}>115200 duplo</button>
    </div>
    <div className="uart-fields">
      <label className="uart-field">Taxa desejada
        <select value={target} onChange={event => setTarget(Number(event.target.value))}>
          <option value={9600}>9600 baud</option>
          <option value={115200}>115200 baud</option>
        </select>
      </label>
      <label className="uart-field">Modo assíncrono
        <select value={Number(doubleSpeed)} onChange={event => setDoubleSpeed(event.target.value === '1')}>
          <option value={0}>Normal · U2X0 = 0</option>
          <option value={1}>Duplo · U2X0 = 1</option>
        </select>
      </label>
    </div>
    <p className="uart-note"><code>baud real = 16 000 000 / [{profile.divisor} × ({profile.ubrr} + 1)]</code></p>
    <dl className="measurements uart-measurements" aria-live="polite">
      <div><dt>UBRR0</dt><dd>{profile.ubrr}</dd></div>
      <div><dt>Taxa real</dt><dd>{displayNumber(profile.actualBaud, 2)} <span>baud</span></dd></div>
      <div><dt>Erro</dt><dd>{profile.errorPercent > 0 ? '+' : ''}{displayNumber(profile.errorPercent, 2)}<span>%</span></dd></div>
      <div><dt>Tempo de bit</dt><dd>{displayNumber(profile.bitMicros, 2)} <span>µs</span></dd></div>
      <div><dt>Quadro 8N1</dt><dd>{displayNumber(profile.bitMicros * 10, 2)} <span>µs</span></dd></div>
    </dl>
    <p>O erro indica a diferença percentual entre a taxa real e a desejada. O cálculo considera o relógio ideal de 16 MHz e escolhe um valor inteiro para UBRR0.</p>
  </>;
}

function TxBench() {
  const [value, setValue] = useState('65');
  const [tx, setTx] = useState(() => ({ state: createTx(), notice: 'Transmissor em repouso.' }));
  const byte = parseByte(value);
  const { state, notice } = tx;
  const { udr, shift, lastBit, completed } = state;
  const { udre, txc } = txStatus(state);
  const hasWork = udr !== null || shift !== null;
  const displayedByte = lastBit?.byte ?? udr ?? byte;

  function write() {
    if (byte === null) return;
    setTx(previous => {
      const result = tryWriteTx(previous.state, byte);
      const message = result.accepted ? `${hex(byte)} aceito em UDR0 e aguardando envio.`
        : `BUSY. UDR0 ainda contém ${hex(previous.state.udr)}. ${hex(byte)} pode ser tentado novamente.`;
      return { state: result.state, notice: message };
    });
  }

  function nextBit() {
    setTx(previous => {
      const next = stepTx(previous.state);
      if (next === previous.state) return previous;
      const { byte, index, value } = next.lastBit;
      return { state: next, notice: `${hex(byte)} · ${frameLabels[index]} enviado com nível ${value}.` };
    });
  }

  function reset() {
    setValue('65');
    setTx({ state: createTx(), notice: 'Transmissor reiniciado.' });
  }

  return <>
    <ByteEditor value={value} onChange={setValue} />
    <BytePresets onChange={setValue} />
    <div className="actions">
      <button type="button" className="primary" onClick={write} disabled={byte === null}>Tentar escrever UDR0</button>
      <button type="button" className="secondary" onClick={nextBit} disabled={!hasWork}>Avançar 1 bit</button>
      <button type="button" className="secondary" onClick={() => setTx(previous => ({ state: clearTxComplete(previous.state), notice: 'TXC0 limpo ao escrever 1 na flag.' }))} disabled={!txc}>Limpar TXC0</button>
      <button type="button" className="secondary" onClick={reset}>Reiniciar TX</button>
    </div>
    <p className="uart-status" role="status">{notice}</p>
    <dl className="measurements uart-measurements">
      <div><dt>UDR0 (TX)</dt><dd>{udr === null ? 'Vazio' : hex(udr)}</dd></div>
      <div><dt>Deslocador TX</dt><dd>{shift === null ? 'Vazio' : hex(shift.byte)}</dd></div>
      <div><dt>UDRE0</dt><dd>{bit(udre)}</dd></div>
      <div><dt>TXC0</dt><dd>{bit(txc)}</dd></div>
      <div><dt>Quadros enviados</dt><dd>{completed}</dd></div>
    </dl>
    {displayedByte !== null && <Waveform byte={displayedByte} activeBit={lastBit?.index} />}
    <p className="uart-note">O destaque marca o último bit enviado. O botão «Limpar TXC0» simula a escrita de 1 na flag para poder observar uma nova conclusão.</p>
  </>;
}

function RxBench() {
  const [value, setValue] = useState('65');
  const [validStop, setValidStop] = useState(true);
  const [rx, setRx] = useState(() => ({ state: createRx(), notice: 'Fila vazia.', lastRead: null }));
  const byte = parseByte(value);
  const { state, notice, lastRead } = rx;
  const { rxc, fe, dor, upe } = rxStatus(state);

  function inject() {
    if (byte === null) return;
    setRx(previous => {
      const next = receiveFrame(previous.state, byte, bit(validStop));
      const message = next.lost > previous.state.lost ? `Fila cheia. O quadro ${hex(byte)} foi perdido.` : `Quadro ${hex(byte)} recebido.`;
      return { ...previous, state: next, notice: message };
    });
  }

  function read() {
    setRx(previous => {
      const { state, result } = readRx(previous.state);
      const message = result === null ? 'RXC0 = 0. Fila vazia, nenhum byte lido.'
        : `UCSR0A salvo antes da leitura de ${hex(result.byte)} em UDR0.`;
      return { state, lastRead: result, notice: message };
    });
  }

  function reset() {
    setValue('65');
    setValidStop(true);
    setRx({ state: createRx(), notice: 'Receptor reiniciado.', lastRead: null });
  }

  return <>
    <ByteEditor value={value} onChange={setValue} />
    <BytePresets onChange={setValue} />
    <label className="uart-checkbox"><input type="checkbox" checked={validStop} onChange={event => setValidStop(event.target.checked)} /> Stop válido em nível 1</label>
    <div className="actions">
      <button type="button" className="primary" onClick={inject} disabled={byte === null}>Injetar quadro</button>
      <button type="button" className="secondary" onClick={read}>Ler status e UDR0</button>
      <button type="button" className="secondary" onClick={reset}>Reiniciar RX</button>
    </div>
    <p className="uart-status" role="status">{notice}</p>
    <dl className="measurements uart-measurements">
      <div><dt>RXC0</dt><dd>{bit(rxc)}</dd></div>
      <div><dt>FE0</dt><dd>{bit(fe)}</dd></div>
      <div><dt>DOR0</dt><dd>{bit(dor)}</dd></div>
      <div><dt>UPE0</dt><dd>{bit(upe)}</dd></div>
    </dl>
    <dl className="measurements uart-measurements">
      {Array.from({ length: UART_RX_CAPACITY }, (_, index) => <div key={index}>
        <dt>{index === 0 ? 'Próxima leitura' : 'Segunda posição'}</dt><dd>{state.queue[index] ? hex(state.queue[index].byte) : 'Vazia'}</dd>
      </div>)}
      <div><dt>Quadros perdidos</dt><dd>{state.lost}</dd></div>
    </dl>
    {lastRead !== null && <p className="uart-note">Status salvo com <code>{hex(lastRead.byte)}</code> · <code>FE0={bit(lastRead.fe)} DOR0={bit(lastRead.dor)} UPE0={bit(lastRead.upe)}</code></p>}
    <p className="uart-note">Este modelo injeta quadros completos em duas posições. Se a fila lotar, descarta a nova chegada e anota DOR0 no primeiro quadro que entrar após a perda. O deslocador físico e a amostragem de RX ficam fora da simulação. UPE0 permanece em 0 em 8N1, pois a paridade está desabilitada.</p>
  </>;
}

function ProjectCircuit({ led }) {
  return <figure className="uart-figure">
    <svg viewBox="0 0 558 171" role="img" aria-label={`PC via USB para o Uno R3. A ponte USB–serial usa D0 RX e D1 TX do ATmega328P. D10 aciona o LED externo ${led ? 'aceso' : 'apagado'} através do resistor de 330 ohms em série, com retorno ao GND.`}>
      <rect className="uart-board" x="188" y="12" width="359" height="151" rx="10" />
      <rect className="uart-component" x="10" y="48" width="102" height="66" rx="8" />
      <rect className="uart-component" x="201" y="48" width="105" height="66" rx="8" />
      <rect className="uart-component" x="414" y="48" width="119" height="66" rx="8" />
      <g textAnchor="middle">
        <text x="61" y="77">PC</text><text x="61" y="96">Terminal</text>
        <text x="150" y="70">USB</text>
        <text className="uart-circuit-title" x="369" y="33">Arduino Uno R3</text>
        <text x="254" y="77">Ponte USB</text><text x="254" y="96">↔ serial</text>
        <text x="360" y="61">D0 / RX</text><text x="360" y="91">D1 / TX</text>
        <text x="474" y="77">ATmega328P</text><text x="474" y="96">USART0</text>
        <text x="314" y="134">GND</text><text x="362" y="135">LED</text><text x="420" y="130">330 Ω</text><text x="492" y="133">D10</text>
      </g>
      <path className="uart-wire" d="M112 82H201M118 78l-6 4 6 4M195 78l6 4-6 4M306 69H414M408 65l6 4-6 4M414 99H306M312 95l-6 4 6 4M474 114V143H435M405 143H370M351 143H314v7M306 150h16M310 154h8M351 136v14" />
      <rect className="uart-resistor" x="405" y="137" width="30" height="12" rx="2" />
      <path className={`uart-diode${led ? ' is-lit' : ''}`} d="M351 143l19-8v16z" />
    </svg>
    <figcaption>D10 → 330 Ω → ânodo do LED → cátodo → GND. O cabo USB usa a ponte serial já presente no Uno R3.</figcaption>
  </figure>;
}

const commands = [
  { id: 'L', label: 'Enviar L', bytes: [0x4C] },
  { id: '?', label: 'Enviar ?', bytes: [0x3F] },
  { id: 'D', label: 'Enviar D', bytes: [0x44] },
  { id: 'CR + LF', label: 'Enviar CR + LF', bytes: [0x0D, 0x0A] },
  { id: 'X', label: 'Enviar X inválido', bytes: [0x58] },
  { id: 'L com FE0', label: 'Enviar L com stop inválido', bytes: [0x4C], flags: { fe: true } },
];

function projectChecks(events) {
  const observed = (command, response, condition) => events.some(event => event.command === command && event.response === response && condition(event));
  return [
    ['L acende o LED e retorna 1.', observed('L', '1', event => event.led)],
    ['? consulta o LED aceso e retorna 1.', observed('?', '1', event => event.before && event.led)],
    ['D apaga o LED e retorna 0.', observed('D', '0', event => !event.led)],
    ['? consulta o LED apagado e retorna 0.', observed('?', '0', event => !event.before && !event.led)],
    ['CR + LF preserva o estado e fica sem resposta.', observed('CR + LF', '', event => event.before === event.led)],
    ['X devolve E e um quadro com FE0 é descartado, ambos com o LED preservado.',
      observed('X', 'E', event => event.before === event.led) && observed('L com FE0', '', event => event.before === event.led)],
  ];
}

function ProjectBench() {
  const [project, setProject] = useState({ led: false, events: [] });
  const [checked, setChecked] = useState(false);

  function send({ id, bytes, flags }) {
    setProject(previous => {
      let led = previous.led;
      let response = '';
      for (const byte of bytes) {
        const result = runLedCommand(led, byte, flags);
        led = result.led;
        response += result.response ?? '';
      }
      return { led, events: [...previous.events, { command: id, response, before: previous.led, led }] };
    });
  }

  const checks = checked ? projectChecks(project.events) : [];

  return <>
    <ProjectCircuit led={project.led} />
    <p className="uart-led"><span className={project.led ? 'is-lit' : ''} aria-hidden="true" />LED externo em D10 <strong>{project.led ? 'Aceso' : 'Apagado'}</strong></p>
    <div className="actions">{commands.map(command => <button type="button" key={command.id} className="secondary" onClick={() => send(command)}>{command.label}</button>)}</div>
    <div className="uart-terminal" role="log" aria-label="Histórico do terminal" aria-live="polite">
      {project.events.length === 0 ? <p>Nenhum comando enviado.</p> : <ol>
        {project.events.map((event, index) => <li key={index}>
          <span>PC enviou <strong>{event.command}</strong></span><span>Uno retornou <strong>{event.response || 'sem resposta'}</strong></span>
        </li>)}
      </ol>}
    </div>
    <div className="actions">
      <button type="button" className="primary" onClick={() => setChecked(true)}>Conferir testes</button>
      <button type="button" className="secondary" onClick={() => { setProject({ led: false, events: [] }); setChecked(false); }}>Reiniciar terminal</button>
    </div>
    {checked && <section className="uart-checks" aria-live="polite">
      <h3>{checks.filter(([, passed]) => passed).length} de 6 critérios verificados</h3>
      <ul>{checks.map(([description, passed]) => <li key={description} className={passed ? 'is-passed' : ''}><strong>{passed ? 'Verificado' : 'A testar'}</strong> · {description}</li>)}</ul>
    </section>}
    <details className="uart-correction">
      <summary>Correção dos testes</summary>
      <p><code>L → 1</code> liga, <code>? → 1</code> confirma, <code>D → 0</code> desliga e <code>? → 0</code> confirma. O comando <code>?</code> só consulta o estado.</p>
      <p>CR e LF são separadores ignorados. Um comando desconhecido, como X, retorna E. Quando FE0, DOR0 ou UPE0 está ativo, o byte é descartado antes da interpretação, sem resposta e sem mudança no LED.</p>
    </details>
  </>;
}

export default function UartBench({ mode = 'frame' }) {
  const { Bench, title, label, goal, steps, observe } = modes[mode] ?? modes.frame;
  return <div className="uart-bench">
    <p className="uart-model-label">Simulação didática. O painel funciona sem compilar C ou acessar uma porta USB real.</p>
    <details className="activity-guide">
      <summary><strong>Como usar esta atividade</strong><span>{goal}</span></summary>
      <div className="activity-guide-body">
        <ol>{steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol>
        <p className="activity-guide-observe"><strong>O que observar</strong> · {observe}</p>
      </div>
    </details>
    <div className="workbench uart-workbench">
      <section className="card">
        <div className="card-head"><h2>{title}</h2><span className="board-name">{label}</span></div>
        <div className="controls uart-controls"><Bench /></div>
      </section>
    </div>
  </div>;
}
