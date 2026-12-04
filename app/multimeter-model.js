const sourceVoltage = 5;
const resistorOhms = 330;
const continuityThreshold = 30;

export const multimeterModes = [
  { id: 'voltage', label: 'Tensão CC', symbol: 'V⎓', angle: -54 },
  { id: 'resistance', label: 'Resistência', symbol: 'Ω', angle: 0 },
  { id: 'continuity', label: 'Continuidade', symbol: '♪', angle: 54 },
];

export const resistanceRanges = [
  { value: 200, label: '200 Ω', maximum: 199.9, decimals: 1 },
  { value: 2000, label: '2 kΩ', maximum: 1999, decimals: 0 },
];

export const voltageRanges = [
  { value: 2, label: '2 V', maximum: 1.999, decimals: 3 },
  { value: 20, label: '20 V', maximum: 19.99, decimals: 2 },
  { value: 200, label: '200 V', maximum: 199.9, decimals: 1 },
];

export const multimeterTerminals = {
  A: 'Trilho +',
  B: 'Retorno',
  C: 'Perna 1',
  D: 'Perna 2',
  E: 'Fio de B',
};

export const initialMultimeterState = {
  mode: 'voltage',
  range: 200,
  voltageRange: 20,
  sourceConnected: true,
  resistorIsolated: false,
  blackPlugged: true,
  redPlugged: true,
  black: null,
  red: null,
};

function format(value, decimals = 0) {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: false,
  }).replace('-', '−');
}

function reading(status, message, display = '—', value = null, unit = '', beep = false) {
  return { status, message, display, value, unit, beep };
}

export function nodeOf(terminal, resistorIsolated) {
  if (terminal === 'E') return 'B';
  if (resistorIsolated) return terminal;
  if (terminal === 'C') return 'A';
  if (terminal === 'D') return 'B';
  return terminal;
}

export function measureMultimeter(state) {
  const { mode, range, voltageRange = initialMultimeterState.voltageRange, sourceConnected, resistorIsolated, blackPlugged, redPlugged, black, red } = state;

  if (mode !== 'voltage' && sourceConnected) {
    return reading('blocked', 'Desconecte a fonte antes de medir resistência ou testar continuidade. O multímetro usa a própria bateria nesses modos.');
  }
  if (mode === 'resistance' && !resistorIsolated) {
    return reading('blocked', 'Isole o resistor para medir a peça sem influência de outros caminhos do circuito.');
  }
  if (!blackPlugged || !redPlugged) {
    return reading('waiting', 'Conecte o cabo preto ao borne COM e o vermelho ao borne VΩ.');
  }
  if (!black || !red) {
    return reading('waiting', 'Encoste as duas pontas nos terminais do circuito para obter uma leitura.');
  }

  const blackNode = nodeOf(black, resistorIsolated);
  const redNode = nodeOf(red, resistorIsolated);
  const sameNode = blackNode === redNode;
  const blackOnResistor = blackNode === 'C' || blackNode === 'D';
  const redOnResistor = redNode === 'C' || redNode === 'D';

  if (mode === 'voltage') {
    if (blackOnResistor !== redOnResistor) {
      return reading('waiting', 'O resistor isolado e os trilhos não têm referência elétrica em comum. Mova as duas pontas para o mesmo circuito.');
    }
    const value = sourceConnected
      ? (Number(redNode === 'A') - Number(blackNode === 'A')) * sourceVoltage
      : 0;
    const selectedRange = voltageRanges.find(option => option.value === voltageRange);
    if (Math.abs(value) > selectedRange.maximum) {
      return reading('out-of-range', 'OL indica que a tensão excede a faixa selecionada. Escolha uma faixa maior e repita a leitura.', 'OL');
    }
    let message = 'As pontas estão no mesmo nó elétrico. A diferença de potencial é zero.';
    if (value > 0) message = 'A ponta vermelha está no potencial mais alto. Para medir em paralelo, encoste uma ponta em cada lado da fonte ou da carga.';
    if (value < 0) message = 'A ponta vermelha está no potencial mais baixo. Ao inverter as pontas, o sinal da tensão muda.';
    if (value === 0 && !sameNode) message = 'A fonte não alimenta o trecho entre estas pontas. Neste circuito ideal, a leitura é zero.';
    return reading('measured', message, format(value, selectedRange.decimals), value, 'V');
  }

  const throughResistor = !resistorIsolated || (blackOnResistor && redOnResistor);
  const ohms = sameNode ? 0 : throughResistor ? resistorOhms : Infinity;
  if (ohms === Infinity) {
    return reading('open', 'OL indica circuito aberto neste teste. Não há caminho elétrico entre as pontas.', 'OL');
  }
  if (mode === 'continuity') {
    const beep = ohms < continuityThreshold;
    const message = beep
      ? 'As pontas compartilham um nó. A resistência está abaixo de 30 Ω e o multímetro indica bipe.'
      : 'Há caminho pelo resistor, mas 330 Ω está acima do limiar de 30 Ω deste multímetro. Sem bipe.';
    return reading('measured', message, format(ohms), ohms, 'Ω', beep);
  }

  const selectedRange = resistanceRanges.find(option => option.value === range);
  if (ohms > selectedRange.maximum) {
    return reading('out-of-range', 'OL também aparece quando a resistência excede a faixa selecionada. Troque para 2 kΩ e repita a leitura.', 'OL');
  }
  const message = sameNode
    ? 'As pontas compartilham um nó. A resistência de um fio ideal é zero.'
    : 'A leitura é de 330 Ω. As pontas estão em lados opostos do resistor isolado.';
  return reading('measured', message, format(ohms, selectedRange.decimals), ohms, 'Ω');
}
