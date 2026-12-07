import { activityGuides } from './activity-guides';
import './activity-guide.css';

const questionGuide = {
  goal: 'Escolha uma alternativa e entenda a justificativa.',
  steps: ['Leia a pergunta e preveja a resposta.', 'Marque uma das alternativas nesta página.', 'Use «Ver resposta» no rodapé para abrir a correção.'],
  observe: 'Se você errar, a próxima página compara a opção marcada com a correta.',
};
const answerGuide = {
  goal: 'Compare sua previsão com o raciocínio da solução.',
  steps: ['Confira a opção marcada e a resposta correta.', 'Leia a explicação e o cálculo, quando houver.', 'Use «Anterior» para tentar novamente ou avance pelo rodapé.'],
  observe: 'A justificativa explica o resultado; tente reproduzir o raciocínio.',
};
const solutionGuide = {
  goal: 'Relacione a montagem aos trechos do sketch completo.',
  steps: ['Siga cada fio da montagem até seu pino.', 'Leia as constantes, setup() e loop() no código comentado.', 'Volte ao desafio e compare sua solução com o exemplo.'],
  observe: 'A montagem e o código precisam usar os mesmos pinos e estados.',
};

const avrGuides = {
  bits: { goal: 'Veja quais bits uma máscara altera.', steps: ['Clique nos bits de «Antes» e «Máscara».', 'Compare substituir, ligar, limpar e inverter no seletor Operação.', 'Confira o byte «Depois» e a instrução C correspondente.'], observe: 'Uma máscara com zero preserva o bit em |=, &= ~ e ^=; a atribuição = substitui tudo.' },
  gpio: { goal: 'Separe direção, latch e nível físico.', steps: ['No PB2/D10, deixe DDRB2 = 1 e alterne PORTB2 para controlar o LED externo.', 'Mude DDRB2 para 0 e deixe o sinal externo «Solto». Compare PORTB2 = 0 e 1.', 'Selecione GND no sinal externo e teste também o bloqueio PUD.'], observe: 'Entrada sem pull-up pode flutuar; um botão para GND vence o pull-up fraco. Não ligue fontes opostas na montagem real.' },
  logic: { goal: 'Diferencie algum, todos e nenhum.', steps: ['Selecione dois bits na máscara e deixe apenas um deles alto no byte de entrada.', 'Compare as três condições do seletor.', 'Ligue o segundo bit selecionado e observe o resultado e a expressão C.'], observe: 'O resultado de & é um número; exigir todos HIGH requer compará-lo à máscara inteira.' },
  counter: { goal: 'Relacione os segundos ideais ao contador binário.', steps: ['Use «+1 s» para completar a primeira espera.', 'Reinicie e vá a 123 s para ler os oito estados.', 'Avance até 256 s e confira o retorno do byte a zero.'], observe: 'O modelo conta esperas ideais completas; não reproduz o tempo real das instruções.' },
  adc: { goal: 'Transforme tensão em uma leitura de dez bits.', steps: ['Use o controle de tensão para mover o potenciômetro.', 'Teste zero, metade e tensão máxima e compare a contagem do ADC.', 'Acompanhe a referência, o canal e a espera por ADSC no programa.'], observe: 'A conversão possui 1024 faixas e retorna 0 a 1023. Vref define o tamanho de cada faixa.' },
  pwm: { goal: 'Compare o valor de OCR0A à forma de onda.', steps: ['Escolha um valor intermediário para OCR0A.', 'Observe os tempos em HIGH e LOW no gráfico e o brilho ilustrado do LED externo.', 'Compare os extremos 0 e 255 com o comportamento intermediário.'], observe: 'Neste modo Fast PWM, OCR0A = 0 ainda produz um pulso estreito; OCR0A = 255 mantém HIGH.' },
  challenge: { goal: 'Configure três pinos e preserve o restante do byte.', steps: ['Anote os bytes do snapshot e identifique PB1, PB2 e PB3.', 'Altere os bits diretamente ou abra «Aplicar uma operação com máscara».', 'Use «Conferir configuração», leia os seis critérios e ajuste os erros.'], observe: 'Para acertar é preciso configurar direção e latch e manter todos os bits fora da máscara 0x0E.' },
};

export default function ActivityGuide({ slide }) {
  const guide = slide.kind === 'question' ? questionGuide : slide.kind === 'answer' ? answerGuide : slide.kind === 'challenge-solution' ? solutionGuide : ['avr-practice', 'avr-project'].includes(slide.kind) ? avrGuides[slide.mode] : activityGuides[slide.id];
  if (!guide) return null;
  return <details className="activity-guide">
    <summary><strong>Como usar esta atividade</strong><span>{guide.goal}</span></summary>
    <div className="activity-guide-body">
      <ol>{guide.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol>
      <p className="activity-guide-observe"><strong>O que observar:</strong> {guide.observe}</p>
    </div>
  </details>;
}
