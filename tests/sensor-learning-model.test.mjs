import test from 'node:test';
import assert from 'node:assert/strict';
import { analogScenarios, conditionReason, conditionScenarios } from '../app/sensor-learning-model.js';

test('a prática analógica cobre os extremos e o ponto médio da leitura', () => {
  assert.deepEqual(analogScenarios.map(item => item.adc), [0, 512, 1023]);
});

test('as fronteiras seguem o ramo correto após mudar os limites', () => {
  const cases = conditionScenarios([240, 760]);
  assert.deepEqual(cases.map(item => [item.adc, item.branch]), [[239, 'if'], [240, 'else if'], [759, 'else if'], [760, 'else']]);
  assert.match(conditionReason(240, [240, 760]), /240 < 240 é falso/);
  assert.match(conditionReason(760, [240, 760]), /D8 fica em HIGH/);
});
