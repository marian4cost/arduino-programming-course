'use client';

import { useState } from 'react';
import { analogScenarios, conditionReason, conditionScenarios } from './sensor-learning-model';

export default function SensorLearning({ mode, limits, onRead, onFocus, onComplete }) {
  const analog = mode === 'analog';
  const scenarios = analog ? analogScenarios : conditionScenarios(limits);
  const [scenarioId, setScenarioId] = useState(scenarios[0].id);
  const [prediction, setPrediction] = useState('');
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState([]);
  const scenario = scenarios.find(item => item.id === scenarioId);
  const answer = analog ? String(scenario.adc) : scenario.branch;
  const correct = prediction === answer;

  function verify() {
    if (!prediction) return;
    setChecked(true);
    onRead(scenario.adc);
    if (!correct || solved.includes(scenario.id)) return;
    const next = [...solved, scenario.id];
    setSolved(next);
    if (next.length === scenarios.length) onComplete?.();
  }

  const steps = analog ? [
    ['Circuito', `O cursor entrega cerca de ${(scenario.adc * 5 / 1023).toFixed(2).replace('.', ',')} V em A0.`, null],
    ['Leitura', `analogRead(potenciometro) representa essa tensão pelo código ${scenario.adc}.`, 'analogRead(potenciometro)'],
    ['Mensagem', `Serial.println(leitura) envia ${scenario.adc} ao Monitor Serial.`, 'Serial.println(leitura)'],
  ] : [
    ['Circuito', `O potenciômetro entrega uma tensão ao pino A0; a bancada a representa pelo código ${scenario.adc}.`, null],
    ['Leitura', `analogRead(pinoSensor) guarda ${scenario.adc} em leitura.`, 'analogRead(pinoSensor)'],
    ['Decisão', conditionReason(scenario.adc, limits), scenario.branch === 'if' ? 'if (leitura < limiteEscuro)' : scenario.branch === 'else if' ? 'else if (leitura < limiteMeiaLuz)' : 'else {'],
    ['Saída', `${scenario.name}: LED em D8 ${scenario.branch === 'else' ? 'aceso' : 'apagado'}; o Monitor Serial informa a faixa.`, scenario.branch === 'else' ? 'digitalWrite(pinoLed, HIGH)' : 'digitalWrite(pinoLed, LOW)'],
  ];

  return <section className="sensor-learning" aria-label={analog ? 'Prática guiada de A0' : 'Prática guiada de fronteiras'}>
    <h2>Preveja → teste → explique</h2>
    <p>{analog ? 'Escolha uma posição do cursor antes de girá-lo. Preveja o número que A0 enviará ao Monitor Serial.' : 'Escolha uma leitura na fronteira antes de mexer em A0. Preveja qual ramo do código será executado.'}</p>
    <div className="actions" role="group" aria-label="Casos para testar">{scenarios.map(item => <button key={item.id} className={item.id === scenarioId ? 'primary' : 'secondary'} aria-pressed={item.id === scenarioId} onClick={() => { setScenarioId(item.id); setPrediction(''); setChecked(false); }}>{solved.includes(item.id) ? '✓ ' : ''}{item.label}</button>)}</div>
    <p>Teste escolhido: <strong>{scenario.label}</strong>. {analog ? 'Qual leitura de A0 você espera?' : `Qual ramo recebe A0 = ${scenario.adc}?`}</p>
    <label>Minha previsão <select value={prediction} onChange={event => { setPrediction(event.target.value); setChecked(false); }}><option value="">Escolha antes de testar</option>{(analog ? ['0', '512', '1023'] : ['if', 'else if', 'else']).map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    <button className="primary" disabled={!prediction} onClick={verify}>Testar no circuito e no código</button>
    <p>{solved.length} de {scenarios.length} casos acertados.</p>
    {checked && <div className={`guided-feedback ${correct ? 'is-success' : 'is-error'}`} role="status"><strong>{correct ? 'Previsão correta.' : `Você marcou ${prediction}; o resultado é ${answer}.`}</strong><p>{analog ? `No modelo de 5 V, a posição escolhida entrega cerca de ${(scenario.adc * 5 / 1023).toFixed(2).replace('.', ',')} V. O ADC do Uno R3 a representa por ${scenario.adc}.` : conditionReason(scenario.adc, limits)}</p>{!correct && <p>Revise os passos abaixo, escolha outra resposta e teste novamente.</p>}</div>}
    {checked && <ol className="sensor-path">{steps.map(([title, explanation, line]) => <li key={title}><button type="button" className="secondary" disabled={!line} onClick={() => onFocus(line)}>{title}{line && ' → destacar no sketch'}</button><p>{explanation}</p></li>)}</ol>}
    <p className="study-note">Simulação didática: a tensão de 5 V e as leituras são ideais. No circuito real, confira os terminais, o GND comum e a leitura no Monitor Serial.</p>
  </section>;
}
