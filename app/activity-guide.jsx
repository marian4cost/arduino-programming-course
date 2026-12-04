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

export default function ActivityGuide({ slide }) {
  const guide = slide.kind === 'question' ? questionGuide : slide.kind === 'answer' ? answerGuide : slide.kind === 'challenge-solution' ? solutionGuide : activityGuides[slide.id];
  if (!guide) return null;
  return <details className="activity-guide">
    <summary><strong>Como usar esta atividade</strong><span>{guide.goal}</span></summary>
    <div className="activity-guide-body">
      <ol>{guide.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol>
      <p className="activity-guide-observe"><strong>O que observar:</strong> {guide.observe}</p>
    </div>
  </details>;
}
