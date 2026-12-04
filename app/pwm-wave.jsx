const presets = [0, 64, 128, 192, 255];

export default function PwmWave({ pwm, onAdcChange }) {
  const duty = pwm / 255 * 100;
  const percent = Math.round(duty);
  const level = pwm === 0 ? 'low' : pwm === 255 ? 'high' : 'pulse';

  return <figure className="pwm-wave">
    <figcaption><strong>Forma de onda em D9</strong><span>≈ {percent}% do período em HIGH</span></figcaption>
    <div className="wave-diagram" aria-hidden="true">
      <span>HIGH<br />≈ 5 V</span><span>LOW<br />≈ 0 V</span>
      <div className="wave-plot" data-level={level} style={{ '--duty': `${duty}%` }}>
        {[0, 1].map(cycle => <div className="wave-cycle" key={cycle}><i /><i /></div>)}
      </div>
      <div className="wave-times"><span>0</span><span>1 período</span><span>2 períodos</span></div>
    </div>
    <div className="actions" role="group" aria-label="Ajustes de PWM">
      {presets.map(value => <button key={value} type="button" className="small-button" aria-pressed={pwm === value}
        onClick={() => onAdcChange(Math.ceil(value * 1023 / 255))}>PWM {value}</button>)}
    </div>
  </figure>;
}
