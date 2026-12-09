'use client';

import activities from './activities.json';

export default function StudyGuide({ slide, module, completed, feedback, onComplete }) {
  const activity = activities[slide.id];
  const text = slide.lead ?? (slide.kind === 'question' ? slide.question?.prompt : slide.kind === 'answer' ? 'Confira a justificativa e compare com a sua resposta.' : 'Explore os controles e explique o que mudou no circuito ou no código.');
  return <aside className="study-guide"><div className="study-guide-scroll"><p className="module-label">{module?.title ?? 'Projeto final'}</p><h1>{slide.title}</h1><p>{activity?.concept ?? text}</p>
    <section className="study-mission"><h2>Missão desta etapa</h2><ul>{(activity?.mission ?? (slide.kind === 'question' ? ['Escolha a alternativa e confira o diagnóstico'] : ['Leia a explicação', 'Explore o exemplo ou a bancada', 'Registre a conclusão'])).map((item, index) => <li key={item}><span aria-hidden="true">{feedback?.checks?.[index] || completed ? '✓' : '○'}</span>{item}</li>)}</ul></section>
    <details className="study-hints"><summary>Dica 1 · conceito</summary><p>{activity?.hints?.[0] ?? 'Compare o comportamento observado com o exemplo e identifique as entradas e saídas.'}</p></details><details className="study-hints"><summary>Dica 2 · como testar</summary><p>{activity?.hints?.[1] ?? 'Mude uma variável por vez e observe a resposta da bancada ou a justificativa da questão.'}</p></details><details className="study-hints"><summary>Ver solução comentada</summary><p>{activity?.hints?.[2] ?? 'Abra a resposta ou o exemplo completo da etapa e explique por que cada escolha funciona.'}</p></details>
    {completed && <p className="study-completed">✓ Etapa concluída neste navegador</p>}
    {!activity && slide.kind !== 'question' && !completed && <button className="secondary" onClick={onComplete}>Registrar conclusão da etapa</button>}
  </div></aside>;
}
