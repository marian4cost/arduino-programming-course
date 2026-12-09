'use client';

import { useState } from 'react';
import PwmWave from './pwm-wave';
import { sketch } from './lessons';
import { SketchPreview } from './sketch-code';

export default function PwmStudy() {
  const [adc, setAdc] = useState(512);
  const [prediction, setPrediction] = useState('');
  const [checked, setChecked] = useState(false);
  const pwm = Math.floor(adc * 255 / 1023);
  const duty = Math.round(pwm * 100 / 255);
  function choose(value) { setAdc(value); setPrediction(''); setChecked(false); }
  return <article className="pwm-study">
    <div className="page-title"><h1>Preveja a saída PWM</h1><p>O potenciômetro fornece 0–1023 em A0. O sketch usa <code>map()</code> para obter 0–255 em D9. Faça uma previsão antes de revelar o resultado.</p></div>
    <div className="workbench">
      <section className="card controls">
        <h2>1. Escolha a leitura</h2>
        <div className="actions">{[0, 512, 1023].map(value => <button key={value} className={adc === value ? 'primary' : 'secondary'} onClick={() => choose(value)}>A0 = {value}</button>)}</div>
        <p>Se <code>A0 = {adc}</code>, qual valor <code>analogWrite(D9, ...)</code> recebe?</p>
        <label>Previsão <select value={prediction} onChange={event => { setPrediction(event.target.value); setChecked(false); }}><option value="">Escolha</option>{[0, 127, 128, 255].map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        <button className="primary" disabled={!prediction} onClick={() => setChecked(true)}>Testar previsão</button>
        {checked && <div className={`guided-feedback ${Number(prediction) === pwm ? 'is-success' : 'is-error'}`} role="status"><strong>{Number(prediction) === pwm ? 'Previsão correta' : `Você marcou ${prediction}; o valor correto é ${pwm}.`}</strong><p><code>map({adc}, 0, 1023, 0, 255)</code> calcula <code>{adc} × 255 ÷ 1023</code> com inteiros: {pwm}. Assim, D9 fica em HIGH durante cerca de {duty}% de cada período, mantendo os níveis perto de 0 V e 5 V no Uno R3.</p></div>}
        <h2>2. Compare dois pulsos</h2><p>Use os botões PWM 64 e PWM 192 abaixo. Qual mantém D9 em HIGH por mais tempo? A amplitude muda?</p>
        <PwmWave pwm={pwm} onAdcChange={choose} />
        <p className="study-note">64 corresponde a cerca de 25% e 192 a cerca de 75% do período em HIGH. O valor não representa tensão contínua produzida pelo pino; o brilho percebido pode não crescer de forma linear.</p>
      </section>
      <SketchPreview file="pwm.ino" source={sketch('pwm', {})} caption="Sketch completo usado na prática seguinte: A0 é lido, convertido com map e aplicado ao LED amarelo em D9." />
    </div>
  </article>;
}
