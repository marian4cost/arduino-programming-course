#include <avr/io.h> // Importa os registradores do ATmega328P sem usar o driver.
#include <stdint.h> // Define uint8_t para a leitura de bytes e máscaras.

static void send_byte(uint8_t byte) { // Envia um byte usando a USART0 diretamente.
    while ((UCSR0A & _BV(UDRE0)) == 0) { // Aguarda espaço no registrador de transmissão.
    } // Há espaço para o novo byte.
    UDR0 = byte; // Enfileira o byte. O programa não consulta TXC0.
} // Termina a escrita bloqueante.

int main(void) { // Ponto de entrada do programa AVR em C.
    PORTB &= (uint8_t)~_BV(PB2); // Prepara D10 em nível baixo.
    DDRB |= _BV(DDB2); // Configura PB2 como saída para o LED.
    UCSR0B = 0; // Desabilita RX, TX e suas interrupções durante a configuração.
    UCSR0A = _BV(TXC0); // Seleciona U2X0 = 0 e limpa TXC0 com escrita de um.
    UBRR0H = 0; // Os bits altos do divisor 103 são zero.
    UBRR0L = 103; // Configura 9 600 bit/s nominais a 16 MHz no modo normal.
    UCSR0C = _BV(UCSZ01) | _BV(UCSZ00); // Seleciona modo assíncrono, 8 dados, sem paridade e 1 stop.
    UCSR0B = _BV(RXEN0) | _BV(TXEN0); // Habilita o receptor e o transmissor sem interrupções.

    for (;;) { // Consulta a USART0 e trata os comandos recebidos.
        const uint8_t status = UCSR0A; // Captura a disponibilidade e os erros antes de ler UDR0.
        if ((status & _BV(RXC0)) == 0) { // Nenhum byte completo chegou ao buffer.
            continue; // Consulta novamente no próximo giro.
        } // Pode consumir o byte do primeiro quadro da fila.
        const uint8_t byte = UDR0; // Lê o byte e avança a fila de recepção.
        if ((status & (_BV(FE0) | _BV(DOR0) | _BV(UPE0))) != 0) { // Verifica o estado capturado do mesmo quadro.
            continue; // Descarta o byte com erro antes de executar qualquer comando.
        } // O byte recebido segue para a interpretação do protocolo.

        switch (byte) { // Decide o que fazer com o comando ASCII.
            case 'L': // Comando para ligar o LED.
                PORTB |= _BV(PB2); // Escreve nível alto em D10.
                break; // Em seguida, responde o estado 1.
            case 'D': // Comando para desligar o LED.
                PORTB &= (uint8_t)~_BV(PB2); // Escreve nível baixo em D10.
                break; // Em seguida, responde o estado 0.
            case '?': // Solicita a leitura do estado atual.
                break; // Prossegue sem modificar o LED.
            case '\r': // Ignora o retorno de carro do terminal.
            case '\n': // Ignora a quebra de linha do terminal.
                continue; // Volta ao polling sem emitir resposta.
            default: // O byte não corresponde a um comando.
                send_byte('E'); // Responde com E e mantém o estado do LED.
                continue; // Retoma o recebimento.
        } // L, D e ? chegam à mesma resposta de estado.
        send_byte((PORTB & _BV(PB2)) != 0 ? '1' : '0'); // Responde com o byte ASCII 1 ou 0.
    } // Repete o atendimento por polling.
} // Encerra a definição de main.
