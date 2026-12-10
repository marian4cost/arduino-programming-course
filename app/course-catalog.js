import { guidedVectors, legacyChapters } from './slides';
import { electronicsCourseContent } from './electronics-course-content';
import { avrCourseContent, avrEnding } from './avr-course-content';
import { stageMinutes } from './challenge/stages';

const chapter = Object.fromEntries(legacyChapters.map(item => [item.id, item]));

function createCourse(config, content, ending) {
  const modules = content.map(module => ({
    ...module,
    chapters: module.chapters.map(chapter => ({ ...chapter, slides: chapter.slides.filter(slide => slide.kind !== 'answer') })),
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
    id: 'a-primeiros-passos', title: 'Primeiros passos com Arduino', minutes: 65,
    lead: 'Entenda o sketch, acenda e pisque um LED externo; depois observe mensagens e compare placas.',
    topics: ['setup() e loop()', 'HIGH, LOW e primeiro LED', 'Monitor Serial', 'Comparação entre placas'],
    chapters: [
      { ...chapter.basics, slides: chapter.basics.slides.filter(slide => slide.id !== 'comparacao-de-placas') },
      chapter.blink,
      { title: 'Outras placas para conhecer', slides: chapter.basics.slides.filter(slide => slide.id === 'comparacao-de-placas') },
      chapter.serial,
    ],
  },
  {
    id: 'a-programacao', title: 'Valores, leitura e lógica', minutes: 75,
    lead: 'Teste variáveis, leia A0 e acompanhe cada decisão e repetição antes de montar um circuito mais completo.',
    topics: ['Variáveis e tipos', 'Leitura analógica', 'if, else if e else', 'for e while'],
    chapters: [
      chapter.variables,
      chapter.analog,
      { title: 'Decisões com valores', slides: [
        { id: 'decisoes-teoria', kind: 'theory', title: 'Como uma condição escolhe um caminho', lead: 'Uma expressão como largura < 4 produz verdadeiro ou falso. if testa primeiro; else if só é avaliado se o teste anterior falhar; else executa quando todos falham.', details: [
          ['Ordem dos testes', 'Com largura 3, 3 < 4 é verdadeiro: executa if e ignora as demais opções. Com largura 4, o primeiro teste falha e 4 < 8 leva ao else if.'],
          ['Fronteira e operadores', 'O símbolo < exclui o limite: 4 não é menor que 4. Use == para comparar igualdade; = serve para atribuir um novo valor.'],
          ['Um ramo por vez', 'A estrutura if / else if / else evita executar dois ramos da mesma decisão. Se nada for verdadeiro, o bloco else trata o caso restante.'],
        ], everyday: 'Ao escolher uma caixa para envio, tente primeiro a menor; se não couber, a média; caso contrário, a grande.' },
        { id: 'decisoes-programacao', kind: 'logic', title: 'Decisões com if, else if e else' },
      ] },
      chapter.loops,
    ],
  },
  {
    id: 'a-entradas-saidas', title: 'Entradas e saídas na placa', minutes: 45,
    lead: 'Aplique a lógica já estudada ao LED, ao botão e ao controle de brilho.',
    topics: ['Botão e INPUT_PULLUP', 'Condições com A0', 'PWM'],
    chapters: [
      { title: 'Entrada digital e pull-up', slides: chapter.button.slides.filter(slide => ['button', 'button-pratica'].includes(slide.id)) },
      { title: 'Condição aplicada à leitura de A0', slides: chapter.button.slides.filter(slide => ['condicoes', 'condicoes-pratica'].includes(slide.id) || slide.kind === 'question') },
      { ...chapter.pwm, slides: [
        ...chapter.pwm.slides.filter(slide => slide.id !== 'pwm-pratica' && slide.kind !== 'question'),
        { id: 'pwm-previsao', kind: 'pwm-study', title: 'Preveja a saída PWM e compare os pulsos' },
        ...chapter.pwm.slides.filter(slide => slide.id === 'pwm-pratica' || slide.kind === 'question'),
      ] },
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
