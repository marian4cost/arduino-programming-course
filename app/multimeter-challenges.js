import { initialMultimeterState, multimeterModes, nodeOf, resistanceRanges, voltageRanges } from './multimeter-model.js';

const modeFeedback = {
  voltage: 'Tensão CC mede a diferença de potencial entre dois pontos.',
  resistance: 'Em resistência, o multímetro usa a própria bateria para medir a peça isolada.',
  continuity: 'Continuidade identifica caminhos de baixa resistência, como um fio que conduz.',
};

const rangesByMode = { voltage: voltageRanges, resistance: resistanceRanges };

const preparationLabels = {
  sourceConnected: ['Fonte desconectada', 'Fonte conectada'],
  resistorIsolated: ['Resistor no circuito', 'Resistor isolado'],
};

function rangeLabel(mode, value) {
  if (mode === 'continuity') return 'Sem faixa ajustável';
  return rangesByMode[mode]?.find(option => option.value === value)?.label ?? 'Faixa indefinida';
}

function hasProbePair({ black, red }, first, second) {
  return (black === first && red === second) || (black === second && red === first);
}

const isolatedResistor = {
  mode: 'resistance',
  preparation: { sourceConnected: false, resistorIsolated: true },
  preparationFeedback: 'Com a fonte desconectada e o resistor isolado, a medição considera apenas a peça.',
  probes: state => hasProbePair(state, 'C', 'D'),
  probesExpected: 'Uma ponta em C e outra em D',
  probesFeedback: 'C e D são as pernas do resistor. A leitura em Ω é a mesma com as pontas invertidas.',
};

export const multimeterChallenges = [
  {
    id: 'tensao-positiva',
    title: 'Medir +5 V',
    prompt: 'Meça +5 V entre os trilhos da fonte. Use a menor faixa que comporte a tensão.',
    mode: 'voltage',
    range: 20,
    rangeFeedback: 'A faixa de 20 V é a menor que comporta 5 V e dá mais resolução que a de 200 V.',
    preparation: { sourceConnected: true },
    preparationFeedback: 'A fonte conectada cria a diferença de potencial entre os trilhos.',
    probes: ({ black, red, resistorIsolated }) => nodeOf(red, resistorIsolated) === 'A' && nodeOf(black, resistorIsolated) === 'B',
    probesExpected: 'Vermelha em A e preta em B, ou em nós equivalentes',
    probesFeedback: 'O sinal é positivo quando a ponta vermelha está no potencial mais alto que a preta.',
  },
  {
    ...isolatedResistor,
    id: 'resistor-330',
    title: 'Medir 330 Ω',
    prompt: 'Meça o valor do resistor de 330 Ω sozinho. Escolha uma faixa que comporte esse valor.',
    range: 2000,
    rangeFeedback: 'A faixa de 2 kΩ comporta 330 Ω. A de 200 Ω tem limite de 199,9 Ω.',
  },
  {
    id: 'continuidade-fio',
    title: 'Testar o fio B–E',
    prompt: 'Verifique se o fio entre B e E conduz. Faça o multímetro indicar o bipe de continuidade.',
    mode: 'continuity',
    range: null,
    rangeFeedback: 'Continuidade tem um limiar fixo de 30 Ω nesta bancada e nenhuma faixa ajustável.',
    preparation: { sourceConnected: false },
    preparationFeedback: 'O multímetro usa a própria bateria para verificar a continuidade com a fonte desconectada.',
    probes: state => hasProbePair(state, 'B', 'E'),
    probesExpected: 'Uma ponta em B e outra em E',
    probesFeedback: 'B e E são as extremidades do fio. O bipe independe da cor das pontas em cada extremidade.',
  },
  {
    ...isolatedResistor,
    id: 'ol-fora-da-faixa',
    title: 'Investigar OL',
    prompt: 'Faça o visor indicar OL por limite de escala ao testar o resistor de 330 Ω. Mantenha um caminho elétrico entre as pontas.',
    range: 200,
    rangeFeedback: 'Como 330 Ω ultrapassa o limite de 199,9 Ω da faixa de 200 Ω, o visor indica OL mesmo com um caminho pelo resistor.',
  },
];

export function evaluateMultimeterChallenge(challengeId, state) {
  const challenge = multimeterChallenges.find(({ id }) => id === challengeId);
  if (!challenge) return null;

  const modeCorrect = state.mode === challenge.mode;
  const currentRange = state.mode === 'voltage'
    ? state.voltageRange ?? initialMultimeterState.voltageRange
    : state.range;
  const preparation = Object.entries(challenge.preparation);
  const criteria = [
    {
      id: 'mode', label: 'Função', passed: modeCorrect,
      selected: multimeterModes.find(({ id }) => id === state.mode).label,
      expected: multimeterModes.find(({ id }) => id === challenge.mode).label,
      feedback: modeFeedback[challenge.mode],
    },
    {
      id: 'range', label: 'Escala', passed: modeCorrect && (challenge.range === null || currentRange === challenge.range),
      selected: rangeLabel(state.mode, currentRange),
      expected: rangeLabel(challenge.mode, challenge.range),
      feedback: challenge.rangeFeedback,
    },
    {
      id: 'preparation', label: 'Preparação', passed: preparation.every(([key, value]) => state[key] === value),
      selected: preparation.map(([key]) => preparationLabels[key][Number(state[key])]).join(' · '),
      expected: preparation.map(([key, value]) => preparationLabels[key][Number(value)]).join(' · '),
      feedback: challenge.preparationFeedback,
    },
    {
      id: 'jacks', label: 'Bornes', passed: state.blackPlugged && state.redPlugged,
      selected: `${state.blackPlugged ? 'Preto em COM' : 'Preto desconectado'} · ${state.redPlugged ? 'Vermelho em VΩ' : 'Vermelho desconectado'}`,
      expected: 'Preto em COM · Vermelho em VΩ',
      feedback: 'COM é o borne comum. VΩ recebe o cabo vermelho nestas medições.',
    },
    {
      id: 'probes', label: 'Pontas de prova', passed: challenge.probes(state),
      selected: `Vermelha ${state.red ? `em ${state.red}` : 'solta'} · Preta ${state.black ? `em ${state.black}` : 'solta'}`,
      expected: challenge.probesExpected,
      feedback: challenge.probesFeedback,
    },
  ];

  return { passed: criteria.every(criterion => criterion.passed), criteria };
}
