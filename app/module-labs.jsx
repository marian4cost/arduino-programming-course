import { useId, useState } from 'react';
import { SketchPreview } from './sketch-code';

export function LogicLab() {
  const [value, setValue] = useState(3);
  const first = value < 4;
  const second = value < 8;
  const selected = first ? 'Pequena' : second ? 'Média' : 'Grande';
  return <article>
    <div className="page-title"><h1>Decisões com if, else if e else</h1><p>Uma caixa pode ser pequena, média ou grande. O programa testa as regras em ordem e usa a primeira que for verdadeira.</p></div>
    <div className="workbench">
      <section className="card">
        <div className="card-head"><h2>Preveja antes de testar</h2></div>
        <div className="controls">
          <div className="actions" role="group" aria-label="Tamanho da caixa">
            {[3, 4, 7, 8].map(size => <button key={size} className={size === value ? 'primary' : 'secondary'} aria-pressed={size === value} onClick={() => setValue(size)}>{size} cm</button>)}
          </div>
          <dl className="measurements">
            <div><dt>if · menor que 4?</dt><dd>{first ? 'Sim' : 'Não'}</dd></div>
            <div><dt>else if · menor que 8?</dt><dd>{first ? 'Ignorado' : second ? 'Sim' : 'Não'}</dd></div>
            <div><dt>Caixa</dt><dd>{selected}</dd></div>
          </dl>
          <p>Compare 3 com 4 e 7 com 8. Por que o programa muda de ramo exatamente no limite?</p>
        </div>
      </section>
      <SketchPreview file="condicao.ino" source={`const int largura = ${value};  // Largura da caixa em centímetros.
void setup() {  // Executa uma vez ao ligar a placa.
  Serial.begin(9600);  // Abre a comunicação com o computador.
  int faixa = 0;  // Guarda a categoria escolhida.
  if (largura < 4) {  // Primeiro teste.
    faixa = 1;  // Pequena.
  } else if (largura < 8) {  // Só testa se o primeiro falhar.
    faixa = 2;  // Média.
  } else {  // Os dois testes falharam.
    faixa = 3;  // Grande.
  }  // Apenas um ramo altera faixa.
  Serial.println(faixa);  // Mostra 1, 2 ou 3 no Monitor Serial.
}  // Termina a configuração e a classificação inicial.
void loop() {  // A placa repete esta função.
  // A classificação deste exemplo ocorre apenas uma vez em setup().
}  // Termina uma repetição sem novas ações.`} caption="Sketch completo. Depois, a leitura de A0 ocupará o lugar da largura na prática de condicionais." />
    </div>
  </article>;
}

const examples = {
  divider: {
    lead: 'Dois resistores em série permitem obter uma tensão intermediária. A saída é a tensão no ponto entre eles, medida em relação ao GND.',
    path: '5 V → R1 (10 kΩ) → ponto de leitura → R2 → GND',
    formula: 'Vsaída = 5 V × R2 ÷ (10 kΩ + R2)',
    task: 'Comece com R2 em 10 kΩ. Preveja o que acontece com a tensão ao aumentar R2. Um LDR pode ocupar essa posição para que a saída varie com a luz.',
    note: 'A conta assume que a entrada que mede a tensão quase não retira corrente do divisor. Um divisor é útil para medir sinais e não serve para alimentar um motor.',
    label: 'Resistência de R2',
  },
  rc: {
    lead: 'Ao ligar a fonte, a tensão no capacitor sobe gradualmente. O resistor limita a corrente de carga e define quanto tempo a tensão leva para mudar.',
    path: '5 V → resistor (10 kΩ) → capacitor (100 µF) → GND',
    formula: 'τ = R × C = 1 s',
    task: 'Mova o tempo de 0 a 5 s. Em 1 s, a tensão chega a cerca de 63% de 5 V. Em 5 s, fica próxima da tensão da fonte.',
    note: 'Esse comportamento ajuda a suavizar mudanças rápidas em um sinal. Verifique o valor, a tensão nominal e a polaridade antes de usar um capacitor eletrolítico.',
    label: 'Tempo após ligar a fonte',
  },
  motor: {
    lead: 'Um GPIO envia o comando. A corrente do motor vem de uma fonte dimensionada para a carga.',
    path: 'GPIO → circuito de comando do transistor',
    formula: '+ da fonte → motor DC → transistor → GND comum',
    task: 'Em um acionamento unidirecional com chave no lado do GND, ligue o diodo em paralelo com o motor, com cátodo no positivo da fonte e ânodo no lado do transistor. Ao desligar, ele dá um caminho para a corrente da bobina.',
    note: 'Exemplo: uma ventoinha ligada por temperatura. Confira a tensão de comando, a corrente de partida do motor e as especificações do transistor ou módulo. Use uma ponte H se precisar inverter o sentido.',
  },
};

export function ElectronicsDepth({ title, example }) {
  const id = useId();
  const details = examples[example];
  const isDivider = example === 'divider';
  const [value, setValue] = useState(isDivider ? 10 : 1);
  const voltage = isDivider ? 5 * value / (10 + value) : 5 * (1 - Math.exp(-value));
  const result = voltage.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return <article>
    <div className="page-title"><h1>{title}</h1><p>{details.lead}</p></div>
    <div className="workbench">
      <section className="card">
        <div className="card-head"><h2>Conexões e grandezas</h2></div>
        <div className="controls depth-path">
          <p>{details.path}</p>
          <p>{details.formula}</p>
          {details.label && <>
            <div className="control-label"><label htmlFor={id}>{details.label}</label><output>{value} {isDivider ? 'kΩ' : 's'}</output></div>
            <input id={id} type="range" min={isDivider ? 1 : 0} max={isDivider ? 20 : 5} value={value}
              style={{ '--fill': `${isDivider ? (value - 1) / 19 * 100 : value / 5 * 100}%` }} onChange={event => setValue(Number(event.target.value))} />
            <div className="control-label"><label htmlFor={id + '-v'}>Tensão estimada</label><output>{result} V</output></div>
            <meter id={id + '-v'} min="0" max="5" value={voltage} />
          </>}
        </div>
      </section>
      <section className="card">
        <div className="card-head"><h2>O que observar</h2></div>
        <div className="controls"><p>{details.task}</p><p>{details.note}</p></div>
      </section>
    </div>
  </article>;
}
