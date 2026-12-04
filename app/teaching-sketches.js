export const variablesSketch = `const int limite = 3;  // Inteiro que fica fixo.
int contagem = 0;  // Inteiro que começa em zero e pode mudar.
float tempoSegundos = 0.5f;  // O sufixo f indica um literal do tipo float.
bool ligado = false;  // Estado lógico que começa desligado.
char modo = 'A';  // Aspas simples delimitam um caractere.

void setup() {  // Executa esta demonstração uma vez por reinício.
  Serial.begin(9600);  // Inicia a comunicação a 9600 baud.
  contagem = contagem + 1;  // Soma 1 e guarda o resultado na mesma variável.
  ligado = true;  // Troca o estado para ligado.

  Serial.print("Modo: ");  // Escreve o rótulo e continua na mesma linha.
  Serial.println(modo);  // Escreve A e encerra a linha.
  Serial.print("Contagem: ");  // Escreve o rótulo da contagem.
  Serial.println(contagem);  // Mostra o valor atualizado, 1.
  Serial.print("Limite: ");  // Escreve o rótulo da constante.
  Serial.println(limite);  // Mostra o valor fixo, 3.
  Serial.print("Tempo em segundos: ");  // Indica a unidade do valor a seguir.
  Serial.println(tempoSegundos);  // Mostra 0.50 com duas casas decimais.
  Serial.print("Ligado (1 = true): ");  // Explica a representação do valor lógico.
  Serial.println(ligado);  // Imprime 1 para true, ou 0 se fosse false.
}  // Termina a demonstração feita durante a configuração.

void loop() {  // O Arduino continua chamando esta função.
}  // Como o corpo está vazio, nenhuma linha nova é impressa.`;

export const serialBaud = 9600;
export const serialInterval = 500;
export const serialSketch = `const unsigned long intervaloMs = ${serialInterval};  // Duração da pausa em milissegundos.
unsigned long leitura = 0;  // Contador inteiro sem sinal, começando em zero.

void setup() {  // Executa uma vez ao ligar ou reiniciar.
  Serial.begin(${serialBaud});  // Inicia a comunicação. Use a mesma taxa no monitor.
}  // A comunicação fica pronta para as mensagens de loop().

void loop() {  // Envia uma linha a cada volta.
  Serial.print("Leitura: ");  // Escreve o rótulo sem pular de linha.
  Serial.println(leitura);  // Escreve o número e encerra a linha.
  leitura++;  // Soma 1 para preparar a próxima mensagem.
  delay(intervaloMs);  // Aguarda 500 ms antes da próxima linha.
}  // O Arduino repete o envio com o contador atualizado.`;

export function repetitionSketch(structure, limit = 3) {
  const repetition = structure === 'for'
    ? `  for (int i = 0; i < limite; i++) {  // Começa em 0, testa i e avança a cada volta.
    Serial.println(i);  // Imprime o valor atual em uma linha própria.
  }  // Volta ao i++ e testa se ainda há números a exibir.`
    : `  int i = 0;  // Inicia o contador antes do while.
  while (i < limite) {  // Testa a condição antes de executar cada volta.
    Serial.println(i);  // Imprime o valor atual em uma linha própria.
    i++;  // Avança para que o contador possa atingir o limite.
  }  // Retorna ao teste com o contador atualizado.`;

  return `const int limite = ${limit};  // A contagem para antes deste número.

void setup() {  // Faz a contagem uma vez por reinício.
  Serial.begin(9600);  // Inicia o envio de números a 9600 baud.
${repetition}
}  // A contagem termina junto com a configuração.

void loop() {  // O Arduino chama esta função continuamente.
}  // O corpo vazio deixa a saída do Monitor Serial como está.`;
}

export const analogSketch = `const int potenciometro = A0;  // O terminal central está ligado a A0.
const int intervaloMs = 200;  // Tempo entre amostras do sensor.

void setup() {  // A placa executa este bloco uma vez.
  Serial.begin(9600);  // Abra o Monitor Serial na mesma velocidade.
}  // A comunicação está pronta.

void loop() {  // A placa repete este bloco.
  int leitura = analogRead(potenciometro);  // Converte a tensão em um inteiro de 0 a 1023.
  Serial.println(leitura);  // Mostra o código do ADC em uma nova linha.
  delay(intervaloMs);  // Aguarda antes de colher a próxima amostra.
}  // A próxima volta lê novamente o potenciômetro.`;

export const defaultConditionLimits = [300, 700];

export function makeConditionSketch([darkLimit, midLightLimit] = defaultConditionLimits) {
  return `const int pinoSensor = A0;  // A0 lê o terminal central do potenciômetro.
const int pinoLed = 8;  // D8 controla o LED externo.
const int limiteEscuro = ${darkLimit};  // Primeira leitura fora da faixa Escuro.
const int limiteMeiaLuz = ${midLightLimit};  // Primeira leitura da faixa Claro.

void setup() {  // Executa uma vez ao ligar ou reiniciar.
  pinMode(pinoLed, OUTPUT);  // Prepara o pino para acender ou apagar o LED.
  Serial.begin(9600);  // Inicia o envio de mensagens para o monitor.
}  // A configuração inicial termina aqui.

void loop() {  // Lê a entrada e escolhe uma faixa a cada volta.
  int leitura = analogRead(pinoSensor);  // Converte a tensão em um valor de 0 a 1023.
  Serial.print("A0: ");  // Escreve o nome da entrada na linha atual.
  Serial.print(leitura);  // Mostra a leitura do potenciômetro.
  Serial.print(" | ");  // Separa o valor da faixa que será impressa a seguir.

  if (leitura < limiteEscuro) {  // Leituras de 0 a ${darkLimit - 1} entram neste bloco.
    Serial.println("Escuro");  // Escreve a faixa e encerra a linha.
    digitalWrite(pinoLed, LOW);  // Mantém o LED apagado na faixa escura.
  } else if (leitura < limiteMeiaLuz) {  // O primeiro teste já excluiu os valores abaixo de ${darkLimit}.
    Serial.println("Meia-luz");  // Informa a faixa de ${darkLimit} a ${midLightLimit - 1}.
    digitalWrite(pinoLed, LOW);  // Mantém o LED apagado nesta faixa.
  } else {  // Leituras a partir de ${midLightLimit} caem aqui.
    Serial.println("Claro");  // Completa a linha quando a leitura chega à faixa clara.
    digitalWrite(pinoLed, HIGH);  // Acende o LED para sinalizar a faixa clara.
  }  // Termina a seleção de uma única faixa.

  delay(200);  // Aguarda 200 ms antes de fazer outra leitura.
}  // A classificação se repete na próxima chamada de loop().`;
}

export const conditionSketch = makeConditionSketch();
