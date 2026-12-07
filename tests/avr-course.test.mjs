import test from 'node:test';
import assert from 'node:assert/strict';
import { avrCourseContent, avrEnding } from '../app/avr-course-content.js';
import { avrSketches } from '../app/avr-sketches.js';

const slides = [...avrCourseContent.flatMap(module => module.slides), ...avrEnding];

test('o percurso AVR cabe em cinco horas e não duplica destinos de navegação', () => {
  assert.equal(avrCourseContent.reduce((total, module) => total + module.minutes, 0) + 30 + 10, 300);
  const ids = [...avrCourseContent.map(module => module.id), ...slides.map(slide => slide.id)];
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(id => id.startsWith('avr-')));
});

test('toda questão tem correção imediata, motivos para as alternativas e raciocínio', () => {
  const questions = slides.filter(slide => slide.kind === 'question');
  assert.ok(questions.length >= 5);
  for (const slide of questions) {
    const next = slides[slides.indexOf(slide) + 1];
    assert.equal(next.kind, 'answer');
    assert.equal(next.questionId, slide.questionId);
    const { options, correct, walkthrough } = slide.question;
    assert.ok(Number.isInteger(correct) && correct >= 0 && correct < options.length);
    assert.ok(options.every(([label, reason]) => label && reason));
    assert.ok(walkthrough.steps.length >= 3);
  }
});

test('códigos são completos e comentados; explicações referenciam o mesmo fonte baixável', () => {
  for (const [file, source] of Object.entries(avrSketches)) {
    assert.match(file, /\.c$/);
    assert.match(source, /int main\(void\)/);
    assert.doesNotMatch(source, /Serial\.|void setup\(|void loop\(/);
    assert.ok(source.split('\n').every(line => !line.trim() || line.includes('//')), file);
  }
  for (const slide of slides.filter(item => item.code)) {
    assert.equal(slide.code, avrSketches[slide.codeFile]);
    if (slide.arduinoCode) {
      assert.match(slide.arduinoCode, /void setup\(/);
      assert.match(slide.arduinoCode, /void loop\(/);
      assert.ok(slide.arduinoCode.split('\n').every(line => !line.trim() || line.includes('//')));
    }
  }
});

test('cálculos e configurações são apresentados antes das práticas dos periféricos', () => {
  for (const topic of ['adc', 'pwm']) {
    const concept = slides.findIndex(slide => slide.id === `avr-${topic}-conceito`);
    const program = slides.findIndex(slide => slide.id === `avr-${topic}-programa`);
    const practice = slides.findIndex(slide => slide.id === `avr-${topic}-bancada`);
    const question = slides.findIndex(slide => slide.id === `avr-q-${topic}`);
    assert.ok(concept >= 0 && concept < program && program < practice && practice < question);
  }
  assert.equal(avrEnding[0].mode, 'challenge');
  assert.ok(avrEnding[1].code);
});
