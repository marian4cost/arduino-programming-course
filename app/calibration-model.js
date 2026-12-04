export const windowSize = 8;
export const samplePeriod = 200;
const noise = [0, 18, -12, 28, -22, 12, -27, 8, 14, -17, 5, -7];

export function addSample(history, position, withNoise) {
  const next = (history.at(-1)?.index ?? -1) + 1;
  const raw = Math.round(135 + position * 750 / 1023) + (withNoise ? noise[next % noise.length] : 0);
  const window = [...history.slice(-(windowSize - 1)).map(sample => sample.raw), raw];
  const filtered = Math.trunc(window.reduce((sum, value) => sum + value, 0) / window.length);
  return [...history.slice(-31), { index: next, raw, filtered }];
}

export const calibrationSketch = `const int sensor = A0;  // O terminal central do potenciômetro vai para A0.
const size_t janela = ${windowSize};  // Número máximo de leituras na média.
const unsigned long intervaloMs = ${samplePeriod};  // Tempo entre amostras.
int leituras[janela] = {};  // Vetor que guarda as últimas leituras.
size_t indice = 0;  // Posição que receberá a próxima amostra.
size_t usados = 0;  // Quantas posições já receberam leituras.
long soma = 0;  // Soma das amostras que ainda estão no vetor.
int minimo = 0;  // Limite inferior antes de calibrar.
int maximo = 1023;  // Limite superior antes de calibrar.

void setup() {  // Executa uma vez ao ligar.
  Serial.begin(9600);  // Configure o Monitor Serial a 9600 baud.
}  // Fim da configuração.

void loop() {  // Repete a leitura, a média e a conversão.
  int bruta = analogRead(sensor);  // Lê um valor de 0 a 1023.
  soma -= leituras[indice];  // Retira da soma a leitura que será substituída.
  leituras[indice] = bruta;  // Guarda a nova leitura no vetor.
  soma += bruta;  // Inclui a nova amostra na soma.
  indice = (indice + 1) % janela;  // Volta ao índice zero após a última posição.
  if (usados < janela) usados++;  // No início, conta só as posições realmente preenchidas.
  int filtrada = soma / usados;  // Calcula a média móvel na escala de A0.

  while (Serial.available() > 0) {  // Lê comandos de calibração do Monitor Serial.
    char comando = Serial.read();  // Use m para mínimo, M para máximo e p para consultar a posição.
    if (comando == 'm' && filtrada < maximo) minimo = filtrada;  // Marca o mínimo filtrado.
    if (comando == 'M' && filtrada > minimo) maximo = filtrada;  // Marca o máximo filtrado.
    if (comando == 'p') {  // Mostra a porcentagem apenas sob consulta no Monitor Serial.
      int porcentagem = map(constrain(filtrada, minimo, maximo), minimo, maximo, 0, 100);  // Usa a escala calibrada.
      Serial.print("Posicao calibrada (%): ");  // Identifica a medida.
      Serial.println(porcentagem);  // Envia a posição de 0 a 100.
    }  // O gráfico contínuo usa só leituras na escala de A0.
  }  // Ignora outros caracteres e limites invertidos.

  Serial.print("Bruta:");  // Identifica a primeira série no Plotter.
  Serial.print(bruta);  // Imprime a amostra atual.
  Serial.print("\\tFiltrada:");  // Separa e nomeia a segunda série.
  Serial.println(filtrada);  // Imprime a média e encerra a linha.
  delay(intervaloMs);  // Espera pela próxima amostra.
}  // Volta a ler A0.`;
