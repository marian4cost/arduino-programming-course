export const blinkMs = 500;
export const debounceMs = 30;
export const sampleMs = 5;

export const initialTiming = {
  now: 0, ledOn: false, lastBlink: 0, pressed: false, switchedAt: null,
  raw: false, stable: false, rawSince: 0, rawPresses: 0, presses: 0,
};

export function stepTiming(state) {
  const now = state.now + sampleMs;
  const phase = state.switchedAt === null ? 4 : Math.min(4, (now - state.switchedAt) / sampleMs - 1);
  const raw = phase % 2 === 0 ? state.pressed : !state.pressed;
  const changed = raw !== state.raw;
  const rawSince = changed ? now : state.rawSince;
  const stable = now - rawSince >= debounceMs ? raw : state.stable;
  const blink = now - state.lastBlink >= blinkMs;
  return {
    ...state, now, raw, rawSince, stable,
    rawPresses: state.rawPresses + Number(changed && raw),
    presses: state.presses + Number(stable && !state.stable),
    ledOn: blink ? !state.ledOn : state.ledOn,
    lastBlink: blink ? now : state.lastBlink,
  };
}

export const timingSketch = `const int led = 8;  // D8 controla o LED externo via resistor.
const int botao = 2;  // O botão liga D2 ao GND ao apertar.
const unsigned long intervaloLed = ${blinkMs};  // Intervalo entre trocas do LED.
const unsigned long janelaDebounce = ${debounceMs};  // Tempo em que D2 precisa ficar estável.
unsigned long ultimaTrocaLed = 0;  // Marca o instante da última troca.
unsigned long ultimaMudanca = 0;  // Marca a última mudança da leitura bruta.
bool ledAceso = false;  // Guarda o comando atual de D8.
int leituraAnterior = HIGH;  // Guarda a última amostra de D2.
int leituraEstavel = HIGH;  // Guarda o estado confirmado de D2.
unsigned long apertos = 0;  // Conta somente os apertos confirmados.

void setup() {  // Executa uma vez ao ligar ou reiniciar.
  pinMode(led, OUTPUT);  // Prepara a saída digital.
  digitalWrite(led, LOW);  // Começa com o LED apagado.
  pinMode(botao, INPUT_PULLUP);  // D2 lê HIGH solto e LOW pressionado.
  Serial.begin(9600);  // Abra o Monitor Serial na mesma velocidade.
}  // Termina a configuração.

void loop() {  // Repete sem esperar dentro de delay().
  unsigned long agora = millis();  // Lê o relógio uma vez por volta.
  if (agora - ultimaTrocaLed >= intervaloLed) {  // Verifica se é hora de piscar.
    ultimaTrocaLed = agora;  // Guarda o instante da troca.
    ledAceso = !ledAceso;  // Inverte o estado do LED.
    digitalWrite(led, ledAceso);  // Aplica o novo estado em D8.
  }  // O programa segue para o botão mesmo fora da hora de piscar.

  int leitura = digitalRead(botao);  // Consulta D2 nesta mesma volta.
  if (leitura != leituraAnterior) {  // Detecta inclusive os repiques do contato.
    ultimaMudanca = agora;  // Reinicia a janela de estabilidade.
    leituraAnterior = leitura;  // Guarda a amostra para o próximo teste.
  }  // Se a amostra não mudou, o relógio de estabilidade segue.
  if (leitura != leituraEstavel && agora - ultimaMudanca >= janelaDebounce) {  // Confirma a mudança estável.
    leituraEstavel = leitura;  // Aceita o novo estado do botão.
    if (leituraEstavel == LOW) {  // Conta a transição de solto para apertado.
      apertos++;  // Soma um evento mesmo que o botão permaneça pressionado.
      Serial.print("Apertos: ");  // Escreve o rótulo.
      Serial.println(apertos);  // Mostra o total e encerra a linha.
    }  // Soltar confirma HIGH sem somar um aperto.
  }  // As mudanças rápidas que não duraram 30 ms ficam de fora.
}  // Volta a conferir o LED e o botão.`;
