import { starter } from './circuit';

export const stages = [
  {
    id: 'led',
    title: 'Testar um LED',
    minutes: 15,
    instructions: [
      'Monte o ramo D9 → resistor de 220 Ω → ânodo (+) do LED amarelo. Ligue o cátodo (−) ao GND.',
      'Confira a montagem, abra Código Arduino e preveja o que acontece. Execute e confirme que D9 alterna entre aceso e apagado.',
    ],
    file: 'desafio_led.ino',
    source: `const int led = 9;  // D9 controla o LED amarelo.
const int esperaMs = 500;  // Duração de cada estado, em milissegundos.

void setup() {  // Executa uma vez ao ligar.
  pinMode(led, OUTPUT);  // Configura D9 como saída.
}  // A configuração termina aqui.

void loop() {  // Repete o ciclo de pisca.
  digitalWrite(led, HIGH);  // Acende o LED.
  delay(esperaMs);  // Mantém o LED aceso por meio segundo.
  digitalWrite(led, LOW);  // Apaga o LED.
  delay(esperaMs);  // Mantém o LED apagado pelo mesmo tempo.
}  // Volta ao início do ciclo.`,
  },
  {
    id: 'inputs',
    title: 'Ler as entradas no Serial',
    minutes: 15,
    instructions: [
      'Mantenha o LED amarelo. Ligue o botão entre D2 e GND. Ligue os extremos do potenciômetro a 5 V e GND e o terminal central a A0.',
      'Execute e compare o Monitor Serial a 9600 baud. Confira D2 solto (1, HIGH) e pressionado (0, LOW). Teste A0 no mínimo, no meio e no máximo.',
    ],
    file: 'desafio_entradas.ino',
    source: `const int botao = 2;  // D2 lê o botão ligado ao GND.
const int potenciometro = A0;  // A0 lê a tensão do terminal central.
const int amostraMs = 200;  // Pausa entre mensagens do Monitor Serial.

void setup() {  // Executa uma vez ao ligar.
  pinMode(botao, INPUT_PULLUP);  // Solto lê HIGH e pressionado lê LOW.
  Serial.begin(9600);  // Define a velocidade da comunicação.
}  // A configuração termina aqui.

void loop() {  // Faz uma amostra de cada entrada a cada volta.
  int estado = digitalRead(botao);  // Lê 1 ou 0 em D2.
  int leitura = analogRead(potenciometro);  // Lê de 0 a 1023 em A0.
  Serial.print("D2: ");  // Abre a linha com o nome do pino.
  Serial.print(estado);  // Mantém o cursor na mesma linha.
  Serial.print(" | A0: ");  // Separa as duas leituras.
  Serial.println(leitura);  // Escreve o valor e encerra a linha.
  delay(amostraMs);  // Aguarda antes da próxima amostra.
}  // Volta ao início para ler as entradas novamente.`,
  },
  {
    id: 'integration',
    title: 'Integrar vetores e PWM',
    minutes: 25,
    instructions: [
      'Acrescente o LED verde em D10, com outro resistor em série e cátodo no GND.',
      'O sketch já configura D2, D9, D10 e o Monitor Serial. Primeiro complete TODO 1: acenda o LED indicado por leds[i] com o brilho calculado a partir de A0.',
      'Depois complete TODO 2 e TODO 3: escreva A0 e o pino ativo no Monitor Serial, aguarde e apague o LED antes da próxima posição.',
      'Teste A0 em 0, cerca de 512 e 1023: o PWM esperado é 0, 127 e 255. Confirme a alternância entre D9 e D10; ao soltar o botão, os dois LEDs devem apagar.',
    ],
    file: 'desafio_arduino.ino',
    source: starter,
  },
];

export const stageMinutes = stages.reduce((total, stage) => total + stage.minutes, 0);
