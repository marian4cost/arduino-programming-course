import test from 'node:test';
import assert from 'node:assert/strict';
import { applyByteOperation, byteInfo, counterAt, gpioState, maskCondition, pinMap, writePinToggle } from '../app/avr-model.js';

test('bytes usam oito bits e hexadecimal com dois dígitos', () => {
  assert.deepEqual(byteInfo(0), { value: 0, binary8: '00000000', hex2: '00' });
  assert.deepEqual(byteInfo(123), { value: 123, binary8: '01111011', hex2: '7B' });
  assert.deepEqual(byteInfo(255), { value: 255, binary8: '11111111', hex2: 'FF' });
  assert.equal(byteInfo(256).value, 0);
  assert.equal(byteInfo(-1).value, 255);
  assert.equal(byteInfo(3.9).value, 3);
});

test('atribuição substitui o byte e máscaras preservam os bits não selecionados', () => {
  assert.equal(applyByteOperation(0xF0, '=', 0x03), 0x03);
  assert.equal(applyByteOperation(0xF0, '|=', 0x03), 0xF3);
  assert.equal(applyByteOperation(0xAB, '|=', 0xF0) & 0x0F, 0x0B);
  assert.equal(applyByteOperation(0xFF, '&=~', 0x30), 0xCF);
  assert.equal(applyByteOperation(0xA5, '^=', 0x0F), 0xAA);
  for (const operator of ['|=', '&=~', '^=']) {
    for (let bit = 0; bit < 8; bit += 1) {
      const mask = 1 << bit;
      const result = applyByteOperation(0xA5, operator, mask);
      assert.equal(result & (~mask & 0xFF), 0xA5 & (~mask & 0xFF));
      assert.ok(result >= 0 && result <= 255);
    }
  }
});

test('mapeamento corresponde ao Uno R3 e distingue pinos reservados', () => {
  const portB = pinMap('B');
  const portC = pinMap('C');
  const portD = pinMap('D');
  assert.deepEqual(portB.map(pin => pin.bit), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(portB[2].avrPin, 'PB2');
  assert.equal(portB[2].arduinoPin, 'D10');
  assert.equal(portC[3].avrPin, 'PC3');
  assert.equal(portC[3].arduinoPin, 'A3');
  assert.deepEqual(portB.map(pin => pin.available), [true, true, true, true, true, true, false, false]);
  assert.match(portB[6].warning, /oscilador/);
  assert.match(portC[6].label, /RESET/);
  assert.equal(portC[6].available, false);
  assert.equal(portC[7].available, false);
  assert.match(portC[7].warning, /não possui/);
  assert.deepEqual(portD.map(pin => pin.arduinoPin), ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7']);
  assert.match(portD[0].warning, /UART \(RX\)/);
  assert.match(portD[1].warning, /UART \(TX\)/);
  assert.equal(portD[2].warning, null);
});

test('entradas abertas são desconhecidas, não zero', () => {
  const state = gpioState();
  assert.equal(state.value, null);
  assert.equal(state.knownMask, 0);
  assert.equal(state.floatingMask, 0xFF);
  assert.equal(state.conflictMask, 0);
  assert.ok(state.bits.every(bit => bit.direction === 'INPUT' && bit.pin === null && bit.status === 'FLUTUANTE'));
  assert.throws(() => maskCondition(state.value, 1, 'all-low'), TypeError);
});

test('PORT habilita pull-up somente na entrada e PUD o desabilita', () => {
  const pulled = gpioState({ port: 0xFF });
  assert.equal(pulled.value, 0xFF);
  assert.equal(pulled.knownMask, 0xFF);
  assert.equal(pulled.floatingMask, 0);
  assert.ok(pulled.bits.every(bit => bit.pullup && bit.pin === 1 && bit.status === 'HIGH'));
  const disabled = gpioState({ port: 0xFF, pud: true });
  assert.equal(disabled.value, null);
  assert.equal(disabled.floatingMask, 0xFF);
  assert.ok(disabled.bits.every(bit => bit.latch === 1 && !bit.pullup && bit.pin === null));
});

test('níveis externos vencem o pull-up fraco e não mudam o latch', () => {
  const state = gpioState({ portName: 'C', port: 0xFF, external: [0, 1, null, 0, 1, null, 0, 1] });
  assert.equal(state.value, 0b10110110);
  assert.equal(state.knownMask, 0xFF);
  assert.equal(state.bits[3].arduinoPin, 'A3');
  assert.equal(state.bits[3].pin, 0);
  assert.equal(state.bits[3].latch, 1);
  assert.equal(state.bits[3].pullup, true);
  assert.equal(state.bits[3].status, 'LOW');
  assert.equal(state.conflictMask, 0);
  const noPullup = gpioState({ external: Array(8).fill(1) });
  assert.equal(noPullup.value, 255);
  assert.ok(noPullup.bits.every(bit => !bit.pullup));
});

test('saídas seguem PORT independentemente de PUD; oposição externa é conflito', () => {
  const state = gpioState({ ddr: 0xFF, port: 0xA5, pud: true });
  assert.equal(state.value, 0xA5);
  assert.equal(state.knownMask, 0xFF);
  assert.ok(state.bits.every(bit => bit.direction === 'OUTPUT' && !bit.pullup));
  const conflicted = gpioState({ ddr: 0xFF, port: 0xA5, external: [0, 1, 1, null, null, 1, null, 1] });
  assert.equal(conflicted.value, null);
  assert.equal(conflicted.conflictMask, 0x03);
  assert.equal(conflicted.knownMask, 0xFC);
  assert.equal(conflicted.floatingMask, 0);
  assert.equal(conflicted.bits[0].pin, null);
  assert.equal(conflicted.bits[0].status, 'CONFLITO');
  assert.equal(conflicted.bits[0].latch, 1);
  assert.equal(conflicted.bits[1].latch, 0);
  assert.equal(conflicted.bits[1].pin, null);
  assert.throws(() => maskCondition(conflicted.value, 1, 'any-high'), TypeError);
});

test('porto misto diferencia saídas, pull-up, entrada externa e flutuante', () => {
  const state = gpioState({ ddr: 0x03, port: 0x05, external: [null, null, null, 1, null, null, null, null] });
  assert.deepEqual(state.bits.slice(0, 5).map(bit => bit.status), ['HIGH', 'LOW', 'HIGH', 'HIGH', 'FLUTUANTE']);
  assert.equal(state.value, null);
  assert.equal(state.knownMask, 0x0F);
  assert.equal(state.floatingMask, 0xF0);
  assert.equal(state.conflictMask, 0);
});

test('testar algum bit é diferente de exigir todos; máscara não precisa valer 1', () => {
  assert.equal(maskCondition(0x08, 0x08, 'any-high'), true);
  assert.equal(maskCondition(0x08, 0x0C, 'any-high'), true);
  assert.equal(maskCondition(0x08, 0x0C, 'all-high'), false);
  assert.equal(maskCondition(0x0C, 0x0C, 'all-high'), true);
  assert.equal(maskCondition(0xF0, 0x0F, 'all-low'), true);
  assert.equal(maskCondition(0xF1, 0x0F, 'all-low'), false);
  assert.equal(maskCondition(255, 0, 'any-high'), false);
  assert.equal(maskCondition(255, 0, 'all-high'), true);
  assert.equal(maskCondition(255, 0, 'all-low'), true);
});

test('escrever 1 em PIN alterna o latch PORT; escrever 0 o preserva', () => {
  assert.equal(writePinToggle(0xA5, 0), 0xA5);
  assert.equal(writePinToggle(0xA5, 0x20), 0x85);
  assert.equal(writePinToggle(writePinToggle(0xA5, 0x20), 0x20), 0xA5);
  assert.equal(writePinToggle(0xA5, 0xFF), 0x5A);
});

test('contador ideal incrementa após esperas completas e volta a zero em 256', () => {
  assert.deepEqual(counterAt(123), { completedCycles: 123, portValue: 123, binary: '01111011', hex: '0x7B' });
  assert.deepEqual(counterAt(256), { completedCycles: 256, portValue: 0, binary: '00000000', hex: '0x00' });
  assert.equal(counterAt(0.999).portValue, 0);
  assert.equal(counterAt(1).portValue, 1);
  assert.equal(counterAt(123.9).completedCycles, 123);
  assert.equal(counterAt(-5).completedCycles, 0);
  assert.equal(counterAt(257).portValue, 1);
});

test('entradas inválidas não se tornam leituras LOW silenciosamente', () => {
  for (const value of [null, undefined, NaN, Infinity, '1']) {
    assert.throws(() => byteInfo(value), TypeError);
    assert.throws(() => counterAt(value), TypeError);
  }
  assert.throws(() => applyByteOperation(0, '&=', 1), RangeError);
  assert.throws(() => maskCondition(0, 1, 'invalid'), RangeError);
  assert.throws(() => pinMap('A'), RangeError);
  assert.throws(() => gpioState({ external: [0] }), TypeError);
  assert.throws(() => gpioState({ external: Array(8).fill(undefined) }), TypeError);
  assert.throws(() => gpioState({ pud: 1 }), TypeError);
});
