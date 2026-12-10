'use client';

import { useEffect, useState } from 'react';
import activities from './activities.json';
import { evaluateCode, ledEstimate, rcEstimate } from './guided-model';
import CircuitChecklist from '../circuit-checklist';

const hex = value => `0x${value.toString(16).padStart(2, '0').toUpperCase()}`;
const binary = value => `0b${value.toString(2).padStart(8, '0')}`;

function VirtualBoard({ led, button, pot, level, pin, announce = true }) {
  return <div className="guided-board" aria-label="Modelo visual do Arduino Uno e circuito externo">
    <div className="guided-uno"><span>ARDUINO<br /><strong>UNO R3</strong></span><small>ATmega328P · 5 V</small><div className="guided-pin">{pin} <i className={led ? 'is-on' : ''} /></div><div className="guided-pin">D2 <i className={button ? 'is-on' : ''} /></div><div className="guided-pin">A0 <i className={pot > 0 ? 'is-on' : ''} /></div></div>
    <div className="guided-wire" aria-hidden="true" />
    <div className="guided-circuit"><span className="guided-led" style={{ '--glow': led ? Math.max(.2, level) : 0 }} aria-hidden="true">●</span><strong>LED externo</strong><small>{pin} → 330 Ω → LED → GND</small><output aria-live={announce ? 'polite' : 'off'}>{led ? `Aceso · ${Math.round(level * 100)}%` : 'Apagado'}</output></div>
  </div>;
}

function BlinkPreview({ intervalMs, ready }) {
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const on = ready && phase % 2 === 0;

  useEffect(() => {
    if (!ready || !playing) return;
    const timer = window.setInterval(() => setPhase(current => current + 1), intervalMs);
    return () => window.clearInterval(timer);
  }, [ready, playing, intervalMs]);

  return <>
    <VirtualBoard led={on} level={1} pin="D8" announce={false} />
    <div className="guided-wave">
      <strong>Saída D8</strong>
      <p aria-live={playing ? 'off' : 'polite'}>{ready
        ? `Ciclo ${Math.floor(phase / 2) + 1} · ${on ? 'HIGH, LED aceso' : 'LOW, LED apagado'}`
        : 'Complete o código para simular o pisca.'}</p>
      {ready && <p>HIGH por {intervalMs} ms + LOW por {intervalMs} ms = {2 * intervalMs} ms por ciclo.</p>}
      <div className="actions">
        <button className="secondary" type="button" disabled={!ready} onClick={() => setPlaying(!playing)}>{playing ? 'Pausar pisca' : 'Reproduzir pisca'}</button>
        <button className="secondary" type="button" disabled={!ready || playing} onClick={() => setPhase(phase + 1)}>Próxima fase</button>
      </div>
    </div>
  </>;
}

function Register({ label, value, onChange, readonly = false, highlight = false }) {
  return <div className="guided-register"><div><strong>{label}</strong><code>{binary(value)} · {hex(value)} · {value}</code></div><div className="guided-bitgrid">{[7, 6, 5, 4, 3, 2, 1, 0].map(bit => <button key={bit} type="button" disabled={readonly || bit > 5} className={`${(value & (1 << bit)) ? 'is-one' : ''} ${highlight && bit === 5 ? 'is-highlight' : ''}`} onClick={() => onChange(value ^ (1 << bit))} aria-label={`${label} bit ${bit}, ${(value >> bit) & 1}; ${bit > 5 ? 'reservado no Uno' : `D${bit + 8}, alternar`}`}><small>{bit > 5 ? `PB${bit}` : `D${bit + 8}`}</small><b>{(value >> bit) & 1}</b></button>)}</div></div>;
}

export default function GuidedWorkbench({ slideId, draft, onDraft, state, onState, feedback }) {
  const activity = activities[slideId];
  const [xray, setXray] = useState(false);
  const [focusLine, setFocusLine] = useState(0);
  if (!activity) return null;
  const code = draft ?? activity.starter;
  const result = evaluateCode(activity.type, code);
  const complete = result.checks.every(Boolean);
  const isBlink = activity.type === 'arduino-blink';
  const isButton = activity.type === 'arduino-button';
  const outputPin = isButton && !/\bconst\s+int\s+pinoLed\s*=\s*9\s*;/.test(code) ? 'D8' : 'D9';
  const led = activity.type === 'arduino-led' ? complete : activity.type === 'arduino-button' ? complete && state.pressed : activity.type === 'arduino-pwm' ? complete && state.pot > 0 : activity.type === 'avr-registers' ? Boolean((state.ddr & 0x20) && (state.port & 0x20)) : false;
  const brightness = activity.type === 'arduino-pwm' ? state.pot / 1023 : 1;
  const estimate = ledEstimate(state.voltage, state.drop, state.resistance);
  const isElectronics = activity.type === 'electronics-led';
  const isRc = activity.type === 'electronics-rc';
  const rc = rcEstimate(state.voltage, state.resistance, state.capacitance, state.seconds);
  return <div className="guided-workbench">
    <div className="guided-panel-head"><h2>{isElectronics ? 'Circuito e multímetro virtual' : isRc ? 'Carga do capacitor em tempo real' : activity.type === 'avr-registers' ? 'Código e registradores' : 'Editor e circuito virtual'}</h2><span className="board-name">Modelo didático · Uno R3</span></div>
    <p className="guided-model-note">{isElectronics || isRc ? 'Estimativa ideal de baixa tensão; confirme limites e tolerâncias reais antes de montar.' : 'Editor com padrões guiados: esta bancada não compila nem executa C/C++ arbitrário. A visualização usa as instruções verificadas no exercício.'}</p>
    {isBlink && <p>{activity.concept} Complete as lacunas, confira o ciclo e depois preveja quanto ele dura se você trocar <code>intervaloMs</code> de 500 para 200. Teste sua previsão.</p>}
    {!isElectronics && !isRc && <label className="guided-editor-label">{isBlink ? 'Complete as lacunas ___ e teste outro intervalo' : 'Complete apenas as lacunas ___ no código-base'}
      <textarea className="guided-editor" spellCheck="false" value={code} onChange={event => onDraft(event.target.value)} aria-label="Código-base da atividade" />
    </label>}
    {activity.type === 'arduino-button' && <button className="secondary" type="button" onPointerDown={() => onState({ ...state, pressed: true })} onPointerUp={() => onState({ ...state, pressed: false })} onPointerCancel={() => onState({ ...state, pressed: false })} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onState({ ...state, pressed: true }); }} onKeyUp={() => onState({ ...state, pressed: false })}>Segure para apertar o botão D2</button>}
    {activity.type === 'arduino-pwm' && <label className="guided-slider">Potenciômetro A0 · leitura {state.pot} / 1023<input type="range" min="0" max="1023" value={state.pot} onChange={event => onState({ ...state, pot: Number(event.target.value) })} /></label>}
    {isBlink && <BlinkPreview key={code} intervalMs={result.intervalMs} ready={complete} />}
    {!isBlink && activity.type.startsWith('arduino') && <><VirtualBoard led={led} level={brightness} button={state.pressed} pot={state.pot} pin={outputPin} />{activity.type === 'arduino-pwm' && <div className="guided-wave" aria-label={`PWM: duty cycle de ${Math.round(brightness * 100)} por cento`}><strong>PWM · {Math.round(brightness * 100)}% HIGH</strong><span style={{ '--duty': `${Math.max(1, brightness * 100)}%` }} /></div>}<div className="guided-console" aria-live="polite"><strong>Monitor Serial · 9600</strong><code>{activity.type === 'arduino-pwm' && complete ? `leitura A0: ${state.pot}\nbrilho PWM: ${Math.floor(state.pot * 255 / 1023)}` : isButton ? `D2: ${state.pressed ? 'LOW · pressionado' : 'HIGH · solto'}` : `${outputPin}: ${led ? 'HIGH' : 'LOW'}`}</code></div></>}
    {isElectronics && <><div className="guided-electronics-fields"><label>Fonte · {state.voltage.toFixed(1)} V<input type="range" min="1" max="12" step="0.1" value={state.voltage} onChange={event => onState({ ...state, voltage: Number(event.target.value) })} /></label><label>Queda do LED · {state.drop.toFixed(1)} V<input type="range" min="1.6" max="3.4" step="0.1" value={state.drop} onChange={event => onState({ ...state, drop: Number(event.target.value) })} /></label><label>Resistor · {state.resistance} Ω<input type="range" min="0" max="1000" step="10" value={state.resistance} onChange={event => onState({ ...state, resistance: Number(event.target.value) })} /></label></div><div className="guided-meter"><div><span>V no resistor</span><strong>{Math.max(0, state.voltage - state.drop).toFixed(2)} V</strong></div><div><span>Corrente</span><strong>{Number.isFinite(estimate.milliamps) ? estimate.milliamps.toFixed(1) : '∞'} mA</strong></div><div><span>Potência no resistor</span><strong>{Number.isFinite(estimate.milliwatts) ? estimate.milliwatts.toFixed(0) : '∞'} mW</strong></div></div><div className={`guided-led-alert ${estimate.safe ? 'is-safe' : 'is-unsafe'}`} role="status">{estimate.safe ? '✓ Corrente estimada até 20 mA neste modelo.' : `⚠ Corrente ${estimate.milliamps > 20 ? 'excessiva' : 'insuficiente'}: use I = (Vfonte − VLED) / R antes de montar. ${state.resistance === 0 ? 'Sem resistor, o modelo ideal não limita a corrente.' : 'Ajuste a fonte ou a resistência.'}`}</div><p>O resistor não pode ser substituído por um fio. A potência nominal da peça deve superar a dissipação estimada com margem.</p></>}
    {isRc && <><div className="guided-electronics-fields"><label>Fonte · {state.voltage.toFixed(1)} V<input type="range" min="1" max="12" step="0.1" value={state.voltage} onChange={event => onState({ ...state, voltage: Number(event.target.value) })} /></label><label>Resistor · {state.resistance} Ω<input type="range" min="1000" max="20000" step="1000" value={state.resistance} onChange={event => onState({ ...state, resistance: Number(event.target.value) })} /></label><label>Capacitor · {state.capacitance} µF<input type="range" min="10" max="220" step="10" value={state.capacitance} onChange={event => onState({ ...state, capacitance: Number(event.target.value) })} /></label></div><label className="guided-slider">Tempo de carga · {state.seconds.toFixed(1)} s<input type="range" min="0" max="5" step="0.1" value={state.seconds} onChange={event => onState({ ...state, seconds: Number(event.target.value) })} /></label><div className="guided-meter"><div><span>Constante τ = R × C</span><strong>{rc.tau.toFixed(2)} s</strong></div><div><span>Multímetro no capacitor</span><strong>{rc.capacitorVoltage.toFixed(2)} V</strong></div><div><span>Parcela da fonte</span><strong>{Math.round(rc.capacitorVoltage / state.voltage * 100)}%</strong></div></div><div className="guided-rc-curve" role="img" aria-label={`Capacitor em ${rc.capacitorVoltage.toFixed(2)} volts após ${state.seconds.toFixed(1)} segundos`}><div style={{ width: `${Math.min(100, rc.capacitorVoltage / state.voltage * 100)}%` }} /></div><p>Compare sua previsão com a curva de carga e descarga apresentada abaixo.</p></>}
    {activity.type === 'avr-registers' && <><div className="guided-registers"><Register label="DDRB" value={state.ddr} onChange={ddr => onState({ ...state, ddr })} highlight={xray && focusLine === 0} /><Register label="PORTB" value={state.port} onChange={port => onState({ ...state, port })} highlight={xray && focusLine === 1} /><Register label="PINB · leitura modelada" value={state.ddr & state.port & 0x3f} readonly /></div><VirtualBoard led={led} level={1} button={false} pot={0} pin="D13 / PB5" /><button className="secondary" type="button" aria-pressed={xray} onClick={() => setXray(!xray)}>Modo Raio-X {xray ? 'ligado' : 'desligado'}</button>{xray && <div className="guided-xray"><p>Selecione uma linha para comparar as duas camadas.</p>{[['pinMode(13, OUTPUT);', 'DDRB |= (1 << PB5);', 'DDRB5 = 1 → saída'], ['digitalWrite(13, HIGH);', 'PORTB |= (1 << PB5);', 'PORTB5 = 1 → HIGH']].map(([arduino, bare, explanation], i) => <button className={focusLine === i ? 'is-active' : ''} onClick={() => setFocusLine(i)} onMouseEnter={() => setFocusLine(i)} key={arduino}><code>{arduino}</code><span>↔</span><code>{bare}</code><small>{focusLine === i ? explanation : ''}</small></button>)}</div>}</>}
    {feedback && <div className={`guided-feedback ${feedback.success ? 'is-success' : 'is-error'}`} role="status"><strong>{feedback.success ? 'Etapa verificada' : 'Confira este ponto'}</strong><p>{feedback.message}</p><ul>{activity.mission.map((item, index) => <li key={item}>{feedback.checks[index] ? '✓' : '○'} {item}</li>)}</ul></div>}
    <CircuitChecklist lesson={{ 'blink-pratica': 'blink', 'button-pratica': 'button', 'pwm-pratica': 'pwm' }[slideId]} />
  </div>;
}
