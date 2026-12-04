import test from 'node:test';
import assert from 'node:assert/strict';
import { initialThreshold, ldrSketch, readLdr, readRc, rcSketch, rcTimeConstant } from '../app/electronics-arduino-model.js';

test('divisor com LDR no lado de 5 V sobe a tensão quando há mais luz', () => {
  const dark = readLdr(0, initialThreshold);
  const bright = readLdr(100, initialThreshold);
  assert.equal(dark.resistance, 80_000);
  assert.equal(dark.adc, 114);
  assert.equal(dark.ledOn, true);
  assert.equal(bright.resistance, 1000);
  assert.equal(bright.adc, 930);
  assert.equal(bright.ledOn, false);
});

test('o LED fica apagado quando a leitura é igual ou superior ao limiar', () => {
  const { adc } = readLdr(50, initialThreshold);
  assert.equal(readLdr(50, adc - 1).ledOn, false);
  assert.equal(readLdr(50, adc).ledOn, false);
  assert.equal(readLdr(50, adc + 1).ledOn, true);
  assert.equal(readLdr(0, 0).ledOn, false);
  assert.equal(readLdr(100, 1023).ledOn, true);
});

test('carga e descarga partem de extremos opostos e se aproximam dos valores finais', () => {
  assert.equal(rcTimeConstant, 1);
  assert.deepEqual(readRc(0, true), { voltage: 0, adc: 0, pwm: 0 });
  assert.deepEqual(readRc(0, false), { voltage: 5, adc: 1023, pwm: 255 });
  assert.equal(readRc(5, true).adc, 1016);
  assert.equal(readRc(5, true).pwm, 253);
  assert.equal(readRc(5, false).adc, 7);
  assert.equal(readRc(5, false).pwm, 1);
});

test('em 1 τ, o ADC arredonda e o PWM segue a divisão inteira de map()', () => {
  const charge = readRc(1, true);
  const discharge = readRc(1, false);
  assert.ok(Math.abs(charge.voltage - 3.16) < 0.01);
  assert.ok(Math.abs(discharge.voltage - 1.84) < 0.01);
  assert.deepEqual([charge.adc, charge.pwm], [647, 161]);
  assert.deepEqual([discharge.adc, discharge.pwm], [376, 93]);
});

test('os sketches comentam cada linha e usam as mesmas regras do modelo', () => {
  const source = ldrSketch(365);
  assert.match(source, /const int limiar = 365;/);
  assert.match(source, /leitura < limiar/);
  assert.match(rcSketch, /map\(leitura, 0, 1023, 0, 255\)/);
  assert.match(rcSketch, /analogRead\(sensor\)/);
  assert.match(rcSketch, /analogWrite\(led, pwm\)/);
  for (const sketch of [source, rcSketch]) {
    assert.ok(sketch.split('\n').every(line => line.includes('//')));
  }
});
