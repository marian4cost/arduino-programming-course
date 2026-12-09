#include "uart.h" // Usa a escrita bloqueante e a consulta de fim da transmissão.

int main(void) { // Ponto de entrada do programa AVR em C.
    static const char message[] = "UART 9600 8N1\r\n"; // Texto enviado após cada reinicialização.
    uart_init(UART_BAUD_9600); // Configura o perfil constante de 9 600 bit/s.

    for (const char *p = message; *p != '\0'; ++p) { // Percorre apenas os bytes do texto.
        uart_write((uint8_t)*p); // Espera por espaço e entrega o caractere para UDR0.
    } // Todos os bytes já foram aceitos pelo transmissor.
    while (!uart_tx_idle()) { // Espera o último bit de parada sair da linha.
    } // A saída física terminou.

    for (;;) { // Mantém o programa em execução após enviar uma única linha.
    } // O laço se repete até a próxima reinicialização.
} // Encerra a definição de main.
