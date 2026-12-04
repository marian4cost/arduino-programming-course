'use client';

import { useId, useState } from 'react';
import { RCGraph } from './electronics-visuals';
import SketchCode from './sketch-code';
import { adcMax, initialThreshold, ldrSketch, pwmMax, readLdr, readRc, rcSketch } from './electronics-arduino-model';
import './electronics-arduino-bench.css';

const decimal = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
const format = value => decimal.format(value);

function ArduinoCircuit({ isRc, charging, reading }) {
  const ledLevel = isRc ? reading.pwm / pwmMax : Number(reading.ledOn);
  const d9 = isRc ? `PWM ${reading.pwm}` : reading.ledOn ? 'HIGH' : 'LOW';
  const description = isRc
    ? `O resistor de 10 kΩ liga ${charging ? '5 V' : 'GND, com os 5 V desconectados'} ao nó de A0 e do terminal positivo do capacitor. O terminal negativo vai ao GND.`
    : 'O LDR liga 5 V ao nó de A0. Um resistor de 10 kΩ liga esse nó ao GND.';

  return <svg className="analog-arduino-diagram" viewBox="0 0 600 289" role="img" aria-label={`${description} D9 aciona o LED externo em série com 330 Ω e GND.`}>
    <rect x="218" y="24" width="162" height="210" rx="16" className="analog-arduino-board" />
    <rect x="260" y="157" width="78" height="41" rx="7" className="analog-arduino-chip" />
    <text x="299" y="98" textAnchor="middle" className="analog-arduino-board-name">Arduino</text>
    <text x="299" y="119" textAnchor="middle">Uno</text>
    <text x="232" y="63">5 V</text>
    <text x="232" y="136">A0</text>
    <text x="232" y="215">GND</text>
    <text x="365" y="63" textAnchor="end">D9</text>
    <text x="299" y="183" textAnchor="middle" className="analog-arduino-voltage">{format(reading.voltage)} V</text>
    <path d="M218 209 H125 V263 H526 V165" className="analog-arduino-wire" />
    <text x="299" y="283" textAnchor="middle">GND comum</text>
    {isRc ? <>
      <path d="M218 57 H158 M91 57 H70 V209 H125 M125 57 V78 M125 111 V165 M125 180 V209" className="analog-arduino-wire" />
      <path d={charging ? 'M125 57 H158' : 'M125 57 H91'} className="analog-arduino-wire analog-arduino-supply" />
      <circle cx="91" cy="57" r="4" className="analog-arduino-switch" />
      <circle cx="125" cy="57" r="4" className="analog-arduino-switch" />
      <circle cx="158" cy="57" r="4" className="analog-arduino-switch" />
      <text x="124" y="38" textAnchor="middle">Seletor</text>
      <rect x="114" y="78" width="22" height="33" rx="3" className="analog-arduino-resistor" />
      <text x="145" y="100">10 kΩ</text>
      <path d="M109 165 H141 M109 180 H141" className="analog-arduino-wire analog-arduino-sense" />
      <text x="146" y="164">+</text>
      <text x="145" y="192">100 µF</text>
      <circle cx="125" cy="209" r="4" className="analog-arduino-pin" />
    </> : <>
      <path d="M218 57 H125 V77 M125 108 V164 M125 195 V209" className="analog-arduino-wire" />
      <rect x="114" y="77" width="22" height="31" rx="3" className="analog-arduino-resistor" />
      <path d="M78 72 L101 85 M94 73 L101 85 L88 86 M78 92 L101 105 M94 93 L101 105 L88 106" className="analog-arduino-rays" />
      <text x="147" y="86">LDR</text>
      <text x="147" y="107">{format(reading.resistance / 1000)} kΩ</text>
      <rect x="114" y="164" width="22" height="31" rx="3" className="analog-arduino-resistor" />
      <text x="147" y="186">10 kΩ</text>
    </>}
    <path d="M125 130 H218" className="analog-arduino-wire analog-arduino-sense" />
    <circle cx="125" cy="130" r="5" className="analog-arduino-node" />
    <path d="M380 57 H421 M475 57 H526 V132" className="analog-arduino-wire" />
    <rect x="421" y="46" width="54" height="22" rx="4" className="analog-arduino-resistor" />
    <text x="448" y="91" textAnchor="middle">330 Ω</text>
    <circle cx="526" cy="147" r="26" className="analog-arduino-glow" style={{ opacity: ledLevel }} />
    <path d="M513 132 H539 L526 155 Z M513 158 H539 M526 158 V165" className="analog-arduino-diode" data-lit={ledLevel > 0} />
    <path d="M553 131 L570 114 M562 115 L570 114 L569 122 M558 148 L575 131 M567 132 L575 131 L574 139" className="analog-arduino-rays" />
    <text x="526" y="201" textAnchor="middle">LED externo</text>
    <text x="526" y="225" textAnchor="middle" className="analog-arduino-voltage">{d9}</text>
    <circle cx="218" cy="57" r="4" className="analog-arduino-pin" />
    <circle cx="218" cy="130" r="4" className="analog-arduino-node" />
    <circle cx="218" cy="209" r="4" className="analog-arduino-pin" />
    <circle cx="380" cy="57" r="4" className="analog-arduino-pin" />
  </svg>;
}

function BenchCircuit({ isRc, charging, reading, time }) {
  return <section className="card analog-arduino-figure">
    <div className="card-head"><h2>Circuito e montagem</h2></div>
    <ol className="analog-arduino-mount">
      {isRc ? <>
        <li>Ligue o positivo do capacitor de 100 µF a A0 e o negativo a GND.</li>
        <li>Ligue A0 a um terminal do resistor de 10 kΩ. Use um seletor para ligar o outro terminal a 5 V na carga ou ao GND na descarga.</li>
      </> : <li>Ligue o LDR entre 5 V e A0. Ligue o resistor de 10 kΩ entre A0 e GND.</li>}
      <li>Ligue D9 ao resistor de 330 Ω e ao ânodo do LED em série. Ligue o cátodo ao GND comum.</li>
    </ol>
    <figure>
      <ArduinoCircuit isRc={isRc} charging={charging} reading={reading} />
      {isRc && <figcaption>{charging ? 'Carga: 5 V → 10 kΩ → capacitor → GND.' : 'Descarga: a fonte de 5 V sai do circuito RC. O capacitor descarrega pelo resistor ligado ao GND.'}</figcaption>}
    </figure>
    {isRc && <div className="analog-arduino-graph"><RCGraph time={time} charging={charging} /></div>}
  </section>;
}

function BenchPractice({ isRc }) {
  return <section className="card analog-arduino-practice">
    <div className="card-head"><h2>Preveja, teste e compare</h2></div>
    <ol>
      {isRc ? <>
        <li><strong>Preveja.</strong> Em 1 s, qual modo terá a maior tensão em A0?</li>
        <li><strong>Teste.</strong> Use Tempo = 1 s e troque entre carga e descarga.</li>
        <li><strong>Compare.</strong> Em 1τ, a carga chega a cerca de 3,16 V e a descarga fica em 1,84 V. Veja qual produz o maior PWM em D9.</li>
      </> : <>
        <li><strong>Preveja.</strong> Quando a leitura de A0 for igual ao limiar, a lâmpada acende?</li>
        <li><strong>Teste.</strong> Mantenha a claridade fixa. Use os atalhos para igualar o limiar à leitura e depois deixá-lo um ponto acima.</li>
        <li><strong>Compare.</strong> No Monitor Serial, confira a igualdade com o LED apagado e o que acontece quando a leitura fica um ponto abaixo do limiar.</li>
      </>}
    </ol>
    <p className="analog-arduino-note">{isRc
      ? 'O circuito físico produz a curva de carga e descarga. O sketch mede A0, converte a leitura para PWM e imprime os dois números.'
      : 'A escala de claridade é ilustrativa. Na montagem real, meça A0 no claro e no escuro e use essas leituras para escolher o limiar.'}</p>
  </section>;
}

export default function ElectronicsArduinoBench({ example = 'ldr' }) {
  const id = useId();
  const isRc = example === 'rc';
  const [brightness, setBrightness] = useState(30);
  const [thresholdText, setThresholdText] = useState(String(initialThreshold));
  const [time, setTime] = useState(0);
  const [charging, setCharging] = useState(true);
  const threshold = Math.min(adcMax, Math.max(0, Math.trunc(Number(thresholdText || initialThreshold))));
  const reading = isRc ? readRc(time, charging) : readLdr(brightness, threshold);
  const ledStatus = reading.ledOn ? 'ACESO' : 'APAGADO';
  const serialLine = isRc
    ? `A0: ${reading.adc} | PWM D9: ${reading.pwm}`
    : `A0: ${reading.adc} | Limiar: ${threshold} | LED: ${ledStatus}`;

  return <article className="analog-arduino-bench">
    <div className="page-title">
      <h1>{isRc ? 'Capacitor RC com LED em PWM' : 'Luminária automática com LDR'}</h1>
      <p>{isRc ? 'Meça a tensão do capacitor em A0 e use a leitura para ajustar o brilho do LED em D9.' : 'Meça a claridade com o divisor de tensão em A0 e acenda o LED em D9 quando escurecer.'}</p>
    </div>
    <div className="analog-arduino-grid">
      <BenchCircuit isRc={isRc} charging={charging} reading={reading} time={time} />
      <section className="card analog-arduino-observer">
        <div className="card-head"><h2>Controles e leituras</h2></div>
        <div className="analog-arduino-controls">
          {isRc ? <>
            <div className="analog-arduino-actions" role="group" aria-label="Conexão do resistor">
              <button type="button" className="secondary" aria-pressed={charging} onClick={() => setCharging(true)}>Carga</button>
              <button type="button" className="secondary" aria-pressed={!charging} onClick={() => setCharging(false)}>Descarga</button>
            </div>
            <div>
              <div className="analog-arduino-label"><label htmlFor={id + '-time'}>Tempo desde a comutação</label><output htmlFor={id + '-time'}>{format(time)} s</output></div>
              <input id={id + '-time'} type="range" min="0" max="5" step="0.05" value={time} style={{ '--fill': `${time * 20}%` }}
                onChange={event => setTime(Number(event.target.value))} />
              <div className="range-labels" aria-hidden="true"><span>0 s</span><span>5 s</span></div>
            </div>
          </> : <>
            <div>
              <div className="analog-arduino-label"><label htmlFor={id + '-brightness'}>Claridade simulada</label><output htmlFor={id + '-brightness'}>{brightness}%</output></div>
              <input id={id + '-brightness'} type="range" min="0" max="100" value={brightness} style={{ '--fill': `${brightness}%` }}
                onChange={event => setBrightness(Number(event.target.value))} />
              <div className="range-labels" aria-hidden="true"><span>Escuro · 80 kΩ</span><span>Claro · 1 kΩ</span></div>
            </div>
            <div className="analog-arduino-threshold">
              <label htmlFor={id + '-threshold'}>Limiar de A0 (0–1023)</label>
              <input id={id + '-threshold'} type="number" min="0" max={adcMax} step="1" value={thresholdText}
                onChange={event => setThresholdText(event.target.value)} onBlur={() => setThresholdText(String(threshold))} />
            </div>
            <div className="analog-arduino-actions" role="group" aria-label="Testes na fronteira do limiar">
              <button type="button" className="secondary" onClick={() => setThresholdText(String(reading.adc))}>Limiar igual a A0</button>
              <button type="button" className="secondary" onClick={() => setThresholdText(String(reading.adc + 1))}>Limiar um ponto acima de A0</button>
            </div>
          </>}
          <dl className="analog-arduino-readings">
            <div><dt>Tensão em A0</dt><dd>{format(reading.voltage)} V</dd></div>
            <div><dt>ADC (10 bits)</dt><dd>{reading.adc}</dd></div>
            <div><dt>{isRc ? 'PWM D9' : 'LED em D9'}</dt><dd>{isRc ? reading.pwm : ledStatus}</dd></div>
          </dl>
          <div className="analog-arduino-math">
            {isRc ? <>
              <p>τ = R × C = 10.000 Ω × 0,0001 F = 1 s</p>
              <p><var>V<sub>C</sub></var> = {charging ? '5 × (1 − e^(−t/τ))' : '5 × e^(−t/τ)'} ≈ {format(reading.voltage)} V</p>
            </> : <p><var>V<sub>A0</sub></var> = 5 × 10 ÷ ({format(reading.resistance / 1000)} + 10) ≈ {format(reading.voltage)} V</p>}
            <p>ADC = arred(1023 × <var>V<sub>A0</sub></var> ÷ 5) = {reading.adc}</p>
            {isRc
              ? <p>PWM = parte inteira de ({reading.adc} × 255 ÷ 1023) = {reading.pwm}</p>
              : <p>LED acende se <code>ADC &lt; limiar</code>. No limite <code>ADC = limiar</code>, fica apagado.</p>}
          </div>
          <p className="analog-arduino-note">Modelo ideal com referência de 5 V. {isRc ? 'A carga começa em 0 V e a descarga em 5 V. O brilho ilustra o ciclo de trabalho.' : 'A claridade varia a resistência do LDR linearmente de 80 kΩ a 1 kΩ.'}</p>
        </div>
        <figure className="analog-arduino-serial">
          <figcaption><strong>Monitor Serial</strong><span>9600 baud · amostra simulada</span></figcaption>
          <pre><code>{serialLine}</code></pre>
        </figure>
      </section>
    </div>
    <BenchPractice isRc={isRc} />
    <SketchCode file={isRc ? 'capacitor_rc_pwm.ino' : 'luminaria_ldr.ino'} source={isRc ? rcSketch : ldrSketch(threshold)} />
    <p className="electronics-sources">Referência Arduino: <a href="https://docs.arduino.cc/built-in-examples/analog/AnalogInput/" target="_blank" rel="noreferrer">Leitura analógica</a> · <a href="https://docs.arduino.cc/built-in-examples/analog/AnalogInOutSerial/" target="_blank" rel="noreferrer">Entrada, PWM e Serial</a></p>
  </article>;
}
