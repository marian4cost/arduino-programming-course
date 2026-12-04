'use client';

import { useEffect } from 'react';

export default function CourseHome() {
  useEffect(() => {
    // Preserva os links compartilhados antes da criação do catálogo.
    const hash = window.location.hash;
    if (hash && hash !== '#inicio') {
      const aliases = { '#modulo-programacao': '#a-programacao', '#modulo-arduino': '#a-primeiros-passos', '#modulo-eletronica': '#e-fundamentos' };
      const target = aliases[hash] ?? hash;
      const electronics = /eletronica|componentes|divisor|circuito-rc|driver-de-motor|calibracao|millis|^#e-/.test(target);
      window.location.replace('/cursos/' + (electronics ? 'eletronica' : 'arduino') + '/' + target);
    }
  }, []);
  return <main className="course-home">
    <header className="catalog-header"><a className="brand" href="/"><span className="brand-icon" aria-hidden="true">▦</span>Lab de minicursos</a>
      <span>Mariana da Costa Lisboa</span></header>
    <section className="catalog-intro">
      <p className="module-label">Aprenda construindo</p>
      <h1>Escolha o seu<br />próximo projeto.</h1>
      <p>Minicursos com explicações, circuitos interativos e exercícios. Siga o percurso que combina com o que você quer aprender.</p>
    </section>
    <div className="catalog-grid">
      <article className="catalog-course arduino-course">
        <div className="catalog-art" aria-hidden="true"><span>setup()</span><strong>UNO</strong><span>loop()</span></div>
        <div className="catalog-copy"><p className="module-label">5 horas · do zero</p><h2>Programação para Arduino</h2>
          <p>Comece pelo sketch e programe entradas e saídas até montar um painel com LEDs.</p>
          <ul><li>Variáveis, condições e repetições</li><li>Botão, potenciômetro e PWM</li><li>Vetores e desafio com circuito e código</li></ul>
          <a className="catalog-start" href="/cursos/arduino/">Entrar no minicurso de Arduino</a>
        </div>
      </article>
      <article className="catalog-course electronics-course">
        <div className="catalog-art" aria-hidden="true"><span>V</span><strong>Ω</strong><span>A</span></div>
        <div className="catalog-copy"><p className="module-label">5 horas · fundamentos e aplicações</p><h2>Eletrônica na prática</h2>
          <p>Entenda o caminho da corrente, escolha componentes e investigue o comportamento dos circuitos.</p>
          <ul><li>Grandezas elétricas e medições</li><li>Resistores, sensores, capacitores e transistores</li><li>Calibração, filtragem e projeto de LED</li></ul>
          <a className="catalog-start" href="/cursos/eletronica/">Entrar no minicurso de eletrônica</a>
        </div>
      </article>
    </div>
    <footer className="catalog-footer">Escolha um minicurso para abrir seu roteiro e suas práticas.</footer>
  </main>;
}
