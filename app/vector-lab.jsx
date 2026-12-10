'use client';

import { useState } from 'react';
import { SketchPreview } from './sketch-code';

const leds = [8, 9, 10];
const source = `const int leds[] = {8, 9, 10};  // Guarda os pinos D8, D9 e D10 nessa ordem.\nconst int quantidade = 3;  // Há três posições válidas: 0, 1 e 2.\n\nvoid setup() {  // Executa uma vez ao iniciar a placa.\n  for (int i = 0; i < quantidade; i++) {  // Visita cada índice válido.\n    pinMode(leds[i], OUTPUT);  // Configura o pino guardado na posição i.\n  }  // Termina a configuração dos três LEDs.\n}  // A configuração inicial terminou.\n\nvoid loop() {  // Repete a sequência de LEDs externos.\n  for (int i = 0; i < quantidade; i++) {  // Recomeça pela posição zero.\n    digitalWrite(leds[i], HIGH);  // Acende o LED da posição atual.\n    delay(300);  // Mantém esse LED aceso por 300 ms.\n    digitalWrite(leds[i], LOW);  // Apaga o mesmo LED antes de avançar.\n  }  // Depois do índice 2, o laço termina.\n}  // loop() começa outra sequência.`;

export default function VectorLab({ onComplete }) {
  const [index, setIndex] = useState(0);
  const [prediction, setPrediction] = useState('');
  const [checked, setChecked] = useState(false);
  const [visited, setVisited] = useState([]);
  const [step, setStep] = useState(-1);
  const answer = index < leds.length ? `D${leds[index]}` : 'fora do vetor';
  function verify() {
    if (!prediction) return;
    setChecked(true);
    if (prediction === answer && !visited.includes(index)) {
      const next = [...visited, index];
      setVisited(next);
      if (next.length === 4) onComplete?.();
    }
  }
  return <article className="concept-lab">
    <div className="page-title"><h1>Índice é posição; valor é pino</h1><p>Antes de usar <code>sizeof</code>, treine a escolha de uma posição em <code>leds[] = {'{8, 9, 10}'}</code>. O primeiro índice é zero.</p></div>
    <div className="workbench"><section className="card controls"><h2>1. Qual pino foi escolhido?</h2><div className="actions">{[0, 1, 2, 3].map(value => <button key={value} className={index === value ? 'primary' : 'secondary'} onClick={() => { setIndex(value); setPrediction(''); setChecked(false); }}>leds[{value}]</button>)}</div><label>Previsão <select value={prediction} onChange={event => { setPrediction(event.target.value); setChecked(false); }}><option value="">Escolha</option>{['D8', 'D9', 'D10', 'fora do vetor'].map(value => <option key={value}>{value}</option>)}</select></label><button className="primary" disabled={!prediction} onClick={verify}>Conferir índice</button>{checked && <p className={`guided-feedback ${prediction === answer ? 'is-success' : 'is-error'}`} role="status">{prediction === answer ? 'Correto.' : `Você escolheu ${prediction}; o resultado é ${answer}.`} {index === 3 ? 'O índice 3 não existe neste vetor: acessá-lo em C++ tem comportamento indefinido. O for para antes dele.' : `A posição ${index} guarda o número ${leds[index]}, que representa o pino D${leds[index]}.`}{prediction !== answer && ' Releia as posições 0, 1 e 2 e tente outra vez.'}</p>}<h2>2. Percorra com for</h2><p>Pressione “Próxima volta” e acompanhe o índice e o LED. Quando <code>i = 3</code>, o teste <code>i &lt; 3</code> falha.</p><button className="secondary" onClick={() => setStep(value => (value + 1) % 4)}>Próxima volta</button><output className="vector-step" aria-live="polite">{step < 0 ? 'Clique para iniciar em i = 0.' : step < 3 ? `i = ${step} · ${step} < 3 é verdadeiro · LED D${leds[step]}` : 'i = 3 · 3 < 3 é falso · nenhum acesso a leds[3]'}</output><p>{visited.length} de 4 índices acertados.</p></section><SketchPreview file="vetor_primeiros_passos.ino" source={source} caption="Sketch completo: a constante quantidade permite percorrer três LEDs. A próxima lição mostra como calcular essa quantidade com sizeof." /></div>
  </article>;
}
