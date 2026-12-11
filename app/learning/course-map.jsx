'use client';

import { useEffect, useState } from 'react';
import { courseCatalog } from '../course-catalog';
import { createSyllabus, firstStudySlide, studyHref } from './syllabus';
import { EMPTY_PROGRESS, progressFor, readProgress } from './progress';

const finishable = slide => !['cover', 'summary', 'module', 'closing'].includes(slide.kind);

export default function CourseMap({ courseId }) {
  const course = courseCatalog[courseId];
  const syllabus = createSyllabus(course);
  const [progress, setProgress] = useState(EMPTY_PROGRESS);
  useEffect(() => {
    setProgress(readProgress(courseCatalog));
    if (window.location.hash) {
      const id = window.location.hash.slice(1);
      if (course.slides.some(slide => slide.id === id && finishable(slide))) window.location.replace(studyHref(courseId, id));
    }
  }, [course, courseId]);
  const count = progressFor(course, progress);
  const done = new Set(progress.completed?.[courseId] ?? []);
  const resume = progress.last?.[courseId] ?? firstStudySlide(course);
  return <main className="learning-map">
    <header className="catalog-header"><a className="brand" href="/"><span className="brand-icon" aria-hidden="true">▦</span>Lab de minicursos</a><span>Mariana da Costa Lisboa</span></header>
    <nav className="learning-breadcrumb" aria-label="Localização"><a href="/">Trilhas</a><span>›</span><span>{course.title}</span></nav>
    <section className="learning-map-hero"><div><p className="module-label">Minicurso · 5 horas</p><h1>{course.title}</h1><p>{course.subtitle}</p><a className="catalog-start" href={studyHref(courseId, resume)}>{progress.last?.[courseId] ? 'Continuar de onde parei' : 'Começar trilha'} →</a></div><div className="learning-map-progress"><strong>{count.percent}%</strong><span>{count.count} de {count.total} etapas concluídas</span><progress value={count.count} max={count.total} aria-label={`Progresso de ${course.title}`} /></div></section>
    <section className="learning-start-guide" aria-label="Prepare seu estudo">
      <div><p className="module-label">Antes de começar</p><h2>Prepare a bancada</h2>{courseId === 'arduino' ? <p>Você pode começar do zero. Para testar na placa real, separe um Uno R3, cabo USB de dados, protoboard, LED e resistor de 330 Ω. A primeira prática explica a montagem e o envio do sketch.</p> : courseId === 'eletronica' ? <p>Comece pelas grandezas e pela lei de Ohm. Nas medições com Ω ou continuidade, desligue a fonte; nos desafios, preveja a leitura antes de mover as pontas.</p> : <p>Antes dos registradores, confira se você reconhece D8 ↔ PB0 e por que um botão em INPUT_PULLUP é lido como LOW ao ser pressionado. Se precisar, faça a ponte prática do curso básico.</p>}</div>
      <nav aria-label="Atalhos de preparação">{courseId === 'arduino' && <a href={studyHref('arduino', 'materiais')}>Ver materiais e sketches →</a>}{courseId === 'avr' && <><a href={studyHref('arduino', 'ponte-avr-mapa')}>Revisar o mapa pino–bit →</a><a href={studyHref('arduino', 'ponte-avr-pratica')}>Testar meus pré-requisitos →</a></>}{courseId === 'eletronica' && <a href={studyHref('eletronica', 'e-ohm-calculo')}>Revisar a primeira conta →</a>}</nav>
    </section>
    <section className="learning-syllabus"><div className="learning-section-title"><p className="module-label">Roteiro aberto</p><h2>Módulos e lições</h2><p>Você pode abrir qualquer etapa. Siga a ordem para construir cada conceito com calma.</p></div><ol>{syllabus.map((module, moduleIndex) => <li key={module.id} className="learning-module"><div className="learning-module-title"><span>{String(moduleIndex + 1).padStart(2, '0')}</span><div><h3>{module.title}</h3><p>{module.lead}</p></div></div><ol>{module.lessons.map(lesson => {
      const slides = lesson.slides.filter(id => course.slides.some(slide => slide.id === id && finishable(slide)));
      const completed = slides.filter(id => done.has(id)).length;
      const status = completed === slides.length ? 'Concluído' : lesson.slides.includes(progress.last?.[courseId]) ? 'Atual' : completed ? 'Em andamento' : 'Disponível';
      return <li key={lesson.id}><a href={studyHref(courseId, slides.find(id => !done.has(id)) ?? lesson.id)}><span aria-hidden="true" className={`learning-status ${completed === slides.length ? 'is-done' : ''}`}>{completed === slides.length ? '✓' : '○'}</span><span><strong>{lesson.title}</strong><small>{slides.length} {slides.length === 1 ? 'etapa' : 'etapas'} · {status}</small></span><span aria-hidden="true">↗</span></a></li>;
    })}</ol></li>)}</ol></section>
  </main>;
}
