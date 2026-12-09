export const UART_CLOCK_HZ = 16_000_000;
export const UART_RX_CAPACITY = 2;

function checkByte(byte) {
  if (!Number.isInteger(byte) || byte < 0 || byte > 255) {
    throw new RangeError('O byte deve ser um inteiro de 0 a 255.');
  }
}

export function frame8N1(byte) {
  checkByte(byte);
  const data = Array.from({ length: 8 }, (_, bit) => (byte >> bit) & 1);
  return [0, ...data, 1];
}

export function baudProfile(targetBaud, doubleSpeed = false) {
  if (![9600, 115200].includes(targetBaud) || typeof doubleSpeed !== 'boolean') {
    throw new RangeError('Escolha 9600 ou 115200 baud, em modo normal ou duplo.');
  }
  const divisor = doubleSpeed ? 8 : 16;
  const ubrr = Math.round(UART_CLOCK_HZ / (divisor * targetBaud)) - 1;
  const actualBaud = UART_CLOCK_HZ / (divisor * (ubrr + 1));
  return {
    targetBaud,
    divisor,
    u2x: Number(doubleSpeed),
    ubrr,
    actualBaud,
    errorPercent: (actualBaud / targetBaud - 1) * 100,
    bitMicros: 1_000_000 / actualBaud,
  };
}

export function createTx() {
  return { udr: null, shift: null, lastBit: null, completed: 0, txc: false };
}

export function txStatus(state) {
  return { udre: state.udr === null, txc: state.txc };
}

export function tryWriteTx(state, byte) {
  checkByte(byte);
  if (!txStatus(state).udre) return { state, accepted: false };
  return { state: { ...state, udr: byte }, accepted: true };
}

export function clearTxComplete(state) {
  return { ...state, txc: false };
}

// Um passo cobre um tempo de bit. No primeiro passo o dado passa de UDR ao deslocador.
export function stepTx(state) {
  const { udr, shift } = state;
  if (shift === null && udr === null) return state;

  const current = shift ?? { byte: udr, bits: frame8N1(udr), index: 0 };
  const pending = shift === null ? null : udr;
  const { byte, bits, index } = current;
  const finished = index === bits.length - 1;
  return {
    udr: pending,
    shift: finished ? null : { ...current, index: index + 1 },
    lastBit: { byte, index, value: bits[index] },
    completed: state.completed + Number(finished),
    txc: state.txc || (finished && pending === null),
  };
}

export function createRx() {
  return { queue: [], lost: 0, pendingOverrun: false };
}

// A bancada injeta quadros completos diretamente na fila. A perda aparece em DOR
// no primeiro quadro que couber depois da perda. O deslocador RX físico fica fora do modelo.
export function receiveFrame(state, byte, stopBit = 1) {
  checkByte(byte);
  if (stopBit !== 0 && stopBit !== 1) throw new RangeError('O bit de stop deve ser 0 ou 1.');
  if (state.queue.length === UART_RX_CAPACITY) {
    return { ...state, lost: state.lost + 1, pendingOverrun: true };
  }
  const frame = { byte, fe: stopBit === 0, dor: state.pendingOverrun, upe: false };
  return { ...state, queue: [...state.queue, frame], pendingOverrun: false };
}

export function rxStatus(state) {
  const frame = state.queue[0];
  return frame ? { rxc: true, fe: frame.fe, dor: frame.dor, upe: frame.upe }
    : { rxc: false, fe: false, dor: false, upe: false };
}

export function readRx(state) {
  const status = rxStatus(state);
  if (!status.rxc) return { state, result: null };
  const [frame, ...queue] = state.queue;
  return { state: { ...state, queue }, result: { ...status, byte: frame.byte } };
}

export function runLedCommand(led, byte, { fe = false, dor = false, upe = false } = {}) {
  checkByte(byte);
  if (fe || dor || upe) return { led, response: null, outcome: 'discarded' };

  switch (byte) {
    case 0x4C: return { led: true, response: '1', outcome: 'command' };
    case 0x44: return { led: false, response: '0', outcome: 'command' };
    case 0x3F: return { led, response: led ? '1' : '0', outcome: 'command' };
    case 0x0D:
    case 0x0A: return { led, response: null, outcome: 'ignored' };
    default: return { led, response: 'E', outcome: 'invalid' };
  }
}
