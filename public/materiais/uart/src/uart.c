#include "uart.h" // Importa os tipos e a interface pública.
#include <avr/io.h> // Fornece registradores e bits do ATmega328P.
#include <stddef.h> // Fornece NULL para validar o ponteiro de recepção.

static bool wrote; // Registra se UDR0 recebeu um byte desde a inicialização.

uart_result_t uart_init(uart_baud_t baud) { // Configura a USART0 em modo assíncrono 8N1.
    uint16_t divisor; // Guarda o valor de UBRR0 para o perfil solicitado.
    uint8_t speed; // Guarda somente o bit U2X0 a ser escrito em UCSR0A.

    switch (baud) { // Valida o perfil antes de modificar registradores ou estado.
        case UART_BAUD_9600: // Perfil de 9 600 bits por segundo.
            divisor = 103; // 16 MHz / (16 × (103 + 1)) ≈ 9 615 bit/s.
            speed = 0; // Usa a velocidade assíncrona normal.
            break; // Perfil válido, pode aplicar a configuração.
        case UART_BAUD_115200: // Perfil de 115 200 bits por segundo.
            divisor = 16; // 16 MHz / (8 × (16 + 1)) ≈ 117 647 bit/s.
            speed = _BV(U2X0); // Usa a velocidade assíncrona dupla.
            break; // Perfil válido, pode aplicar a configuração.
        default: // Rejeita qualquer valor sem perfil correspondente.
            return UART_INVALID_ARG; // Preserva registradores e estado do driver.
    } // Encerra a seleção do perfil.

    UCSR0B = 0; // Desabilita RX, TX e as interrupções durante a configuração.
    UCSR0A = speed | _BV(TXC0); // Define U2X0 e limpa TXC0 escrevendo um nesse bit.
    UBRR0H = (uint8_t)(divisor >> 8); // Escreve primeiro os bits altos do divisor.
    UBRR0L = (uint8_t)divisor; // Completa a configuração do gerador de baud.
    UCSR0C = _BV(UCSZ01) | _BV(UCSZ00); // Seleciona modo assíncrono, 8 bits, sem paridade e 1 stop.
    UCSR0B = _BV(RXEN0) | _BV(TXEN0); // Habilita RX/TX sem interrupções, com UCSZ02 em zero.
    wrote = false; // Faz a consulta indicar TX ocioso até o primeiro envio deste perfil.
    return UART_OK; // Indica que o perfil foi configurado.
} // Termina a rotina de inicialização.

uart_result_t uart_try_write(uint8_t byte) { // Tenta enfileirar um byte no transmissor.
    const uint8_t status = UCSR0A; // Captura o estado e o bit U2X0 antes de escrever.
    if ((status & _BV(UDRE0)) == 0) { // Sem espaço em UDR0, o chamador pode tentar depois.
        return UART_BUSY; // Preserva o byte que já está em UDR0 e mantém TXC0 intacto.
    } // A partir daqui há espaço no registrador de transmissão.

    const uint8_t clear_txc = (status & _BV(U2X0)) | _BV(TXC0); // Prepara o W1C mantendo apenas U2X0.
    UDR0 = byte; // Enfileira o byte antes de limpar TXC0 para evitar observar o fim do quadro anterior.
    UCSR0A = clear_txc; // Sem ISR, esta escrita ocorre em poucos ciclos, antes do fim do novo quadro.
    wrote = true; // Registra o envio para que a consulta passe a depender de TXC0.
    return UART_OK; // O hardware aceitou o byte para transmissão.
} // Termina a tentativa de escrita.

void uart_write(uint8_t byte) { // Espera por espaço no registrador de transmissão.
    while (uart_try_write(byte) == UART_BUSY) { // Repete a consulta de UDRE0 e preserva o byte.
    } // Retorna quando UDR0 aceita o byte, enquanto o quadro pode ainda estar na linha.
} // Termina a escrita bloqueante.

uart_result_t uart_try_read(uart_rx_t *out) { // Tenta receber sem aguardar outro quadro.
    if (out == NULL) { // Verifica a saída antes de consultar ou consumir a fila do periférico.
        return UART_INVALID_ARG; // O byte pendente continua disponível para um destino válido.
    } // O ponteiro foi validado.

    const uint8_t status = UCSR0A; // Lê RXC0 e os erros do primeiro byte da fila de recepção.
    if ((status & _BV(RXC0)) == 0) { // Nenhum byte completo está disponível.
        return UART_EMPTY; // Mantém os campos de saída com os valores anteriores.
    } // Pode consumir o byte cujo estado já foi capturado.

    out->byte = UDR0; // Lê o byte e avança a fila, inclusive o estado do próximo byte.
    out->errors = status & (UART_RX_FRAME_ERROR | UART_RX_OVERRUN | UART_RX_PARITY_ERROR); // Extrai os erros do byte já lido.
    return UART_OK; // Entrega o byte e suas marcações para o chamador decidir o que fazer.
} // Termina a tentativa de leitura.

bool uart_tx_idle(void) { // Consulta a conclusão física da transmissão.
    return !wrote || (UCSR0A & _BV(TXC0)) != 0; // Após um envio, TXC0 indica fila TX vazia e quadro concluído.
} // Termina a consulta de atividade.
