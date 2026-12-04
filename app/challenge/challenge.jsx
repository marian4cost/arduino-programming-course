'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { circuitProblem, parts, stageParts, starter, terminalLabel } from './circuit';
import { stages, stageMinutes } from './stages';
import { startSketch } from './sketch';
import CircuitBoard from './circuit-board';

const emptyBoard = { uno: parts.uno.position };
const initialSources = Object.fromEntries(stages.map(stage => [stage.id, stage.source]));
const initial = { sources: initialSources, placed: emptyBoard, wires: [], stageId: stages[0].id };
const storageKey = 'arduino-lab-desafio-v2';

function readDraft() {
  const saved = JSON.parse(sessionStorage.getItem(storageKey));
  if (saved?.placed?.uno && Array.isArray(saved.wires) && Object.hasOwn(initialSources, saved.stageId)) {
    const sources = Object.fromEntries(stages.map(({ id, source }) => [
      id, typeof saved.sources?.[id] === 'string' ? saved.sources[id] : source,
    ]));
    return { ...saved, sources };
  }
  const legacy = JSON.parse(sessionStorage.getItem('arduino-lab-desafio-v1'));
  if (legacy?.placed?.uno && Array.isArray(legacy.wires) && typeof legacy.source === 'string' &&
    (legacy.wires.length || Object.keys(legacy.placed).length > 1 || legacy.source !== starter)) {
    return { ...initial, placed: legacy.placed, wires: legacy.wires, stageId: 'integration', sources: { ...initialSources, integration: legacy.source } };
  }
  return initial;
}

export default function Challenge({ active }) {
  const uid = useId();
  const [draft, setDraft] = useState(initial);
  const [restored, setRestored] = useState(false);
  const [tab, setTab] = useState('circuit');
  const [selected, setSelected] = useState(null);
  const [adc, setAdc] = useState(512);
  const [pressed, setPressed] = useState(false);
  const [outputs, setOutputs] = useState({});
  const [serial, setSerial] = useState('');
  const [baud, setBaud] = useState(null);
  const [running, setRunning] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const area = useRef(null);
  const timeout = useRef(null);
  const inputs = useRef({ adc, pressed });
  const { placed, wires, sources, stageId } = draft;
  const stageIndex = stages.findIndex(stage => stage.id === stageId);
  const stage = stages[stageIndex];
  const nextStage = stages[stageIndex + 1];
  const source = sources[stageId];
  const showsInputs = stageId !== 'led';
  const integrates = stageId === 'integration';

  useEffect(() => {
    try {
      setDraft(readDraft());
    } catch {
      // The challenge remains usable when storage is disabled.
    }
    setRestored(true);
    return () => window.clearTimeout(timeout.current);
  }, []);
  useEffect(() => {
    if (restored) {
      try { sessionStorage.setItem(storageKey, JSON.stringify(draft)); } catch {}
    }
  }, [draft, restored]);
  useEffect(() => {
    if (!active) {
      window.clearTimeout(timeout.current);
      setRunning(false);
    }
  }, [active]);

  function stop() {
    window.clearTimeout(timeout.current);
    setRunning(false);
  }
  function edit(patch) {
    stop();
    setOutputs({});
    setFeedback(null);
    setDraft(current => ({ ...current, ...patch }));
  }
  function place(part, position = parts[part].position) {
    edit({ placed: { ...placed, [part]: position } });
  }
  function selectStage(nextId) {
    if (nextId === stageId) return;
    edit({ stageId: nextId });
    setSelected(null);
    setTab('circuit');
    setSerial('');
    setBaud(null);
  }
  function dragPart(event, part) {
    event.dataTransfer.setData('application/arduino-part', part);
    event.dataTransfer.effectAllowed = 'move';
  }
  function dropPart(event) {
    event.preventDefault();
    const part = event.dataTransfer.getData('application/arduino-part');
    if (!Object.hasOwn(parts, part) || (!placed[part] && !stageParts[stageId].includes(part))) return;
    const box = area.current.getBoundingClientRect();
    const left = (event.clientX - box.left) / box.width * 100 - 9;
    const top = (event.clientY - box.top) / box.height * 100 - 6;
    const limit = part === 'uno' ? 38 : 64;
    place(part, [Math.max(1, Math.min(78, left)), Math.max(1, Math.min(limit, top))]);
  }
  function wire(terminal) {
    if (!selected || selected === terminal) {
      setSelected(selected === terminal ? null : terminal);
      return;
    }
    const exists = wires.some(pair => pair.includes(selected) && pair.includes(terminal));
    if (exists) setFeedback({ text: 'Esses terminais já estão ligados.', ok: false });
    else edit({ wires: [...wires, [selected, terminal]] });
    setSelected(null);
  }
  function check() {
    const error = circuitProblem(placed, wires, stageId);
    setFeedback({ text: error || 'Montagem desta etapa conferida. Execute o sketch para testar o comportamento.', ok: !error });
    return !error;
  }
  function simulate() {
    stop();
    if (!check()) return;
    setOutputs({});
    setSerial('');
    setBaud(null);
    try {
      const tick = startSketch(source, {
        read: () => inputs.current,
        write: (pin, value) => setOutputs(current => ({ ...current, [pin]: value })),
        baud: setBaud,
        print: text => setSerial(current => (current + text).slice(-2500)),
      });
      setRunning(true);
      setFeedback({ text: showsInputs ? 'Simulação em execução. Teste o botão e o potenciômetro.' : 'Simulação em execução. Observe o LED amarelo.', ok: true });
      function run() {
        try { timeout.current = window.setTimeout(run, tick()); }
        catch (error) {
          stop();
          setFeedback({ text: error.message, ok: false });
        }
      }
      run();
    } catch (error) {
      setFeedback({ text: error.message, ok: false });
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = stage.file;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <article className="challenge">
    <div className="page-title">
      <h1>Desafio final: painel de sinalização</h1>
      <p>Monte e teste o painel em três etapas ({stageMinutes} min). A montagem é compartilhada e cada etapa tem seu próprio sketch.</p>
    </div>
    <div className="actions challenge-stage-list" role="group" aria-label="Etapas do desafio final">
      {stages.map((item, index) => <button key={item.id} className={item.id === stageId ? 'primary' : 'secondary'}
        aria-pressed={item.id === stageId} onClick={() => selectStage(item.id)}>{index + 1}. {item.title} · {item.minutes} min</button>)}
    </div>
    <section className="challenge-rules" aria-labelledby={uid + '-stage'}>
      <h2 id={uid + '-stage'}>{stage.title}</h2>
      <ol>
        {stage.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}
      </ol>
      {nextStage && <button className="secondary" onClick={() => selectStage(nextStage.id)}>Próxima etapa</button>}
    </section>
    <div className="challenge-toolbar">
      <div className="actions" role="group" aria-label="Área de trabalho">
        <button className={tab === 'circuit' ? 'primary' : 'secondary'} aria-pressed={tab === 'circuit'} onClick={() => setTab('circuit')}>Circuito</button>
        <button className={tab === 'code' ? 'primary' : 'secondary'} aria-pressed={tab === 'code'} onClick={() => setTab('code')}>Código Arduino</button>
      </div>
      <div className="actions">
        <button className="secondary" onClick={check}>Conferir montagem</button>
        <button className="primary" onClick={running ? () => {
          stop();
          setOutputs({});
          setFeedback({ text: 'Simulação parada.', ok: true });
        } : simulate}>{running ? 'Parar simulação' : 'Executar simulação'}</button>
      </div>
    </div>
    {feedback && <p role="status" className={`challenge-feedback ${feedback.ok ? 'ok' : 'problem'}`}>{feedback.text}</p>}
    {tab === 'circuit' ? <section aria-label="Montagem do circuito">
      <p className="challenge-help">Arraste as peças para a bancada ou clique para adicioná-las. Para passar um fio, clique nos dois terminais. Arraste pelo nome para mover uma peça já montada.</p>
      <div className="challenge-parts">
        {stageParts[stageId].filter(id => !placed[id]).map(id =>
          <button key={id} className="secondary" draggable onDragStart={event => dragPart(event, id)} onClick={() => place(id)}>{parts[id].name}</button>
        )}
        <button className="text-button" onClick={() => { setSelected(null); edit({ placed: emptyBoard, wires: [] }); }}>Limpar montagem</button>
      </div>
      <CircuitBoard area={area} placed={placed} wires={wires} outputs={outputs} selected={selected}
        onWire={wire} onDragPart={dragPart} onDrop={dropPart}
        onDragOver={event => { if (event.dataTransfer.types.includes('application/arduino-part')) event.preventDefault(); }} />
      <p className="challenge-help">{selected ? 'Primeiro terminal: ' + terminalLabel(selected) + '. Escolha o outro.' : 'Selecione um terminal para começar um fio.'}</p>
      {wires.length > 0 && <details className="challenge-wire-list"><summary>Fios conectados ({wires.length})</summary>
        <ul>{wires.map(([a, b], index) => <li key={a + b}><span>{terminalLabel(a)} ↔ {terminalLabel(b)}</span><button className="text-button" onClick={() => edit({ wires: wires.filter((_, i) => i !== index) })}>Remover fio {index + 1}</button></li>)}</ul>
      </details>}
    </section> : <section className="challenge-code" aria-label="Editor do sketch">
      <div className="challenge-toolbar"><label htmlFor={uid + '-code'}><strong>Sketch Arduino</strong></label><button className="secondary" onClick={download}>Baixar .ino</button></div>
      <textarea id={uid + '-code'} value={source} onChange={event => edit({ sources: { ...sources, [stageId]: event.target.value } })} spellCheck={false} maxLength={16000} rows={17} />
      <p className="challenge-help">O simulador executa o subconjunto usado em aula, com variáveis, vetores, <code>sizeof</code>, comparações, <code>if</code>, <code>for</code>, <code>while</code>, leituras, PWM e Serial. Para bibliotecas ou outros recursos do Arduino, use o arquivo <code>.ino</code> na IDE.</p>
    </section>}
    <div className="challenge-test">
      <section className="card controls" aria-label="Entradas e saídas do desafio">
        {showsInputs && <>
          <div className="control-label"><label htmlFor={uid + '-pot'}>Potenciômetro A0</label><output>{adc}</output></div>
          <input id={uid + '-pot'} type="range" min="0" max="1023" value={adc} style={{ '--fill': adc / 1023 * 100 + '%' }} onChange={event => {
            const next = Number(event.target.value);
            inputs.current = { ...inputs.current, adc: next };
            setAdc(next);
          }} />
          <div className="actions"><button className="secondary" aria-pressed={pressed} onClick={() => {
            inputs.current = { ...inputs.current, pressed: !pressed };
            setPressed(!pressed);
          }}>{pressed ? 'Soltar botão D2' : 'Pressionar botão D2'}</button></div>
        </>}
        {(integrates || !showsInputs) && <dl className="measurements">
          <div><dt>LED amarelo · D9</dt><dd>{integrates ? <>{outputs[9] ?? 0}<span> / 255</span></> : outputs[9] ? 'Aceso' : 'Apagado'}</dd></div>
          {integrates && <div><dt>LED verde · D10</dt><dd>{outputs[10] ?? 0}<span> / 255</span></dd></div>}
        </dl>}
      </section>
      {showsInputs && <section className="card controls" aria-label="Monitor Serial do desafio">
        <div className="control-label"><strong>Monitor Serial</strong><span>{baud === null ? 'Aguardando' : baud + ' baud'}</span></div>
        <pre className="challenge-serial" tabIndex="0" aria-label="Saída do Monitor Serial">{serial || 'Sem mensagens'}</pre>
      </section>}
    </div>
  </article>;
}
