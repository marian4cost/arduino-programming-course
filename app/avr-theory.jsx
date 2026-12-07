'use client';

import { useState } from 'react';
import SketchCode from './sketch-code';
import AvrCircuit from './avr-circuit';
import './avr-course.css';

export default function AvrTheory({ slide }) {
  const [language, setLanguage] = useState('avr');
  const { title, lead, details = [], everyday, table, code, arduinoCode, codeFile, sources } = slide;
  const showArduino = language === 'arduino' && arduinoCode;
  return <article className={`avr-theory ${code ? 'has-code' : ''}`}>
    <h1>{title}</h1>
    <p className="slide-lead">{lead}</p>
    <div className="avr-explanation-grid">
      <div className="avr-explanation">
        <dl>{details.map(([label, text]) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
        {everyday && <aside className="everyday"><strong>No dia a dia</strong><p>{everyday}</p></aside>}
        {sources && <section className="card avr-reference-list"><h2>Fontes e próximos passos</h2><ul>{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul></section>}
      </div>
      {(code || table) && <div className="avr-examples">
        {slide.circuit && <AvrCircuit kind={slide.circuit} />}
        {table && <div className="theory-table-wrap"><table className="theory-table">
          <caption>{table.caption}</caption>
          <thead><tr>{table.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{table.rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
        </table></div>}
        {code && <div>
          {arduinoCode && <div className="avr-code-choice" role="group" aria-label="Comparar o mesmo projeto nas duas linguagens">
            <button className="secondary" aria-pressed={!showArduino} onClick={() => setLanguage('avr')}>C · registradores</button>
            <button className="secondary" aria-pressed={Boolean(showArduino)} onClick={() => setLanguage('arduino')}>Arduino · funções prontas</button>
          </div>}
          <SketchCode file={showArduino ? (codeFile ?? 'exemplo.c').replace(/\.c$/, '.ino') : codeFile ?? 'exemplo.c'} source={showArduino ? arduinoCode : code} language={showArduino ? 'C++' : 'C'} title={showArduino ? 'Mesmo projeto com Arduino' : 'Programa C completo'} extension={showArduino ? 'ino' : 'c'} />
          <p className="avr-code-caption">{showArduino ? 'Sketch para o núcleo Arduino AVR: o framework cuida da inicialização.' : 'Programa independente para AVR-GCC e avr-libc. Possui main(); não é um sketch .ino.'}</p>
        </div>}
      </div>}
    </div>
  </article>;
}
