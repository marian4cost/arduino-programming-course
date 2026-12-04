export const adcMax = 1023;
export const pwmMax = 255;
export const initialThreshold = 300;

const supplyVoltage = 5;
const fixedResistance = 10_000;
const capacitance = 100e-6;
export const rcTimeConstant = fixedResistance * capacitance;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function voltageToAdc(voltage) {
  return Math.round(adcMax * voltage / supplyVoltage);
}

export function readLdr(brightness, threshold) {
  const resistance = 80_000 - 790 * clamp(brightness, 0, 100);
  const voltage = supplyVoltage * fixedResistance / (resistance + fixedResistance);
  const adc = voltageToAdc(voltage);
  return { resistance, voltage, adc, ledOn: adc < threshold };
}

export function readRc(time, charging) {
  const decay = Math.exp(-Math.max(0, time) / rcTimeConstant);
  const voltage = supplyVoltage * (charging ? 1 - decay : decay);
  const adc = voltageToAdc(voltage);
  const pwm = Math.trunc(adc * pwmMax / adcMax);
  return { voltage, adc, pwm };
}

export function ldrSketch(threshold) {
  return `const int sensor = A0;  // Lê o nó entre o LDR e o resistor de 10 kΩ.
const int led = 9;  // Controla o LED externo através do resistor de 330 Ω.
const int limiar = ${threshold};  // Define o limite na escala do ADC.
void setup() {  // Executa uma vez ao ligar.
  pinMode(led, OUTPUT);  // Configura D9 como saída digital.
  Serial.begin(9600);  // Inicia a comunicação a 9600 baud.
}  // Encerra a configuração.
void loop() {  // Repete a medição e atualiza o LED.
  int leitura = analogRead(sensor);  // Lê A0 na escala de 0 a 1023.
  bool aceso = leitura < limiar;  // Acende somente abaixo do limiar.
  digitalWrite(led, aceso ? HIGH : LOW);  // Aplica o estado em D9.
  Serial.print("A0: ");  // Identifica o valor medido.
  Serial.print(leitura);  // Mostra a leitura de A0.
  Serial.print(" | Limiar: ");  // Identifica o valor de comparação.
  Serial.print(limiar);  // Mostra o limiar adotado.
  Serial.print(" | LED: ");  // Identifica o estado da saída.
  Serial.println(aceso ? "ACESO" : "APAGADO");  // Mostra o estado do LED.
  delay(100);  // Dá tempo para acompanhar as linhas no Monitor Serial.
}  // Volta a ler A0.`;
}

export const rcSketch = `const int sensor = A0;  // Mede a tensão no terminal positivo do capacitor.
const int led = 9;  // Usa a saída PWM D9 do Arduino Uno.
void setup() {  // Executa uma vez ao ligar.
  pinMode(led, OUTPUT);  // Configura o pino do LED como saída.
  Serial.begin(9600);  // Inicia a comunicação a 9600 baud.
}  // Encerra a configuração.
void loop() {  // Repete a leitura do capacitor e ajusta o brilho.
  int leitura = analogRead(sensor);  // Lê A0 na escala de 0 a 1023.
  int pwm = map(leitura, 0, 1023, 0, 255);  // Converte o ADC para a escala inteira de PWM.
  analogWrite(led, pwm);  // Ajusta o ciclo de trabalho dos pulsos em D9.
  Serial.print("A0: ");  // Identifica o valor medido.
  Serial.print(leitura);  // Mostra a leitura de A0.
  Serial.print(" | PWM D9: ");  // Identifica o comando enviado ao LED.
  Serial.println(pwm);  // Mostra o valor de PWM.
  delay(50);  // Dá tempo para acompanhar as linhas no Monitor Serial.
}  // Volta a ler A0.`;
