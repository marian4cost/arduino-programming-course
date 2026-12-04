import { useState } from 'react';

const groups = [
  {
    title: 'Montagem e alimentação',
    examples: [
      ['Protoboard e jumpers', 'Permitem ligar e trocar peças sem solda. Use-os para montar o primeiro LED e testar continuidade.'],
      ['Resistor', 'Limita corrente em série com um LED e forma divisores de tensão com outros resistores. Exemplo: o LED externo do Blink.'],
      ['Capacitor', 'Armazena carga e pode ajudar a reduzir variações rápidas na alimentação. Em eletrolíticos, confira a polaridade.'],
    ],
  },
  {
    title: 'Entradas',
    examples: [
      ['Botão', 'Abre ou fecha um contato. Com INPUT_PULLUP, ligado entre D2 e GND, pressionar dá LOW. Exemplo: uma campainha.'],
      ['Potenciômetro', 'O cursor de um resistor ajustável fornece uma tensão entre as dos extremos. Exemplo: controle de brilho em A0.'],
      ['LDR', 'Um fotoresistor muda a resistência com a luz. Combine com um resistor fixo para ler a tensão em A0. Exemplo: indicador de claridade.'],
    ],
  },
  {
    title: 'Saídas',
    examples: [
      ['LED', 'Indica um estado com luz. Tem ânodo e cátodo e precisa de limitação de corrente. Exemplo: semáforo de bancada.'],
      ['Buzzer', 'Converte um sinal em som. Um modelo ativo gera um tom ao ser alimentado. Um transdutor passivo precisa de um sinal periódico. Exemplo: aviso sonoro.'],
      ['Servo', 'Posiciona um eixo por meio de pulsos de controle. Alimente conforme o modelo e compartilhe o GND com o Uno. Exemplo: cancela.'],
    ],
  },
  {
    title: 'Acionamento e proteção',
    examples: [
      ['Transistor ou MOSFET', 'Pode usar o sinal do Arduino para comutar a corrente de uma carga alimentada à parte. Exemplo: ventoinha DC.'],
      ['Diodo de proteção', 'Em um acionamento simples de motor DC, oferece um caminho para a corrente da bobina quando a chave desliga.'],
      ['Fonte e GND comum', 'Dimensione a fonte para a carga. Em um circuito sem isolamento, o GND comum dá a mesma referência ao sinal e à alimentação.'],
    ],
  },
];

export default function ElectronicsComponents() {
  const [selected, setSelected] = useState(0);
  const group = groups[selected];
  return <article className="components-lesson">
    <div className="page-title">
      <h1>Componentes dos primeiros projetos</h1>
      <p>Use a função de cada peça para decidir onde ela entra na montagem.</p>
    </div>
    <div className="component-categories" role="group" aria-label="Função dos componentes">
      {groups.map((item, index) => <button key={item.title} className={index === selected ? 'primary' : 'secondary'} aria-pressed={index === selected} onClick={() => setSelected(index)}>{item.title}</button>)}
    </div>
    <section className="component-selection" aria-live="polite">
      <h2>{group.title}</h2>
      <div className="component-focus-grid">
        {group.examples.map(([name, use], index) => <article className="card component-focus-card" key={name}>
          <span className="component-symbol" aria-hidden="true">{['◫', 'Ω', '↯', '●'][selected]}<small>{index + 1}</small></span>
          <h3>{name}</h3><p>{use}</p>
        </article>)}
      </div>
    </section>
    <aside className="everyday"><strong>Antes de escolher a peça</strong>
      <p>Associe a função ao projeto: o que recebe informação, o que sinaliza e qual peça limita ou controla a corrente? Confira os limites elétricos de cada componente.</p>
    </aside>
  </article>;
}
