'use client';

import { useState } from 'react';
import AvrTheory from './avr-theory';
import SketchCode from './sketch-code';
import { uartFiles } from './uart-sources';
import './uart-lesson.css';

const examples = {
  transmit: 'examples/01_transmitir/main.c',
  echo: 'examples/02_eco/main.c',
  project: 'examples/03_comandos_led/main.c',
};

export function UartFiles({ example = 'project', files }) {
  const application = examples[example] ?? examples.project;
  const paths = files?.length ? files : [application, 'include/uart.h', 'src/uart.c', ...(example === 'project' ? ['comparacoes/arduino_serial/arduino_serial.ino', 'comparacoes/registradores_diretos/main.c'] : [])];
  const [selected, setSelected] = useState(paths[0]);
  const path = paths.includes(selected) ? selected : paths[0];
  const source = uartFiles[path];
  if (!source) return null;
  const extension = path.split('.').pop();
  const language = extension === 'ino' ? 'C++' : extension === 'c' || extension === 'h' ? 'C' : 'Texto';
  return <section className="uart-files" aria-label="Arquivos completos do exemplo">
    <h2>Do uso da biblioteca ao seu funcionamento</h2>
    <p>Compare a aplicação, o contrato público e a implementação. Os arquivos C são compilados juntos conforme o Makefile; o sketch Arduino é uma alternativa separada.</p>
    <div className="uart-file-choices" role="group" aria-label="Escolher arquivo do projeto">{paths.map(file => <button className="secondary" key={file} aria-pressed={path === file} onClick={() => setSelected(file)}>{file}</button>)}</div>
    <SketchCode key={path} file={path.split('/').pop()} source={source} language={language} extension={extension} title={path} />
    <p className="uart-download"><a className="secondary" href="/materiais/uart-piloto.zip" download>Baixar biblioteca, exemplos e guia · ZIP</a><span>Inclui montagem, compilação e casos de teste. Simulação não substitui teste na placa.</span></p>
  </section>;
}

export default function UartLesson({ slide }) {
  return <><AvrTheory slide={slide} />{(slide.files || slide.example) && <UartFiles key={slide.id} example={slide.example} files={slide.files} />}{slide.materials && <p className="uart-download"><a className="secondary" href="/materiais/uart-piloto.zip" download>Baixar pacote completo do piloto UART</a></p>}</>;
}
