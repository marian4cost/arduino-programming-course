#ifndef UART_H // Evita processar este cabeçalho mais de uma vez.
#define UART_H // Marca o cabeçalho como processado.

#include <stdbool.h> // Define o tipo bool usado na consulta do transmissor.
#include <stdint.h> // Define uint8_t para bytes e máscaras.

typedef enum { // Seleciona um dos perfis para o ATmega328P a 16 MHz.
    UART_BAUD_9600, // Usa U2X0 = 0 e UBRR0 = 103.
    UART_BAUD_115200, // Usa U2X0 = 1 e UBRR0 = 16.
} uart_baud_t; // Tipo aceito pela inicialização.

typedef enum { // Resultado de uma operação da UART.
    UART_OK, // Operação bem-sucedida. Na leitura, consulte errors.
    UART_BUSY, // O registrador de transmissão está ocupado.
    UART_EMPTY, // Não há byte disponível. A saída permanece intacta.
    UART_INVALID_ARG, // Perfil inválido ou ponteiro de saída nulo.
} uart_result_t; // Tipo retornado pelas operações que podem falhar.

enum { // Máscaras combináveis para os erros associados ao byte recebido.
    UART_RX_FRAME_ERROR = 1u << 4, // FE0 indica bit de parada inválido.
    UART_RX_OVERRUN = 1u << 3, // DOR0 indica perda por excesso de dados na recepção.
    UART_RX_PARITY_ERROR = 1u << 2, // UPE0 indica erro de paridade quando habilitada.
}; // Zero indica ausência das três marcações de erro.

typedef struct { // Agrupa o byte e o estado capturados na mesma leitura.
    uint8_t byte; // Byte lido de UDR0.
    uint8_t errors; // Combinação das máscaras UART_RX_*.
} uart_rx_t; // Fornecido pelo chamador a uart_try_read.

uart_result_t uart_init(uart_baud_t baud); // Inicializa ou reconfigura com a linha ociosa.
uart_result_t uart_try_write(uint8_t byte); // Tenta carregar UDR0 imediatamente.
void uart_write(uint8_t byte); // Espera por espaço em UDR0 e carrega o byte.
uart_result_t uart_try_read(uart_rx_t *out); // Consulta RX e lê um byte sem esperar.
bool uart_tx_idle(void); // Indica se todo o quadro já saiu, inclusive o bit de parada.

#endif // Encerra a proteção do cabeçalho.
