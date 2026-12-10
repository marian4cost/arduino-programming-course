'use client';

import { useEffect, useRef } from 'react';

const potTerminals = [
  { label: 'GND', position: [381, 234] },
  { label: 'A0', position: [381, 252] },
  { label: '5 V', position: [381, 270] },
];
const [potGround, potWiper, potPower] = potTerminals.map(terminal => terminal.position);

const analogTraces = [
  [[270, 141], [316, 141], [316, potWiper[1]], potWiper],
  [[270, 185], [292, 185], [292, potPower[1]], potPower],
  [[270, 203], [280, 203], [280, potGround[1]], potGround],
];
const analogPins = [[141, 'A0'], [185, '5 V'], [203, 'GND']];
const analogColors = ['#a5a1ff', '#f9828c', '#66879b'];
const traces = {
  analog: analogTraces,
  pwm: [
    ...analogTraces,
    [[270, 109], [336, 109], [336, 79], [383, 79]],
    [[433, 79], [535, 79], [535, 304], [280, 304], [280, potGround[1]]],
  ],
  button: [
    [[270, 102], [336, 102], [336, 79], [383, 79]],
    [[433, 79], [550, 79], [550, 276], [291, 276], [291, 203], [270, 203]],
    [[270, 141], [322, 141], [322, 196], [421, 196]],
    [[270, 203], [299, 203], [299, 245], [421, 245]],
  ],
  arrays: [
    [[270, 85], [298, 85], [298, 68], [385, 68]],
    [[270, 109], [317, 109], [317, 130], [385, 130]],
    [[270, 132], [290, 132], [290, 190], [385, 190]],
    [[435, 68], [510, 68], [510, 232], [309, 232], [309, 203], [270, 203]],
    [[435, 130], [510, 130]],
    [[435, 190], [510, 190]],
    [[270, 163], [280, 163], [280, 269], [421, 269]],
    [[480, 269], [510, 269], [510, 232]],
  ],
  blink: [
    [[270, 102], [336, 102], [336, 127], [383, 127]],
    [[433, 127], [517, 127], [517, 230], [294, 230], [294, 203], [270, 203]],
  ],
};
const traceColors = {
  analog: analogColors,
  pwm: [...analogColors, '#4ed6f0', '#66879b'],
  button: ['#f9a995', '#66879b', '#a5a1ff', '#66879b'],
  arrays: ['#f78d9b', '#eeb65e', '#63dfae', '#66879b', '#66879b', '#66879b', '#a5a1ff', '#66879b'],
  blink: ['#f9a995', '#66879b'],
};
const pinPositions = {
  analog: analogPins,
  pwm: [[109, 'D9'], ...analogPins],
  button: [[102, 'D8'], [141, 'D2'], [203, 'GND']],
  arrays: [[85, 'D8'], [109, 'D9'], [132, 'D10'], [163, 'D2'], [203, 'GND']],
  blink: [[102, 'D8'], [203, 'GND']],
};

function Wires({ lesson }) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 600, 320);
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const layout = lesson === 'condition' ? 'pwm' : lesson;
    traces[layout].forEach((points, i) => {
      ctx.strokeStyle = traceColors[layout][i];
      ctx.beginPath();
      points.forEach(([x, y], j) => j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.stroke();
    });
  }, [lesson]);
  return <canvas ref={canvas} width="1200" height="640" aria-hidden="true" />;
}

function Led({ x, y, color, level, label }) {
  return <div className="external-led" style={{ '--x': x, '--y': y, '--lamp': color, '--level': level }}>
    <span className="resistor" /><span className="lamp" /><span className="part-name">{label}</span>
  </div>;
}

const dialLimit = 135;
const dialSweep = dialLimit * 2;
const clampAngle = (angle) => Math.max(-dialLimit, Math.min(dialLimit, angle));

function pointerAngle(event) {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const x = event.clientX - (left + width / 2);
  const y = top + height / 2 - event.clientY;
  return Math.atan2(x, y) * 180 / Math.PI;
}

function Potentiometer({ adc, onAdcChange }) {
  const drag = useRef(null);
  const angle = adc / 1023 * dialSweep - dialLimit;

  function setAngle(next) {
    onAdcChange(Math.round((next + dialLimit) * 1023 / dialSweep));
  }

  function startTurn(event) {
    if (event.button !== 0 || !event.isPrimary) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const pointer = pointerAngle(event);
    const next = clampAngle(pointer);
    drag.current = { pointer, angle: next };
    setAngle(next);
  }

  function turn(event) {
    if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const pointer = pointerAngle(event);
    // A diferença atravessa ±180° sem saltar do máximo para o mínimo.
    const delta = (pointer - drag.current.pointer + 540) % 360 - 180;
    const next = clampAngle(drag.current.angle + delta);
    drag.current = { pointer, angle: next };
    setAngle(next);
  }

  return <>
    <div className="pot-part" aria-hidden="true">
      <div className={`dial${onAdcChange ? ' dial-interactive' : ''}`} style={{ '--angle': `${angle}deg` }}
        title={onAdcChange ? 'Gire para ajustar a leitura de A0' : undefined}
        onPointerDown={onAdcChange && startTurn} onPointerMove={onAdcChange && turn}
        onLostPointerCapture={() => { drag.current = null; }}><i /></div>
      <span>POTENCIÔMETRO</span>
    </div>
    {potTerminals.map(({ label, position }) => <span key={label} className="pot-terminal" style={{ '--terminal-y': position[1] }} aria-hidden="true">{label}</span>)}
  </>;
}

export default function Diagram({ lesson, adc, pwm, ledOn, pressed, activePin, running, onAdcChange, hidePwmLabel = false }) {
  const hasPotentiometer = lesson === 'pwm' || lesson === 'condition' || lesson === 'analog';
  const pins = lesson === 'condition'
    ? [[109, 'D8'], ...pinPositions.pwm.slice(1)]
    : pinPositions[lesson];
  const state = lesson === 'analog' ? `Potenciômetro conectado a A0, leitura ${adc} de 1023`
    : lesson === 'pwm' ? hidePwmLabel ? 'LED amarelo em D9 controlado pelo potenciômetro em A0' : `LED amarelo em D9 com PWM ${pwm} de 255`
    : lesson === 'arrays' ? (running ? `LED ativo no pino D${activePin}` : `LED do passo no pino D${activePin}`)
    : `LED externo em D8 ${ledOn ? 'aceso' : 'apagado'}`;
  return <figure className="diagram" aria-label={state}>
    <div className="schematic">
      <Wires lesson={lesson} />
      <div className="board" aria-hidden="true">
        <div className="usb" /><div className="barrel" /><div className="header top" /><div className="header bottom" />
        <div className="board-logo">UNO<span>ARDUINO</span></div>
        <div className="chip" /><div className="board-cap" /><div className="board-cap second" />
      </div>
      {pins.map(([y, label]) => <span key={label} className="pin" style={{ '--y': y }} aria-hidden="true">{label}</span>)}
      {hasPotentiometer && <>
        {lesson === 'pwm' && <Led x={383} y={79} color="#ffd575" level={pwm / 255} label="LED AMARELO" />}
        {lesson === 'condition' && <Led x={383} y={79} color="#ff9b75" level={Number(ledOn)} label="LED EXTERNO" />}
        <Potentiometer adc={adc} onAdcChange={onAdcChange} />
      </>}
      {(lesson === 'blink' || lesson === 'button') && <Led x={383} y={lesson === 'blink' ? 127 : 79} color="#ff9b75" level={Number(ledOn)} label="LED EXTERNO" />}
      {lesson === 'button' && <div className={`switch-part ${pressed ? 'held' : ''}`} aria-hidden="true"><i /><span>BOTÃO D2</span></div>}
      {lesson === 'arrays' && <>
        <Led x={385} y={68} color="#fc7c89" level={Number(activePin === 8)} label="D8" />
        <Led x={385} y={130} color="#ffd575" level={Number(activePin === 9)} label="D9" />
        <Led x={385} y={190} color="#61e7af" level={Number(activePin === 10)} label="D10" />
        <div className={`switch-part mini ${pressed ? 'held' : ''}`} aria-hidden="true"><i /><span>BOTÃO D2</span></div>
      </>}
    </div>
  </figure>;
}
