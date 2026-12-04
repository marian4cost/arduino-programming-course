import { useEffect, useId, useRef, useState } from 'react';
import SketchCode from './sketch-code';
import { addSample, calibrationSketch, samplePeriod, windowSize } from './calibration-model';

function CalibrationChart({ samples }) {
  const canvas = useRef(null);
  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    ctx.clearRect(0, 0, 640, 260);
    ctx.font = '17px system-ui';
    for (const label of [0, 256, 512, 768, 1023]) {
      const y = 228 - label / 1023 * 205;
      ctx.fillStyle = '#51617a';
      ctx.fillText(String(label), 5, y + 5);
      ctx.strokeStyle = '#d7e0ed';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(57, y); ctx.lineTo(622, y); ctx.stroke();
    }
    for (const [key, color] of [['raw', '#a54413'], ['filtered', '#3d4ac9']]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.setLineDash(key === 'raw' ? [6, 4] : []);
      ctx.beginPath();
      samples.forEach((point, index) => {
        const x = 57 + (31 - (samples.length - 1 - index)) / 31 * 565;
        const y = 228 - point[key] / 1023 * 205;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
  }, [samples]);
  return <figure className="calibration-chart">
    <figcaption><span className="calibration-raw">Bruta</span><span className="calibration-filtered">Filtrada</span><span>Últimas 32 amostras de A0</span></figcaption>
    <canvas ref={canvas} width="640" height="260" role="img" aria-label="Gráfico de 0 a 1023 com leitura bruta tracejada e média móvel contínua. As leituras atuais estão abaixo." />
  </figure>;
}

export default function CalibrationBench({ active }) {
  const id = useId();
  const [position, setPosition] = useState(512);
  const [noise, setNoise] = useState(true);
  const [running, setRunning] = useState(false);
  const [samples, setSamples] = useState([]);
  const [limits, setLimits] = useState([0, 1023]);
  const [message, setMessage] = useState('');
  const latest = samples.at(-1);
  const [min, max] = limits;
  const percent = latest && Math.trunc((Math.max(min, Math.min(max, latest.filtered)) - min) * 100 / (max - min));

  useEffect(() => {
    if (!active || !running) return;
    const interval = window.setInterval(() => setSamples(history => addSample(history, position, noise)), samplePeriod);
    return () => window.clearInterval(interval);
  }, [active, running, position, noise]);

  function capture(side) {
    const value = latest.filtered;
    if ((side === 0 && value >= max) || (side === 1 && value <= min)) {
      setMessage('O mínimo precisa ser menor que o máximo. Leve o potenciômetro ao extremo indicado e espere a média ajustar.');
      return;
    }
    setLimits(side === 0 ? [value, max] : [min, value]);
    setMessage(`${side === 0 ? 'Mínimo' : 'Máximo'} capturado: ${value}.`);
  }

  return <article>
    <div className="page-title">
      <h1>Calibração e média móvel com vetores</h1>
      <p>Compare a leitura de A0 com a média das últimas {windowSize} amostras. Depois use os extremos medidos para ajustar a escala de 0 a 100%.</p>
    </div>
    <div className="workbench">
      <section className="card">
        <div className="card-head"><h2>Leituras de A0</h2><span className="board-name">Simulação</span></div>
        <div className="controls calibration-controls">
          <div className="control-label"><label htmlFor={id}>Posição do potenciômetro</label><output>{Math.round(position / 1023 * 100)}%</output></div>
          <input id={id} type="range" min="0" max="1023" value={position} style={{ '--fill': position / 1023 * 100 + '%' }} onChange={event => setPosition(Number(event.target.value))} />
          <div className="actions">
            <button className="primary" onClick={() => setRunning(!running)}>{running ? 'Pausar amostragem' : 'Iniciar amostragem'}</button>
            <button className="secondary" disabled={running} onClick={() => setSamples(history => addSample(history, position, noise))}>Coletar amostra</button>
            <label><input type="checkbox" checked={noise} onChange={event => setNoise(event.target.checked)} /> Simular ruído</label>
          </div>
          <CalibrationChart samples={samples} />
          <dl className="measurements">
            <div><dt>Bruta</dt><dd>{latest?.raw ?? '—'}</dd></div>
            <div><dt>Filtrada</dt><dd>{latest?.filtered ?? '—'}</dd></div>
            <div><dt>Posição calibrada</dt><dd>{latest ? percent + '%' : '—'}</dd></div>
          </dl>
          <fieldset className="calibration-limits">
            <legend>Calibração pelos extremos</legend>
            <p>Faixa em uso: {min} a {max}. Em cada extremo, espere a média estabilizar antes de capturar.</p>
            <div className="actions">
              <button className="secondary" disabled={!latest} onClick={() => capture(0)}>Capturar mínimo</button>
              <button className="secondary" disabled={!latest} onClick={() => capture(1)}>Capturar máximo</button>
              <button className="text-button" onClick={() => { setLimits([0, 1023]); setMessage('Faixa de fábrica restaurada.'); }}>Restaurar faixa</button>
            </div>
            {message && <p role="status">{message}</p>}
          </fieldset>
        </div>
      </section>
      <SketchCode file="calibracao_media_movel.ino" source={calibrationSketch} />
    </div>
    <section className="card answer-walkthrough">
      <h2>Teste em aula</h2>
      <ol>
        <li>Com ruído ligado, deixe o potenciômetro parado. Compare a oscilação das duas linhas. Mude o controle de uma vez e observe que a média reage mais devagar.</li>
        <li>Desligue o ruído, leve o controle ao mínimo e capture. Repita no máximo. O sensor simulado usa só parte da escala de A0. A posição calibrada usa agora os limites medidos.</li>
        <li>No Uno, ligue as pontas a 5 V e GND e o cursor a A0. No Monitor Serial a 9600 baud, envie <code>m</code> no mínimo, <code>M</code> no máximo e <code>p</code> para consultar a posição. Use o Serial Plotter para comparar as duas séries.</li>
      </ol>
    </section>
  </article>;
}
