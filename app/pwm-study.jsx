'use client';

import { useState } from 'react';
import Diagram from './diagram';
import PwmWave from './pwm-wave';
import { sketch } from './lessons';
import { SketchPreview } from './sketch-code';

export default function PwmStudy({ onComplete }) {
  const [adc, setAdc] = useState(512);
  const [prediction, setPrediction] = useState('');
  const [checked, setChecked] = useState(false);
  const [waveUnlocked, setWaveUnlocked] = useState(false);
  const [solved, setSolved] = useState([]);
  const pwm = Math.floor(adc * 255 / 1023);
  const duty = Math.round(pwm * 100 / 255);
  const appearance = pwm === 0 ? 'apagado' : pwm === 255 ? 'brilho máximo' : 'brilho intermediário';
  function choose(value) { setAdc(value); setPrediction(''); setChecked(false); }
  function verify() {
    setChecked(true);
    setWaveUnlocked(true);
    if (Number(prediction) !== pwm || ![0, 512, 1023].includes(adc) || solved.includes(adc)) return;
    const next = [...solved, adc];
    setSolved(next);
    if (next.length === 3) onComplete?.();
  }
  return <article className="pwm-study">
    <div className="page-title"><h1>Da leitura ao brilho do LED</h1><p>Escolha A0, preveja o resultado de <code>map()</code> e siga o valor até o pulso em D9 e o LED amarelo. Acerte os três pontos de referência.</p></div>
    <div className="workbench">
      <section className="card controls">
        <h2>1. Escolha a leitura</h2>
        <div className="actions">{[0, 512, 1023].map(value => <button key={value} className={adc === value ? 'primary' : 'secondary'} aria-pressed={adc === value} onClick={() => choose(value)}>{solved.includes(value) ? '✓ ' : ''}A0 = {value}</button>)}</div>
        <p>Se <code>A0 = {adc}</code>, qual valor <code>analogWrite(D9, ...)</code> recebe?</p>
        <label>Previsão <select value={prediction} onChange={event => { setPrediction(event.target.value); setChecked(false); }}><option value="">Escolha</option>{[0, 127, 128, 255].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        <button className="primary" disabled={!prediction} onClick={verify}>Testar previsão</button>
        <p>{solved.length} de 3 leituras acertadas.</p>
        {checked && <div className={`guided-feedback ${Number(prediction) === pwm ? 'is-success' : 'is-error'}`} role="status"><strong>{Number(prediction) === pwm ? 'Previsão correta' : `Você marcou ${prediction}; o valor correto é ${pwm}.`}</strong><p><code>map({adc}, 0, 1023, 0, 255)</code> calcula <code>{adc} × 255 ÷ 1023</code> com inteiros: {pwm}. D9 fica em HIGH durante cerca de {duty}% do período. O LED está {appearance}; o nível HIGH continua perto de 5 V.</p>{Number(prediction) !== pwm && <p>Compare a escala de A0 (0–1023) com a de D9 (0–255), escolha outra previsão e teste de novo.</p>}</div>}
        <div className="pwm-path" aria-live="polite"><span>A0 <strong>{adc}</strong></span><span>map() <strong>{checked ? pwm : '?'}</strong></span><span>HIGH <strong>{checked ? `${duty}%` : '?'}</strong></span><span>LED <strong>{appearance}</strong></span></div>
        <Diagram lesson="pwm" adc={adc} pwm={pwm} onAdcChange={choose} hidePwmLabel={!checked} />
        <h2>2. Compare dois pulsos</h2><p>Use os botões PWM 64 e PWM 192 abaixo. Qual mantém D9 em HIGH por mais tempo? A amplitude muda?</p>
        {waveUnlocked ? <PwmWave pwm={pwm} onAdcChange={choose} /> : <p className="study-note">Confira uma previsão para abrir a forma de onda. Depois compare o tempo em HIGH nos dois ajustes.</p>}
        <p className="study-note">64 corresponde a cerca de 25% e 192 a cerca de 75% do período em HIGH. O valor não representa tensão contínua produzida pelo pino; o brilho percebido pode não crescer de forma linear.</p>
      </section>
      <SketchPreview file="pwm.ino" source={sketch('pwm', {})} caption="Sketch completo usado na prática seguinte: A0 é lido, convertido com map e aplicado ao LED amarelo em D9." />
    </div>
  </article>;
}
