'use client';

import { useState } from 'react';
import { SketchPreview } from './sketch-code';

const arduinoSketch = `const int pinoLed = 8;  // O LED externo está no conector D8, com resistor em série.\nconst int pinoBotao = 2;  // O botão liga D2 ao GND quando pressionado.\n\nvoid setup() {  // O ambiente Arduino chama esta função uma vez.\n  pinMode(pinoLed, OUTPUT);  // D8 passa a funcionar como saída.\n  pinMode(pinoBotao, INPUT_PULLUP);  // D2 é entrada com pull-up interno.\n}  // Termina a configuração inicial.\n\nvoid loop() {  // O ambiente Arduino repete esta função.\n  bool pressionado = digitalRead(pinoBotao) == LOW;  // Pressionar leva D2 ao GND.\n  digitalWrite(pinoLed, pressionado ? HIGH : LOW);  // O LED segue o botão.\n}  // Começa uma nova leitura.`;

const avrSketch = `#include <avr/io.h>  // Declara os registradores do ATmega328P.\n\nint main(void) {  // A execução começa aqui no programa C independente.\n  DDRB |= (1 << PB0);  // PB0, ligado a D8, vira saída sem alterar outros bits.\n  DDRD &= ~(1 << PD2);  // PD2, ligado a D2, vira entrada.\n  PORTD |= (1 << PD2);  // A entrada PD2 recebe pull-up interno.\n  while (1) {  // Repete a leitura e a atualização do LED.\n    if ((PIND & (1 << PD2)) == 0) {  // Botão em GND: bit lido é zero.\n      PORTB |= (1 << PB0);  // Coloca D8 em nível alto.\n    } else {  // O botão está solto.\n      PORTB &= ~(1 << PB0);  // Coloca D8 em nível baixo.\n    }  // Termina a decisão.\n  }  // Recomeça o laço principal.\n}  // Em operação normal, este ponto não é alcançado.`;

const cases = [
  { title: 'LED em D8 aceso', action: 'pinMode(8, OUTPUT); digitalWrite(8, HIGH);', choices: ['DDRB0 = 1 e PORTB0 = 1', 'DDRB0 = 0 e PORTB0 = 1', 'DDRB5 = 1 e PORTB5 = 1'], correct: 0, explanation: 'D8 é PB0. DDRB0 = 1 configura saída e PORTB0 = 1 fornece nível alto. PB5 corresponde a D13, não a D8.' },
  { title: 'Botão em D2 com pull-up', action: 'pinMode(2, INPUT_PULLUP);', choices: ['DDRD2 = 1 e PORTD2 = 1', 'DDRD2 = 0 e PORTD2 = 1', 'DDRB2 = 0 e PORTB2 = 1'], correct: 1, explanation: 'D2 é PD2. DDRD2 = 0 define entrada e PORTD2 = 1 habilita o pull-up interno. Quando o botão fecha com GND, PIND2 é lido como 0 (LOW).' },
  { title: 'Brilho PWM em D9', action: 'analogWrite(9, 128);', choices: ['D9 é PB1/OC1A, ligado ao Timer1', 'D9 é PD6/OC0A, ligado ao Timer0', 'Basta escrever PORTB1 = 1 para obter 50% de PWM'], correct: 0, explanation: 'No Uno R3, D9 é PB1/OC1A, saída do Timer1. O exemplo bare-metal de PWM da próxima trilha usa D6/PD6/OC0A, ligado ao Timer0. Um bit de PORTB produz nível fixo, não PWM.' },
];

export function BridgeCode() {
  return <article className="concept-lab avr-bridge">
    <div className="page-title"><h1>O que o sketch esconde?</h1><p>Compare dois programas completos para o mesmo circuito: LED externo em D8 com resistor; botão entre D2 e GND. Solto, o LED apaga. Pressionado, ele acende.</p></div>
    <div className="bridge-code-grid">
      <SketchPreview file="botao_arduino.ino" source={arduinoSketch} caption="O ambiente chama setup() uma vez e loop() continuamente; as funções prontas configuram e acessam os pinos." />
      <SketchPreview file="botao_avr.c" language="C" source={avrSketch} caption="Em C direto, main() configura DDRB/DDRD e PORTD; while(1) lê PIND e muda PORTB. Compilar para ATmega328P/Uno R3." />
    </div>
    <div className="bridge-facts"><p><strong>Por que LOW significa pressionado?</strong> O pull-up mantém D2 em HIGH quando o botão está solto. Ao pressionar, ele conecta D2 ao GND e a leitura vira LOW.</p><p><strong>Dois detalhes para a próxima trilha:</strong> <code>PIND &amp; (1 &lt;&lt; PD2)</code> devolve zero ou a máscara, por isso comparamos com zero. <code>|</code> altera bits; <code>||</code> combina condições lógicas.</p><p><strong>Analógico não é uma única escrita em PORT:</strong> <code>analogRead(A0)</code> usa o ADC; <code>analogWrite(9, valor)</code> configura PWM no Timer1/OC1A do Uno R3. O curso bare-metal explora esses periféricos em etapas próprias.</p></div>
  </article>;
}

export function BridgeLab({ onComplete }) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState(null);
  const [checked, setChecked] = useState(false);
  const current = cases[step];
  const correct = choice === current.correct;
  function verify() {
    if (choice === null) return;
    setChecked(true);
    if (correct && step === cases.length - 1) onComplete?.();
  }
  return <article className="concept-lab avr-bridge">
    <div className="page-title"><h1>Preveja o bit antes de ver o código</h1><p>Use o mapa da página anterior. Em cada situação, escolha os bits que produzem o comportamento pedido e confira a explicação.</p></div>
    <div className="bridge-lab-grid"><section className="card controls"><p className="module-label">Situação {step + 1} de {cases.length}</p><h2>{current.title}</h2><code className="bridge-action">{current.action}</code><fieldset><legend>Qual é a tradução correta no Uno R3?</legend>{current.choices.map((label, index) => <label key={label} className="bridge-choice"><input type="radio" name={`bridge-${step}`} checked={choice === index} onChange={() => { setChoice(index); setChecked(false); }} />{label}</label>)}</fieldset><button className="primary" disabled={choice === null} onClick={verify}>Verificar escolha</button>{checked && <div className={`guided-feedback ${correct ? 'is-success' : 'is-error'}`} role="status"><strong>{correct ? 'Correto' : 'Revise o mapeamento'}</strong><p>{current.explanation}</p></div>}{checked && correct && step < cases.length - 1 && <button className="secondary" onClick={() => { setStep(step + 1); setChoice(null); setChecked(false); }}>Próxima situação →</button>}{checked && correct && step === cases.length - 1 && <p>Pronto para aprofundar DDRx, PORTx, PINx, ADC e timers em “Arduino por dentro”.</p>}</section><aside className="card bridge-map"><h2>Mapa de consulta</h2><dl><div><dt>D8</dt><dd>PB0 · LED</dd></div><div><dt>D9</dt><dd>PB1 · OC1A / PWM</dd></div><div><dt>D2</dt><dd>PD2 · botão</dd></div><div><dt>A0</dt><dd>PC0 · ADC0</dd></div></dl><p><strong>Direção:</strong> DDR = 1, saída; DDR = 0, entrada.</p><p><strong>Entrada com pull-up:</strong> DDR = 0 e PORT = 1. Solto: PIN = 1; pressionado com GND: PIN = 0.</p><p><strong>Saída:</strong> DDR = 1 e PORT = 1 acende o LED no circuito mostrado.</p></aside></div>
  </article>;
}
