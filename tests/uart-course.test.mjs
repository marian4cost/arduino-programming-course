import test from 'node:test';
import assert from 'node:assert/strict';
import { uartCourseContent, uartEnding } from '../app/uart-course-content.js';
import { uartFiles } from '../app/uart-sources.js';

const slides = [...uartCourseContent.flatMap(module => module.slides), ...uartEnding];
test('piloto UART tem cinco horas, destinos únicos e solução após projeto', () => {
  assert.equal(uartCourseContent.reduce((sum, module) => sum + module.minutes, 0) + 60 + 10, 300);
  const ids = [...uartCourseContent.map(module => module.id), ...slides.map(slide => slide.id)];
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(id => id.startsWith('uart-')));
  assert.equal(uartEnding[0].id, 'uart-projeto-final');
  assert.equal(uartEnding[0].mode, 'project');
  assert.equal(uartEnding[1].kind, 'uart-theory');
});

test('questões UART têm correção imediata, justificativas e passos', () => {
  const questions = slides.filter(slide => slide.kind === 'question');
  assert.ok(questions.length >= 5);
  for (const slide of questions) {
    const answer = slides[slides.indexOf(slide) + 1];
    assert.equal(answer.kind, 'answer');
    assert.equal(answer.questionId, slide.questionId);
    const { options, correct, walkthrough } = slide.question;
    assert.ok(options[correct]);
    assert.ok(options.every(([label, reason]) => label && reason));
    assert.ok(walkthrough.steps.length >= 3);
  }
});

test('arquivos exibidos existem e exemplos C incluem main completo', () => {
  for (const slide of slides) for (const path of slide.files ?? []) assert.ok(uartFiles[path], path);
  for (const [path, source] of Object.entries(uartFiles)) {
    if (!/\.(c|h|ino)$/.test(path)) continue;
    assert.ok(source.split('\n').every(line => !line.trim() || line.includes('//')), path);
    if (path.endsWith('main.c')) {
      assert.match(source, /int main\(void\)/);
      assert.doesNotMatch(source, /Serial\.|void setup\(/);
    }
  }
  assert.ok(uartFiles['include/uart.h']);
  assert.ok(uartFiles['src/uart.c']);
  assert.ok(uartFiles['comparacoes/arduino_serial/arduino_serial.ino']);
});
