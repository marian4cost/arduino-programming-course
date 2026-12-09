const withoutComments = code => code.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
const includes = (code, pattern) => pattern.test(code);

export function evaluateCode(type, source) {
  const code = withoutComments(source);
  if (type === 'arduino-led') {
    const output = includes(code, /pinMode\s*\(\s*pinoLed\s*,\s*OUTPUT\s*\)\s*;/);
    const high = includes(code, /digitalWrite\s*\(\s*pinoLed\s*,\s*HIGH\s*\)\s*;/);
    return { checks: [output, high], diagnosis: !output ? 'D9 ainda não foi configurado como saída: troque a primeira lacuna por pinoLed.' : !high ? 'O pino é saída, mas falta escrever HIGH; o LED permanece apagado.' : 'D9 está em HIGH; o caminho D9 → resistor → LED → GND permite corrente.' };
  }
  if (type === 'arduino-button') {
    const pullup = includes(code, /pinMode\s*\(\s*pinoBotao\s*,\s*INPUT_PULLUP\s*\)\s*;/);
    const low = includes(code, /if\s*\(\s*digitalRead\s*\(\s*pinoBotao\s*\)\s*==\s*LOW\s*\)/);
    return { checks: [pullup, low], diagnosis: !pullup ? 'Configure D2 com INPUT_PULLUP para evitar entrada flutuante quando o botão estiver solto.' : !low ? 'Com pull-up, apertar conecta D2 ao GND: a condição correta é LOW.' : 'Botão solto: HIGH e LED apagado. Botão pressionado: LOW e LED aceso.' };
  }
  if (type === 'arduino-pwm') {
    const read = includes(code, /analogRead\s*\(\s*pinoPot\s*\)\s*;/);
    const mapped = includes(code, /(?:int|long)\s+brilho\s*=\s*map\s*\(\s*leitura\s*,\s*0\s*,\s*1023\s*,\s*0\s*,\s*255\s*\)\s*;/);
    const write = includes(code, /analogWrite\s*\(\s*pinoLed\s*,\s*brilho\s*\)\s*;/);
    return { checks: [read, mapped, write], diagnosis: !read ? 'Leia A0: substitua a primeira lacuna por pinoPot.' : !mapped ? 'Converta a leitura de 10 bits para a faixa de 8 bits do PWM com map().' : !write ? 'Use brilho no analogWrite de D9. Passar leitura (até 1023) diretamente excederia a faixa 0–255.' : 'A0 controla o duty cycle de D9; a forma de onda alterna HIGH/LOW e o brilho médio acompanha o potenciômetro.' };
  }
  if (type === 'avr-registers') {
    const direction = includes(code, /DDRB\s*\|=\s*\(\s*1\s*<<\s*PB5\s*\)\s*;/);
    const high = includes(code, /PORTB\s*\|=\s*\(\s*1\s*<<\s*PB5\s*\)\s*;/);
    return { checks: [direction, high], diagnosis: !direction ? 'PB5 precisa ser saída: use DDRB |= (1 << PB5). O operador |= preserva os outros bits.' : !high ? 'PB5 já é saída, mas PORTB5 continua em 0. Use PORTB |= (1 << PB5) para colocar D13 em HIGH.' : 'DDRB5=1 e PORTB5=1. D13/PB5 fica HIGH; os outros bits foram preservados pela operação OR.' };
  }
  return { checks: [], diagnosis: 'Esta etapa usa observação guiada.' };
}

export function ledEstimate(voltage, ledDrop, resistance) {
  const across = Math.max(0, voltage - ledDrop);
  const milliamps = resistance > 0 ? across / resistance * 1000 : Infinity;
  const milliwatts = resistance > 0 ? across * across / resistance * 1000 : Infinity;
  return { milliamps, milliwatts, safe: Number.isFinite(milliamps) && milliamps > 0 && milliamps <= 20 };
}

export function rcEstimate(voltage, resistanceOhms, capacitanceMicrofarads, seconds) {
  const tau = resistanceOhms * capacitanceMicrofarads / 1000000;
  return { tau, capacitorVoltage: tau > 0 ? voltage * (1 - Math.exp(-seconds / tau)) : voltage };
}
