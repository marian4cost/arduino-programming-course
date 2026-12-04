import { useId } from 'react';
import SketchCode from '../sketch-code';
import CircuitBoard from './circuit-board';
import { parts } from './circuit';
import { solutionSketch, solutionWires } from './solution';

const assembled = Object.fromEntries(Object.entries(parts).map(([id, part]) => [id, part.position]));

export default function ChallengeSolution() {
  const panelId = useId();

  return <article className="challenge solution-slide">
    <div className="page-title">
      <h1>Solução do desafio final</h1>
      <p>Confira a integração da terceira etapa. O ramo de D9 e as entradas D2 e A0 das duas primeiras etapas agora trabalham com o LED verde em D10.</p>
    </div>
    <div className="solution-layout">
      <section className="card solution-circuit" aria-labelledby={panelId + '-wiring'}>
        <div className="card-head">
          <h2 id={panelId + '-wiring'}>Montagem do circuito</h2>
          <span className="board-name">Arduino Uno</span>
        </div>
        <CircuitBoard placed={assembled} wires={solutionWires} />
        <ul className="solution-wiring">
          <li><strong>LEDs.</strong> Ligue D9 ao ânodo (+) amarelo e D10 ao ânodo (+) verde. Use um resistor de 220 Ω em série em cada ramo.</li>
          <li><strong>Potenciômetro.</strong> Ligue o terminal central a A0, o extremo 1 a 5 V e o extremo 2 ao GND.</li>
          <li><strong>Botão e GND comum.</strong> Ligue o terminal 1 do botão a D2. Ligue o terminal 2 e os dois cátodos (−) ao mesmo GND do Uno.</li>
        </ul>
      </section>
      <SketchCode file="solucao_desafio.ino" source={solutionSketch} />
    </div>
    <section className="card answer-walkthrough solution-walkthrough">
      <h2>Como o programa funciona</h2>
      <ol>
        <li><strong>Configure os pinos.</strong> O vetor guarda D9 e D10 nessa ordem. A divisão com <code>sizeof</code> encontra os dois elementos. Em <code>setup()</code>, o <code>for</code> usa os índices 0 e 1 para configurar as saídas e o Monitor Serial inicia a 9600 baud.</li>
        <li><strong>Leia o botão.</strong> Com <code>INPUT_PULLUP</code>, D2 lê <code>HIGH</code> quando o botão está solto. Nesse caso, o código apaga o LED da etapa e encerra a rodada com <code>return</code>. Ao apertar, D2 se conecta ao GND e lê <code>LOW</code>. A sequência começa pelo D9.</li>
        <li><strong>Converta a leitura em brilho.</strong> <code>analogRead(A0)</code> mede de 0 a 1023. <code>map()</code> converte a leitura em um valor de 0 a 255 para <code>analogWrite()</code>. Por exemplo, 512 vira 127. No mínimo, ambos ficam apagados. No máximo, o LED selecionado recebe PWM 255.</li>
        <li><strong>Alterne os LEDs e confira o Serial.</strong> O <code>for</code> visita D9 e depois D10. Em cada etapa de cerca de 300 ms, o <code>while</code> relê o botão e o potenciômetro a cada pausa de 20 ms. O LED apaga antes da próxima etapa. O Monitor Serial mostra uma amostra no início de cada etapa, como <code>A0: 512 | Pino ativo: D9</code>. Se o PWM for zero ou o botão estiver solto, a amostra indica <code>nenhum</code>.</li>
      </ol>
    </section>
  </article>;
}
