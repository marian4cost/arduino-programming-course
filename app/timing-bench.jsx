import { useEffect, useState } from 'react';
import Diagram from './diagram';
import SketchCode from './sketch-code';
import { blinkMs, debounceMs, initialTiming, sampleMs, stepTiming, timingSketch } from './timing-model';

const level = pressed => pressed ? 'LOW' : 'HIGH';

export default function TimingBench({ active }) {
  const [running, setRunning] = useState(false);
  const [sample, setSample] = useState(initialTiming);
  useEffect(() => {
    if (!active || !running) return;
    const interval = window.setInterval(() => setSample(state => {
      let next = state;
      for (let i = 0; i < 4; i++) next = stepTiming(next);
      return next;
    }), 4 * sampleMs);
    return () => window.clearInterval(interval);
  }, [active, running]);

  return <article>
    <div className="page-title">
      <h1>LED e botão com millis() e debounce</h1>
      <p>O loop verifica o relógio e lê o botão a cada volta. O LED muda a cada {blinkMs} ms e o botão só muda de estado após {debounceMs} ms de leitura estável.</p>
    </div>
    <div className="workbench">
      <section className="card">
        <div className="card-head"><h2>Circuito interativo</h2><span className="board-name">Arduino Uno</span></div>
        <Diagram lesson="button" pressed={sample.pressed} ledOn={sample.ledOn} />
        <div className="controls">
          <div className="actions">
            <button className="primary" onClick={() => setRunning(!running)}>{running ? 'Pausar relógio' : 'Rodar relógio'}</button>
            <button className="secondary" disabled={running} onClick={() => setSample(stepTiming)}>Avançar {sampleMs} ms</button>
            <button className="secondary" aria-pressed={sample.pressed} onClick={() => setSample(state => ({ ...state, pressed: !state.pressed, switchedAt: state.now }))}>
              {sample.pressed ? 'Soltar botão D2' : 'Pressionar botão D2'}
            </button>
            <button className="text-button" onClick={() => { setRunning(false); setSample(initialTiming); }}>Reiniciar</button>
          </div>
          <dl className="measurements">
            <div><dt>Relógio</dt><dd>{sample.now}<span> ms</span></dd></div>
            <div><dt>D2 bruto</dt><dd>{level(sample.raw)}</dd></div>
            <div><dt>D2 confirmado</dt><dd>{level(sample.stable)}</dd></div>
          </dl>
          <dl className="measurements">
            <div><dt>Bordas LOW sem filtro</dt><dd>{sample.rawPresses}</dd></div>
            <div><dt>Apertos confirmados</dt><dd>{sample.presses}</dd></div>
            <div><dt>LED em D8</dt><dd>{sample.ledOn ? 'Aceso' : 'Apagado'}</dd></div>
          </dl>
          <p className="bench-serial"><strong>Monitor Serial · 9600 baud</strong> <output>{sample.presses ? `Apertos: ${sample.presses}` : 'Aguardando um aperto confirmado'}</output></p>
        </div>
      </section>
      <SketchCode file="millis_debounce.ino" source={timingSketch} />
    </div>
    <section className="card answer-walkthrough">
      <h2>Teste em aula</h2>
      <p>Ligue o LED com um resistor de 220 a 330 Ω em série entre D8 e GND. Ligue o botão entre D2 e GND para usar <code>INPUT_PULLUP</code>.</p>
      <ol>
        <li>Com o relógio pausado, pressione D2 e avance em passos de {sampleMs} ms. Compare as bordas brutas com a contagem confirmada. O desenho simula o repique mecânico do contato.</li>
        <li>Rode o relógio e mantenha o botão pressionado. O LED continua piscando e o contador soma apenas uma vez. Solte e pressione novamente para conferir.</li>
        <li>Localize os dois testes de tempo no sketch. Explique como a leitura do botão continua mesmo quando ainda faltam milissegundos para a próxima troca do LED.</li>
      </ol>
    </section>
  </article>;
}
