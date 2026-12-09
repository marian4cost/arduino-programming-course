'use client';

import { useEffect, useRef, useState } from 'react';
import { courseCatalog } from './course-catalog';
import { EMPTY_PROGRESS, labProgress, progressFor, readProgress, sanitizeProgress, saveProgress } from './learning/progress';
import { firstStudySlide, studyHref } from './learning/syllabus';
import activities from './learning/activities.json';

export default function CourseHome() {
  const [progress, setProgress] = useState(EMPTY_PROGRESS);
  const [message, setMessage] = useState('');
  const fileInput = useRef(null);
  useEffect(() => {
    // Preserva os links compartilhados antes da criação do catálogo.
    const hash = window.location.hash;
    if (hash && hash !== '#inicio') {
      const aliases = { '#modulo-programacao': '#a-programacao', '#modulo-arduino': '#a-primeiros-passos', '#modulo-eletronica': '#e-fundamentos' };
      const target = aliases[hash] ?? hash;
      const electronics = /eletronica|componentes|divisor|circuito-rc|driver-de-motor|calibracao|millis|^#e-/.test(target);
      window.location.replace('/cursos/' + (target.startsWith('#avr-') ? 'avr' : electronics ? 'eletronica' : 'arduino') + '/' + target);
    }
    const refresh = () => setProgress(readProgress(courseCatalog));
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('lab-progress-change', refresh);
    return () => { window.removeEventListener('storage', refresh); window.removeEventListener('lab-progress-change', refresh); };
  }, []);
  function courseButton(courseId) {
    const course = courseCatalog[courseId];
    const stats = progressFor(course, progress);
    return <><div className="catalog-course-progress"><span>{stats.percent}% concluído</span><progress max={stats.total} value={stats.count} aria-label={`Progresso de ${course.title}`} /></div><a className="catalog-start" href={studyHref(courseId, progress.last?.[courseId] ?? firstStudySlide(course))}>{progress.last?.[courseId] ? 'Continuar de onde parei' : 'Começar trilha'} →</a></>;
  }
  function exportProgress() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(sanitizeProgress(progress, courseCatalog), null, 2)], { type: 'application/json' }));
    const link = document.createElement('a'); link.href = url; link.download = 'lab-minicursos-progresso.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Progresso exportado em JSON.');
  }
  async function importProgress(file) {
    if (!file) return;
    try {
      if (file.size > 200000) throw new Error('Arquivo muito grande para um progresso local.');
      const imported = sanitizeProgress(JSON.parse(await file.text()), courseCatalog);
      saveProgress(imported); setProgress(imported); setMessage('Progresso importado.');
    } catch (error) { setMessage(error.message); }
    fileInput.current.value = '';
  }
  function resetProgress() {
    if (!window.confirm('Apagar o progresso salvo neste navegador?')) return;
    const empty = sanitizeProgress(EMPTY_PROGRESS, courseCatalog);
    saveProgress(empty); setProgress(empty); setMessage('Progresso local apagado.');
  }
  const totalLabs = labProgress(courseCatalog, progress, activities);
  return <main className="course-home">
    <header className="catalog-header"><a className="brand" href="/"><span className="brand-icon" aria-hidden="true">▦</span>Lab de minicursos</a>
      <span>Mariana da Costa Lisboa</span></header>
    <section className="catalog-intro">
      <p className="module-label">Aprenda construindo</p>
      <h1>Escolha o seu<br />próximo projeto.</h1>
      <p>Aprenda construindo: explicações curtas, desafios e bancadas interativas. Explore as três trilhas no seu ritmo.</p>
      <div className="catalog-overall-progress"><strong>{totalLabs.count} de {totalLabs.total} laboratórios concluídos</strong><span>Seu progresso fica salvo neste navegador.</span></div>
    </section>
    <div className="catalog-grid">
      <article className="catalog-course arduino-course">
        <div className="catalog-art" aria-hidden="true"><span>setup()</span><strong>UNO</strong><span>loop()</span></div>
        <div className="catalog-copy"><p className="module-label">5 horas · do zero</p><h2><a href="/cursos/arduino/">Programação para Arduino</a></h2>
          <p>Comece pelo sketch e programe entradas e saídas até montar um painel com LEDs.</p>
          <ul><li>Variáveis, condições e repetições</li><li>Botão, potenciômetro e PWM</li><li>Vetores e desafio com circuito e código</li></ul>
          {courseButton('arduino')}
        </div>
      </article>
      <article className="catalog-course electronics-course">
        <div className="catalog-art" aria-hidden="true"><span>V</span><strong>Ω</strong><span>A</span></div>
        <div className="catalog-copy"><p className="module-label">5 horas · fundamentos e aplicações</p><h2><a href="/cursos/eletronica/">Eletrônica na prática</a></h2>
          <p>Entenda o caminho da corrente, escolha componentes e investigue o comportamento dos circuitos.</p>
          <ul><li>Grandezas elétricas e medições</li><li>Resistores, sensores, capacitores e transistores</li><li>Calibração, filtragem e projeto de LED</li></ul>
          {courseButton('eletronica')}
        </div>
      </article>
      <article className="catalog-course avr-course">
        <div className="catalog-art" aria-hidden="true"><span>DDRB</span><strong>0b</strong><span>PORTB</span></div>
        <div className="catalog-copy"><p className="module-label">5 horas · depois do Arduino básico</p><h2><a href="/cursos/avr/">Arduino por dentro: C e registradores</a></h2>
          <p>Entenda o ATmega328P bit a bit e compare o C bare-metal com as funções que você já conhece.</p>
          <ul><li>Binário, hexadecimal e máscaras</li><li>DDRx, PORTx, PINx e entradas com pull-up</li><li>ADC, PWM e desafios de registradores</li></ul>
          {courseButton('avr')}
        </div>
      </article>
    </div>
    <footer className="catalog-footer"><p>Abra o mapa de cada minicurso para ver todas as lições.</p><div className="catalog-data-actions"><button className="secondary" onClick={exportProgress}>Exportar progresso</button><button className="secondary" onClick={() => fileInput.current.click()}>Importar progresso</button><input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={event => importProgress(event.target.files?.[0])} /><button className="secondary" onClick={resetProgress}>Resetar progresso</button></div>{message && <p role="status">{message}</p>}</footer>
  </main>;
}
