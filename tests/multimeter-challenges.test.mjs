import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMultimeterChallenge, multimeterChallenges } from '../app/multimeter-challenges.js';
import { initialMultimeterState, measureMultimeter } from '../app/multimeter-model.js';

const setup = changes => ({ ...initialMultimeterState, ...changes });
const evaluate = (id, changes) => evaluateMultimeterChallenge(id, setup(changes));
const errors = result => result.criteria.filter(({ passed }) => !passed).map(({ id }) => id);

test('todos os desafios têm identificadores únicos e correção por critério', () => {
  const ids = multimeterChallenges.map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(evaluate('exploracao-livre'), null);
  for (const id of ids) {
    const result = evaluate(id);
    assert.equal(result.passed, false);
    assert.deepEqual(result.criteria.map(criterion => criterion.id), ['mode', 'range', 'preparation', 'jacks', 'probes']);
    assert.ok(result.criteria.every(({ selected, expected, feedback }) => selected && expected && feedback));
  }
});

test('correção compara a montagem escolhida com o arranjo esperado em cada critério', () => {
  const result = evaluate('tensao-positiva', {
    mode: 'resistance', sourceConnected: false, redPlugged: false, red: 'B', black: 'A',
  });
  const comparison = result.criteria.map(({ selected, expected }) => [selected, expected]);
  assert.deepEqual(comparison, [
    ['Resistência', 'Tensão CC'],
    ['200 Ω', '20 V'],
    ['Fonte desconectada', 'Fonte conectada'],
    ['Preto em COM · Vermelho desconectado', 'Preto em COM · Vermelho em VΩ'],
    ['Vermelha em B · Preta em A', 'Vermelha em A e preta em B, ou em nós equivalentes'],
  ]);
  assert.match(result.criteria[0].feedback, /diferença de potencial entre dois pontos/);
  assert.match(evaluate('resistor-330').criteria[0].feedback, /própria bateria.*peça isolada/);
  assert.match(evaluate('continuidade-fio').criteria[0].feedback, /caminhos de baixa resistência/);
});

test('desafio de tensão aceita nós equivalentes e exige polaridade positiva e faixa adequada', () => {
  const id = 'tensao-positiva';
  assert.equal(evaluate(id, { red: 'A', black: 'B' }).passed, true);
  assert.equal(evaluate(id, { red: 'C', black: 'D' }).passed, true);
  assert.equal(evaluate(id, { red: 'A', black: 'E', resistorIsolated: true }).passed, true);
  assert.deepEqual(errors(evaluate(id, { red: 'B', black: 'A' })), ['probes']);
  assert.deepEqual(errors(evaluate(id, { red: 'C', black: 'D', resistorIsolated: true })), ['probes']);
  assert.deepEqual(errors(evaluate(id, { red: 'A', black: 'B', voltageRange: 200 })), ['range']);
  assert.deepEqual(errors(evaluate(id, { red: 'A', black: 'B', sourceConnected: false, blackPlugged: false })), ['preparation', 'jacks']);
});

test('desafio do resistor aceita pontas invertidas e pede fonte desconectada, peça isolada e 2 kΩ', () => {
  const id = 'resistor-330';
  const correct = { mode: 'resistance', sourceConnected: false, resistorIsolated: true, range: 2000, red: 'C', black: 'D' };
  assert.equal(evaluate(id, correct).passed, true);
  assert.equal(evaluate(id, { ...correct, red: 'D', black: 'C' }).passed, true);
  assert.equal(measureMultimeter(setup(correct)).value, 330);
  assert.deepEqual(errors(evaluate(id, { ...correct, range: 200 })), ['range']);
  assert.deepEqual(errors(evaluate(id, { ...correct, resistorIsolated: false })), ['preparation']);
  assert.deepEqual(errors(evaluate(id, { ...correct, sourceConnected: true })), ['preparation']);
  assert.deepEqual(errors(evaluate(id, { ...correct, black: 'C' })), ['probes']);
  assert.deepEqual(errors(evaluate(id, { ...correct, black: 'B', red: 'E' })), ['probes']);
});

test('desafio do fio exige B e E, ainda que outra posição produza o mesmo bipe', () => {
  const id = 'continuidade-fio';
  const correct = { mode: 'continuity', sourceConnected: false, red: 'B', black: 'E' };
  const otherContacts = { ...correct, red: 'D', black: 'E' };
  assert.equal(evaluate(id, correct).passed, true);
  assert.equal(evaluate(id, { ...correct, red: 'E', black: 'B', range: 2000, resistorIsolated: true }).passed, true);
  assert.equal(measureMultimeter(setup(correct)).beep, true);
  assert.equal(measureMultimeter(setup(otherContacts)).beep, true);
  assert.deepEqual(errors(evaluate(id, otherContacts)), ['probes']);
  assert.deepEqual(errors(evaluate(id, { ...correct, sourceConnected: true })), ['preparation']);
  assert.deepEqual(errors(evaluate(id, { ...correct, mode: 'resistance' })), ['mode', 'range']);
});

test('desafio de OL exige faixa excedida através do resistor e reprova circuito aberto', () => {
  const id = 'ol-fora-da-faixa';
  const correct = { mode: 'resistance', sourceConnected: false, resistorIsolated: true, range: 200, red: 'C', black: 'D' };
  const openCircuit = { ...correct, black: 'B' };
  assert.equal(evaluate(id, correct).passed, true);
  assert.equal(measureMultimeter(setup(correct)).status, 'out-of-range');
  assert.equal(measureMultimeter(setup(openCircuit)).display, 'OL');
  assert.equal(measureMultimeter(setup(openCircuit)).status, 'open');
  assert.deepEqual(errors(evaluate(id, openCircuit)), ['probes']);
});
