import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateCode, ledEstimate, rcEstimate } from '../app/learning/guided-model.js';
import { EMPTY_PROGRESS, sanitizeProgress, progressFor, labProgress } from '../app/learning/progress.js';
import { createSyllabus, firstStudySlide, studyHref } from '../app/learning/syllabus.js';

test('o editor guiado distingue erro de direção, nível e entrada pull-up', () => {
  const led = evaluateCode('arduino-led', 'pinMode(pinoLed, OUTPUT); digitalWrite(pinoLed, LOW);');
  assert.deepEqual(led.checks, [true, false]);
  assert.match(led.diagnosis, /HIGH/);
  assert.deepEqual(evaluateCode('arduino-button', 'pinMode(pinoBotao, INPUT_PULLUP); if (digitalRead(pinoBotao) == LOW) {}').checks, [true, true]);
  assert.deepEqual(evaluateCode('arduino-pwm', 'int leitura = analogRead(pinoPot); int brilho = map(leitura, 0, 1023, 0, 255); analogWrite(pinoLed, brilho);').checks, [true, true, true]);
  assert.deepEqual(evaluateCode('avr-registers', 'DDRB |= (1 << PB5); PORTB |= (1 << PB5);').checks, [true, true]);
  assert.deepEqual(evaluateCode('avr-registers', '// DDRB |= (1 << PB5);\nPORTB |= (1 << PB5);').checks, [false, true]);
});

test('o Blink exige alternar D8 entre HIGH e LOW com pausas nos dois estados', () => {
  const valid = `const int pinoLed = 8;
const int intervaloMs = 500;
void setup() { pinMode(pinoLed, OUTPUT); }
void loop() {
  digitalWrite(pinoLed, HIGH);
  delay(intervaloMs);
  digitalWrite(pinoLed, LOW);
  delay(intervaloMs);
}`;
  assert.deepEqual(evaluateCode('arduino-blink', valid).checks, [true, true, true]);
  const stuckOn = valid.replace('digitalWrite(pinoLed, LOW);', 'digitalWrite(pinoLed, HIGH);');
  const feedback = evaluateCode('arduino-blink', stuckOn);
  assert.deepEqual(feedback.checks, [true, true, false]);
  assert.match(feedback.diagnosis, /LOW/);
});

test('a corrente e a dissipação usam a queda sobre o resistor', () => {
  const safe = ledEstimate(5, 2, 330);
  assert.ok(Math.abs(safe.milliamps - 9.0909) < .001);
  assert.ok(Math.abs(safe.milliwatts - 27.2727) < .001);
  assert.equal(safe.safe, true);
  assert.equal(ledEstimate(5, 2, 0).safe, false);
  assert.equal(ledEstimate(5, 2, 100).safe, false);
});

test('a curva RC alcança cerca de 63% após uma constante de tempo', () => {
  const rc = rcEstimate(5, 10000, 100, 1);
  assert.equal(rc.tau, 1);
  assert.ok(Math.abs(rc.capacitorVoltage - 3.1606) < .001);
});

test('o progresso importado ignora cursos e etapas inexistentes', () => {
  const catalog = { arduino: { id: 'arduino', slides: [{ id: 'a', kind: 'practice' }, { id: 'b', kind: 'question', questionId: 'q', question: { options: [1, 2] } }] } };
  const imported = sanitizeProgress({ ...EMPTY_PROGRESS, completed: { arduino: ['a', 'a', 'inventado'], uart: ['x'] }, last: { arduino: 'a' }, answers: { arduino: { q: 1, extra: 0 } }, drafts: { arduino: { a: 'x' } }, labState: { arduino: { a: { pressed: true, pot: 777 } } } }, catalog);
  assert.deepEqual(imported.completed.arduino, ['a']);
  assert.equal(imported.last.arduino, 'a');
  assert.equal(imported.answers.arduino.q, 1);
  assert.deepEqual(imported.labState.arduino.a, { pressed: true, pot: 777 });
  assert.deepEqual(progressFor(catalog.arduino, imported), { count: 1, total: 2, percent: 50 });
  assert.deepEqual(labProgress(catalog, imported), { count: 1, total: 1 });
  assert.deepEqual(labProgress(catalog, imported, { b: { type: 'guided' } }), { count: 1, total: 2 });
});

test('o mapa reaproveita módulos, capítulos e IDs estáveis', () => {
  const course = { id: 'arduino', modules: [{ id: 'modulo', title: 'Começo', chapters: [{ title: 'LED', slides: [{ id: 'blink' }, { id: 'blink-pratica' }] }] }], finalSlides: [{ id: 'projeto', kind: 'challenge', title: 'Projeto' }, { id: 'fim', kind: 'closing' }] };
  const syllabus = createSyllabus(course);
  assert.equal(syllabus[0].lessons[0].id, 'blink');
  assert.deepEqual(syllabus[0].lessons[0].slides, ['blink', 'blink-pratica']);
  assert.equal(syllabus[1].lessons[0].id, 'projeto');
  assert.equal(firstStudySlide(course), 'blink');
  assert.equal(studyHref('arduino', 'blink-pratica'), '/cursos/arduino/estudar/#blink-pratica');
});
