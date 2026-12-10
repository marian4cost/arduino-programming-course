'use client';

import { useState } from 'react';
import { SketchPreview } from './sketch-code';

const cases = [
  { id: 'int', title: 'int · contagem', declaration: 'int contagem = 0;', change: 'contagem = contagem + 2;', answer: '2', options: ['0', '2', '0.2'], reason: 'A expressão lê 0, soma 2 e guarda o inteiro 2 em contagem.' },
  { id: 'float', title: 'float · medida decimal', declaration: 'float tempo = 0.5f;', change: 'tempo = tempo + 0.25f;', answer: '0.75', options: ['0.25', '0.75', '1'], reason: 'float aceita a parte decimal. Serial.println(tempo) mostra duas casas por padrão: 0.75.' },
  { id: 'bool', title: 'bool · dois estados', declaration: 'bool ligado = false;', change: 'ligado = true;', answer: '1', options: ['0', '1', 'true'], reason: 'O estado muda de false para true. O Monitor Serial imprime true como 1.' },
  { id: 'char', title: 'char · um caractere', declaration: "char modo = 'A';", change: "modo = 'B';", answer: 'B', options: ['A', 'B', '66'], reason: "As aspas simples indicam um caractere. Serial.println(modo) mostra B, não o código numérico da letra." },
  { id: 'const', title: 'const · valor fixo', declaration: 'const int limite = 3;', change: '// limite = 4; seria erro de compilação.', answer: '3', options: ['3', '4', 'erro no Monitor Serial'], reason: 'O código válido imprime 3. Se retirar // de limite = 4, o sketch deixa de compilar; a placa não chega a imprimir nada novo.' },
];

export default function TypeLab({ onComplete }) {
  const [index, setIndex] = useState(0);
  const [prediction, setPrediction] = useState('');
  const [checked, setChecked] = useState(false);
  const [visited, setVisited] = useState([]);
  const item = cases[index];
  const source = `${item.declaration}  // Declara a variável e seu valor inicial.\n\nvoid setup() {  // Executa uma vez ao ligar ou reiniciar.\n  Serial.begin(9600);  // Abre o Monitor Serial na mesma velocidade.\n  ${item.change}  // Atualiza o valor antes de imprimir; const permanece fixo.\n  Serial.println(${item.id === 'const' ? 'limite' : item.id === 'float' ? 'tempo' : item.id === 'bool' ? 'ligado' : item.id === 'char' ? 'modo' : 'contagem'});  // Envia o valor atual e termina a linha.\n}  // A demonstração termina após uma linha.\n\nvoid loop() {  // O Arduino continua chamando loop().\n}  // Não há nova impressão nesta função.`;
  function verify() {
    if (!prediction) return;
    setChecked(true);
    if (prediction === item.answer && !visited.includes(item.id)) {
      const next = [...visited, item.id];
      setVisited(next);
      if (next.length === cases.length) onComplete?.();
    }
  }
  return <article className="concept-lab">
    <div className="page-title"><h1>Laboratório de tipos de dados</h1><p>Escolha um tipo, leia a atribuição, preveja a linha do Monitor Serial e confira. Se errar, use a explicação para tentar novamente. Acerte os cinco casos para concluir.</p></div>
    <div className="actions concept-tabs" role="group" aria-label="Tipos de dados">{cases.map((entry, position) => <button key={entry.id} className={index === position ? 'primary' : 'secondary'} aria-pressed={index === position} onClick={() => { setIndex(position); setPrediction(''); setChecked(false); }}>{visited.includes(entry.id) ? '✓ ' : ''}{entry.title}</button>)}</div>
    <div className="workbench"><section className="card controls"><h2>Preveja antes de executar</h2><p>O que aparece após <code>setup()</code>? <strong>{visited.length} de {cases.length} tipos acertados.</strong></p><label>Saída prevista <select value={prediction} onChange={event => { setPrediction(event.target.value); setChecked(false); }}><option value="">Escolha uma resposta</option>{item.options.map(option => <option key={option}>{option}</option>)}</select></label><button className="primary" disabled={!prediction} onClick={verify}>Executar e conferir</button>{checked && <div className={`guided-feedback ${prediction === item.answer ? 'is-success' : 'is-error'}`} role="status"><strong>{prediction === item.answer ? 'Você acertou.' : `Você previu ${prediction}; a saída é ${item.answer}.`}</strong><p>{item.reason}</p>{prediction !== item.answer && <p>Volte ao código, acompanhe a atribuição antes de <code>Serial.println()</code> e faça outra previsão.</p>}<div className="guided-console"><strong>Monitor Serial · 9600 baud</strong><code>{item.answer}</code></div></div>}</section><SketchPreview file={`tipo_${item.id}.ino`} source={source} caption="Sketch completo deste caso. A linha de atribuição muda o valor antes da chamada a Serial.println()." /></div>
  </article>;
}
