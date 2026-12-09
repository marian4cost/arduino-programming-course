#include "uart.h" // Usa tentativas imediatas de recepção e transmissão.

int main(void) { // Ponto de entrada do programa AVR em C.
    uart_init(UART_BAUD_9600); // Define a mesma taxa para receber e devolver os bytes.
    uart_rx_t received; // Guarda o último byte recebido e seus erros.
    bool pending = false; // Indica se received contém um byte ainda por transmitir.

    for (;;) { // Repete as consultas enquanto a placa está ligada.
        if (!pending && uart_try_read(&received) == UART_OK) { // Só lê quando não há devolução pendente.
            pending = received.errors == 0; // Descarta dados marcados com erro de recepção.
        } // Um byte válido fica guardado até ser aceito pelo transmissor.
        if (pending && uart_try_write(received.byte) == UART_OK) { // Tenta devolver o mesmo byte.
            pending = false; // Libera a leitura seguinte apenas após UDR0 aceitar o byte.
        } // Se a transmissão estiver ocupada, repete a tentativa no próximo giro.
    } // Continua atendendo a USART0 por polling.
} // Encerra a definição de main.
