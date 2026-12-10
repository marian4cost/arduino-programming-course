'use client';

import { useEffect, useId, useState } from 'react';
import SketchCode from './sketch-code';
import { repetitionSketch, serialBaud, serialInterval, serialSketch, variablesSketch } from './teaching-sketches';

export default function SerialBench({ mode = 'repetition', active = true, onComplete }) {
  const panelId = useId();
  const [structure, setStructure] = useState('for');
  const [limit, setLimit] = useState(3);
  const [step, setStep] = useState(0);
  const [monitorBaud, setMonitorBaud] = useState(serialBaud);
  const [running, setRunning] = useState(false);
  const [increment, setIncrement] = useState(1);
  const [prediction, setPrediction] = useState('');
  const [tested, setTested] = useState(false);
  const [withoutIncrement, setWithoutIncrement] = useState(false);
  const [solved, setSolved] = useState([]);
  const isSerial = mode === 'serial';
  const isVariables = mode === 'variables';
  const isRepetition = mode === 'repetition';
  const baudMatches = monitorBaud === serialBaud;
  const stalled = isRepetition && structure === 'while' && withoutIncrement && limit > 0;
  const finished = isRepetition && tested && step >= limit && !stalled;
  const options = isVariables ? [0, 1, 2, 3] : ['none', ...Array.from({ length: 9 }, (_, value) => value)];
  const actual = isVariables ? increment : limit === 0 ? 'none' : limit - 1;
  const result = isVariables
    ? `Contagem recebeu 0 + ${increment} antes da impressão. Limite continua 3.`
    : limit === 0
      ? 'O primeiro teste, 0 < 0, é falso. O corpo executa zero vezes.'
      : `A última linha é ${limit - 1}. Quando i chega a ${limit}, o teste falha antes da próxima impressão.`;

  const firstVisible = Math.max(0, step - 8);
  const lines = isVariables
    ? (tested ? ['Modo: A', `Contagem: ${increment}`, 'Limite: 3', 'Tempo em segundos: 0.50', 'Ligado (1 = true): 1'] : [])
    : Array.from({ length: step - firstVisible }, (_, offset) => {
      const value = firstVisible + offset;
      return isSerial ? `Leitura: ${value}` : value;
    });
  const file = isSerial ? 'monitor_serial.ino' : isVariables ? 'variaveis.ino' : `repeticao_${structure}.ino`;
  const source = isSerial ? serialSketch : isVariables
    ? variablesSketch.replace('contagem + 1;  // Soma 1', `contagem + ${increment};  // Soma ${increment}`)
      .replace('Mostra o valor atualizado, 1.', `Mostra o valor atualizado, ${increment}.`)
    : repetitionSketch(structure, limit).replace('    i++;  // Avança para que o contador possa atingir o limite.', withoutIncrement ? '    // i++;  // Sem avanço, o while não chega ao limite.' : '    i++;  // Avança para que o contador possa atingir o limite.');
  const title = isSerial ? 'Leituras no Monitor Serial' : isVariables ? 'Exemplo de variáveis no Monitor Serial' : 'Passo a passo com for e while';
  const description = isSerial
    ? 'Emita uma linha por vez ou reproduza o sketch no intervalo de 500 ms. Experimente mudar a velocidade do monitor.'
    : isVariables
      ? 'Escolha quanto somar, preveja o valor de contagem e execute setup() para conferir.'
      : 'Preveja a última linha. Compare a saída das duas estruturas, inclusive quando limite é zero.';

  useEffect(() => {
    if (!active || !running) return;
    const timer = window.setInterval(() => setStep(current => current + 1), serialInterval);
    return () => window.clearInterval(timer);
  }, [active, running]);

  function reset() {
    setRunning(false);
    setStep(0);
    setPrediction('');
    setTested(false);
  }

  function run(nextStep) {
    setTested(true);
    if (stalled) { setStep(0); return; }
    setStep(nextStep);
    if (isRepetition && nextStep >= limit && prediction === String(actual)) {
      const key = `${structure}-${limit}`;
      if (['for-3', 'while-3', 'while-0'].includes(key) && !solved.includes(key)) {
        const next = [...solved, key];
        setSolved(next);
        if (next.length === 3) onComplete?.();
      }
    }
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
  else if (isVariables) status = tested ? 'setup() terminou. Reinicie para rodar novamente.' : 'Registre sua previsão para executar setup().';
  else status = stalled && tested ? `Sem i++, i permanece 0: 0 < ${limit} continua verdadeiro. A simulação interrompe esse laço para evitar repetição sem fim.` : tested ? `Teste: ${step} < ${limit} é ${finished ? 'falso. A contagem terminou.' : 'verdadeiro. O corpo pode executar.'}` : 'Registre sua previsão para testar a contagem.';

  return <article>
    <div className="page-title"><h1>{title}</h1><p>{description}</p></div>
    <div className="workbench serial-workbench">
      <section className="card serial-card" aria-labelledby={`${panelId}-serial-heading`}>
        <div className="card-head"><h2 id={`${panelId}-serial-heading`}>Monitor Serial simulado</h2><span className="board-name">{monitorBaud} baud</span></div>
        <ol className="serial-output" aria-label="Linhas recebidas">
          {!baudMatches && <li className="serial-empty">Saída ilegível com essas velocidades</li>}
          {baudMatches && (lines.length ? lines.map((line, index) => <li key={firstVisible + index}>{line}</li>) : <li className="serial-empty">{finished ? 'Nenhuma linha impressa' : 'Aguardando dados'}</li>)}
        </ol>
        <div className="controls">
          {isSerial && <div className="loop-settings"><label>Velocidade do monitor
            <select value={monitorBaud} onChange={event => { setMonitorBaud(Number(event.target.value)); reset(); }}>
              <option value={serialBaud}>{serialBaud} baud</option>
              <option value={115200}>115200 baud</option>
            </select>
          </label></div>}
          {isVariables && <div className="loop-settings">
            <label>Valor somado à contagem<select value={increment} onChange={event => { setIncrement(Number(event.target.value)); reset(); }}><option value={1}>1</option><option value={2}>2</option></select></label>
          </div>}
          {isRepetition && <div className="loop-settings">
            <label>Estrutura<select value={structure} onChange={event => { setStructure(event.target.value); reset(); }}><option value="for">for</option><option value="while">while</option></select></label>
            <label>Limite<select value={limit} onChange={event => { setLimit(Number(event.target.value)); reset(); }}>{Array.from({ length: 9 }, (_, value) => <option key={value}>{value}</option>)}</select></label>
            {structure === 'while' && <label><input type="checkbox" checked={withoutIncrement} onChange={event => { setWithoutIncrement(event.target.checked); reset(); }} /> Simular while sem i++</label>}
          </div>}
          {!isSerial && <div className="loop-settings">
            <label>{isVariables ? 'Qual valor sai na linha Contagem?' : 'Qual será a última linha?'}
              <select value={prediction} disabled={tested} onChange={event => setPrediction(event.target.value)}>
                <option value="">Escolha sua previsão</option>
                {options.map(value => <option value={value} key={value}>{value === 'none' ? 'Nenhuma linha' : value}</option>)}
              </select>
            </label>
          </div>}
          <div className="serial-status" role="status">
            <div>{status}</div>
            {((isVariables && tested) || finished) && <div>{prediction === String(actual) ? 'Previsão correta.' : 'O resultado foi diferente da previsão.'} {result}</div>}
          </div>
          {isRepetition && <div className="loop-trace" aria-live="polite"><strong>Rastro da execução · {structure}</strong><p>{!tested ? `i começa em 0. O primeiro teste será 0 < ${limit}.` : stalled ? 'O corpo repetiria a impressão de 0 sem alcançar a condição de parada.' : limit === 0 ? '0 < 0 é falso antes da primeira volta: nenhuma linha é impressa.' : `Na última volta, ${step - 1} < ${limit} foi verdadeiro: imprimiu ${step - 1} e i avançou para ${step}. Agora ${step} < ${limit} é ${step < limit ? 'verdadeiro' : 'falso'}.`}</p><p>{structure === 'for' ? 'No for, i++ faz parte do cabeçalho.' : 'No while, i++ fica dentro do corpo e precisa ser executado para avançar.'}</p><small>Para concluir: acerte a última linha com for e while no limite 3 e teste while com limite 0. {solved.length} de 3 situações acertadas.</small></div>}
          <div className="actions">
            {isSerial && <button className="primary" onClick={togglePlayback}>{running ? 'Pausar' : 'Executar'}</button>}
            <button className={isSerial ? 'secondary' : 'primary'} disabled={finished || running || (isVariables && tested) || (!isSerial && !prediction)} onClick={() => run(isRepetition ? Math.min(step + 1, limit) : step + 1)}>
              {isSerial ? 'Emitir próxima linha' : isVariables ? 'Executar setup()' : stalled ? 'Diagnosticar laço' : limit === 0 ? 'Testar condição' : 'Executar uma volta'}
            </button>
            {isRepetition && limit > 0 && <button className="secondary" disabled={finished || !prediction} onClick={() => run(limit)}>Executar até o fim</button>}
            <button className="text-button" disabled={!step && !tested} onClick={reset}>Reiniciar</button>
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
