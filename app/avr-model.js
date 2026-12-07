// Modelo educativo de GPIO de 8 bits. Não executa C nem emula a CPU AVR.
function finiteNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new TypeError(`${name} deve ser um número finito.`);
  }
  return value;
}

function uint8(value, name = 'Byte') {
  return Math.trunc(finiteNumber(value, name)) & 0xFF;
}

export function byteInfo(value) {
  const byte = uint8(value);
  return {
    value: byte,
    binary8: byte.toString(2).padStart(8, '0'),
    hex2: byte.toString(16).toUpperCase().padStart(2, '0'),
  };
}

export function applyByteOperation(value, operator, mask) {
  const byte = uint8(value);
  const selected = uint8(mask, 'Máscara');
  switch (operator) {
    case '=': return selected;
    case '|=': return (byte | selected) & 0xFF;
    case '&=~': return (byte & ~selected) & 0xFF;
    case '^=': return (byte ^ selected) & 0xFF;
    default: throw new RangeError('Operador de byte inválido.');
  }
}

export function writePinToggle(portValue, writtenByte) {
  return applyByteOperation(portValue, '^=', writtenByte);
}

export function pinMap(port) {
  const name = typeof port === 'string' ? port.toUpperCase() : '';
  if (!['B', 'C', 'D'].includes(name)) {
    throw new RangeError('Use o porto B, C ou D.');
  }
  return Array.from({ length: 8 }, (_, bit) => {
    const avrPin = `P${name}${bit}`;
    let arduinoPin = null;
    let warning = null;
    let label;
    if (name === 'B' && bit < 6) arduinoPin = `D${bit + 8}`;
    if (name === 'C' && bit < 6) arduinoPin = `A${bit}`;
    if (name === 'D') arduinoPin = `D${bit}`;
    if (name === 'B' && bit >= 6) {
      label = `${avrPin} · oscilador`;
      warning = 'Reservado ao oscilador no Arduino Uno R3; não disponível como GPIO nos conectores.';
    } else if (name === 'C' && bit === 6) {
      label = `${avrPin} · RESET`;
      warning = 'Usado como RESET no Arduino Uno R3; não disponível como GPIO neste modelo.';
    } else if (name === 'C' && bit === 7) {
      label = `${avrPin} · indisponível`;
      warning = 'O ATmega328P não possui um pino de GPIO PC7.';
    } else {
      label = `${arduinoPin} · ${avrPin}`;
      if (name === 'D' && bit < 2) {
        warning = `${arduinoPin} compartilha a UART (${bit === 0 ? 'RX' : 'TX'}); atenção ao uso da comunicação serial.`;
      }
    }
    return { bit, avrPin, arduinoPin, label, available: arduinoPin !== null, warning };
  });
}

/**
 * bits são retornados do bit 0 ao 7. Pinos flutuantes ou em conflito têm pin=null.
 * value só contém um byte quando os oito níveis são conhecidos; caso contrário é null.
 * As máscaras identificam quais níveis são conhecidos, flutuantes ou conflitantes.
 * Os oito bits são calculados como exercício de registradores; consulte available
 * antes de tratar um bit como GPIO acessível na placa Uno R3.
 */
export function gpioState({ portName = 'B', ddr = 0, port = 0, pud = false, external = Array(8).fill(null) } = {}) {
  const directionByte = uint8(ddr, 'DDR');
  const latchByte = uint8(port, 'PORT');
  if (typeof pud !== 'boolean') throw new TypeError('PUD deve ser booleano.');
  if (!Array.isArray(external) || external.length !== 8 ||
      !Array.from(external).every(level => level === null || level === 0 || level === 1)) {
    throw new TypeError('external deve conter oito níveis: 0, 1 ou null.');
  }
  let knownMask = 0;
  let floatingMask = 0;
  let conflictMask = 0;
  let highBits = 0;
  const bits = pinMap(portName).map(mapping => {
    const mask = 1 << mapping.bit;
    const output = Boolean(directionByte & mask);
    const latch = (latchByte & mask) ? 1 : 0;
    const pullup = !output && latch === 1 && !pud;
    const imposed = external[mapping.bit];
    let pin;
    let status;
    if (output && imposed !== null && imposed !== latch) {
      pin = null;
      status = 'CONFLITO';
      conflictMask |= mask;
    } else if (output) {
      pin = latch;
    } else if (imposed !== null) {
      pin = imposed;
    } else if (pullup) {
      pin = 1;
    } else {
      pin = null;
      status = 'FLUTUANTE';
      floatingMask |= mask;
    }
    if (pin !== null) {
      status = pin === 1 ? 'HIGH' : 'LOW';
      knownMask |= mask;
      if (pin === 1) highBits |= mask;
    }
    return { ...mapping, direction: output ? 'OUTPUT' : 'INPUT', latch, pullup, external: imposed, pin, status };
  });
  return { bits, value: knownMask === 0xFF ? highBits : null, knownMask, floatingMask, conflictMask };
}

export function maskCondition(value, mask, mode) {
  const byte = uint8(value);
  const selected = uint8(mask, 'Máscara');
  switch (mode) {
    case 'any-high': return (byte & selected) !== 0;
    case 'all-high': return (byte & selected) === selected;
    case 'all-low': return (byte & selected) === 0;
    default: throw new RangeError('Condição de máscara inválida.');
  }
}

// Cada segundo ideal completo representa uma espera seguida de um incremento.
// Isto não calcula ciclos de máquina, precisão do relógio ou tempo de execução.
export function counterAt(seconds) {
  const completedCycles = Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(finiteNumber(seconds, 'Tempo'))));
  const { value: portValue, binary8: binary, hex2 } = byteInfo(completedCycles);
  return { completedCycles, portValue, binary, hex: `0x${hex2}` };
}
