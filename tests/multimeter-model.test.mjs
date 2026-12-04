import test from 'node:test';
import assert from 'node:assert/strict';
import { initialMultimeterState, measureMultimeter } from '../app/multimeter-model.js';

const measure = changes => measureMultimeter({ ...initialMultimeterState, ...changes });

test('tensão segue a polaridade e identifica o mesmo nó', () => {
  assert.equal(measure({ red: 'A', black: 'B' }).value, 5);
  assert.equal(measure({ red: 'B', black: 'A' }).value, -5);
  assert.equal(measure({ red: 'B', black: 'E' }).value, 0);
});

test('faixas de tensão determinam resolução e indicam OL nas duas polaridades', () => {
  assert.equal(measure({ red: 'A', black: 'B', voltageRange: 2 }).status, 'out-of-range');
  assert.equal(measure({ red: 'B', black: 'A', voltageRange: 2 }).display, 'OL');
  assert.equal(measure({ red: 'B', black: 'E', voltageRange: 2 }).display, '0,000');
  assert.equal(measure({ red: 'A', black: 'B', voltageRange: 20 }).display, '5,00');
  assert.equal(measure({ red: 'B', black: 'A', voltageRange: 200 }).display, '−5,0');
});

test('medir resistência exige fonte desconectada e peça isolada', () => {
  const setup = { mode: 'resistance', red: 'C', black: 'D', range: 2000 };
  assert.equal(measure(setup).status, 'blocked');
  assert.equal(measure({ ...setup, sourceConnected: false }).status, 'blocked');
  assert.equal(measure({ ...setup, sourceConnected: false, resistorIsolated: true }).value, 330);
});

test('OL distingue faixa insuficiente de caminho aberto', () => {
  const setup = { mode: 'resistance', sourceConnected: false, resistorIsolated: true, red: 'C', black: 'D' };
  assert.equal(measure({ ...setup, range: 200 }).status, 'out-of-range');
  assert.equal(measure({ ...setup, range: 2000, black: 'B' }).status, 'open');
});

test('continuidade de fio não exige retirar resistor e tem limiar próprio', () => {
  const setup = { mode: 'continuity', sourceConnected: false };
  assert.equal(measure({ ...setup, red: 'B', black: 'E' }).beep, true);
  assert.equal(measure({ ...setup, red: 'C', black: 'D' }).beep, false);
  assert.equal(measure({ ...setup, red: 'C', black: 'D', resistorIsolated: true }).value, 330);
});

test('contatos e cabos ausentes não produzem uma leitura válida', () => {
  assert.equal(measure({ red: 'A', black: null }).status, 'waiting');
  assert.equal(measure({ red: 'A', black: 'B', redPlugged: false }).status, 'waiting');
});
