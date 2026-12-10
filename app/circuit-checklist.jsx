const circuits = {
  blink: {
    checks: ['D8 → resistor de 220 a 330 Ω → ânodo do LED', 'Cátodo do LED → GND do Uno'],
    reference: 'e-led-resistor',
  },
  button: {
    checks: ['Botão entre D2 e GND, em terminais de lados opostos', 'D8 → resistor de 220 a 330 Ω → LED → GND'],
    reference: 'e-protoboard',
  },
  analog: {
    checks: ['Extremos do potenciômetro em 5 V e GND', 'Terminal central em A0; GND do circuito ligado ao Uno'],
    reference: 'e-divisor-tensao',
  },
  condition: {
    checks: ['Potenciômetro: extremos em 5 V e GND, cursor em A0', 'D8 → resistor de 220 a 330 Ω → LED → GND comum'],
    reference: 'e-divisor-tensao',
  },
  pwm: {
    checks: ['Potenciômetro: extremos em 5 V e GND, cursor em A0', 'D9 → resistor de 220 a 330 Ω → ânodo do LED amarelo; cátodo → GND'],
    reference: 'e-led-resistor',
  },
  arrays: {
    checks: ['D8, D9 e D10: um resistor em série para cada LED', 'Cátodos no GND; botão entre D2 e GND comum'],
    reference: 'e-protoboard',
  },
};

export default function CircuitChecklist({ lesson }) {
  const circuit = circuits[lesson];
  if (!circuit) return null;
  return <aside className="card circuit-checklist">
    <h3>Antes de montar o circuito real</h3>
    <ol>{circuit.checks.map(item => <li key={item}>{item}</li>)}</ol>
    <p>Esta simulação mostra o comportamento esperado; ela não mede sua protoboard nem detecta todos os erros de ligação. Confira pino, alimentação, polaridade e retorno ao GND antes de energizar.</p>
    <a href={`/cursos/eletronica/estudar/#${circuit.reference}`}>Revisar esta montagem no minicurso de Eletrônica →</a>
  </aside>;
}
