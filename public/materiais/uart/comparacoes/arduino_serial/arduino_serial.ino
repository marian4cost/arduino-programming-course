#include <Arduino.h> // Importa o core Arduino usado nesta comparação em C++.

constexpr uint8_t ledPin = 10; // Seleciona o pino D10 da placa Uno R3.

void setup() { // Executa uma vez após a reinicialização.
    digitalWrite(ledPin, LOW); // Prepara o nível baixo antes de configurar a saída.
    pinMode(ledPin, OUTPUT); // Configura o pino do LED como saída.
    Serial.begin(9600, SERIAL_8N1); // Solicita 9 600 bit/s com 8 dados, sem paridade e 1 stop.
} // Termina a configuração Arduino.

void loop() { // O core Arduino chama esta função repetidamente.
    const int received = Serial.read(); // Lê um byte disponível ou retorna -1 se a fila estiver vazia.
    if (received < 0) { // Nenhum byte foi fornecido pela API Serial.
        return; // Volta ao core até o próximo ciclo.
    } // A partir daqui há um byte disponível no buffer do core.

    switch (received) { // Aplica o mesmo protocolo aos bytes recebidos.
        case 'L': // Comando para ligar o LED.
            digitalWrite(ledPin, HIGH); // Escreve nível alto em D10.
            break; // Em seguida, responde o estado 1.
        case 'D': // Comando para desligar o LED.
            digitalWrite(ledPin, LOW); // Escreve nível baixo em D10.
            break; // Em seguida, responde o estado 0.
        case '?': // Consulta o estado do LED.
            break; // Responde o estado sem alterar a saída.
        case '\r': // Ignora o retorno de carro do terminal.
        case '\n': // Ignora a quebra de linha do terminal.
            return; // Não envia resposta para CR ou LF.
        default: // Qualquer outro byte é um comando desconhecido.
            Serial.write(static_cast<uint8_t>('E')); // Envia exatamente um byte ASCII E.
            return; // Volta ao core sem alterar o LED.
    } // Os comandos L, D e ? chegam à resposta de estado.
    Serial.write(static_cast<uint8_t>(digitalRead(ledPin) == HIGH ? '1' : '0')); // Responde um byte ASCII.
} // Termina um ciclo de atendimento.
