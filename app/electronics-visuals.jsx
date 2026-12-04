const fixed = value => Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 2 });

function Source({ voltage }) {
  return <g><circle cx="90" cy="154" r="29" className="circuit-source" /><text x="90" y="148" textAnchor="middle">+</text><text x="90" y="173" textAnchor="middle">−</text><text x="90" y="211" textAnchor="middle">{fixed(voltage)} V</text></g>;
}

export function CircuitSchematic({ variant, voltage = 5, resistance = 10, output = 2.5, motorStage = 'off', ledOn = false, charging = true }) {
  const title = { divider: 'Divisor de tensão com dois resistores em série', rc: 'Carga do capacitor através de um resistor', motor: 'Motor com fonte externa, MOSFET no retorno e diodo de flyback', led: 'Fonte, resistor e LED ligados em série' }[variant];
  const active = variant === 'motor' ? motorStage !== 'off' : ledOn;
  return <svg className={`electronics-schematic schematic-${variant}`} viewBox="0 0 620 310" role="img" aria-label={title}>
    <title>{title}</title>
    {variant !== 'motor' && <Source voltage={voltage} />}
    {variant === 'divider' && <>
      <path d="M90 125 V40 H290 V66 M290 114 V184 M290 232 V266 H90 V183" className="circuit-wire" />
      <rect x="277" y="66" width="26" height="48" className="circuit-resistor" /><rect x="277" y="184" width="26" height="48" className="circuit-resistor" />
      <text x="331" y="87">R1 · 10 kΩ</text><text x="331" y="212">R2 · {fixed(resistance)} kΩ</text>
      <circle cx="290" cy="149" r="6" className="circuit-node" /><path d="M296 149 H480" className="circuit-output" />
      <text x="390" y="131" className="circuit-readout">{fixed(output)} V</text><text x="470" y="175">Saída</text><text x="300" y="291">GND · 0 V</text>
    </>}
    {variant === 'rc' && <>
      <path d={charging ? 'M90 125 V65 H230 M300 65 H405 V142 M405 168 V267 H90 V183' : 'M90 125 V65 H145 L167 43 M230 65 H205 V267 M300 65 H405 V142 M405 168 V267 H90 V183'} className="circuit-wire" />
      {!charging && <text x="34" y="27">Fonte desconectada</text>}
      <rect x="230" y="52" width="70" height="26" className="circuit-resistor" /><text x="265" y="37" textAnchor="middle">R · 10 kΩ</text>
      <path d="M374 144 H436 M374 166 H436" className="circuit-capacitor" /><text x="449" y="162">100 µF</text><text x="356" y="130">+</text>
      <circle cx="405" cy="65" r="6" className="circuit-node" /><path d="M411 65 H487" className="circuit-output" />
      <text x="449" y="99" className="circuit-readout">{fixed(output)} V</text><text x="315" y="291">GND · 0 V</text>
    </>}
    {variant === 'led' && <>
      <path d="M90 125 V65 H230 M300 65 H413 V120 M413 183 V266 H90 V183" className="circuit-wire" />
      <rect x="230" y="52" width="70" height="26" className="circuit-resistor" /><text x="265" y="37" textAnchor="middle">{fixed(resistance)} Ω</text>
      <circle cx="413" cy="151" r="30" className={`circuit-led ${active ? 'is-lit' : ''}`} /><path d="M399 138 L427 138 L413 161 Z M399 166 H427" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M440 128 L457 111 M438 112 L457 111 L456 129 M448 145 L465 128" fill="none" stroke="currentColor" strokeWidth="2" />
      <text x="482" y="164">LED · ≈ 2 V</text><text x="403" y="111">+</text><text x="403" y="205">−</text><text x="290" y="291">Retorno à fonte</text>
    </>}
    {variant === 'motor' && <>
      <path d="M90 125 V40 H330 V76 M330 148 V203 M330 244 V280 H90 V183" className={`circuit-wire ${motorStage === 'on' ? 'current-on' : ''}`} />
      <Source voltage={voltage} /><text x="42" y="241">Fonte externa</text>
      <circle cx="330" cy="112" r="36" className="circuit-motor" /><g className={motorStage === 'on' ? 'motor-rotor is-spinning' : 'motor-rotor'}><path d="M312 103 L348 121 M321 130 L339 94" /><circle cx="330" cy="112" r="6" /></g>
      <text x="267" y="65">Motor CC</text>
      <path d="M330 203 H350 V212 H320 M330 244 H350 V236 H320 M298 204 V244 M298 224 H181" className="circuit-wire" />
      <path d="M320 212 V236" className={`circuit-wire ${motorStage === 'on' ? 'current-on' : ''}`} strokeDasharray={motorStage === 'on' ? undefined : '4 5'} />
      <text x="153" y="208">Comando</text><text x="361" y="233">MOSFET N</text><text x="361" y="258">Fonte → GND</text>
      <path d="M330 40 H501 V86 M501 121 V166 H330" className="circuit-diode-wire" /><path d="M488 86 H514 M488 121 L501 86 L514 121 Z" className="circuit-diode" />
      <circle cx="330" cy="40" r="5" className="circuit-node" /><circle cx="330" cy="166" r="5" className="circuit-node" />
      <text x="522" y="88">Cátodo</text><text x="522" y="137">Ânodo</text><text x="398" y="28">Diodo de flyback</text>
      {motorStage === 'flyback' && <path d="M330 40 V76 M330 148 V166 H501 V40 H330" className="flyback-flow" />}
      <text x="160" y="305">GND comum à fonte e ao controlador</text>
    </>}
  </svg>;
}

export function RCGraph({ time, charging = true }) {
  const voltage = t => charging ? 5 * (1 - Math.exp(-t)) : 5 * Math.exp(-t);
  const x = t => 55 + t * 88;
  const y = v => 205 - v * 33;
  const path = Array.from({ length: 101 }, (_, index) => `${index ? 'L' : 'M'}${x(index / 20)},${y(voltage(index / 20))}`).join(' ');
  return <svg viewBox="0 0 550 255" className="rc-graph" role="img" aria-label={`Curva de ${charging ? 'carga' : 'descarga'}: ${fixed(voltage(time))} V em ${fixed(time)} s`}>
    <title>Tensão do capacitor em função do tempo · constante de tempo de 1 s</title>
    {[0, 1, 2, 3, 4, 5].map(value => <g key={value}><path d={`M55 ${y(value)} H495 M${x(value)} 40 V205`} className="plot-grid" /><text x="39" y={y(value) + 5} textAnchor="end">{value}</text><text x={x(value)} y="228" textAnchor="middle">{value}</text></g>)}
    <path d="M55 30 V205 H510" className="plot-axis" /><text x="18" y="23">V</text><text x="512" y="229">s</text>
    <path d={path} className="plot-curve" /><path d={`M${x(time)} 205 V${y(voltage(time))}`} className="plot-cursor" /><circle cx={x(time)} cy={y(voltage(time))} r="7" className="plot-dot" />
    <text x="275" y="251" textAnchor="middle">τ = 1 s · R = 10 kΩ · C = 100 µF</text>
  </svg>;
}
