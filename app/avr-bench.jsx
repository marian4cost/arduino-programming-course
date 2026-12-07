'use client';

import { useId, useState } from 'react';
import SketchCode from './sketch-code';
import { avrAdc, avrCounter } from './avr-sketches';
import AvrCircuit from './avr-circuit';
import { applyByteOperation, byteInfo, counterAt, gpioState, maskCondition, writePinToggle } from './avr-model';
import './avr-bench.css';

const order = [7, 6, 5, 4, 3, 2, 1, 0];
const hex = value => `0x${byteInfo(value).hex2}`;
const pinLabel = bit => bit < 6 ? `D${8 + bit}` : 'Cristal';
const operators = [['=', 'Substituir (=)'], ['|=', 'Ligar (|=)'], ['&=~', 'Limpar (&= ~)'], ['^=', 'Inverter (^=)']];
const operationLine = (name, op, mask) => `${name} ${op === '&=~' ? '&= (uint8_t)~' : op + ' '}${hex(mask)};`;
const program = body => `#include <avr/io.h> // Nomes dos registradores e bits do ATmega328P.\n#include <stdint.h> // Tipos inteiros com largura definida.\n\nint main(void) { // Ponto de entrada do programa C AVR.\n${body}\n  while (1) { // Mantém o programa ativo depois da configuração.\n    // Aguarda; a configuração permanece nos registradores.\n  } // Fecha a espera infinita.\n} // Fecha main.\n`;

function ByteReadout({ value, label }) {
  const data = byteInfo(value);
  return <div className="avr-byte-readout"><span>{label}</span><code>{data.binary8}</code><small>{hex(value)} · {data.value} decimal</small></div>;
}

function ByteEditor({ label, value, onChange, pins = false }) {
  const id = useId();
  return <fieldset className="avr-byte-editor"><legend>{label}</legend>
    <div className="avr-bit-row">{order.map(bit => <button key={bit} type="button" className={(value & (1 << bit)) ? 'avr-bit is-one' : 'avr-bit'} aria-label={`${label}, bit ${bit}${pins ? `, PB${bit} ${pinLabel(bit)}` : ''}: ${(value >> bit) & 1}. Alternar`} aria-pressed={Boolean(value & (1 << bit))} onClick={() => onChange(value ^ (1 << bit))}><small>b{bit}</small><strong>{(value >> bit) & 1}</strong>{pins && <small>{pinLabel(bit)}</small>}</button>)}</div>
    <div className="avr-byte-entry"><label htmlFor={id}>Decimal (0–255)</label><input id={id} type="number" min="0" max="255" step="1" value={value} onChange={event => { if (event.target.value !== '' && Number.isInteger(Number(event.target.value)) && Number(event.target.value) >= 0 && Number(event.target.value) <= 255) onChange(Number(event.target.value)); }} /><code>0b{byteInfo(value).binary8} · {hex(value)}</code></div>
  </fieldset>;
}

function OperationPicker({ value, onChange }) {
  const id = useId();
  return <label className="avr-field" htmlFor={id}>Operação<select id={id} value={value} onChange={event => onChange(event.target.value)}>{operators.map(([op, label]) => <option key={op} value={op}>{label}</option>)}</select></label>;
}

function Code({ file, source }) {
  return <SketchCode file={file} source={source} language="C" title="Código AVR" extension="c" />;
}

function BitsBench() {
  const [before, setBefore] = useState(0xA2);
  const [mask, setMask] = useState(0x0C);
  const [op, setOp] = useState('|=');
  const after = applyByteOperation(before, op, mask);
  const source = program(`  // uint8_t guarda exatamente oito bits.\n  volatile uint8_t valor = ${hex(before)}; // Byte inicial de oito bits.\n  // A máscara seleciona os bits afetados.\n  ${operationLine('valor', op, mask)} // Aplica a operação selecionada.\n  // Resultado: ${hex(after)} = 0b${byteInfo(after).binary8}.`);
  return <div className="workbench"><section className="card"><div className="card-head"><h2>Uma operação, oito bits</h2><span className="board-name">uint8_t</span></div><div className="controls avr-controls">
    <ByteEditor label="Antes" value={before} onChange={setBefore} /><OperationPicker value={op} onChange={setOp} /><ByteEditor label="Máscara" value={mask} onChange={setMask} />
    <div className="avr-equation"><ByteReadout label="Antes" value={before} /><ByteReadout label="Máscara" value={mask} /><ByteReadout label="Depois" value={after} /></div>
    <p className="avr-note"><code>=</code> substitui o byte inteiro. <code>|=</code> liga, <code>&amp;= ~</code> limpa e <code>^=</code> inverte só os bits marcados com 1 na máscara.</p>
  </div></section><Code file="operacoes_bits.c" source={source} /></div>;
}

function GpioBench() {
  const [ddr, setDdr] = useState(4);
  const [port, setPort] = useState(4);
  const [pud, setPud] = useState(false);
  const [external, setExternal] = useState(Array(8).fill(null));
  const id = useId();
  const state = gpioState({ portName: 'B', ddr, port, pud, external });
  const led = state.bits[2];
  const pinText = order.map(bit => state.bits[bit].pin === null ? '?' : state.bits[bit].pin).join('');
  const source = program(`  // PB0..PB5 são D8..D13; PB6/PB7 são do cristal no Uno.\n  // Os bits 6 e 7 abaixo são só valores de registrador no painel.\n  MCUCR ${pud ? '|=' : '&= (uint8_t)~'} _BV(PUD); // ${pud ? 'Bloqueia' : 'Permite'} pull-ups globais.\n  DDRB = ${hex(ddr)}; // 1: saída; 0: entrada.\n  PORTB = ${hex(port)}; // Saída: nível; entrada: pedido de pull-up.\n  volatile uint8_t leitura = PINB; // Lê os níveis físicos.\n  (void)leitura; // Marca a leitura como utilizada.\n  // PINB = _BV(PB2); // Escrever 1 alternaria o latch PORTB2.`);
  return <div className="workbench"><section className="card"><div className="card-head"><h2>PORTB: direção, latch e leitura</h2><span className="board-name">ATmega328P · Uno</span></div><div className="controls avr-controls">
    <AvrCircuit kind="led" />
    <p className="avr-note">Este esquema testa a saída. Para estudar a entrada na placa real, desconecte o ramo do LED: nesta etapa o modelo considera o pino sem carga, exceto pelo sinal externo selecionado.</p>
    <ByteEditor label="DDRB · 1 saída / 0 entrada" value={ddr} onChange={setDdr} pins /><ByteEditor label="PORTB · latch" value={port} onChange={setPort} pins />
    <label className="avr-checkbox"><input type="checkbox" checked={pud} onChange={event => setPud(event.target.checked)} />PUD = 1 · desabilitar todos os pull-ups internos</label>
    <div className="avr-pin-grid">{order.map(bit => { const item = state.bits[bit]; return <div key={bit} className={`avr-pin ${item.pin === null && item.available ? 'is-uncertain' : ''}`}><strong>PB{bit}</strong><small>{item.arduinoPin ?? 'Cristal · reservado'}</small>{item.available ? <><label htmlFor={`${id}-${bit}`}>Sinal externo</label><select id={`${id}-${bit}`} value={external[bit] === null ? 'float' : String(external[bit])} onChange={event => setExternal(previous => previous.map((value, index) => index === bit ? event.target.value === 'float' ? null : Number(event.target.value) : value))}><option value="float">Solto</option><option value="0">0 · GND</option><option value="1">1 · 5 V</option></select><span>{item.direction === 'OUTPUT' ? 'Saída' : item.pullup ? 'Entrada + pull-up' : 'Entrada'}</span><output>{item.status}</output></> : <span>Sem acesso GPIO no Uno com cristal</span>}</div>; })}</div>
    <p className="avr-pin-read"><strong>PINB no modelo: </strong><code>{pinText}</code> · {state.value === null ? 'byte indeterminado: ? indica flutuação ou conflito' : `${hex(state.value)} · ${state.value} decimal`}</p>
    <div className="avr-led-line"><span className={`avr-led ${led.direction === 'OUTPUT' && led.status === 'HIGH' ? 'is-lit' : ''}`} aria-hidden="true" /><strong>LED externo D10/PB2 → 330 Ω → GND</strong><output>{led.status === 'CONFLITO' ? 'CONFLITO: não conecte fontes opostas' : led.direction === 'OUTPUT' ? led.status === 'HIGH' ? 'Aceso' : 'Apagado' : 'Entrada: brilho não modelado'}</output></div>
    <button className="secondary" onClick={() => setPort(writePinToggle(port, 4))}>Escrever 1 em PINB2 · alternar PORTB2</button>
    <p className="avr-note">PINB lê o pino; PORTB guarda o latch. Um pino solto sem pull-up fica FLUTUANTE. Fontes opostas geram CONFLITO. PB6/PB7 são reservados ao cristal no Uno: seus bits aqui são apenas matemáticos. O modelo não calcula correntes, carga do LED nem brilho por pull-up.</p>
  </div></section><Code file="gpio_portb.c" source={source} /></div>;
}

function LogicBench() {
  const [pin, setPin] = useState(0x0A);
  const [mask, setMask] = useState(0x0A);
  const [mode, setMode] = useState('all-high');
  const id = useId();
  const result = maskCondition(pin, mask, mode);
  const expression = `(leitura & mascara) ${mode === 'any-high' ? '!= 0' : mode === 'all-high' ? '== mascara' : '== 0'}`;
  const source = program(`  const uint8_t mascara = ${hex(mask)}; // Seleciona os bits do teste.\n  // Os bits selecionados são entradas sem pull-up.\n  DDRB &= (uint8_t)~mascara; // Limpa a direção apenas dos bits selecionados.\n  PORTB &= (uint8_t)~mascara; // Desliga os pull-ups selecionados.\n  // No hardware, forneça níveis definidos às entradas selecionadas.\n  // PB6/PB7 não são GPIO disponíveis no Uno com cristal.\n  // O painel injeta uma amostra didática; este exemplo lê PINB.\n  uint8_t leitura = PINB; // Captura os níveis dos pinos.\n  volatile uint8_t condicao = ${expression}; // Guarda 0 ou 1 para o teste.\n  (void)condicao; // Marca o resultado como utilizado.`);
  return <div className="workbench"><section className="card"><div className="card-head"><h2>Testar os bits selecionados</h2></div><div className="controls avr-controls"><ByteEditor label="Amostra de PIN · byte definido" value={pin} onChange={setPin} /><ByteEditor label="Máscara de seleção" value={mask} onChange={setMask} />
    <label className="avr-field" htmlFor={id}>Pergunta<select id={id} value={mode} onChange={event => setMode(event.target.value)}><option value="any-high">Algum bit selecionado está HIGH?</option><option value="all-high">Todos os bits selecionados estão HIGH?</option><option value="all-low">Todos os bits selecionados estão LOW?</option></select></label>
    <div className="avr-condition" aria-live="polite"><code>{expression}</code><span>AND = {hex(pin & mask)} · {byteInfo(pin & mask).binary8}</span><strong>{result ? 'VERDADEIRO' : 'FALSO'}</strong></div>
    <p className="avr-note">O AND preserva a posição dos bits: para testar presença use <code>!= 0</code>, nunca <code>== 1</code>. Máscara zero: “algum HIGH” é falso; “todos HIGH” e “todos LOW” são verdadeiros. Esta amostra é independente da bancada GPIO.</p>
  </div></section><Code file="testes_pinb.c" source={source} /></div>;
}

function CounterBench() {
  const [seconds, setSeconds] = useState(0);
  const id = useId();
  const state = counterAt(seconds);
  const source = avrCounter;
  return <div className="workbench"><section className="card"><div className="card-head"><h2>Contador de oito bits em PORTD</h2><span className="board-name">1 incremento / segundo ideal</span></div><div className="controls avr-controls">
    <label className="avr-field" htmlFor={id}>Tempo ideal: {seconds} s<input id={id} type="range" min="0" max="300" step="1" value={seconds} onChange={event => setSeconds(Number(event.target.value))} /></label>
    <div className="actions">{[1, 10, 123].map(step => <button key={step} className="secondary" disabled={seconds + step > 300} onClick={() => setSeconds(value => Math.min(300, value + step))}>+{step} s</button>)}<button className="text-button" onClick={() => setSeconds(0)}>Reiniciar</button></div>
    <div className="avr-bit-row">{order.map(bit => <div key={bit} className={`avr-bit avr-output ${state.portValue & (1 << bit) ? 'is-one' : ''}`}><small>PD{bit} / D{bit}</small><strong>{(state.portValue >> bit) & 1}</strong></div>)}</div>
    <ByteReadout label="PORTD · MSB à esquerda" value={state.portValue} /><p><strong>{state.completedCycles}</strong> ciclos completos. Aos 123 s: <code>01111011 = 0x7B = 123</code>. Aos 256 s o byte volta a zero.</p>
    <p className="avr-note">Espera ideal para estudo: instruções extras, frequência real e compilação alteram o tempo no hardware. O painel calcula ciclos, sem executar C. D0/RX e D1/TX também mudam neste exemplo; não use a Serial simultaneamente. LEDs externos precisam de resistores em série.</p>
  </div></section><Code file="avr-counter.c" source={source} /></div>;
}

function ChallengeBench() {
  const [snapshot, setSnapshot] = useState({ ddr: 0xA2, port: 0x51 });
  const [ddr, setDdr] = useState(0xA2);
  const [port, setPort] = useState(0x51);
  const [checked, setChecked] = useState(false);
  const [register, setRegister] = useState('ddr');
  const [op, setOp] = useState('|=');
  const [mask, setMask] = useState(4);
  const id = useId();
  const selected = 0x0E;
  const checks = [
    ['D10/PB2 é saída', Boolean(ddr & 4)], ['D10/PB2 está HIGH', Boolean(port & 4)],
    ['D9/PB1 e D11/PB3 são entradas', (ddr & 0x0A) === 0], ['Entradas PB1/PB3 sem pull-up', (port & 0x0A) === 0],
    ['Outros bits de DDRB preservados', (ddr & ~selected) === (snapshot.ddr & ~selected)], ['Outros bits de PORTB preservados', (port & ~selected) === (snapshot.port & ~selected)],
  ];
  const source = program(`  // Snapshot didático; o desafio parte destes bytes.\n  DDRB = ${hex(snapshot.ddr)}; // Direções do snapshot inicial.\n  PORTB = ${hex(snapshot.port)}; // Latches do snapshot inicial.\n  // Sua configuração atual, construída no painel.\n  DDRB = ${hex(ddr)}; // Direções escolhidas pelo aluno.\n  PORTB = ${hex(port)}; // Latches escolhidos pelo aluno.\n  // Meta: PB2 saída HIGH; PB1/PB3 entradas sem pull-up.\n  // Preserve todos os demais bits em ambos os registradores.`);
  function retry() {
    setSnapshot({ ddr, port });
    setChecked(false);
  }
  return <div className="workbench"><section className="card"><div className="card-head"><h2>Desafio: mudar três pinos sem apagar os demais</h2></div><div className="controls avr-controls">
    <p>Configure <strong>D10/PB2 como saída HIGH</strong>; <strong>D9/PB1 e D11/PB3 como entradas sem pull-up</strong>. Preserve todos os outros bits. PUD = 0 neste desafio.</p>
    <p className="avr-snapshot">Snapshot: DDRB <code>{hex(snapshot.ddr)}</code> · PORTB <code>{hex(snapshot.port)}</code></p>
    <ByteEditor label="Sua configuração DDRB" value={ddr} onChange={value => { setDdr(value); setChecked(false); }} pins /><ByteEditor label="Sua configuração PORTB" value={port} onChange={value => { setPort(value); setChecked(false); }} pins />
    <details className="avr-operation-tools"><summary>Aplicar uma operação com máscara</summary><div className="avr-controls"><label className="avr-field" htmlFor={id}>Registrador<select id={id} value={register} onChange={event => setRegister(event.target.value)}><option value="ddr">DDRB</option><option value="port">PORTB</option></select></label><OperationPicker value={op} onChange={setOp} /><ByteEditor label="Máscara da operação" value={mask} onChange={setMask} /><button className="secondary" onClick={() => { if (register === 'ddr') setDdr(value => applyByteOperation(value, op, mask)); else setPort(value => applyByteOperation(value, op, mask)); setChecked(false); }}>Aplicar {operationLine(register === 'ddr' ? 'DDRB' : 'PORTB', op, mask)}</button></div></details>
    <div className="actions"><button className="primary" onClick={() => setChecked(true)}>Conferir configuração</button><button className="secondary" onClick={retry}>Nova tentativa com snapshot atual</button><button className="text-button" onClick={() => { setDdr(snapshot.ddr); setPort(snapshot.port); setChecked(false); }}>Restaurar snapshot</button></div>
    {checked && <div className="avr-feedback" role="status"><strong>{checks.every(([, passed]) => passed) ? 'Configuração correta: todos os critérios atendidos.' : 'Confira os critérios e ajuste sua configuração.'}</strong><ul>{checks.map(([label, passed]) => <li key={label} className={passed ? 'is-correct' : 'is-incorrect'}>{passed ? '✓' : '✗'} {label}</li>)}</ul></div>}
    <p className="avr-note">Os editores alteram bytes e operações definidas pelo painel. O código acompanha os valores atuais; não há compilador nem execução livre de C. “Nova tentativa” captura os bytes atuais como referência de preservação.</p>
  </div></section><Code file="desafio_portb.c" source={source} /></div>;
}

function AdcBench() {
  const [millivolts, setMillivolts] = useState(2500);
  const id = useId();
  const voltage = millivolts / 1000;
  const reading = Math.min(1023, Math.floor(millivolts * 1024 / 5000));
  const lower = reading * 5 / 1024;
  const upper = (reading + 1) * 5 / 1024;
  const source = avrAdc;
  return <div className="workbench"><section className="card"><div className="card-head"><h2>ADC0: tensão para dez bits</h2><span className="board-name">A0 / PC0 · referência 5 V</span></div><div className="controls avr-controls">
    <AvrCircuit kind="adc" />
    <p>Potenciômetro de 10 kΩ: pontas em <strong>5 V e GND</strong>, cursor em <strong>A0/PC0/ADC0</strong>. Alimente AVcc; no Uno, o circuito já conecta a referência e sua filtragem.</p>
    <label className="avr-field" htmlFor={id}>Tensão do cursor: {voltage.toFixed(3)} V<input id={id} type="range" min="0" max="5000" step="1" value={millivolts} onChange={event => setMillivolts(Number(event.target.value))} /></label>
    <div className="actions">{[0, 1250, 2500, 3750, 5000].map(value => <button key={value} className="secondary" onClick={() => setMillivolts(value)}>{value / 1000} V</button>)}</div>
    <div className="avr-adc-scale" role="img" aria-label={`Tensão ${voltage.toFixed(3)} volts, leitura ideal ${reading} de 1023`}><div style={{ width: `${voltage / 5 * 100}%` }} /><span>0 V</span><span>5 V</span></div>
    <dl className="measurements"><div><dt>ADC ideal</dt><dd>{reading}<span> / 1023</span></dd></div><div><dt>Passo de quantização</dt><dd>4,883<span> mV</span></dd></div><div><dt>Clock ADC</dt><dd>125<span> kHz</span></dd></div></dl>
    <div className="avr-led-line"><span className={`avr-led ${reading > 512 ? 'is-lit' : ''}`} aria-hidden="true" /><strong>Alerta externo em D10 / PB2</strong><output>{reading > 512 ? 'Aceso: leitura > 512' : 'Apagado: leitura ≤ 512'}</output></div>
    <div className="actions">{[511, 512, 513].map(value => <button key={value} className="secondary" onClick={() => setMillivolts(Math.ceil(value * 5000 / 1024))}>Testar ADC {value}</button>)}</div>
    <p><code>{reading.toString(2).padStart(10, '0')}</code> · <code>0x{reading.toString(16).toUpperCase().padStart(3, '0')}</code>. Faixa ideal do código: {lower.toFixed(6)} V ≤ entrada {reading === 1023 ? '≤' : '<'} {upper.toFixed(6)} V.</p>
    <ol className="avr-steps"><li>Selecione 0 V, 2,5 V e 5 V; compare 0, 512 e 1023.</li><li>Mova o cursor em passos pequenos: a leitura avança por faixas discretas.</li><li>No C, localize referência/canal em ADMUX, prescaler em ADCSRA, início ADSC e leitura ADC.</li></ol>
    <p className="avr-note">Modelo ideal: <code>min(1023, floor(Ventrada × 1024 / 5))</code>, com 1024 faixas e saturação no topo. A referência real, erro de conversão, ruído, tolerância e tempo de aquisição alteram resultados físicos. O controle altera a tensão simulada; o C lê o potenciômetro real.</p>
  </div></section><Code file="avr-adc.c" source={source} /></div>;
}

function PwmBench() {
  const [compare, setCompare] = useState(127);
  const id = useId();
  const duty = compare === 255 ? 1 : (compare + 1) / 256;
  const points = compare === 255 ? '15,24 495,24' : Array.from({ length: 3 }, (_, index) => {
    const start = 15 + index * 160;
    const fall = start + 160 * duty;
    return `${start},82 ${start},24 ${fall},24 ${fall},82 ${start + 160},82`;
  }).join(' ');
  const source = `#include <avr/io.h> // Timer0, saída OC0A e registradores de PORTD.\n#include <stdint.h> // Tipo de oito bits para OCR0A.\n\nint main(void) { // Inicia a configuração do PWM por hardware.\n  DDRD |= _BV(DDD6); // D6/PD6/OC0A como saída para o LED externo.\n  TCCR0B = 0; // Para Timer0 durante a configuração inicial.\n  TCCR0A = _BV(COM0A1) | _BV(WGM01) | _BV(WGM00); // Fast PWM, TOP 255, saída OC0A não invertida.\n  TCNT0 = 0; // Inicia a contagem do timer em zero.\n  OCR0A = ${compare}; // Ajuste do comparador escolhido no painel, de 0 a 255.\n  TCCR0B = _BV(CS01) | _BV(CS00); // Prescaler 64; WGM02=0 mantém TOP em 255.\n  while (1) { // O Timer0 mantém o PWM sem novas escritas de software.\n    // 16 MHz / (64 * 256) = 976,5625 Hz; período de 1,024 ms.\n    // OCR0A intermediário: fração HIGH = (OCR0A + 1) / 256.\n    // OCR0A=0 produz pulso estreito; OCR0A=255 mantém HIGH.\n  } // Fecha a espera enquanto o periférico trabalha.\n} // Fecha main.\n`;
  return <div className="workbench"><section className="card"><div className="card-head"><h2>Fast PWM: Timer0 e OC0A</h2><span className="board-name">D6 / PD6 · prescaler 64</span></div><div className="controls avr-controls">
    <AvrCircuit kind="pwm" />
    <label className="avr-field" htmlFor={id}>OCR0A: {compare}<input id={id} type="range" min="0" max="255" step="1" value={compare} onChange={event => setCompare(Number(event.target.value))} /></label>
    <div className="actions">{[0, 63, 127, 191, 255].map(value => <button key={value} className="secondary" onClick={() => setCompare(value)}>OCR0A = {value}</button>)}</div>
    <div className="avr-led-line"><span className="avr-led is-lit" style={{ opacity: .25 + duty * .75 }} aria-hidden="true" /><strong>D6/PD6/OC0A → 330 Ω → ânodo LED → cátodo → GND</strong><output>{compare === 0 ? 'Pulso estreito: brilho mínimo ilustrativo' : compare === 255 ? 'HIGH contínuo: LED aceso' : `Brilho ilustrativo: ${(duty * 100).toFixed(2)}% do período em HIGH`}</output></div>
    <figure className="avr-wave"><svg viewBox="0 0 510 115" role="img" aria-label={compare === 255 ? 'Saída sempre HIGH, sem bordas após o início' : `Três períodos de PWM com ${(duty * 100).toFixed(2)} por cento aproximado do período em HIGH`}><path d="M15 24H495M15 82H495" className="avr-wave-guide" /><polyline points={points} /><text x="17" y="17">HIGH · 5 V</text><text x="17" y="105">LOW · 0 V</text><text x="342" y="105">3 × 1,024 ms</text></svg><figcaption>Forma de onda ideal ampliada; a intensidade desenhada do LED é apenas ilustrativa.</figcaption></figure>
    <dl className="measurements"><div><dt>Frequência PWM</dt><dd>976,5625<span> Hz</span></dd></div><div><dt>Período</dt><dd>1,024<span> ms</span></dd></div><div><dt>Tempo HIGH</dt><dd>{compare === 0 ? 'Pulso estreito' : `${(duty * 100).toFixed(2)}%`}</dd></div></dl>
    <ol className="avr-steps"><li>Monte o LED com o resistor de 330 Ω em série e confira sua polaridade.</li><li>Experimente OCR0A 63, 127 e 191; compare a largura em HIGH e o brilho ilustrativo.</li><li>Compare os extremos: 0 gera pulso estreito no Fast PWM; 255 mantém HIGH. Localize modo, comparador e prescaler no C.</li></ol>
    <p className="avr-note">O timer alterna níveis digitais, não fornece uma tensão analógica contínua. Nos valores intermediários, fração HIGH = <code>(OCR0A + 1) / 256</code>; OCR0A=0 tem pulso estreito a cada período, sem representar exatamente 0%. OCR0A=255 é HIGH contínuo. Configurar Timer0 desta forma substitui sua configuração anterior; o exemplo é C AVR independente.</p>
  </div></section><Code file="pwm_timer0_led.c" source={source} /></div>;
}

export default function AvrBench({ mode = 'bits' }) {
  const modes = { bits: BitsBench, gpio: GpioBench, logic: LogicBench, counter: CounterBench, challenge: ChallengeBench, adc: AdcBench, pwm: PwmBench };
  const Bench = modes[mode] ?? BitsBench;
  return <div className="avr-bench"><p className="avr-model-label">Simulador didático de operações definidas · não é um emulador AVR nem executa o código C</p><Bench /></div>;
}
