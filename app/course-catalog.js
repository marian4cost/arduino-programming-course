import { guidedVectors, legacyChapters } from './slides';
import { electronicsCourseContent } from './electronics-course-content';
import { avrCourseContent, avrEnding } from './avr-course-content';
import { uartCourseContent, uartEnding } from './uart-course-content';
import { stageMinutes } from './challenge/stages';

const chapter = Object.fromEntries(legacyChapters.map(item => [item.id, item]));
const getSlide = (topic, id) => chapter[topic].slides.find(slide => slide.id === id);

function createCourse(config, content, ending) {
  const modules = content.map(module => ({
    ...module,
    intro: { id: module.id, kind: 'module', title: module.title },
  }));
  const finalSlides = [...ending, { id: 'encerramento', kind: 'closing', title: 'Obrigada pela atenção' }];
  return {
    ...config, modules, finalSlides,
    classMinutes: modules.reduce((total, module) => total + module.minutes, 0) + config.projectMinutes + 10,
    slides: [
      { id: 'inicio', kind: 'cover', title: config.title },
      { id: 'sumario', kind: 'summary', title: 'Sumário do minicurso' },
      ...modules.flatMap(module => [module.intro, ...module.chapters.flatMap(item => item.slides)]),
      ...finalSlides,
    ],
  };
}

const arduinoModules = [
  {
    id: 'a-primeiros-passos', title: 'Primeiros passos com Arduino', minutes: 45,
    lead: 'Conheça a placa e acompanhe as primeiras mensagens do seu sketch.',
    topics: ['Uno e comparação entre placas', 'setup(), loop() e pinos digitais', 'Monitor Serial'],
    chapters: [chapter.basics, chapter.serial],
  },
  {
    id: 'a-programacao', title: 'Programação essencial', minutes: 55,
    lead: 'Guarde valores, faça comparações e repita instruções com exemplos pequenos.',
    topics: ['Variáveis e tipos', 'if, else if e else', 'for e while'],
    chapters: [
      chapter.variables,
      { title: 'Decisões com valores', slides: [{ id: 'decisoes-programacao', kind: 'logic', title: 'Decisões com if, else if e else' }] },
      chapter.loops,
    ],
  },
  {
    id: 'a-entradas-saidas', title: 'Circuitos e programação', minutes: 85,
    lead: 'Monte e teste entradas e saídas no circuito e no código completo.',
    topics: ['Protoboard e resistor do LED', 'Botão e INPUT_PULLUP', 'Leitura analógica e PWM', 'Luminária com LDR'],
    chapters: [
      { title: 'Montagem básica', slides: [getSlide('electronics', 'protoboard-pratica')] },
      chapter.blink, chapter.analog, chapter.button,
      { title: 'Da condição à luminária', slides: [{ id: 'arduino-ldr-pratica', kind: 'electronics-arduino', title: 'Luminária automática com LDR', example: 'ldr' }] },
      chapter.pwm,
    ],
  },
  {
    id: 'a-vetores', title: 'Vetores e integração', minutes: 50,
    lead: 'Use índices para escolher os LEDs e prepare a integração do projeto final.',
    topics: ['Índices e valores', 'for e sizeof', 'Sequência de LEDs', 'Inverter e testar a ordem'],
    chapters: [
      { ...chapter.arrays, slides: chapter.arrays.slides.filter(slide => slide.id !== 'calibracao-media-movel') },
      { title: 'Escolha a ordem', slides: [guidedVectors] },
    ],
  },
];

export const electronicsQuestions = electronicsQuestionList();

const electronicsModules = electronicsCourseContent.map((module, index) => ({
  ...module,
  chapters: [
    { title: module.title, slides: module.slides.map(slide => ({ ...slide, kind: slide.kind ?? 'theory' })) },
    { title: 'Confira a compreensão', slides: [
      { id: `e-questao-${index + 1}`, kind: 'question', title: 'Questão do módulo', questionId: `e-questao-${index + 1}`, question: electronicsQuestions[index] },
      { id: `e-questao-${index + 1}-resposta`, kind: 'answer', title: 'Resposta comentada', questionId: `e-questao-${index + 1}`, question: electronicsQuestions[index] },
    ] },
  ],
}));

function question(prompt, correct, options, title, steps) {
  return { prompt, correct, options, walkthrough: { title, steps } };
}

function electronicsQuestionList() {
  return [
    question('Como medir a tensão sobre um resistor?', 0, [
      ['Em paralelo com o resistor', 'A tensão é a diferença entre as duas pontas.'],
      ['Interrompendo o fio e inserindo o multímetro', 'Essa montagem é usada para medir corrente em série.'],
      ['Com a escala de continuidade e a fonte ligada', 'A continuidade é conferida com o circuito desenergizado.'],
    ], 'Escolha a grandeza e os dois pontos', ['Selecione tensão contínua e conecte as pontas aos terminais corretos do multímetro.', 'Encoste as pontas nos dois lados do resistor e leia a diferença de potencial.']),
    question('Com 5 V, LED de 2 V e resistor de 330 Ω, qual é a corrente aproximada?', 1, [
      ['15 mA', 'Esse cálculo usa os 5 V inteiros sobre o resistor e deixa de considerar a queda no LED.'],
      ['9,1 mA', 'O resistor recebe aproximadamente 3 V. A corrente é 3 ÷ 330 A.'],
      ['330 mA', '330 é a resistência em ohms. A corrente depende também da tensão sobre o resistor.'],
    ], 'Separe as quedas de tensão', ['A fonte oferece 5 V e o LED usa aproximadamente 2 V.', 'Sobram 3 V sobre o resistor. 3 / 330 = 0,0091 A, ou 9,1 mA.']),
    question('Num circuito RC com 10 kΩ e 100 µF, o que ocorre após 1 s de carga a partir de 0 V?', 2, [
      ['O capacitor já está exatamente na tensão da fonte', 'A carga é gradual: depois de uma constante de tempo ainda falta cerca de 37% da variação.'],
      ['O capacitor permanece em 0 V até completar 5 s', 'A tensão começa a mudar assim que o circuito recebe alimentação.'],
      ['A tensão chega a cerca de 63% do valor final', 'R × C = 10.000 × 0,0001 = 1 s: passou uma constante de tempo.'],
    ], 'Calcule e interprete a constante de tempo', ['Converta 10 kΩ para 10.000 Ω e 100 µF para 0,0001 F. O produto é 1 s.', 'Na carga ideal, depois de uma constante de tempo a tensão alcança aproximadamente 63% do valor final: cerca de 3,16 V para uma fonte de 5 V.']),
    question('O que acontece quando aumentamos a janela de uma média móvel?', 0, [
      ['A saída tende a oscilar menos e reage mais devagar', 'A média inclui mais amostras anteriores.'],
      ['O ADC ganha mais bits físicos', 'O processamento não muda a resolução física do conversor.'],
      ['A tensão de alimentação aumenta', 'O filtro é um cálculo no programa.'],
    ], 'Compare um degrau nas duas curvas', ['A leitura bruta muda primeiro.', 'As amostras antigas vão sendo substituídas, e a curva filtrada chega ao novo valor gradualmente.']),
  ];
}

export const courseCatalog = {
  uart: createCourse({
    id: 'uart', title: 'Construindo bibliotecas: UART', subtitle: 'Do Serial aos registradores e à sua biblioteca em C',
    projectMinutes: 60, challengeLabel: 'Use uma biblioteca própria para receber comandos e controlar um LED externo.',
  }, uartCourseContent.map(module => ({ ...module, chapters: [{ title: module.title, slides: module.slides }] })), uartEnding),
  avr: createCourse({
    id: 'avr', title: 'Arduino por dentro: C e registradores', subtitle: 'Do sketch ao controle de cada bit no ATmega328P',
    projectMinutes: 30, challengeLabel: 'Configure três pinos, justifique as máscaras e preserve os demais bits.',
  }, avrCourseContent.map(module => ({ ...module, chapters: [{ title: module.title, slides: module.slides }] })), avrEnding),
  arduino: createCourse({
    id: 'arduino', title: 'Programação para Arduino', subtitle: 'Do primeiro sketch ao painel de LEDs',
    projectMinutes: stageMinutes, challengeLabel: 'Monte e teste o LED, as entradas e a integração com vetores e PWM.',
  }, arduinoModules, [
    { id: 'desafio-final', kind: 'challenge', title: 'Desafio final' },
    { id: 'desafio-final-solucao', kind: 'challenge-solution', title: 'Solução do desafio final' },
    { id: 'materiais', kind: 'materials', title: 'Materiais da aula' },
  ]),
  eletronica: createCourse({
    id: 'eletronica', title: 'Eletrônica na prática', subtitle: 'Das grandezas elétricas ao diagnóstico de circuitos',
    projectMinutes: 20, challengeLabel: 'Dimensione um indicador de LED e justifique as escolhas dos componentes.',
  }, electronicsModules, [{ id: 'e-projeto', kind: 'electronics-project', title: 'Projeto final de eletrônica' }]),
};
