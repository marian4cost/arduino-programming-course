import { useId, useState } from 'react';

const banks = ['ABCDE', 'FGHIJ'];
const contacts = { A1: '+5 V', C1: 'R · 1', C2: 'R · 2', E2: 'LED+', E3: 'LED−' };
const groundChoices = { C3: 'A–E3', H3: 'F–J3', C4: 'A–E4' };

export default function BreadboardBench() {
  const id = useId();
  const [selected, setSelected] = useState('A–E2');
  const [ground, setGround] = useState('');
  const [resistor, setResistor] = useState(330);
  const [powered, setPowered] = useState(false);
  const closed = ground === 'C3';
  const lit = powered && closed;
  const milliamps = (3000 / resistor).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const continuity = selected === '−'
    ? 'Os furos deste trilho estão ligados entre si. O trilho vira GND quando recebe um fio do pino GND do Uno.'
    : selected === '+'
      ? 'Os furos deste trilho estão ligados entre si. Nesta montagem, ele recebe 5 V do Uno.'
      : `Os cinco furos do grupo ${selected} estão ligados internamente. A canaleta separa A–E de F–J, inclusive na mesma linha.`;

  return <article>
    <div className="page-title">
      <h1>Prática de eletrônica básica</h1>
      <p>Explore a protoboard e feche o circuito de um LED vermelho antes de programar o Blink.</p>
    </div>
    <div className="workbench">
      <section className="card">
        <div className="card-head"><h2>Furos conectados</h2></div>
        <div className="controls proto-controls">
          <p>Selecione um grupo para ver quais furos compartilham a mesma conexão.</p>
          <div className="proto-board">
            <button className="proto-rail proto-positive" aria-pressed={selected === '+'} onClick={() => setSelected('+')}>
              + · 5 V do Uno <span aria-hidden="true">● ● ● ● ● ● ● ●</span>
            </button>
            <div className="proto-grid">
              <span />
              {banks.map(bank => <div className="proto-columns" key={bank} aria-hidden="true">
                {[...bank].map(letter => <span key={letter}>{letter}</span>)}
              </div>)}
              {[1, 2, 3, 4].map(row => <div className="proto-row" key={row}>
                <span aria-hidden="true">{row}</span>
                {banks.map(bank => {
                  const group = `${bank[0]}–${bank[4]}${row}`;
                  return <button key={bank} className="proto-strip" aria-pressed={selected === group}
                    aria-label={`Linha ${row}, furos de ${bank[0]} a ${bank[4]}`} onClick={() => setSelected(group)}>
                    {[...bank].map(letter => {
                      const hole = letter + row;
                      const contact = hole === ground ? 'Retorno' : contacts[hole];
                      return <span className="proto-hole" key={hole} title={contact ? `${hole} · ${contact}` : hole} aria-hidden="true">
                        <i />{contact && <b>{contact}</b>}
                      </span>;
                    })}
                  </button>;
                })}
              </div>)}
            </div>
            <button className="proto-rail proto-ground" aria-pressed={selected === '−'} onClick={() => setSelected('−')}>
              − · {ground ? 'GND do Uno' : 'Trilho livre'} <span aria-hidden="true">● ● ● ● ● ● ● ●</span>
            </button>
          </div>
          <p className="proto-feedback" role="status">{continuity}</p>
        </div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Feche o caminho da corrente</h2><span className="board-name">Arduino Uno</span></div>
        <div className="controls proto-controls">
          <ol>
            <li>O trilho positivo recebe <strong>5 V do Uno</strong> e alimenta A1. O resistor em série vai de <strong>C1 a C2</strong>.</li>
            <li>O ânodo (+) do LED fica em <strong>E2</strong> e o cátodo (−) em <strong>E3</strong>. Num LED comum novo, a perna longa costuma ser o ânodo.</li>
            <li>Ligue <strong>GND do Uno → trilho −</strong> e escolha o furo que deve receber o fio de retorno a partir desse trilho.</li>
          </ol>
          <div className="proto-fields">
            <label htmlFor={id + '-ground'}>Furo do retorno ao GND</label>
            <select id={id + '-ground'} value={ground} disabled={powered} onChange={event => {
              const hole = event.target.value;
              setGround(hole);
              if (hole) setSelected(groundChoices[hole]);
            }}>
              <option value="">Sem ligação</option>
              <option value="C3">C3</option>
              <option value="H3">H3</option>
              <option value="C4">C4</option>
            </select>
            <label htmlFor={id + '-resistor'}>Resistor em série</label>
            <select id={id + '-resistor'} value={resistor} disabled={powered} onChange={event => setResistor(Number(event.target.value))}>
              <option value={220}>220 Ω</option><option value={330}>330 Ω</option><option value={1000}>1 kΩ</option>
            </select>
          </div>
          <div className="actions">
            <button className="primary" onClick={() => setPowered(!powered)}>{powered ? 'Desligar alimentação' : 'Testar com 5 V'}</button>
            <output className="proto-led" style={{ '--level': lit ? 220 / resistor : 0 }}>LED {lit ? 'aceso' : 'apagado'}</output>
          </div>
          <p className="proto-feedback" role="status">{!powered
            ? 'Preveja o resultado e teste. Na montagem física, desconecte o USB antes de mexer nos fios.'
            : lit
              ? `Circuito fechado. Corrente estimada de ${milliamps} mA com ${resistor} Ω.`
              : 'Circuito aberto. O cátodo de E3 precisa de um caminho até o GND. Desligue e tente novamente.'}</p>
          <p>O resistor limita a corrente e protege o LED. Com cerca de 2 V no LED vermelho, a estimativa é <strong>I ≈ (5 V − 2 V) ÷ R</strong>. Compare 330 Ω com 1 kΩ.</p>
        </div>
      </section>
    </div>
    <aside className="everyday"><strong>Na próxima prática</strong><p>Com o USB desconectado, retire do pino 5 V o fio que alimenta o trilho positivo e coloque-o em D8. Assim, o sketch do Blink pode ligar e desligar o LED. Alguns modelos de protoboard têm trilhos partidos. Confira a continuidade com a placa desenergizada.</p></aside>
  </article>;
}
