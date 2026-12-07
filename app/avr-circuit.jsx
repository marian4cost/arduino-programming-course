import './avr-bench.css';

const descriptions = {
  led: 'Arduino Uno: D10/PB2 ligado a resistor de 330 ohms, ânodo do LED, cátodo e GND comum. O resistor e o LED estão em série.',
  button: 'Arduino Uno: LED com resistor de 330 ohms em D10/PB2. D2/PD2 lê botão ligado ao GND comum, com pull-up interno entre o pino e 5 volts. Botão aberto lê HIGH; pressionado lê LOW.',
  adc: 'Potenciômetro de 10 quilo-ohms entre 5 volts e GND comum do Arduino Uno. O cursor central está ligado à entrada A0/PC0/ADC0. LED de alerta em D10/PB2 com resistor de 330 ohms para GND.',
  pwm: 'Arduino Uno: saída PWM D6/PD6/OC0A ligada a resistor de 330 ohms, ânodo do LED, cátodo e GND comum. O resistor limita a corrente do LED.',
};

function Ground({ x, y }) {
  return <path d={`M${x} ${y}v8m-15 0h30m-24 6h18m-12 6h6`} className="avr-circuit-ground" />;
}

function LedBranch() {
  return <>
    <path d="M173 63H230M294 63H360M382 63H520" />
    <rect x="230" y="53" width="64" height="20" className="avr-circuit-resistor" />
    <text x="262" y="43" textAnchor="middle">330 Ω</text>
    <path d="M360 51L380 63L360 75ZM382 49V77" className="avr-circuit-diode" />
    <path d="M390 49L405 34m-7 0h7v7m-5 16l15-15m-7 0h7v7" className="avr-circuit-light" />
    <text x="364" y="100" textAnchor="middle">A (+)</text>
    <text x="422" y="100" textAnchor="middle">K (−)</text>
    <text x="437" y="31">LED</text>
  </>;
}

function LedCircuit({ pwm = false, button = false }) {
  const groundY = button ? 270 : 135;
  return <>
    <rect x="18" y="30" width="155" height={button ? 230 : 95} rx="10" className="avr-circuit-board" />
    <text x="32" y="49" className="avr-circuit-board-title">Uno · ATmega328P</text>
    <text x="32" y="77">{pwm ? 'D6 / PD6' : 'D10 / PB2'}</text>
    {pwm && <text x="32" y="99">OC0A · PWM</text>}
    <text x="121" y={button ? 245 : 114}>GND</text>
    <LedBranch />
    <path d={`M520 63V${groundY}H190V${button ? 242 : 108}H173`} />
    <Ground x={520} y={groundY} />
    <text x="355" y={groundY + 27} textAnchor="middle">GND comum ao circuito</text>
    {button && <>
      <text x="32" y="194">D2 / PD2</text>
      <path d="M173 190H325M325 143V152M325 172V213M325 240V270" />
      <rect x="315" y="152" width="20" height="20" className="avr-circuit-resistor" />
      <text x="325" y="133" textAnchor="middle">5 V</text>
      <text x="350" y="156">Pull-up interno</text>
      <text x="350" y="174">PORTD2 = 1 · PUD = 0</text>
      <circle cx="325" cy="190" r="4" className="avr-circuit-junction" />
      <circle cx="325" cy="213" r="3" className="avr-circuit-contact" />
      <circle cx="325" cy="240" r="3" className="avr-circuit-contact" />
      <path d="M325 213L344 234" />
      <text x="358" y="225">Botão para GND</text>
      <text x="358" y="244">Pressionado = LOW</text>
      <circle cx="325" cy="270" r="4" className="avr-circuit-junction" />
    </>}
  </>;
}

function AdcCircuit() {
  return <>
    <rect x="18" y="25" width="185" height="167" rx="10" className="avr-circuit-board" />
    <text x="32" y="46" className="avr-circuit-board-title">Uno · ATmega328P</text>
    <text x="32" y="78">D10 / PB2</text>
    <text x="32" y="118">A0 / PC0 / ADC0</text>
    <text x="150" y="177">GND</text>
    <path d="M203 115H329M353 43V68M353 164V207H219V173H203" />
    <rect x="341" y="68" width="24" height="96" className="avr-circuit-resistor" />
    <path d="M314 115H341m-8-6l8 6-8 6" className="avr-circuit-cursor" />
    <text x="353" y="32" textAnchor="middle">5 V</text>
    <text x="389" y="99">Potenciômetro</text>
    <text x="389" y="119">10 kΩ</text>
    <text x="249" y="146">Cursor central</text>
    <Ground x={353} y={207} />
    <text x="389" y="214">GND comum</text>
    <g transform="translate(30 200)"><LedBranch /></g>
    <path d="M18 75H8V263H203M550 263V307H219V207" />
    <text x="255" y="330">LED de alerta · aceso se ADC &gt; 512</text>
  </>;
}

export default function AvrCircuit({ kind = 'led' }) {
  const selected = Object.hasOwn(descriptions, kind) ? kind : 'led';
  const button = selected === 'button';
  const height = button ? 307 : selected === 'adc' ? 350 : 181;
  return <figure className="avr-circuit"><svg viewBox={`0 0 565 ${height}`} role="img" aria-label={descriptions[selected]}>
    <title>{descriptions[selected]}</title>
    {selected === 'adc' ? <AdcCircuit /> : <LedCircuit pwm={selected === 'pwm'} button={button} />}
  </svg><figcaption>{selected === 'adc' ? 'O cursor varia de 0 a 5 V; os dois extremos do potenciômetro permanecem ligados à alimentação.' : selected === 'button' ? 'Botão aberto: HIGH pelo pull-up interno. Fechado: LOW pelo GND. O LED usa seu próprio resistor em série.' : 'A = ânodo (perna longa); K = cátodo (lado chato). Resistor de 330 Ω sempre em série com o LED.'}</figcaption></figure>;
}
