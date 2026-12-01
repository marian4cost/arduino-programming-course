export const solutionWires = [
  ['uno.d9', 'r1.a'],
  ['r1.b', 'yellow.anode'],
  ['uno.d10', 'r2.a'],
  ['r2.b', 'green.anode'],
  ['uno.d2', 'button.a'],
  ['uno.a0', 'pot.wiper'],
  ['uno.vcc', 'pot.a'],
  ['uno.gnd', 'yellow.cathode'],
  ['uno.gnd', 'green.cathode'],
  ['uno.gnd', 'button.b'],
  ['uno.gnd', 'pot.b'],
];

export const solutionSketch = `const int botao = 2;  // D2 lê o botão ligado ao GND.
const int potenciometro = A0;  // A0 lê o terminal central do potenciômetro.
const int ledAmarelo = 9;  // D9 controla o LED amarelo por PWM.
const int ledVerde = 10;  // D10 controla o LED verde por PWM.
const int leds[] = {ledAmarelo, ledVerde};  // Guarda a ordem dos dois LEDs.
const size_t quantidade = sizeof(leds) / sizeof(leds[0]);  // Conta os elementos do vetor.
const int tempoPassoMs = 300;  // Duração aproximada de cada etapa.
const int pausaMs = 20;  // Intervalo entre leituras durante uma etapa.
const int pausaSoltoMs = 100;  // Intervalo entre leituras com o botão solto.
const int semPino = 0;  // Valor usado para indicar que nenhum LED está aceso.

void mostrarLeitura(int leitura, int pinoAtivo) {  // Registra uma amostra no Monitor Serial.
  Serial.print("A0: ");  // Escreve o rótulo sem quebrar a linha.
  Serial.print(leitura);  // Mostra o valor lido, de 0 a 1023.
  Serial.print(" | Pino ativo: ");  // Separa a leitura do estado das saídas.
  if (pinoAtivo == semPino) {  // Verifica se há um LED aceso.
    Serial.println("nenhum");  // Informa que ambos os LEDs estão apagados.
  } else {  // Se houver um LED aceso, informa qual é o pino.
    Serial.print("D");  // Identifica o número a seguir como um pino digital.
    Serial.println(pinoAtivo);  // Escreve o número e encerra a linha.
  }  // Termina a escolha da mensagem.
}  // Volta ao ponto que chamou esta função.

void setup() {  // A placa executa esta configuração uma vez por reinício.
  pinMode(botao, INPUT_PULLUP);  // Botão solto lê HIGH e pressionado lê LOW.
  for (size_t i = 0; i < quantidade; i++) {  // Visita os índices 0 e 1.
    pinMode(leds[i], OUTPUT);  // Configura o pino guardado neste índice como saída.
    analogWrite(leds[i], 0);  // Começa com este LED apagado.
  }  // Os dois LEDs ficam prontos e apagados.
  Serial.begin(9600);  // Use 9600 baud também no Monitor Serial.
}  // A próxima função chamada pela placa é loop().

void loop() {  // Repete a sequência enquanto o botão estiver pressionado.
  for (size_t i = 0; i < quantidade; i++) {  // Escolhe primeiro D9 e depois D10.
    int pino = leds[i];  // Usa o índice para obter o pino desta etapa.
    int tempoDecorrido = 0;  // Soma apenas o tempo das pausas desta etapa.
    while (tempoDecorrido < tempoPassoMs) {  // Atualiza a entrada ao longo da etapa.
      int leitura = analogRead(potenciometro);  // Lê A0 novamente a cada pausa curta.
      if (digitalRead(botao) == HIGH) {  // Detecta que o botão está solto.
        analogWrite(pino, 0);  // Apaga o LED desta etapa. O outro já está apagado.
        mostrarLeitura(leitura, semPino);  // Registra o estado de repouso.
        delay(pausaSoltoMs);  // Limita a frequência das mensagens no repouso.
        return;  // Encerra esta rodada de loop(). Na próxima, começa por D9.
      }  // Com o botão pressionado, continua para o ajuste do brilho.
      int pwm = map(leitura, 0, 1023, 0, 255);  // Converte a leitura em valor de PWM.
      analogWrite(pino, pwm);  // Controla apenas o LED escolhido.
      if (tempoDecorrido == 0) {  // Envia uma amostra no início de cada etapa.
        int pinoAtivo = pino;  // Considera ativo o pino desta etapa.
        if (pwm == 0) {  // Com PWM zero, este LED também fica apagado.
          pinoAtivo = semPino;  // Indica que nenhum pino está acendendo um LED.
        }  // Agora a indicação corresponde ao brilho da amostra.
        mostrarLeitura(leitura, pinoAtivo);  // Exibe a leitura e o pino na mesma linha.
      }  // As leituras seguintes atualizam o brilho durante a mesma etapa.
      delay(pausaMs);  // Mantém a saída por 20 ms antes de ler as entradas de novo.
      tempoDecorrido = tempoDecorrido + pausaMs;  // Soma a pausa ao tempo da etapa.
    }  // Encerra a etapa depois de somar cerca de 300 ms de pausas.
    analogWrite(pino, 0);  // Apaga o LED atual antes de avançar no vetor.
  }  // Ao terminar D10, a próxima rodada de loop() volta ao D9.
}  // A placa chama loop() de novo.`;
