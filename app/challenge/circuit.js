export const parts = {
  uno: { name: 'Arduino Uno', terminals: [['d2', 'D2'], ['d9', 'D9 (PWM)'], ['d10', 'D10 (PWM)'], ['a0', 'A0'], ['vcc', '5 V'], ['gnd', 'GND']], position: [3, 15] },
  button: { name: 'Botão', terminals: [['a', '1'], ['b', '2']], position: [72, 66] },
  pot: { name: 'Potenciômetro', terminals: [['a', 'Extremo 1'], ['wiper', 'Centro'], ['b', 'Extremo 2']], position: [41, 62] },
  yellow: { name: 'LED amarelo', terminals: [['anode', 'Ânodo +'], ['cathode', 'Cátodo −']], position: [72, 5] },
  green: { name: 'LED verde', terminals: [['anode', 'Ânodo +'], ['cathode', 'Cátodo −']], position: [72, 35] },
  r1: { name: 'Resistor 220 Ω ①', terminals: [['a', '1'], ['b', '2']], position: [41, 5] },
  r2: { name: 'Resistor 220 Ω ②', terminals: [['a', '1'], ['b', '2']], position: [41, 35] },
};

export function terminalLabel(id) {
  const [part, pin] = id.split('.');
  return parts[part].name + ' · ' + parts[part].terminals.find(([terminal]) => terminal === pin)[1];
}

export const stageParts = {
  led: ['uno', 'yellow', 'r1'],
  inputs: ['uno', 'yellow', 'r1', 'button', 'pot'],
  integration: Object.keys(parts),
};

export function circuitProblem(placed, wires, stage = 'integration') {
  const readsInputs = stage !== 'led';
  const integrates = stage === 'integration';
  const missing = stageParts[stage].filter(part => !placed[part]);
  if (missing.length) return 'Adicione à bancada: ' + missing.map(part => parts[part].name).join(', ') + '.';

  const adjacency = new Map();
  for (const [a, b] of wires) {
    adjacency.set(a, [...(adjacency.get(a) ?? []), b]);
    adjacency.set(b, [...(adjacency.get(b) ?? []), a]);
  }
  function net(terminal) {
    const visited = new Set([terminal]);
    for (const link of visited) {
      for (const next of adjacency.get(link) ?? []) visited.add(next);
    }
    return visited;
  }
  function connected(...terminals) {
    const group = net(terminals[0]);
    return group.size === terminals.length && terminals.every(terminal => group.has(terminal));
  }
  function ledBranch(pin, led) {
    return ['r1', 'r2'].find(resistor => (
      connected(pin, resistor + '.a') && connected(resistor + '.b', led + '.anode')
    ) || (
      connected(pin, resistor + '.b') && connected(resistor + '.a', led + '.anode')
    ));
  }
  if (net('uno.vcc').has('uno.gnd')) return '5 V e GND estão em curto. Remova a ligação entre eles.';
  const yellow = ledBranch('uno.d9', 'yellow');
  if (!yellow) return 'Ligue D9 ao ânodo do LED amarelo com um resistor em série. Confira a polaridade e os fios.';
  const requiredGround = ['uno.gnd', 'yellow.cathode'];
  const optionalGround = [];
  if (integrates) {
    const green = ledBranch('uno.d10', 'green');
    if (!green || green === yellow) return 'Ligue D10 ao ânodo do LED verde com um resistor diferente em série.';
    requiredGround.push('green.cathode');
  } else {
    optionalGround.push('green.cathode');
  }
  if (readsInputs) {
    if (!connected('uno.a0', 'pot.wiper')) return 'Ligue o terminal central do potenciômetro somente ao A0.';
    const groundPot = connected('uno.vcc', 'pot.a') ? 'pot.b' : 'pot.a';
    const positivePot = groundPot === 'pot.a' ? 'pot.b' : 'pot.a';
    if (!connected('uno.vcc', positivePot)) return 'Ligue um dos terminais externos do potenciômetro somente ao 5 V.';
    const groundButton = connected('uno.d2', 'button.a') ? 'button.b' : 'button.a';
    const signalButton = groundButton === 'button.a' ? 'button.b' : 'button.a';
    if (!connected('uno.d2', signalButton)) return 'Ligue um terminal do botão somente ao D2.';
    requiredGround.push(groundPot, groundButton);
  } else {
    optionalGround.push('pot.a', 'pot.b', 'button.a', 'button.b');
  }
  const ground = [...net('uno.gnd')].filter(terminal => !optionalGround.includes(terminal));
  if (ground.length !== requiredGround.length || !requiredGround.every(terminal => ground.includes(terminal))) {
    if (!readsInputs) return 'Ligue o cátodo do LED amarelo ao GND do Uno e confira se não há fios extras no retorno.';
    return 'Confira o GND comum: cátodos em uso, terminal livre do botão e extremo livre do potenciômetro.';
  }
  return '';
}

export const starter = `const int botao = 2;  // D2 recebe o botão ligado ao GND.
const int potenciometro = A0;  // A0 lê a tensão do terminal central.
const int leds[] = {9, 10};  // Os dois LEDs externos ficam em D9 e D10.
const int quantidade = 2;  // O vetor tem índices 0 e 1.

void setup() {  // Prepara o circuito uma vez por reinício.
  pinMode(botao, INPUT_PULLUP);  // Solto = HIGH; pressionado = LOW.
  for (int i = 0; i < quantidade; i++) {  // Percorre os dois pinos do vetor.
    pinMode(leds[i], OUTPUT);  // Prepara cada LED como saída.
  }  // Todos os LEDs estão configurados.
  Serial.begin(9600);  // Abra o Monitor Serial em 9600 baud.
}  // A configuração inicial termina aqui.

void loop() {  // Lê as entradas e atualiza as saídas continuamente.
  int leitura = analogRead(potenciometro);  // Valor de A0: 0 a 1023.
  int brilho = map(leitura, 0, 1023, 0, 255);  // Valor PWM: 0 a 255.
  if (digitalRead(botao) == HIGH) {  // O botão está solto.
    for (int i = 0; i < quantidade; i++) {  // Apaga os dois LEDs.
      analogWrite(leds[i], 0);  // PWM zero deixa o LED apagado.
    }  // Nenhum LED deve permanecer aceso.
    delay(20);  // Mantém a bancada responsiva entre leituras.
    return;  // A próxima volta lerá o botão novamente.
  }  // Ao pressionar, continue a partir daqui.
  for (int i = 0; i < quantidade; i++) {  // Visite D9 e depois D10.
    // TODO 1: use analogWrite(leds[i], brilho) para acender um LED.
    // TODO 2: envie leitura e leds[i] ao Monitor Serial.
    // TODO 3: espere e apague esse LED antes da próxima posição.
  }  // A sequência volta ao primeiro LED.
  delay(20);  // Evita um loop vazio enquanto você completa os TODOs.
}  // O Arduino volta ao início de loop().`;
