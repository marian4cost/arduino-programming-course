import { analogSketch, makeConditionSketch } from './teaching-sketches';

export const lessons = [
  {
    id: 'analog',
    title: 'Potenciômetro no Monitor Serial',
    description: 'Gire o potenciômetro e compare a tensão estimada com o número que analogRead envia ao Monitor Serial.',
    file: 'leitura_analogica.ino',
    everyday: 'Um controle giratório informa a posição ao aparelho. Aqui o Uno detecta essa posição pela tensão no terminal central.',
    wiring: 'Ligue os extremos a GND e 5 V. Ligue o terminal central a A0 e abra o Monitor Serial a 9600 baud.',
    challenge: 'Antes de girar, anote a leitura esperada no mínimo, no meio e no máximo. Compare as previsões com o Monitor Serial.',
  },
  {
    id: 'blink', icon: 'led', label: 'Primeiro LED', concept: 'Saída digital',
    title: 'Primeiro LED',
    description: 'Altere o intervalo e acompanhe os estados HIGH e LOW no LED externo.',
    file: 'blink.ino',
    everyday: 'Um indicador de máquina em funcionamento pode piscar para chamar a atenção.',
    wiring: 'Ligue D8 a um resistor de 220 a 330 Ω. Ligue o resistor ao ânodo do LED e o cátodo ao GND.',
    challenge: 'Preveja quanto dura um ciclo com 200 ms. Ajuste o controle e verifique se cada ciclo tem duas esperas.',
  },
  {
    id: 'button', icon: 'button', label: 'Botão digital', concept: 'Entrada digital',
    title: 'Botão digital',
    description: 'Pressione o botão virtual e compare a leitura do pino D2 com o estado do LED externo.',
    file: 'botao.ino',
    everyday: 'O botão de um elevador informa um pedido. Uma lâmpada separada confirma que o pedido foi registrado.',
    wiring: 'Ligue o botão entre D2 e GND, usando terminais de lados opostos do botão. O pull-up interno mantém D2 em HIGH quando o botão está solto. Ligue o LED externo a D8 com resistor em série e cátodo no GND.',
    challenge: 'Preveja o que acontece ao inverter LOW e HIGH na comparação. Explique por que pressionar o botão pode apagar o LED nessa versão.',
  },
  {
    id: 'condition',
    title: 'Potenciômetro com três faixas',
    description: 'Gire o potenciômetro ou ajuste a escala. O Monitor Serial mostra a leitura, e o LED acende quando ela chega à faixa Claro.',
    file: 'condicoes.ino',
    everyday: 'Um indicador de iluminação suficiente acende quando a claridade chega ao nível desejado.',
    wiring: 'Ligue as extremidades do potenciômetro a 5 V e GND, e o terminal central a A0. Ligue D8 ao ânodo do LED por um resistor de 220 a 330 Ω e o cátodo ao GND.',
    challenge: 'Preveja o ramo para cada fronteira e confira com os botões. Depois mude só um limite e repita os testes. Explique por que a leitura igual ao limite passa para o próximo ramo.',
  },
  {
    id: 'pwm', icon: 'knob', label: 'Potenciômetro e PWM', concept: 'Entrada analógica',
    title: 'Potenciômetro e PWM',
    description: 'Gire o potenciômetro e observe como a leitura analógica muda o brilho de um LED.',
    file: 'potenciometro_pwm.ino',
    everyday: 'O controle giratório de um abajur com dimmer ajusta o brilho conforme sua posição.',
    wiring: 'Ligue as extremidades do potenciômetro a 5 V e GND e o terminal central ao A0. Ligue D9 ao ânodo do LED por um resistor de 220 a 330 Ω e o cátodo ao GND.',
    challenge: 'Preveja qual pulso fica mais tempo em HIGH, 64 ou 192. Use os botões para conferir. Depois gire o potenciômetro e compare A0, PWM e brilho.',
  },
  {
    id: 'arrays', icon: 'layers', label: 'Sequência com vetores', concept: 'Vetores e repetição',
    title: 'Sequência com vetores',
    description: 'Mude a ordem dos pinos e acompanhe o índice do vetor que acende cada LED.',
    file: 'sequencia.ino',
    everyday: 'Num painel de avisos, uma sequência de lâmpadas pode indicar a ordem das etapas de um processo.',
    wiring: 'Ligue D8, D9 e D10 aos três LEDs. Coloque um resistor de 220 a 330 Ω em série por LED com os cátodos no GND. Ligue o botão de ritmo entre D2 e GND.',
    challenge: 'Inverta o vetor e explique por que o primeiro LED muda. Pressione o botão para testar o ritmo de 150 ms.',
  },
];

export const defaultPins = [8, 9, 10];
export const pwmFromAdc = (adc) => Math.trunc(adc * 255 / 1023);

export function sketch(id, { milliseconds, inverted, reversed, pinOrder = defaultPins, conditionLimits }) {
  if (id === 'analog') return analogSketch;
  if (id === 'condition') return makeConditionSketch(conditionLimits);
  if (id === 'blink') return `const int led = 8;  // D8 controla o LED externo.
const int tempoMs = ${milliseconds};  // Duração de cada estado em milissegundos.

void setup() {  // Executa uma vez ao ligar ou reiniciar.
  pinMode(led, OUTPUT);  // Configura D8 como saída digital.
}  // A configuração inicial termina aqui.

void loop() {  // Repete o ciclo de pisca continuamente.
  digitalWrite(led, HIGH);  // Coloca D8 em HIGH e acende o LED.
  delay(tempoMs);  // Aguarda com o LED aceso.
  digitalWrite(led, LOW);  // Coloca D8 em LOW e apaga o LED.
  delay(tempoMs);  // Aguarda com o LED apagado.
}  // Fim do ciclo. O Arduino chama loop() de novo.`;

  if (id === 'button') return `const int botao = 2;  // D2 recebe o botão ligado ao GND.
const int led = 8;  // D8 controla o LED externo.

void setup() {  // Executa uma vez ao ligar ou reiniciar.
  pinMode(botao, INPUT_PULLUP);  // O resistor interno mantém D2 em HIGH com o botão solto.
  pinMode(led, OUTPUT);  // Configura o pino do LED como saída.
}  // A configuração inicial termina aqui.

void loop() {  // Lê o botão a cada volta.
  bool acender = digitalRead(botao) == ${inverted ? 'HIGH' : 'LOW'};  // ${inverted ? 'Compara com HIGH, a leitura do botão solto.' : 'Compara com LOW, a leitura do botão pressionado.'}
  if (acender) {  // Entra neste bloco se a comparação der true.
    digitalWrite(led, HIGH);  // Acende o LED externo.
  } else {  // Entra aqui se a comparação der false.
    digitalWrite(led, LOW);  // Apaga o LED externo.
  }  // Termina a decisão entre acender e apagar.
}  // O Arduino volta a consultar o botão na próxima execução.`;

  if (id === 'pwm') return `const int potenciometro = A0;  // A0 lê a tensão do terminal central.
const int led = 9;  // D9 tem PWM e controla o LED amarelo.
const unsigned long taxaSerial = 9600;  // Velocidade a selecionar no Monitor Serial.
const unsigned long intervaloMs = 50;  // Pausa em milissegundos entre leituras.

void setup() {  // Executa uma vez ao ligar ou reiniciar.
  pinMode(led, OUTPUT);  // Prepara D9 para controlar o LED.
  Serial.begin(taxaSerial);  // Inicia a comunicação a 9600 baud.
}  // A configuração inicial termina aqui.

void loop() {  // Repete a leitura e o ajuste de brilho.
  int leitura = analogRead(potenciometro);  // No Uno, lê um valor de 0 a 1023.
  int pwm = map(leitura, 0, 1023, 0, 255);  // Converte a leitura para a faixa de PWM.
  analogWrite(led, pwm);  // Ajusta quanto tempo D9 passa em HIGH a cada ciclo.
  Serial.println(leitura);  // Envia a leitura de A0 e encerra a linha.
  delay(intervaloMs);  // Espera antes de ler o potenciômetro outra vez.
}  // Reinicia a leitura na próxima chamada de loop().`;

  const pinNames = { 8: 'ledVermelho', 9: 'ledAmarelo', 10: 'ledVerde' };
  return `const int ledVermelho = 8;  // D8 controla o LED vermelho.
const int ledAmarelo = 9;  // D9 controla o LED amarelo.
const int ledVerde = 10;  // D10 controla o LED verde.
int leds[] = {${pinOrder.map(pin => pinNames[pin]).join(', ')}};  // Guarda os pinos na ordem inicial.
const bool inverterOrdem = ${reversed};  // Se true, inverte a ordem em setup().
const size_t quantidade = sizeof(leds) / sizeof(leds[0]);  // Bytes do vetor ÷ bytes de um item.
const int botao = 2;  // D2 recebe o botão que muda o ritmo.
const int tempoNormalMs = 400;  // Duração do pulso com o botão solto.
const int tempoRapidoMs = 150;  // Duração do pulso com o botão pressionado.

void inverterVetor() {  // Troca os pinos para inverter a sequência.
  for (size_t i = 0; i < quantidade / 2; i++) {  // Percorre só a primeira metade.
    size_t oposto = quantidade - 1 - i;  // Localiza a posição espelhada.
    int temporario = leds[i];  // Guarda o valor antes de sobrescrevê-lo.
    leds[i] = leds[oposto];  // Traz o valor da posição oposta para i.
    leds[oposto] = temporario;  // Move o valor guardado para a posição oposta.
  }  // Termina a troca de um par.
}  // A ordem dos pinos no vetor está invertida.

void piscarLed(int pino, int tempoMs) {  // Recebe o pino e a duração do pulso.
  digitalWrite(pino, HIGH);  // Acende o LED escolhido.
  delay(tempoMs);  // Mantém esse LED aceso pelo tempo recebido.
  digitalWrite(pino, LOW);  // Apaga o LED antes do próximo passo.
}  // Devolve o controle para quem chamou a função.

void setup() {  // Executa uma vez ao ligar ou reiniciar.
  pinMode(botao, INPUT_PULLUP);  // Botão solto lê HIGH; pressionado lê LOW.
  if (inverterOrdem) inverterVetor();  // Inverte a sequência se a opção estiver ativa.
  for (size_t i = 0; i < quantidade; i++) {  // Visita cada índice válido.
    pinMode(leds[i], OUTPUT);  // Configura o pino guardado nessa posição.
  }  // Todos os pinos são configurados ao sair do for.
}  // A configuração inicial termina aqui.

void loop() {  // Percorre a sequência continuamente.
  for (size_t i = 0; i < quantidade; i++) {  // Vai do índice 0 até quantidade - 1.
    int tempoMs = tempoNormalMs;  // Usa 400 ms como padrão a cada volta.
    if (digitalRead(botao) == LOW) {  // Testa se o botão está pressionado.
      tempoMs = tempoRapidoMs;  // Reduz este pulso para 150 ms.
    }  // O tempo deste LED já está definido.
    piscarLed(leds[i], tempoMs);  // Pisca o LED do pino guardado em leds[i].
  }  // O for avança o índice antes de testar se há mais posições.
}  // Quando a sequência termina, loop() recomeça no índice 0.`;
}
