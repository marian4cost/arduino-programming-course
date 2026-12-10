'use client';

import { useId, useEffect, useEffectEvent, useState } from 'react';
import Diagram from './diagram';
import ConditionControls from './condition-controls';
import PwmWave from './pwm-wave';
import SketchCode from './sketch-code';
import SensorLearning from './sensor-learning';
import CircuitChecklist from './circuit-checklist';
import { defaultPins, pwmFromAdc, sketch } from './lessons';
import { defaultConditionLimits } from './teaching-sketches';

const symbols = {
  circuit: '⌁', play: '▶', pause: 'Ⅱ',
};

function Icon({ type }) {
  return <span className={`symbol symbol-${type}`} aria-hidden="true">{symbols[type]}</span>;
}

export default function Experiment({ lesson, editOrder = false, onComplete }) {
  const panelId = useId();
  const [adc, setAdc] = useState(640);
  const [conditionLimits, setConditionLimits] = useState(defaultConditionLimits);
  const [milliseconds, setMilliseconds] = useState(500);
  const [reversed, setReversed] = useState(false);
  const [pinOrder, setPinOrder] = useState(defaultPins);
  const [orderChanged, setOrderChanged] = useState(false);
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [inverted, setInverted] = useState(false);
  const [period, setPeriod] = useState(400);
  const [focusLine, setFocusLine] = useState('');
  const { id } = lesson;
  const isBlink = id === 'blink';
  const isButton = id === 'button';
  const isPwm = id === 'pwm';
  const isCondition = id === 'condition';
  const isAnalog = id === 'analog';
  const hasPotentiometer = isPwm || isCondition || isAnalog;
  const pins = reversed ? [...defaultPins].reverse() : pinOrder;
  const isArray = id === 'arrays';
  const timed = isBlink || isArray;

  const advance = useEffectEvent(() => {
    setStep((current) => current + 1);
    if (isArray) setPeriod(pressed ? 150 : 400);
  });

  useEffect(() => {
    if (!timed || !running) return;
    const timer = window.setTimeout(() => advance(), isBlink ? milliseconds : period);
    return () => window.clearTimeout(timer);
  }, [isBlink, milliseconds, period, reversed, running, step, timed]);

  function changeButton() {
    // Resetar o temporizador a cada troca mudaria o passo em andamento.
    setPressed(!pressed);
    if (!running) setPeriod(!pressed ? 150 : 400);
  }

  function reverseOrder() {
    setOrderChanged(true);
    setReversed(!reversed);
    setStep(0);
    if (running) setPeriod(pressed ? 150 : 400);
  }

  function changePin(index, pin) {
    const next = [...pins];
    const previousIndex = next.indexOf(pin);
    [next[index], next[previousIndex]] = [next[previousIndex], next[index]];
    setPinOrder(next);
    setOrderChanged(true);
    setStep(0);
  }

  function reset() {
    setRunning(false);
    setStep(0);
    setMilliseconds(500);
    setAdc(640);
    setPressed(false);
    setInverted(false);
    setReversed(false);
    setPinOrder(defaultPins);
    setOrderChanged(false);
    setPeriod(400);
  }

  const pwm = pwmFromAdc(adc);
  const duty = Math.round(pwm * 100 / 255);
  const selectedIndex = step % pins.length;
  const activePin = pins[selectedIndex];
  const [darkLimit, midLightLimit] = conditionLimits;
  const branch = adc < darkLimit ? 'if' : adc < midLightLimit ? 'else if' : 'else';
  const condition = branch === 'if' ? 'Escuro' : branch === 'else if' ? 'Meia-luz' : 'Claro';
  const ledOn = (isBlink && step % 2 === 0) || (isButton && pressed !== inverted) || (isCondition && condition === 'Claro');
  let activeLine = `digitalWrite(led, ${ledOn ? 'HIGH' : 'LOW'})`;
  let liveLabel = activeLine;
  if (isPwm) {
    activeLine = 'analogWrite(led, pwm)';
    liveLabel = `analogWrite(9, ${pwm})`;
  } else if (isArray) {
    activeLine = 'piscarLed(leds[i], tempoMs)';
    liveLabel = `leds[${selectedIndex}] = ${activePin}`;
  } else if (isCondition) {
    activeLine = `Serial.println("${condition}")`;
    liveLabel = `A0 = ${adc} · ${condition}`;
  } else if (isAnalog) {
    activeLine = 'Serial.println(leitura)';
    liveLabel = `A0 = ${adc}`;
  }

  return <>
    <div className="page-title">
      <h1>{lesson.title}</h1><p>{lesson.description}</p>
    </div>
    <div className="workbench">
      <section className="card circuit-card" aria-labelledby={`${panelId}-circuit-heading`}>
        <div className="card-head"><h2 id={`${panelId}-circuit-heading`}><Icon type="circuit" /> Circuito interativo</h2><span className="board-name">Arduino Uno</span></div>
        <Diagram lesson={id} adc={adc} pwm={pwm} ledOn={ledOn} pressed={pressed} activePin={activePin} running={running}
          onAdcChange={hasPotentiometer ? setAdc : undefined} />
        {(isAnalog || isCondition) && <SensorLearning key={isCondition ? conditionLimits.join('-') : 'analog'} mode={id} limits={conditionLimits} onRead={setAdc} onFocus={setFocusLine} onComplete={onComplete} />}
        <div className="controls">
          {hasPotentiometer && <>
            <div className="control-label"><label htmlFor={`${panelId}-pot`}>Potenciômetro</label><output htmlFor={`${panelId}-pot`}>{(adc / 1023 * 5).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} V</output></div>
            <input id={`${panelId}-pot`} type="range" min="0" max="1023" value={adc} onChange={event => setAdc(Number(event.target.value))} style={{ '--fill': `${adc / 1023 * 100}%` }} />
            <div className="range-labels"><span>0 V</span><span>5 V</span></div>
            <p className="bench-serial"><strong>Monitor Serial · última linha</strong> <output>{isCondition ? `A0: ${adc} | ${condition}` : adc}</output></p>
            <dl className="measurements">
              <div><dt>Leitura A0</dt><dd>{adc}<span> / 1023</span></dd></div>
              {isPwm ? <>
                <div><dt>PWM D9</dt><dd>{pwm}<span> / 255</span></dd></div>
                <div><dt>Tempo em HIGH</dt><dd>{duty}<span>%</span></dd></div>
              </> : isCondition && <>
                <div><dt>Ramo executado</dt><dd>{branch}</dd></div>
                <div><dt>Saída D8</dt><dd>{ledOn ? 'HIGH' : 'LOW'}</dd></div>
              </>}
            </dl>
            {isCondition && <ConditionControls limits={conditionLimits} onLimitsChange={setConditionLimits} adc={adc} onRead={setAdc} branch={branch} />}
            {isPwm && <PwmWave pwm={pwm} onAdcChange={setAdc} />}
          </>}
          {isBlink && <>
            <div className="control-label"><label htmlFor={`${panelId}-interval`}>Intervalo do Blink</label><output htmlFor={`${panelId}-interval`}>{milliseconds} ms</output></div>
            <input id={`${panelId}-interval`} type="range" min="150" max="1200" step="50" value={milliseconds} onChange={event => setMilliseconds(Number(event.target.value))} style={{ '--fill': `${(milliseconds - 150) / 1050 * 100}%` }} />
            <dl className="measurements"><div><dt>Saída D8</dt><dd>{ledOn ? 'HIGH' : 'LOW'}</dd></div><div><dt>Ciclo completo</dt><dd>{2 * milliseconds}<span> ms</span></dd></div></dl>
          </>}
          {(isButton || isArray) && <div className="actions">
            <button className="primary" aria-pressed={pressed} onClick={changeButton}>{pressed ? 'Soltar botão D2' : 'Pressionar botão D2'}</button>
            {isButton && <button className="secondary" aria-pressed={inverted} onClick={() => setInverted(!inverted)}>{inverted ? 'Restaurar comparação' : 'Inverter comparação'}</button>}
            {isArray && !editOrder && <button className="secondary" onClick={reverseOrder}>Inverter vetor</button>}
          </div>}
          {isButton && <dl className="measurements" aria-live="polite"><div><dt>Entrada D2</dt><dd>{pressed ? 'LOW' : 'HIGH'}</dd></div><div><dt>LED externo</dt><dd>{ledOn ? 'Aceso' : 'Apagado'}</dd></div></dl>}
          {editOrder && <fieldset className="vector-edit" disabled={running}>
            <legend>Escolha a ordem dos LEDs</legend>
            {pins.map((pin, index) => <label key={index}>Índice {index}
              <select value={pin} onChange={event => changePin(index, Number(event.target.value))}>
                <option value={8}>D8 · vermelho</option>
                <option value={9}>D9 · amarelo</option>
                <option value={10}>D10 · verde</option>
              </select>
            </label>)}
          </fieldset>}
          {isArray && <><div className="array-values" aria-label="Vetor de pinos">{pins.map((pin, i) => <div className={i === selectedIndex ? 'selected' : ''} key={pin}><span>índice {i}</span><strong>D{pin}</strong></div>)}</div><p className="period">Passo atual de {period} ms</p>{orderChanged && <p className="period" role="status">Ordem atual: [{pins.join(', ')}]. O próximo ciclo começa no índice 0.</p>}</>}
          {timed && <div className="actions transport">
            <button className="primary" onClick={() => setRunning(!running)}><Icon type={running ? 'pause' : 'play'} />{running ? 'Pausar' : 'Executar'}</button>
            <button className="secondary" disabled={running} onClick={() => setStep(step + 1)}>Próximo passo</button>
            <button className="text-button" onClick={reset}>Reiniciar</button>
          </div>}
        </div>
      </section>
      <SketchCode file={lesson.file} source={sketch(id, { milliseconds, inverted, reversed, pinOrder, conditionLimits })} activeLine={focusLine || activeLine} liveLabel={focusLine ? `Linha em foco: ${focusLine}` : liveLabel} />
    </div>
    <CircuitChecklist lesson={id} />
    <section className="card practice" aria-labelledby={`${panelId}-practice-title`}>
      <div><h2 id={`${panelId}-practice-title`}>Teste em aula</h2><p>{lesson.challenge}</p></div>
      <details><summary>Montagem na bancada</summary><p>{lesson.wiring}</p></details>
    </section>
    <aside className="everyday"><strong>No dia a dia</strong><p>{lesson.everyday}</p></aside>
  </>;
}
