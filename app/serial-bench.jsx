'use client';

import { useEffect, useId, useState } from 'react';
import SketchCode from './sketch-code';
import { repetitionSketch, serialBaud, serialInterval, serialSketch, variablesSketch } from './teaching-sketches';

const variablesOutput = ['Modo: A', 'Contagem: 1', 'Limite: 3', 'Tempo em segundos: 0.50', 'Ligado (1 = true): 1'];

export default function SerialBench({ mode = 'repetition', active = true }) {
  const panelId = useId();
  const [structure, setStructure] = useState('for');
  const [limit, setLimit] = useState(3);
  const [step, setStep] = useState(0);
  const [monitorBaud, setMonitorBaud] = useState(serialBaud);
  const [running, setRunning] = useState(false);
  const isSerial = mode === 'serial';
  const isVariables = mode === 'variables';
  const isRepetition = mode === 'repetition';
  const baudMatches = monitorBaud === serialBaud;
  const finished = isRepetition && step >= limit;

  const firstVisible = Math.max(0, step - 8);
  const lines = isVariables
    ? (step ? variablesOutput : [])
    : Array.from({ length: step - firstVisible }, (_, offset) => {
      const value = firstVisible + offset;
      return isSerial ? `Leitura: ${value}` : value;
    });
  const file = isSerial ? 'monitor_serial.ino' : isVariables ? 'variaveis.ino' : `repeticao_${structure}.ino`;
  const source = isSerial ? serialSketch : isVariables ? variablesSketch : repetitionSketch(structure, limit);
  const title = isSerial ? 'Leituras no Monitor Serial' : isVariables ? 'Exemplo de variáveis no Monitor Serial' : 'Passo a passo com for e while';
  const description = isSerial
    ? 'Emita uma linha por vez ou reproduza o sketch no intervalo de 500 ms. Experimente mudar a velocidade do monitor.'
    : isVariables
      ? 'Execute setup() e observe os valores exibidos. O loop() deste sketch fica vazio, então a saída não se repete.'
      : 'Preveja a última linha. Compare a saída das duas estruturas, inclusive quando limite é zero.';

  useEffect(() => {
    if (!active || !running) return;
    const timer = window.setInterval(() => setStep(current => current + 1), serialInterval);
    return () => window.clearInterval(timer);
  }, [active, running]);

  function reset() {
    setRunning(false);
    setStep(0);
  }

  function togglePlayback() {
    if (!running && !step) setStep(1);
    setRunning(!running);
  }

  let status;
  if (!baudMatches) status = `O monitor está em ${monitorBaud} baud e o sketch em ${serialBaud}. Selecione a mesma velocidade para ler as mensagens.`;
  else if (isSerial) {
    if (running) status = 'Recebendo uma linha a cada 500 ms. Esse intervalo vem de delay().';
    else status = step === 0 ? 'Nenhuma linha recebida.' : `Última leitura: ${step - 1}.`;
  }
  else if (isVariables) status = step ? 'setup() terminou. Reiniciar a placa executa setup() novamente.' : 'Execute setup() para enviar as linhas ao monitor.';
  else status = `Teste: ${step} < ${limit} é ${finished ? 'falso. A contagem terminou.' : 'verdadeiro. O corpo pode executar.'}`;

  return <article>
    <div className="page-title"><h1>{title}</h1><p>{description}</p></div>
    <div className="workbench serial-workbench">
      <section className="card serial-card" aria-labelledby={`${panelId}-serial-heading`}>
        <div className="card-head"><h2 id={`${panelId}-serial-heading`}>Monitor Serial simulado</h2><span className="board-name">{monitorBaud} baud</span></div>
        <ol className="serial-output" aria-label="Linhas recebidas">
          {!baudMatches && <li className="serial-empty">Saída ilegível com essas velocidades</li>}
          {baudMatches && (lines.length ? lines.map((line, index) => <li key={firstVisible + index}>{line}</li>) : <li className="serial-empty">Aguardando dados</li>)}
        </ol>
        <div className="controls">
          {isSerial && <div className="loop-settings"><label>Velocidade do monitor
            <select value={monitorBaud} onChange={event => { setMonitorBaud(Number(event.target.value)); reset(); }}>
              <option value={serialBaud}>{serialBaud} baud</option>
              <option value={115200}>115200 baud</option>
            </select>
          </label></div>}
          {isRepetition && <div className="loop-settings">
            <label>Estrutura<select value={structure} onChange={event => { setStructure(event.target.value); reset(); }}><option value="for">for</option><option value="while">while</option></select></label>
            <label>Limite<select value={limit} onChange={event => { setLimit(Number(event.target.value)); reset(); }}>{Array.from({ length: 9 }, (_, value) => <option key={value}>{value}</option>)}</select></label>
          </div>}
          <p className="serial-status" role="status">{status}</p>
          <div className="actions">
            {isSerial && <button className="primary" onClick={togglePlayback}>{running ? 'Pausar' : 'Executar'}</button>}
            <button className={isSerial ? 'secondary' : 'primary'} disabled={finished || running || (isVariables && step > 0)} onClick={() => setStep(current => current + 1)}>
              {isSerial ? 'Emitir próxima linha' : isVariables ? 'Executar setup()' : 'Executar uma volta'}
            </button>
            {isRepetition && <button className="secondary" disabled={finished} onClick={() => setStep(limit)}>Executar até o fim</button>}
            <button className="text-button" disabled={!step} onClick={reset}>Reiniciar</button>
          </div>
        </div>
      </section>
      <SketchCode file={file} source={source}
        activeLine={isSerial ? 'Serial.println(leitura)' : isVariables ? 'Serial.println(contagem)' : 'i < limite'}
        liveLabel={isSerial ? 'Serial.println(leitura)' : isVariables ? 'setup() envia os valores' : `i = ${step}, limite = ${limit}`} />
    </div>
    <aside className="everyday"><strong>No dia a dia</strong><p>{isSerial
      ? 'Como um histórico de entregas, cada linha registra o próximo evento na ordem em que ocorreu.'
      : isVariables ? 'Um painel de elevador combina texto, números e estados para mostrar o que acontece.'
        : 'Um contador de vagas avança uma vez a cada carro e para quando atinge a lotação.'}</p></aside>
  </article>;
}
