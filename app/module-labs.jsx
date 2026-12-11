import { useId, useState } from 'react';
import { SketchPreview } from './sketch-code';
import { CircuitSchematic, RCGraph } from './electronics-visuals';

export function LogicLab({ onComplete }) {
  const [value, setValue] = useState(3);
  const [prediction, setPrediction] = useState('');
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState([]);
  const first = value < 4;
  const second = value < 8;
  const selected = first ? 'Pequena' : second ? 'Média' : 'Grande';
  const branch = first ? 'if' : second ? 'else if' : 'else';
  function verify() {
    setChecked(true);
    if (prediction !== branch || solved.includes(value)) return;
    const next = [...solved, value];
    setSolved(next);
    if (next.length === 4) onComplete?.();
  }
  return <article className="logic-lab">
    <div className="page-title"><h1>Decisões com if, else if e else</h1><p>O programa avalia condições de cima para baixo. Quando encontra a primeira verdadeira, executa só aquele bloco; o else fica para quando todas falham.</p></div>
    <div className="workbench">
      <section className="card">
        <div className="card-head"><h2>Preveja antes de testar</h2></div>
        <div className="controls">
          <p>Regras: <code>largura &lt; 4</code> → pequena; senão, <code>largura &lt; 8</code> → média; senão → grande. O símbolo <code>&lt;</code> exclui o limite exato.</p>
          <div className="actions" role="group" aria-label="Tamanho da caixa">
            {[3, 4, 7, 8].map(size => <button key={size} className={size === value ? 'primary' : 'secondary'} aria-pressed={size === value} onClick={() => { setValue(size); setChecked(false); setPrediction(''); }}>{solved.includes(size) ? '✓ ' : ''}{size} cm</button>)}
          </div>
          <label>Qual ramo executa? <select value={prediction} onChange={event => { setPrediction(event.target.value); setChecked(false); }}><option value="">Escolha antes de testar</option><option value="if">if · pequena</option><option value="else if">else if · média</option><option value="else">else · grande</option></select></label>
          <button className="primary" disabled={!prediction} onClick={verify}>Conferir previsão</button>
          {checked && <p className={`guided-feedback ${prediction === branch ? 'is-success' : 'is-error'}`} role="status">{prediction === branch ? 'Você acertou.' : `Sua previsão foi ${prediction}; o ramo correto é ${branch}.`} {first ? `${value} < 4 é verdadeiro, então os outros ramos nem são testados.` : second ? `${value} < 4 é falso e ${value} < 8 é verdadeiro; o else é ignorado.` : `${value} < 4 e ${value} < 8 são falsos; o else executa.`}</p>}
          {checked && <dl className="measurements">
            <div><dt>if · menor que 4?</dt><dd>{first ? 'Sim' : 'Não'}</dd></div>
            <div><dt>else if · menor que 8?</dt><dd>{first ? 'Ignorado' : second ? 'Sim' : 'Não'}</dd></div>
            <div><dt>Caixa</dt><dd>{selected}</dd></div>
          </dl>}
          <p>Acerte os quatro valores, incluindo 4 e 8. Nesses limites, a comparação com <code>&lt;</code> é falsa. {solved.length} de 4 situações acertadas. Depois use a bancada de A0 para criar seus próprios limites.</p>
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

const depthExamples = {
  divider: {
    lead: 'Mude R2 e confira a fração dos 5 V que aparece entre a saída e o GND.',
    question: 'Com dois resistores iguais, por que a saída fica em 2,5 V?',
    note: 'Modelo sem carga: a medição quase não retira corrente da saída. O divisor não substitui uma fonte para alimentar cargas.',
  },
  rc: {
    lead: 'Siga a curva de um capacitor de 100 µF através de um resistor de 10 kΩ. A constante de tempo é 1 segundo.',
    question: 'Ao dobrar R ou C, a curva fica mais rápida ou mais lenta?',
    note: 'Carga a partir de 0 V; descarga a partir de 5 V, pela mesma resistência e com a fonte desconectada. Modelo RC ideal.',
  },
  motor: {
    lead: 'Compare o circuito ligado, o instante de desligamento e o repouso. Cada botão pausa uma etapa para você explicar.',
    question: 'Quando o transistor abre, por onde a corrente da bobina consegue continuar?',
    note: 'Fonte e MOSFET precisam suportar a corrente de partida. Use GND comum e um MOSFET adequado à tensão do comando; há um resistor de pull-down no gate na montagem real.',
  },
};

const format = value => Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export function ElectronicsDepth({ title, example }) {
  const id = useId();
  const [value, setValue] = useState(example === 'divider' ? 10 : 1);
  const [charging, setCharging] = useState(true);
  const [motorStage, setMotorStage] = useState('on');
  const details = depthExamples[example];
  const isDivider = example === 'divider';
  const isMotor = example === 'motor';
  const voltage = isDivider ? 5 * value / (10 + value) : 5 * (charging ? 1 - Math.exp(-value) : Math.exp(-value));
  const motorFeedback = {
    on: 'O MOSFET fecha o caminho. A fonte fornece corrente ao motor; o diodo está polarizado inversamente.',
    flyback: 'A chave abriu, mas ainda há corrente na bobina. O laço destacado passa pelo motor e pelo diodo. Esse é um instante ilustrativo, não uma nova alimentação contínua.',
    off: 'Depois de dissipada a energia armazenada, a corrente cai a zero e o motor para. O desenho representa o estado final.',
  };
  return <article className="electronics-depth-page">
    <div className="page-title"><h1>{title}</h1><p>{details.lead}</p></div>
    <div className="electronics-workspace">
      <section className="card electronics-figure-card">
        <div className="card-head"><h2>{isMotor ? 'Siga o caminho da corrente' : 'Veja o circuito'}</h2><span className="board-name">Modelo didático</span></div>
        <CircuitSchematic variant={example} resistance={value} output={voltage} motorStage={motorStage} charging={charging} />
        {example === 'rc' && <div className="rc-plot-wrap"><RCGraph time={value} charging={charging} /></div>}
        <p className="electronics-caption">{isMotor ? 'O GPIO comanda a chave; a fonte externa alimenta o motor.' : 'Toda tensão indicada é medida em relação ao GND.'}</p>
      </section>
      <section className="card electronics-control-card">
        <div className="card-head"><h2>Preveja, altere e compare</h2></div>
        <div className="controls">
          {isMotor ? <>
            <div className="electronics-stage-buttons" role="group" aria-label="Etapa do acionamento">
              {[['on', 'Motor ligado'], ['flyback', 'Instante após desligar'], ['off', 'Sem corrente']].map(([stage, label]) => <button className={stage === motorStage ? 'primary' : 'secondary'} aria-pressed={stage === motorStage} onClick={() => setMotorStage(stage)} key={stage}>{label}</button>)}
            </div>
            <div className="electronics-feedback" role="status">{motorFeedback[motorStage]}</div>
          </> : <>
            {example === 'rc' && <div className="actions" role="group" aria-label="Processo do capacitor">
              <button className={charging ? 'primary' : 'secondary'} aria-pressed={charging} onClick={() => setCharging(true)}>Carga</button>
              <button className={charging ? 'secondary' : 'primary'} aria-pressed={!charging} onClick={() => setCharging(false)}>Descarga</button>
            </div>}
            <div className="control-label"><label htmlFor={id}>{isDivider ? 'Resistência de R2' : 'Tempo decorrido'}</label><output>{format(value)} {isDivider ? 'kΩ' : 's'}</output></div>
            <input id={id} type="range" min={isDivider ? 1 : 0} max={isDivider ? 20 : 5} step={isDivider ? 1 : 0.1} value={value}
              style={{ '--fill': `${isDivider ? (value - 1) / 19 * 100 : value / 5 * 100}%` }} onChange={event => setValue(Number(event.target.value))} />
            <div className="electronics-presets" role="group" aria-label={isDivider ? 'Valores para comparar' : 'Instantes para comparar'}>
              {(isDivider ? [1, 10, 20] : [0, 1, 2, 5]).map(item => <button key={item} className="secondary" onClick={() => setValue(item)}>{item} {isDivider ? 'kΩ' : 's'}</button>)}
            </div>
            <div className="live-measurement" role="status"><span>{isDivider ? 'Tensão de saída' : 'Tensão no capacitor'}</span><strong>{format(voltage)} <small>V</small></strong></div>
            <div className="electronics-equation">{isDivider ? `5 × ${value} ÷ (10 + ${value}) = ${format(voltage)} V` : charging ? 'Vc(t) = 5 × (1 − e^(−t/τ))' : 'Vc(t) = 5 × e^(−t/τ)'}</div>
          </>}
          <p className="electronics-prediction">{details.question}</p>
          <p className="electronics-model-note">{details.note}</p>
        </div>
      </section>
    </div>
  </article>;
}
