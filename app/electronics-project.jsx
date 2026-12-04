import { useId, useState } from 'react';
import { CircuitSchematic } from './electronics-visuals';

export default function ElectronicsProject() {
  const id = useId();
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(330);
  const [checked, setChecked] = useState(false);
  const current = (voltage - 2) / resistance;
  const power = current * current * resistance;
  const suitable = current <= 0.01;
  return <article className="electronics-project-page">
    <div className="page-title"><h1>Projeto final · indicador luminoso</h1>
      <p>Dimensione o resistor de um LED vermelho com queda estimada de 2 V para uma corrente de até 10 mA.</p>
    </div>
    <div className="electronics-workspace">
      <section className="card electronics-figure-card">
        <div className="card-head"><h2>Projete o indicador</h2><span className="board-name">LED vermelho</span></div>
        <CircuitSchematic variant="led" voltage={voltage} resistance={resistance} ledOn={checked} />
        <p className="electronics-caption">Siga um único caminho: fonte, resistor, LED e retorno à fonte.</p>
      </section>
      <section className="card electronics-control-card">
        <div className="card-head"><h2>Faça sua escolha</h2></div>
        <div className="controls project-settings">
          <label htmlFor={id + '-source'}>Tensão da fonte</label>
          <select id={id + '-source'} value={voltage} onChange={event => {setVoltage(Number(event.target.value));setChecked(false);}}>
            <option value={3.3}>3,3 V</option><option value={5}>5 V</option><option value={9}>9 V</option>
          </select>
          <label htmlFor={id + '-r'}>Resistor em série</label>
          <select id={id + '-r'} value={resistance} onChange={event => {setResistance(Number(event.target.value));setChecked(false);}}>
            {[220,330,470,680,1000].map(value=><option key={value} value={value}>{value} Ω</option>)}
          </select>
          <p className="electronics-prediction">Preveja: quanto sobra de tensão no resistor? A corrente fica abaixo de 10 mA?</p>
          <button className="primary" onClick={()=>setChecked(true)}>Conferir dimensionamento</button>
          {checked && <div role="status" className="project-result">
            <p>V no resistor = {voltage} − 2 = {(voltage - 2).toLocaleString('pt-BR')} V.</p>
            <p>I ≈ ({voltage} − 2) ÷ {resistance} = {(current * 1000).toLocaleString('pt-BR',{maximumFractionDigits:1})} mA.</p>
            <p>P ≈ I²R = {power.toLocaleString('pt-BR',{maximumFractionDigits:3})} W.</p>
            <strong>{suitable ? 'A corrente atende à meta de até 10 mA.' : 'A corrente ultrapassa a meta. Teste uma resistência maior.'}</strong>
            <p>{power < 0.25 ? 'A potência calculada fica abaixo de ¼ W.' : 'Escolha potência nominal maior para esse resistor.'} Os valores são estimados. Confira o datasheet do LED usado.</p>
          </div>}
        </div>
      </section>
    </div>
  </article>;
}
