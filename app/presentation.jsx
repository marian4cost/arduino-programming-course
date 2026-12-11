'use client';

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import Diagram from './diagram';
import AvrBench from './avr-bench';
import AvrTheory from './avr-theory';
import Challenge from './challenge/challenge';
import ChallengeSolution from './challenge/solution-slide';
import Experiment from './experiment';
import BreadboardBench from './breadboard-bench';
import BoardComparison from './board-comparison';
import TimingBench from './timing-bench';
import ElectronicsBasics from './electronics-basics';
import ElectronicsComponents from './electronics-components';
import CalibrationBench from './calibration-bench';
import { ElectronicsDepth, LogicLab } from './module-labs';
import ElectronicsProject from './electronics-project';
import ElectronicsArduinoBench from './electronics-arduino-bench';
import ActivityGuide from './activity-guide';
import MultimeterBench from './multimeter-bench';
import { ResistorBench, CapacitorBench } from './passive-components-bench';
import SerialBench from './serial-bench';
import PwmStudy from './pwm-study';
import TypeLab from './type-lab';
import VectorLab from './vector-lab';
import { BridgeCode, BridgeLab } from './avr-bridge';
import { SketchPreview } from './sketch-code';
import { courseCatalog } from './course-catalog';
import activities from './learning/activities.json';
import GuidedWorkbench from './learning/guided-workbench';
import ContextHelp from './learning/context-help';
import { EMPTY_PROGRESS, readProgress, saveProgress, progressFor } from './learning/progress';
import { studySlides } from './learning/syllabus';
import { evaluateCode, ledEstimate, rcEstimate } from './learning/guided-model';

const slideNumber = (index) => String(index + 1).padStart(2, '0');
const kindLabels = { 'bridge-code': 'Comparação de código', 'bridge-lab': 'Prática guiada', 'avr-theory': 'Conceito e código', 'avr-practice': 'Laboratório AVR', 'avr-project': 'Desafio de registradores', 'electronics-arduino': 'Projeto com Arduino', multimeter: 'Bancada interativa', resistor: 'Bancada interativa', capacitor: 'Bancada interativa', theory: 'Conceito', 'board-comparison': 'Conceito', components: 'Conceito', practice: 'Bancada interativa', breadboard: 'Bancada interativa', timing: 'Bancada interativa', electronics: 'Bancada interativa', calibration: 'Bancada interativa', serial: 'Bancada interativa', variables: 'Bancada interativa', repetition: 'Bancada interativa', logic: 'Prática', 'electronics-depth': 'Aprofundamento', question: 'Questão' };

function subscribeToHash(update) {
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}

function getSlideIndex(slides) {
  const index = slides.findIndex(slide => slide.id === window.location.hash.slice(1));
  return Math.max(0, index);
}

function Theory({ slide }) {
  const { title, lead, details, table, everyday, visual, calculation, sources } = slide;
  return <article className={`theory-slide ${slide.id.startsWith('e-') ? 'electronics-theory' : ''} ${calculation || visual || table ? 'has-visual' : 'is-reading-only'}`}>
    <h1>{title}</h1>
    <p className="slide-lead">{lead}</p>
    <div className="theory-columns">
      <div>
        <dl>{details.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
        <aside className="everyday"><strong>No dia a dia</strong><p>{everyday}</p></aside>
      </div>
      {(calculation || visual || table) && <div className="theory-visuals">
        {calculation && <section className="calculation-board" aria-label="Cálculo passo a passo">
          <p className="module-label">Da fórmula ao resultado</p>
          <h2>{calculation.equation}</h2>
          <ol>{calculation.steps.map(step => <li key={step}>{step}</li>)}</ol>
          <p className="calculation-result">{calculation.result}</p>
        </section>}
        {visual && (visual.file ? <SketchPreview {...visual} /> : <section className="card circuit-figure">
          <div className="card-head"><h2>{visual.title}</h2><span className="board-name">Arduino Uno</span></div>
          <Diagram lesson={visual.lesson} adc={visual.adc} pwm={visual.pwm} ledOn={visual.ledOn} />
          <p>{visual.caption}</p>
        </section>)}
        {table && <div className="theory-table-wrap">
          <table className="theory-table">
            <caption>{table.caption}</caption>
            <thead><tr>{table.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
            <tbody>{table.rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>}
      </div>}
    </div>
    {sources && <p className="electronics-sources">Referência: {sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title}</a>)}</p>}
  </article>;
}

function Question({ slide, selected, onAnswer, revealed, onReveal }) {
  const { prompt, options } = slide.question;
  return <article className="assessment-slide">
    <form>
      <fieldset>
        <legend>{prompt}</legend>
        <div className="assessment-options">{options.map(([option], index) => {
          const letter = String.fromCharCode(65 + index);
          return <label key={option} className={`assessment-option ${selected === index ? 'chosen' : ''}`}>
            <input type="radio" name={slide.id} checked={selected === index} onChange={() => onAnswer(index)} />
            <span className="option-letter" aria-hidden="true">{letter}</span><span>{option}</span>
          </label>;
        })}</div>
      </fieldset>
    </form>
    <button className="primary assessment-reveal" type="button" disabled={selected === undefined} onClick={onReveal}>{revealed ? 'Justificativa exibida' : 'Justificar resposta'}</button>
    {revealed && <Answer slide={slide} selected={selected} />}
  </article>;
}

function Answer({ slide, selected }) {
  const { prompt, options, correct, walkthrough } = slide.question;
  const isWrong = selected !== undefined && selected !== correct;
  const [correctLabel, correctReason] = options[correct];
  return <div className="answer-slide" role="status" aria-label={`Justificativa: ${prompt}`}>
    <div className={`answer-grid ${isWrong ? 'compare' : ''}`}>
      {isWrong && <section className="answer-option wrong-selection">
        <p className="answer-label">Opção marcada</p>
        <h2>{String.fromCharCode(65 + selected)}. {options[selected][0]}</h2>
        <p>{options[selected][1]}</p>
      </section>}
      <section className="answer-option correct-selection">
        <p className="answer-label">Resposta correta{selected === correct && ' · Você acertou'}</p>
        <h2>{String.fromCharCode(65 + correct)}. {correctLabel}</h2>
        <p>{correctReason}</p>
      </section>
    </div>
    {walkthrough && <section className="card answer-walkthrough">
      <h2>{walkthrough.title}</h2>
      <ol>{walkthrough.steps.map(step => <li key={step}>{step}</li>)}</ol>
    </section>}
  </div>;
}

function Summary({ onSelect, course }) {
  const { modules, slides, classMinutes, challengeLabel } = course;
  const challengeIndex = slides.findIndex(slide => (['challenge', 'electronics-project', 'avr-project'].includes(slide.kind)));
  return <article className="summary-slide">
    <h1>Sumário por módulos</h1>
    <p className="slide-lead">Minicurso de {classMinutes / 60} horas, com práticas, pausa e projeto final.</p>
    <ol className="module-grid">
      {modules.map((module, index) => <li key={module.id} className="card module-card">
        <p className="module-label">Módulo {index + 1}</p>
        <h2>{module.title}</h2>
        <ul>{module.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
        <button className="secondary" onClick={() => onSelect(slides.indexOf(module.intro))}>Abrir módulo {index + 1}</button>
      </li>)}
    </ol>
    <section className="card module-capstone">
      <div><h2>Desafio final</h2><p>{challengeLabel}</p></div>
      <button className="secondary" onClick={() => onSelect(challengeIndex)}>Abrir desafio</button>
    </section>
  </article>;
}

function ModuleIntro({ module, modules, onStart }) {
  return <article className="module-intro">
    <p className="module-label">Módulo {modules.indexOf(module) + 1} de {modules.length}</p>
    <h1>{module.title}</h1>
    <p className="slide-lead">{module.lead}</p>
    <ul>{module.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
    <button className="cover-start" onClick={onStart}>Começar módulo</button>
  </article>;
}

function Closing({ course }) {
  return <article className="closing-slide">
    <p>{course.title}</p>
    <h1>Obrigada pela atenção!</h1>
    <p className="presenter-name">Mariana da Costa Lisboa</p>
    <p>Para encerrar, como você usaria os conhecimentos deste minicurso em um projeto seu?</p>
  </article>;
}

function Cover({ onStart, course }) {
  return <article className="cover-slide">
    <div>
      <p className="cover-label">{course.subtitle}</p>
      <h1>{course.title}</h1>
      <p className="presenter-name">Mariana da Costa Lisboa</p>
      <button className="cover-start" onClick={onStart}>Começar apresentação</button>
    </div>
    {course.id === 'arduino' ? <Diagram lesson="arrays" activePin={9} pressed={false} running={false} /> : course.id === 'avr' ? <div className="course-circuit-art avr-cover-art" aria-hidden="true"><span>DDRx</span><i /><span>PORTx</span><i /><span>PINx</span></div> : <div className="course-circuit-art" aria-hidden="true"><span>V</span><i /><span>Ω</span><i /><span>A</span></div>}
  </article>;
}

function Materials() {
  return <article className="material-slide">
    <h1>Materiais da aula</h1>
    <p className="slide-lead">Plano, slides e sketches para acompanhar as práticas com Arduino Uno.</p>
    <div className="card resources">
      <a href="/materiais/plano_de_ensino_arduino.docx" download>Plano de ensino e atividades <span>DOCX</span></a>
      <a href="/materiais/programacao_para_arduino.pptx" download>Slides de programação para Arduino <span>PPTX</span></a>
      <a href="/materiais/sketches_minicurso_arduino.zip" download>Sketches do minicurso <span>ZIP</span></a>
      <a href="https://www.youtube.com/playlist?list=PLMAnnvw9y2UD3oDPTSq37kykjlOsob0pP">Playlist base do EngEasier <span>YOUTUBE</span></a>
      <a href="https://docs.arduino.cc/learn/microcontrollers/digital-pins/">Arduino · Entradas e saídas digitais <span>DOCS</span></a>
      <a href="https://docs.arduino.cc/language-reference/en/functions/communication/serial/">Arduino · Comunicação serial <span>DOCS</span></a>
      <a href="https://docs.arduino.cc/language-reference/en/variables/utilities/sizeof/">Arduino · Operador sizeof <span>DOCS</span></a>
    </div>
  </article>;
}

const defaultLabState = { pressed: false, pot: 512, voltage: 5, drop: 2, resistance: 330, capacitance: 100, seconds: 1, ddr: 0, port: 0 };
const initialLabState = id => id === 'circuito-rc' ? { ...defaultLabState, resistance: 1000, seconds: 0 } : id === 'e-led-resistor' ? { ...defaultLabState, resistance: 0 } : defaultLabState;

export default function Presentation({ courseId = 'arduino', study = false }) {
  const course = courseCatalog[courseId];
  const { modules, finalSlides } = course;
  const slides = study ? studySlides(course) : course.slides;
  const challengeIndex = slides.findIndex(slide => (['challenge', 'electronics-project', 'avr-project'].includes(slide.kind)));
  const closingIndex = slides.findIndex(slide => slide.kind === 'closing');
  const moduleBySlide = Object.fromEntries(modules.flatMap(module =>
    [module.intro, ...module.chapters.flatMap(chapter => chapter.slides)].map(slide => [slide.id, module])
  ));
  const index = useSyncExternalStore(subscribeToHash, () => getSlideIndex(slides), () => 0);
  const slide = slides[index];
  const [answers, setAnswers] = useState({});
  const [progress, setProgress] = useState(EMPTY_PROGRESS);
  const [loadedProgress, setLoadedProgress] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [revealedQuestion, setRevealedQuestion] = useState(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenMessage, setFullscreenMessage] = useState('');
  const stage = useRef(null);
  const menu = useRef(null);
  const previousSlide = useRef(slide.id);
  const [turn, setTurn] = useState({ to: index, from: null });
  if (turn.to !== index) {
    setTurn({ to: index, from: turn.to });
  }
  const direction = turn.from === null ? undefined : index > turn.from ? 'forward' : 'back';
  const lastIndex = slides.length - 1;

  useEffect(() => {
    const saved = readProgress(courseCatalog);
    setProgress(saved);
    setAnswers(saved.answers?.[courseId] ?? {});
    setLoadedProgress(true);
  }, [courseId]);

  useEffect(() => {
    if (loadedProgress) saveProgress(progress);
  }, [progress, loadedProgress]);

  useEffect(() => {
    if (!study || !loadedProgress) return;
    setProgress(current => current.last?.[courseId] === slide.id ? current : { ...current, last: { ...current.last, [courseId]: slide.id } });
  }, [study, loadedProgress, courseId, slide.id]);

  useEffect(() => {
    if (!study) return;
    const frame = requestAnimationFrame(() => {
      stage.current?.querySelectorAll('.study-practical-panel').forEach(panel => { panel.scrollTop = 0; });
    });
    return () => cancelAnimationFrame(frame);
  }, [index, study]);

  const activity = activities[slide.id];
  const labState = { ...initialLabState(slide.id), ...progress.labState?.[courseId]?.[slide.id] };
  function draftFor(id) {
    const saved = progress.drafts?.[courseId]?.[id];
    if (id === 'blink-pratica' && saved?.includes('const int pinoLed = 9;') && !saved.includes('intervaloMs')) return activities[id].starter;
    return saved ?? activities[id]?.starter;
  }
  const draft = draftFor(slide.id);
  const completed = new Set(progress.completed?.[courseId] ?? []);
  const courseProgress = progressFor(course, progress);

  function updateCourseField(field, id, value) {
    setProgress(current => ({ ...current, [field]: { ...current[field], [courseId]: { ...current[field]?.[courseId], [id]: value } } }));
  }

  function complete(id = slide.id) {
    setProgress(current => ({ ...current, completed: { ...current.completed, [courseId]: [...new Set([...(current.completed?.[courseId] ?? []), id])] } }));
  }

  function runStep() {
    if (activity) {
      const result = activity.type === 'electronics-rc'
        ? (() => { const rc = rcEstimate(labState.voltage, labState.resistance, labState.capacitance, labState.seconds); const checks = [labState.resistance === 10000, labState.capacitance === 100, labState.seconds === 1]; return { checks, diagnosis: checks.every(Boolean) ? `τ = 10.000 Ω × 100 µF = 1 s; após 1 s, o capacitor chega a ${rc.capacitorVoltage.toFixed(2)} V, cerca de 63% da fonte.` : `τ = ${rc.tau.toFixed(2)} s. Ajuste R, C e tempo até obter 10 kΩ, 100 µF e 1 s; então compare a curva.` }; })()
        : activity.type === 'electronics-led'
        ? (() => { const estimate = ledEstimate(labState.voltage, labState.drop, labState.resistance); return { checks: [labState.voltage > labState.drop, estimate.safe, estimate.milliwatts <= 250], diagnosis: estimate.safe ? `Corrente ≈ ${estimate.milliamps.toFixed(1)} mA; resistor ≈ ${estimate.milliwatts.toFixed(0)} mW. A montagem está dentro da meta didática de 20 mA.` : labState.resistance === 0 ? 'Sem resistor não há limitação de corrente neste modelo. Escolha um valor antes de energizar.' : `Corrente estimada ≈ ${estimate.milliamps.toFixed(1)} mA. Ajuste R para ficar entre 0 e 20 mA e verifique a potência.` }; })()
        : evaluateCode(activity.type, draft);
      if (activity.type === 'avr-registers') {
        const ddr = result.checks[0] ? labState.ddr | 0x20 : labState.ddr;
        const port = result.checks[1] ? labState.port | 0x20 : labState.port;
        updateCourseField('labState', slide.id, { ...labState, ddr, port });
        const manual = (labState.ddr & 0x3f) === 0x20 && (labState.port & 0x3f) === 0x20;
        if (manual) { result.checks = [true, true, true]; result.diagnosis = 'DDRB e PORTB têm apenas o bit PB5 ativado. D13 está em HIGH; os outros bits foram preservados.'; }
        else {
          const exact = (ddr & 0x3f) === 0x20 && (port & 0x3f) === 0x20;
          result.checks.push(exact);
          if (result.checks[0] && result.checks[1] && !exact) result.diagnosis = 'PB5 está ativo, mas há outros bits em DDRB ou PORTB. Desligue os bits extras para corresponder ao alvo exato.';
        }
      }
      const success = result.checks.every(Boolean);
      setFeedback({ success, message: result.diagnosis, checks: result.checks });
      if (success) complete();
      return;
    }
    if (slide.kind === 'question') {
      const selected = answers[slide.questionId];
      if (selected === undefined) return;
      setRevealedQuestion(slide.id);
      complete();
      return;
    }
    complete();
    setFeedback({ success: true, label: slide.kind === 'theory' ? 'Leitura registrada' : 'Exploração registrada', message: 'Explique com suas palavras o que observou antes de avançar. Esta marcação registra seu percurso; as bancadas com verificação avaliam suas respostas.' });
  }

  function resetStep() {
    setFeedback(null);
    setRevealedQuestion(null);
    if (activity) {
      updateCourseField('drafts', slide.id, activity.starter);
      updateCourseField('labState', slide.id, initialLabState(slide.id));
    }
  }

  function goTo(target) {
    if (target < 0 || target > lastIndex || target === index) return;
    if (menu.current) menu.current.open = false;
    window.location.hash = slides[target].id;
    setFeedback(null);
    setProgress(current => ({ ...current, last: { ...current.last, [courseId]: slides[target].id } }));
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setFullscreenMessage('');
    } catch {
      setFullscreenMessage('O navegador não conseguiu abrir a tela cheia.');
    }
  }

  const handleKey = useEffectEvent(event => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.target.closest?.('input, textarea, select, [contenteditable], pre, .deck-menu')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });

  useEffect(() => {
    function updateFullscreen() { setFullscreen(Boolean(document.fullscreenElement)); }
    function onKeydown(event) { handleKey(event); }
    document.addEventListener('fullscreenchange', updateFullscreen);
    document.addEventListener('keydown', onKeydown);
    return () => {
      document.removeEventListener('fullscreenchange', updateFullscreen);
      document.removeEventListener('keydown', onKeydown);
    };
  }, []);

  useEffect(() => {
    if (previousSlide.current === slide.id) return;
    previousSlide.current = slide.id;
    window.scrollTo({ top: 0, behavior: 'instant' });
    stage.current.focus({ preventScroll: true });
  }, [slide.id]);

  useEffect(() => {
    if (turn.from === null) return;
    const fallback = window.setTimeout(() => setTurn(current =>
      current === turn ? { to: turn.to, from: null } : current
    ), 700);
    return () => window.clearTimeout(fallback);
  }, [turn]);

  function finishTurn(event) {
    if (event.target !== event.currentTarget || turn.from === null) return;
    setTurn({ to: index, from: null });
  }

  function slideLink(item, target) {
    return <a href={`#${item.id}`} key={item.id} aria-current={index === target ? 'page' : undefined} onClick={event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (menu.current) menu.current.open = false;
      goTo(target);
    }}>{item.title}</a>;
  }

  return <div className={`presentation course-${courseId} ${study ? 'is-study' : ''}`}>
    <a className="skip" href="#main-content" onClick={event => { event.preventDefault(); stage.current.focus(); }}>Ir para o slide</a>
    {study ? <header className="study-toolbar">
      <a className="catalog-back" href={`/cursos/${courseId}/`}>← Voltar ao mapa</a>
      <strong>{course.title}</strong>
      <div className="study-toolbar-progress"><span>{courseProgress.percent}% da trilha</span><progress value={courseProgress.count} max={courseProgress.total} aria-label="Progresso do minicurso" /></div>
      <label>Etapa <select value={slide.id} onChange={event => goTo(slides.findIndex(item => item.id === event.target.value))} aria-label="Selecionar etapa">{slides.map((item, position) => <option value={item.id} key={item.id}>{position + 1}. {item.title}</option>)}</select></label>
    </header> : <header className="deck-toolbar">
      <a className="brand" href="#inicio"><span className="brand-icon" aria-hidden="true">▦</span><span>Lab de minicursos</span></a>
      <div className="toolbar-actions">
        <a className="catalog-back" href="/">Minicursos</a>
        <details className="deck-menu" ref={menu}>
          <summary>Roteiro</summary>
          <nav aria-label="Roteiro dos slides">
            {slides.slice(0, 2).map((item, target) => slideLink(item, target))}
            {modules.map((module, position) => <details className="module-menu" key={module.id} open={moduleBySlide[slide.id] === module}>
              <summary>Módulo {position + 1} · {module.title}</summary>
              {slideLink(module.intro, slides.indexOf(module.intro))}
              {module.chapters.map(chapter => <section key={chapter.title}>
                <h2>{chapter.title}</h2>
                {chapter.slides.map(item => slideLink(item, slides.indexOf(item)))}
              </section>)}
            </details>)}
            {finalSlides.map(item => slideLink(item, slides.indexOf(item)))}
          </nav>
        </details>
        <button className="presentation-mode" onClick={toggleFullscreen} aria-pressed={fullscreen}>⛶ <span>{fullscreen ? 'Sair da tela cheia' : 'Tela cheia'}</span></button>
      </div>
      {fullscreenMessage && <p className="fullscreen-message" role="status">{fullscreenMessage}</p>}
    </header>}
    <main id="main-content" className="deck-stage" ref={stage} tabIndex={-1} aria-label={`Slide ${index + 1} de ${slides.length}`}>
      <div className="slide-viewport" data-direction={direction}>
        {(turn.from === null ? [index] : [turn.from, index]).map(panelIndex => {
          const panel = slides[panelIndex];
          const module = moduleBySlide[panel.id];
          const leaving = panelIndex !== index;
          const selected = answers[panel.questionId];
          return <div
            className={`slide-content deck-${panel.kind}`}
            key={panel.id}
            data-phase={leaving ? 'outgoing' : 'current'}
            inert={leaving || undefined}
            aria-hidden={leaving || undefined}
            onAnimationEnd={leaving ? undefined : finishTurn}
          >
            {!study && module && panel.kind !== 'module' && <p className="slide-context"><span>{module.title}</span>{panel.topic && <span>{panel.topic}</span>}<span>{kindLabels[panel.kind]}</span></p>}
            <div className={study ? 'study-practical-panel' : 'legacy-practical-panel'}>
            {study && <ContextHelp title={panel.title} hints={activities[panel.id]?.hints} />}
            {!study && <ActivityGuide slide={panel} />}
            {study && panel.kind !== 'theory' && activities[panel.id] && <><header className="guided-lesson-heading"><h1>{panel.title}</h1>{panel.lead && <p>{panel.lead}</p>}</header><GuidedWorkbench slideId={panel.id} draft={draftFor(panel.id)} onDraft={value => updateCourseField('drafts', panel.id, value)} state={{ ...initialLabState(panel.id), ...progress.labState?.[courseId]?.[panel.id] }} onState={value => updateCourseField('labState', panel.id, value)} feedback={panelIndex === index ? feedback : null} /></>}
            {panel.kind === 'cover' && <Cover onStart={() => goTo(1)} course={course} />}
            {panel.kind === 'summary' && <Summary onSelect={goTo} course={course} />}
            {panel.kind === 'module' && <ModuleIntro module={module} modules={modules} onStart={() => goTo(panelIndex + 1)} />}
            {panel.kind === 'logic' && <LogicLab onComplete={() => complete(panel.id)} />}
            {panel.kind === 'pwm-study' && <PwmStudy onComplete={() => complete(panel.id)} />}
            {panel.kind === 'type-lab' && <TypeLab onComplete={() => complete(panel.id)} />}
            {panel.kind === 'vector-lab' && <VectorLab onComplete={() => complete(panel.id)} />}
            {panel.kind === 'bridge-code' && <BridgeCode />}
            {panel.kind === 'bridge-lab' && <BridgeLab onComplete={() => complete(panel.id)} />}
            {panel.kind === 'electronics-depth' && <ElectronicsDepth key={panel.id} title={panel.title} example={panel.example} />}
            {panel.kind === 'theory' && <Theory slide={panel} />}
            {study && panel.kind === 'theory' && activities[panel.id] && <GuidedWorkbench slideId={panel.id} draft={draftFor(panel.id)} onDraft={value => updateCourseField('drafts', panel.id, value)} state={{ ...initialLabState(panel.id), ...progress.labState?.[courseId]?.[panel.id] }} onState={value => updateCourseField('labState', panel.id, value)} feedback={panelIndex === index ? feedback : null} />}
            {panel.kind === 'avr-theory' && <AvrTheory slide={panel} />}
            {['avr-practice', 'avr-project'].includes(panel.kind) && (!study || !activities[panel.id]) && <><header className="avr-practice-heading"><h1>{panel.title}</h1><p>{panel.lead ?? 'Modelo didático de registradores: altere os controles e acompanhe o código. O painel não executa C nem emula a CPU.'}</p></header><AvrBench mode={panel.mode} /></>}
            {study && ['avr-practice', 'avr-project'].includes(panel.kind) && activities[panel.id] && <details className="extended-bench"><summary>Explorar também a bancada completa de registradores</summary><AvrBench mode={panel.mode} /></details>}
            {panel.kind === 'board-comparison' && <BoardComparison title={panel.title} />}
            {['serial', 'variables', 'repetition'].includes(panel.kind) && <SerialBench mode={panel.kind} active={!leaving} onComplete={panel.kind === 'repetition' ? () => complete(panel.id) : undefined} />}
            {panel.kind === 'practice' && (!study || !activities[panel.id]) && <Experiment lesson={panel.lesson} editOrder={panel.editOrder} onComplete={study ? () => complete(panel.id) : undefined} />}
            {panel.kind === 'breadboard' && <BreadboardBench />}
            {panel.kind === 'timing' && <TimingBench active={!leaving} />}
            {panel.kind === 'electronics' && <ElectronicsBasics />}
            {panel.kind === 'components' && <ElectronicsComponents />}
            {panel.kind === 'multimeter' && <MultimeterBench />}
            {panel.kind === 'resistor' && (!study || !activities[panel.id]) && <ResistorBench />}
            {panel.kind === 'capacitor' && <CapacitorBench />}
            {panel.kind === 'calibration' && <CalibrationBench active={!leaving} />}
            {panel.kind === 'question' && <Question slide={panel} selected={selected} revealed={revealedQuestion === panel.id} onReveal={runStep} onAnswer={value => { setAnswers(current => ({ ...current, [panel.questionId]: value })); updateCourseField('answers', panel.questionId, value); setRevealedQuestion(null); setFeedback(null); }} />}
            {panel.kind === 'challenge' && <Challenge active={!leaving} />}
            {panel.kind === 'challenge-solution' && <ChallengeSolution />}
            {panel.kind === 'materials' && <Materials />}
            {panel.kind === 'electronics-project' && <ElectronicsProject />}
            {panel.kind === 'electronics-arduino' && <ElectronicsArduinoBench example={panel.example} />}
            {panel.kind === 'closing' && <Closing course={course} />}
            {study && panel.kind !== 'question' && !activities[panel.id] && feedback && panelIndex === index && <div className={`guided-feedback ${feedback.success ? 'is-success' : 'is-error'}`} role="status"><strong>{feedback.label ?? (feedback.success ? 'Etapa verificada' : 'Confira sua resposta')}</strong><p>{feedback.message}</p></div>}
            </div>
          </div>;
        })}
      </div>
    </main>
    {study ? <footer className="study-footer"><div><span>Etapa {index + 1} de {slides.length}</span><progress max={slides.length} value={index + 1} aria-label="Posição na lição" /></div><nav aria-label="Ações de estudo"><button className="secondary" disabled={index === 0} onClick={() => goTo(index - 1)}>← Anterior</button>{activity && <button className="secondary" onClick={resetStep}>Resetar bancada</button>}{!['question', 'type-lab', 'vector-lab', 'bridge-lab', 'logic', 'repetition', 'pwm-study'].includes(slide.kind) && !['leitura-analogica-pratica', 'condicoes-pratica'].includes(slide.id) && <button className="primary" onClick={runStep}>{activity ? 'Executar e verificar' : slide.kind === 'theory' ? 'Concluí a leitura' : 'Registrar exploração da etapa'}</button>}{index < lastIndex && <button className="secondary" onClick={() => goTo(index + 1)}>Próxima etapa →</button>}</nav></footer> : <footer className="deck-footer">
      <div className="deck-position">
        <output aria-live="polite" aria-label="Posição na apresentação">{slideNumber(index)} <span>/ {slides.length}</span></output>
        <progress max={slides.length} value={index + 1} aria-label="Progresso da apresentação" />
      </div>
      <nav aria-label="Navegação da apresentação">
        <button className="secondary" disabled={index === 0} onClick={() => goTo(index - 1)}>Anterior</button>
        {index + 1 === challengeIndex && <button className="secondary" onClick={() => goTo(closingIndex)}>Pular para o encerramento</button>}
        {index < lastIndex
          ? <button className="primary" onClick={() => goTo(index + 1)}>{(['challenge', 'avr-project'].includes(slide.kind)) ? 'Ver solução' : 'Próximo slide'}</button>
          : <button className="primary" onClick={() => { setAnswers({}); goTo(0); }}>Voltar ao início</button>}
      </nav>
    </footer>}
  </div>;
}
