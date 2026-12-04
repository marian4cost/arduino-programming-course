import { useState } from 'react';

function Lamp({ name, on }) {
  return <span className="electronics-lamp" data-on={on}>
    <i aria-hidden="true" />
    <strong>{name}</strong><small>{on ? 'Com corrente' : 'Sem corrente'}</small>
  </span>;
}

export default function ElectronicsBasics() {
  const [parallel, setParallel] = useState(false);
  const [open, setOpen] = useState(false);

  return <article className="electronics-lesson electronics-series-page">
    <div className="page-title">
      <h1>Explore série e paralelo</h1>
      <p>Pilhas, lanternas e luminárias também precisam de uma fonte, uma carga e um caminho fechado para a corrente.</p>
    </div>
    <div className="electronics-layout">
      <section className="card electronics-practice">
        <div className="card-head"><h2>Duas lâmpadas, dois jeitos de ligar</h2></div>
        <div className="actions" role="group" aria-label="Ligação das lâmpadas">
          <button className={parallel ? 'secondary' : 'primary'} aria-pressed={!parallel} onClick={() => setParallel(false)}>Em série</button>
          <button className={parallel ? 'primary' : 'secondary'} aria-pressed={parallel} onClick={() => setParallel(true)}>Em paralelo</button>
        </div>
        <figure className="electronics-circuit">
          <figcaption>Fonte: pilhas de 4,5 V · desenho didático</figcaption>
          <div className="electronics-wiring" data-parallel={parallel}>
            <span className="electronics-terminal">+</span>
            <div className="electronics-paths">
              {parallel ? <>
                <div className="electronics-path" data-on={!open}><Lamp name="L1" on={!open} /></div>
                <div className="electronics-path" data-on="true"><Lamp name="L2" on /></div>
              </> : <div className="electronics-path" data-on={!open}><Lamp name="L1" on={!open} /><Lamp name="L2" on={!open} /></div>}
            </div>
            <span className="electronics-terminal">−</span>
          </div>
        </figure>
        <button type="button" className="secondary" onClick={() => setOpen(!open)}>{open ? 'Fechar caminho de L1' : 'Abrir caminho de L1'}</button>
        <p role="status">{parallel
          ? open ? 'L1 ficou sem corrente. L2 tem um caminho independente e continua ligada à fonte.' : 'Cada lâmpada tem seu próprio caminho entre os dois terminais da fonte.'
          : open ? 'As duas ficaram sem corrente. Interromper o único caminho afeta todas as cargas em série.' : 'As duas lâmpadas compartilham um único caminho. A mesma corrente atravessa ambas.'}</p>
      </section>
    </div>
    <aside className="everyday"><strong>Uma previsão antes do clique</strong>
      <p>Antes de abrir L1, preveja o que vai acontecer com L2. Num caminho único as duas dependem do mesmo ramo; em paralelo cada uma tem seu caminho. O desenho é qualitativo: ele compara a continuidade, sem calcular o brilho das lâmpadas.</p>
    </aside>
  </article>;
}
