import assert from 'node:assert/strict';
import test from 'node:test';
import {
  baudProfile, clearTxComplete, createRx, createTx, frame8N1, readRx,
  receiveFrame, runLedCommand, rxStatus, stepTx, tryWriteTx, txStatus,
} from '../app/uart-model.js';

test('8N1 transmite start baixo, os oito bits em ordem LSB primeiro e stop alto', () => {
  assert.deepEqual(frame8N1(0x41), [0, 1, 0, 0, 0, 0, 0, 1, 0, 1]);
  for (let byte = 0; byte <= 255; byte += 1) {
    const bits = frame8N1(byte);
    assert.equal(bits.length, 10);
    assert.equal(bits[0], 0);
    assert.equal(bits[9], 1);
    const reconstructed = bits.slice(1, 9).reduce((value, bit, index) => value | (bit << index), 0);
    assert.equal(reconstructed, byte);
  }
  for (const input of [-1, 256, 1.5, '65', null]) assert.throws(() => frame8N1(input), RangeError);
});

test('perfis de 16 MHz mostram a taxa real e o erro de cada divisor', () => {
  const normal = baudProfile(9600);
  assert.equal(normal.u2x, 0);
  assert.equal(normal.ubrr, 103);
  assert.equal(normal.actualBaud, 16_000_000 / (16 * 104));
  assert.equal(normal.errorPercent.toFixed(2), '0.16');
  assert.equal(normal.bitMicros, 104);

  const double = baudProfile(115200, true);
  assert.equal(double.u2x, 1);
  assert.equal(double.ubrr, 16);
  assert.equal(double.actualBaud, 16_000_000 / (8 * 17));
  assert.equal(double.errorPercent.toFixed(2), '2.12');
  assert.equal(double.bitMicros, 8.5);

  assert.equal(baudProfile(115200).errorPercent.toFixed(2), '-3.55');
  assert.equal(baudProfile(9600, true).ubrr, 207);
  assert.throws(() => baudProfile(0), RangeError);
});

test('TX recusa a escrita ocupada, libera UDR no start e sinaliza conclusão no último stop', () => {
  const initial = createTx();
  assert.deepEqual(txStatus(initial), { udre: true, txc: false });
  assert.equal(stepTx(initial), initial);

  const write = tryWriteTx(initial, 0x00);
  assert.equal(write.accepted, true);
  assert.equal(initial.udr, null);
  assert.deepEqual(txStatus(write.state), { udre: false, txc: false });
  const busy = tryWriteTx(write.state, 0x41);
  assert.equal(busy.state, write.state);
  assert.equal(busy.accepted, false);
  assert.equal(busy.state.udr, 0x00);

  let tx = stepTx(busy.state);
  assert.deepEqual(tx.lastBit, { byte: 0x00, index: 0, value: 0 });
  assert.deepEqual(txStatus(tx), { udre: true, txc: false });
  const retry = tryWriteTx(tx, 0x41);
  assert.equal(retry.accepted, true);
  tx = retry.state;
  for (let index = 1; index <= 9; index += 1) {
    tx = stepTx(tx);
    assert.deepEqual(tx.lastBit, { byte: 0x00, index, value: index === 9 ? 1 : 0 });
    assert.deepEqual(txStatus(tx), { udre: false, txc: false });
  }
  assert.equal(tx.completed, 1);

  const expected = [0, 1, 0, 0, 0, 0, 0, 1, 0, 1];
  for (let index = 0; index < expected.length; index += 1) {
    tx = stepTx(tx);
    assert.deepEqual(tx.lastBit, { byte: 0x41, index, value: expected[index] });
    assert.deepEqual(txStatus(tx), { udre: true, txc: index === 9 });
  }
  assert.equal(tx.completed, 2);
  assert.equal(tx.shift, null);
  assert.equal(txStatus(tryWriteTx(tx, 0x44).state).txc, true);
  assert.deepEqual(txStatus(clearTxComplete(tx)), { udre: true, txc: false });
});

test('RX vazio é distinto de byte 0x00 e ler UDR troca a posição das flags', () => {
  const initial = createRx();
  assert.deepEqual(rxStatus(initial), { rxc: false, fe: false, dor: false, upe: false });
  assert.deepEqual(readRx(initial), { state: initial, result: null });

  const validZero = receiveFrame(initial, 0);
  const two = receiveFrame(validZero, 0x41, 0);
  assert.deepEqual(rxStatus(two), { rxc: true, fe: false, dor: false, upe: false });
  const first = readRx(two);
  assert.deepEqual(first.result, { byte: 0, rxc: true, fe: false, dor: false, upe: false });
  assert.deepEqual(rxStatus(first.state), { rxc: true, fe: true, dor: false, upe: false });
  const second = readRx(first.state);
  assert.deepEqual(second.result, { byte: 0x41, rxc: true, fe: true, dor: false, upe: false });
  assert.equal(rxStatus(second.state).rxc, false);
  assert.equal(rxStatus(two).fe, false);
  assert.equal(two.queue.length, 2);
});

test('RX cheio preserva a ordem da fila e registra uma ou mais perdas no próximo quadro admitido', () => {
  let rx = receiveFrame(receiveFrame(createRx(), 0x41), 0x42);
  rx = receiveFrame(receiveFrame(rx, 0x43), 0x44);
  assert.equal(rx.lost, 2);
  assert.equal(rxStatus(rx).dor, false);
  const first = readRx(rx);
  assert.equal(first.result.byte, 0x41);
  const afterLoss = receiveFrame(first.state, 0x45, 0);
  const second = readRx(afterLoss);
  assert.equal(second.result.byte, 0x42);
  assert.equal(second.result.dor, false);
  assert.deepEqual(rxStatus(second.state), { rxc: true, fe: true, dor: true, upe: false });
  const third = readRx(second.state);
  assert.deepEqual(third.result, { byte: 0x45, rxc: true, fe: true, dor: true, upe: false });
  const next = receiveFrame(third.state, 0x46);
  assert.equal(readRx(next).result.dor, false);
  assert.equal(next.lost, 2);
});

test('terminal responde 1, 1, 0, 0 a L ? D ? e trata separadores e comandos inválidos', () => {
  let led = false;
  for (const [command, nextLed, response] of [['L', true, '1'], ['?', true, '1'], ['D', false, '0'], ['?', false, '0']]) {
    const result = runLedCommand(led, command.charCodeAt(0));
    assert.deepEqual(result, { led: nextLed, response, outcome: 'command' });
    led = result.led;
  }
  for (const separator of [0x0D, 0x0A]) {
    assert.deepEqual(runLedCommand(true, separator), { led: true, response: null, outcome: 'ignored' });
  }
  for (const invalid of [0, 0x58, 0x6C, 255]) {
    assert.deepEqual(runLedCommand(true, invalid), { led: true, response: 'E', outcome: 'invalid' });
  }
});

test('terminal descarta FE, DOR e UPE antes de interpretar qualquer comando', () => {
  for (const flag of ['fe', 'dor', 'upe']) {
    assert.deepEqual(runLedCommand(false, 0x4C, { [flag]: true }), { led: false, response: null, outcome: 'discarded' });
    assert.deepEqual(runLedCommand(true, 0x44, { [flag]: true }), { led: true, response: null, outcome: 'discarded' });
  }
  const rx = receiveFrame(createRx(), 0x4C, 0);
  const frame = readRx(rx).result;
  assert.deepEqual(runLedCommand(false, frame.byte, frame), { led: false, response: null, outcome: 'discarded' });
});
