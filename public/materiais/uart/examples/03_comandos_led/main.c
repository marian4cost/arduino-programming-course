#include "uart.h" // Importa o driver UART do piloto.
#include <avr/io.h> // Fornece PORTB, DDRB e PB2 para o LED em D10.

int main(void) { // Ponto de entrada do programa AVR em C.
    PORTB &= (uint8_t)~_BV(PB2); // Prepara o LED desligado antes de habilitar o pino como saída.
    DDRB |= _BV(DDB2); // Configura PB2, pino D10 do Uno R3, como saída.
    uart_init(UART_BAUD_9600); // Inicializa a comunicação com o terminal serial.

    for (;;) { // Trata um comando por vez.
        uart_rx_t received; // Recebe um byte junto aos seus erros.
        if (uart_try_read(&received) != UART_OK || received.errors != 0) { // Descarta quadros marcados antes de interpretar o byte.
            continue; // Aguarda o próximo byte disponível.
        } // A partir daqui há um comando recebido sem marcações de erro.

        switch (received.byte) { // Interpreta o valor do byte em ASCII.
            case 'L': // Comando para ligar o LED.
                PORTB |= _BV(PB2); // Escreve nível alto em D10.
                break; // Em seguida, responde o estado 1.
            case 'D': // Comando para desligar o LED.
                PORTB &= (uint8_t)~_BV(PB2); // Escreve nível baixo em D10.
                break; // Em seguida, responde o estado 0.
            case '?': // Consulta o estado do LED.
                break; // Responde o estado sem alterar a saída.
            case '\r': // Ignora o retorno de carro do terminal.
            case '\n': // Ignora a quebra de linha do terminal.
                continue; // Não envia resposta para CR ou LF.
            default: // Qualquer outro byte é um comando desconhecido.
                uart_write('E'); // Responde com o byte ASCII E.
                continue; // Mantém o estado do LED e volta ao polling.
        } // Os comandos válidos L, D e ? chegam à mesma resposta.
        uart_write((PORTB & _BV(PB2)) != 0 ? '1' : '0'); // Envia um único byte com o estado de saída.
    } // Repete o atendimento de comandos.
} // Encerra a definição de main.
