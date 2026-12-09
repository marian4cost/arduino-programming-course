export const uartFiles = {
  'include/uart.h': `#ifndef UART_H // Evita processar este cabeçalho mais de uma vez.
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
`,
  'src/uart.c': `#include "uart.h" // Importa os tipos e a interface pública.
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
`,
  'examples/01_transmitir/main.c': `#include "uart.h" // Usa a escrita bloqueante e a consulta de fim da transmissão.

int main(void) { // Ponto de entrada do programa AVR em C.
    static const char message[] = "UART 9600 8N1\\r\\n"; // Texto enviado após cada reinicialização.
    uart_init(UART_BAUD_9600); // Configura o perfil constante de 9 600 bit/s.

    for (const char *p = message; *p != '\\0'; ++p) { // Percorre apenas os bytes do texto.
        uart_write((uint8_t)*p); // Espera por espaço e entrega o caractere para UDR0.
    } // Todos os bytes já foram aceitos pelo transmissor.
    while (!uart_tx_idle()) { // Espera o último bit de parada sair da linha.
    } // A saída física terminou.

    for (;;) { // Mantém o programa em execução após enviar uma única linha.
    } // O laço se repete até a próxima reinicialização.
} // Encerra a definição de main.
`,
  'examples/02_eco/main.c': `#include "uart.h" // Usa tentativas imediatas de recepção e transmissão.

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
`,
  'examples/03_comandos_led/main.c': `#include "uart.h" // Importa o driver UART do piloto.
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
            case '\\r': // Ignora o retorno de carro do terminal.
            case '\\n': // Ignora a quebra de linha do terminal.
                continue; // Não envia resposta para CR ou LF.
            default: // Qualquer outro byte é um comando desconhecido.
                uart_write('E'); // Responde com o byte ASCII E.
                continue; // Mantém o estado do LED e volta ao polling.
        } // Os comandos válidos L, D e ? chegam à mesma resposta.
        uart_write((PORTB & _BV(PB2)) != 0 ? '1' : '0'); // Envia um único byte com o estado de saída.
    } // Repete o atendimento de comandos.
} // Encerra a definição de main.
`,
  'comparacoes/arduino_serial/arduino_serial.ino': `#include <Arduino.h> // Importa o core Arduino usado nesta comparação em C++.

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
        case '\\r': // Ignora o retorno de carro do terminal.
        case '\\n': // Ignora a quebra de linha do terminal.
            return; // Não envia resposta para CR ou LF.
        default: // Qualquer outro byte é um comando desconhecido.
            Serial.write(static_cast<uint8_t>('E')); // Envia exatamente um byte ASCII E.
            return; // Volta ao core sem alterar o LED.
    } // Os comandos L, D e ? chegam à resposta de estado.
    Serial.write(static_cast<uint8_t>(digitalRead(ledPin) == HIGH ? '1' : '0')); // Responde um byte ASCII.
} // Termina um ciclo de atendimento.
`,
  'comparacoes/registradores_diretos/main.c': `#include <avr/io.h> // Importa os registradores do ATmega328P sem usar o driver.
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
            case '\\r': // Ignora o retorno de carro do terminal.
            case '\\n': // Ignora a quebra de linha do terminal.
                continue; // Volta ao polling sem emitir resposta.
            default: // O byte não corresponde a um comando.
                send_byte('E'); // Responde com E e mantém o estado do LED.
                continue; // Retoma o recebimento.
        } // L, D e ? chegam à mesma resposta de estado.
        send_byte((PORTB & _BV(PB2)) != 0 ? '1' : '0'); // Responde com o byte ASCII 1 ou 0.
    } // Repete o atendimento por polling.
} // Encerra a definição de main.
`,
  Makefile: `# Compila os exemplos de AVR C, com e sem o driver UART.
AVR_CC ?= avr-gcc
AVR_OBJCOPY ?= avr-objcopy
CPPFLAGS += -Iinclude -DF_CPU=16000000UL
AVR_CFLAGS := -mmcu=atmega328p -std=c11 -Os -Wall -Wextra -Werror

# Cada exemplo tem um main próprio e gera seu próprio ELF.
DRIVER_EXAMPLES := build/01_transmitir.elf build/02_eco.elf build/03_comandos_led.elf
ELFS := $(DRIVER_EXAMPLES) build/registradores_diretos.elf

.PHONY: all hex clean
all: $(ELFS)

# Inclui o driver apenas nos três exemplos da biblioteca.
$(DRIVER_EXAMPLES): build/%.elf: examples/%/main.c src/uart.c include/uart.h | build
\t$(AVR_CC) $(CPPFLAGS) $(CFLAGS) $(AVR_CFLAGS) $(filter %.c,$^) -o $@

# A versão com registradores diretos compila de forma independente.
build/registradores_diretos.elf: comparacoes/registradores_diretos/main.c | build
\t$(AVR_CC) $(CPPFLAGS) $(CFLAGS) $(AVR_CFLAGS) $< -o $@

build:
\tmkdir -p $@

# Converte os ELFs para a imagem Intel HEX de cada exemplo.
hex: $(ELFS:.elf=.hex)

build/%.hex: build/%.elf
\t$(AVR_OBJCOPY) -O ihex -R .eeprom $< $@

clean:
\trm -rf build
`,
  'README.md': `# Piloto UART em AVR C

Use um Arduino Uno R3 com ATmega328P a 16 MHz, lógica de 5 V e USART0 assíncrona em 8N1 (8 bits, sem paridade e um bit de parada). O driver consulta os registradores por polling e roda em um único fluxo, sem ISR, filas de software ou alocação dinâmica.

## Montagem e terminal

- Conecte o Uno R3 ao computador pela USB e abra a sua porta serial. D0/PD0 é RX e D1/PD1 é TX. Deixe ambos livres ao usar a interface USB da placa.
- Para o exemplo de comandos, ligue D10/PB2 ao ânodo de um LED por um resistor de 330 Ω. Conecte o cátodo ao GND.
- Use 9 600 bit/s, 8N1, sem controle de fluxo e com eco local do terminal desativado. O firmware de comandos aceita terminal com ou sem CR/LF.
- Se for medir os sinais, compartilhe o GND com o instrumento e use entradas compatíveis com 5 V. A USART da placa trabalha com níveis lógicos digitais de 0 a 5 V.

## Compilação e execução

1. Extraia o pacote e entre na pasta que contém o Makefile. Instale GNU Make, AVR-GCC, avr-libc e AVR Binutils.
2. Execute \`make\` para gerar quatro ELFs em \`build/\`, ou \`make hex\` para também gerar os arquivos Intel HEX.
3. Grave um programa por vez. Para um Uno R3 com bootloader padrão, feche o terminal e use o AVRDUDE com a porta da sua placa. Exemplo com \`01_transmitir\` em Linux:

   \`\`\`sh
   avrdude -p atmega328p -c arduino -P /dev/ttyACM0 -b 115200 -D -U flash:w:build/01_transmitir.hex:i
   \`\`\`

   Os 115 200 bit/s do comando são a taxa de gravação do bootloader. Após gravar, abra o terminal a 9 600 bit/s. Para observar a primeira mensagem, pressione RESET com o terminal aberto.
4. Para a comparação Arduino, abra \`comparacoes/arduino_serial/arduino_serial.ino\` no Arduino IDE, selecione Arduino Uno e faça o upload como sketch.

| Programa | Comportamento a observar |
| --- | --- |
| \`01_transmitir\` | Envia \`UART 9600 8N1\` uma vez, seguido por CR e LF. Aguarda o fim físico do envio. |
| \`02_eco\` | Devolve cada byte válido, inclusive CR, LF e bytes que o terminal não exibe como texto. |
| \`03_comandos_led\` | Liga, desliga ou consulta o LED com a biblioteca UART. |
| \`registradores_diretos\` | Executa o protocolo usando os registradores diretamente em AVR C. |
| \`arduino_serial.ino\` | Executa o protocolo para bytes entregues por \`Serial\` e controla o LED com o core Arduino. |

## Perfis e API

Em modo assíncrono, a taxa real é \`16 000 000 / (N × (UBRR0 + 1))\`, com \`N = 16\` na velocidade normal e \`N = 8\` na velocidade dupla. Um quadro 8N1 ocupa dez tempos de bit, contando início e parada.

| Perfil | U2X0 | UBRR0 | Taxa calculada | Erro relativo à taxa nominal |
| --- | --- | --- | --- | --- |
| \`UART_BAUD_9600\` | 0 | 103 | 9 615,38 bit/s | +0,16% |
| \`UART_BAUD_115200\` | 1 | 16 | 117 647,06 bit/s | +2,12% |

O erro calculado vem da divisão inteira. O relógio e a tolerância do outro dispositivo também afetam a comunicação. Os programas de demonstração começam em 9 600 bit/s. Para testar o segundo perfil, altere a chamada de inicialização de um dos três exemplos do driver, recompile, grave e ajuste a taxa do terminal.

| Operação | Contrato |
| --- | --- |
| \`uart_init(perfil)\` | Chame antes das operações de leitura e escrita. Perfis inválidos devolvem \`UART_INVALID_ARG\` e preservam o estado. Reconfigure somente com o enlace ocioso e sem dados de interesse na recepção, pois desabilitar RX esvazia a fila de hardware. |
| \`uart_try_write(byte)\` | Verifica \`UDRE0\`. Retorna \`UART_OK\` quando UDR0 aceita o byte ou \`UART_BUSY\` quando ainda está ocupado. |
| \`uart_write(byte)\` | Bloqueia até UDR0 aceitar o byte. O quadro pode continuar saindo após o retorno. |
| \`uart_try_read(&recebido)\` | Captura \`UCSR0A\` antes de ler \`UDR0\`. Com \`UART_OK\`, preenche \`byte\` e \`errors\`. Com \`UART_EMPTY\`, preserva a saída. Com ponteiro nulo, devolve \`UART_INVALID_ARG\` sem consumir dados. |
| \`uart_tx_idle()\` | Retorna verdadeiro após a inicialização, antes do primeiro envio. Depois, consulta \`TXC0\`, que sinaliza fila de TX vazia e último bit de parada concluído. |

Na escrita, o driver carrega \`UDR0\` e imediatamente limpa \`TXC0\` escrevendo 1 no bit. Assim, um quadro anterior que terminou entre as operações não deixa um indicador antigo para o novo envio. A segunda escrita ocorre em poucos ciclos em execução sem interrupções, enquanto o novo quadro leva pelo menos 1 360 ciclos. A máscara preserva \`U2X0\` e evita copiar os outros bits de status de volta ao registrador.

\`errors\` reúne FE0 (parada inválida), DOR0 (perda de um ou mais quadros por excesso de dados) e UPE0 (paridade incorreta quando habilitada). Em 8N1, UPE0 permanece em zero. O eco guarda um byte pendente quando TX está ocupado e espera UDR0 aceitá-lo antes de buscar outro. A recepção por hardware tem capacidade limitada. Rajadas acima da capacidade de atendimento podem perder dados. Use envio interativo ou aguarde a resposta antes de mandar o próximo comando.

## Protocolo do LED

| Entrada ASCII | Efeito | Resposta ASCII |
| --- | --- | --- |
| \`L\` | Liga o LED | \`1\` |
| \`D\` | Desliga o LED | \`0\` |
| \`?\` | Consulta o estado | \`1\` ou \`0\` |
| CR ou LF | Ignora | Nenhum byte |
| Qualquer outro byte válido | Preserva o estado | \`E\` |

Cada resposta contém um único byte, sem quebra de linha. As duas versões AVR C descartam os bytes cujas marcações de erro são diferentes de zero, antes de qualquer ação no LED. O sketch Arduino opera apenas sobre os bytes que o core disponibiliza. A API \`Serial\` não expõe FE0, DOR0 e UPE0 ao sketch por byte.

Use [os casos de teste](testes/casos.md) para registrar o comportamento observado em sua placa ou simulador.

## Referências

- [Datasheet do ATmega328P, seção USART0](https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf#page=144)
- [Pinagem do Arduino Uno R3](https://content.arduino.cc/assets/A000066-full-pinout.pdf)
- [Arduino Serial.begin](https://docs.arduino.cc/language-reference/en/functions/communication/serial/begin/)
`,
  'testes/casos.md': `# Casos de teste do piloto UART

Registre a taxa selecionada, a montagem, a entrada, o resultado observado e se corresponde ao esperado. Os casos abaixo apresentam resultados esperados para execução em bancada ou em simulador com suporte à USART0.

## Terminal serial e LED

| Caso | Programa e estímulo | Resultado esperado |
| --- | --- | --- |
| Transmissão ao iniciar | Abra o terminal a 9 600 bit/s, 8N1 e reinicie \`01_transmitir\`. | Recebe os bytes de \`UART 9600 8N1\`, seguidos por \`0D 0A\` em hexadecimal. O texto aparece uma vez por reset. |
| Eco | Em \`02_eco\`, desligue o eco local e envie \`abc\` com intervalo entre os bytes. | Recebe \`abc\`, preservando ordem e caixa. |
| Eco binário | Em \`02_eco\`, envie \`00 0D 0A FF\` em hexadecimal e observe em modo hexadecimal. | Recebe \`00 0D 0A FF\` byte a byte. |
| Comandos | Reinicie \`03_comandos_led\` e envie, um por vez, \`? L ? D ? x\` (sem os espaços). | As respostas são \`0 1 1 0 0 E\` (sem os espaços). O LED acende com \`L\` e apaga com \`D\`. |
| Terminadores | Envie \`L\` seguido dos bytes \`0D 0A\`. | Recebe apenas um byte \`1\`. O LED fica ligado. |
| Outro perfil | Altere \`02_eco\` para \`UART_BAUD_115200\`, recompile, grave e ajuste o terminal. | Eco correto para bytes espaçados quando as duas pontas toleram as taxas reais. |
| Comparações | Repita comandos e terminadores nas versões Arduino e de registradores diretos. | As três versões têm o mesmo protocolo para bytes válidos. |

## Registradores e condições de erro

| Caso | Procedimento | Resultado esperado |
| --- | --- | --- |
| Perfis | Em um depurador ou simulador, observe \`UBRR0\`, \`UCSR0A\` e \`UCSR0C\` após cada inicialização. | 9 600 usa divisor 103 e U2X0 = 0. 115 200 usa divisor 16 e U2X0 = 1. Ambos usam 8N1 e têm RX/TX habilitados sem interrupções. |
| Argumento inválido | Ao testar o driver isolado, configure um perfil válido e chame \`uart_init((uart_baud_t)99)\`. | \`UART_INVALID_ARG\`, sem alteração da configuração ou do estado interno de TX. |
| Leitura vazia | Com RX vazio, inicialize os dois campos da variável de saída com valores conhecidos. Chame \`uart_try_read\`. | \`UART_EMPTY\` e os campos preservam seus valores. |
| Destino nulo | Com um byte disponível, chame \`uart_try_read(NULL)\` e depois passe um destino válido. | A primeira chamada devolve \`UART_INVALID_ARG\`. A segunda consome o byte pendente. |
| TX ocupado | Em duas ou mais tentativas consecutivas rápidas, acompanhe o valor de UDRE0 e faça uma tentativa enquanto ele for zero. | \`UART_BUSY\` e os bytes aceitos anteriormente saem sem alteração. Repetir a tentativa quando UDRE0 voltar a um permite enviar o byte pendente. |
| Eco com pendência | Em um simulador, mantenha UDRE0 em zero durante a tentativa de eco de um byte válido. Disponibilize outro byte em RX e depois libere UDRE0. | O primeiro byte permanece pendente. O seguinte só é lido após o primeiro ser aceito em TX. |
| TX concluído | Consulte \`uart_tx_idle()\` antes de escrever, logo após aceitar o byte e após observar o bit de parada do último quadro. | Verdadeiro após a inicialização, falso durante o envio e verdadeiro após a conclusão. Volta a falso ao enviar outro byte mesmo com TXC0 anteriormente em um. |
| Erro de quadro | Use uma fonte serial controlada (ou simulador) para apresentar \`L\` com bit de parada em nível baixo. Mantenha o LED inicialmente apagado. | FE0 acompanha o byte entregue pelo driver. As versões AVR C descartam o comando, sem resposta ou alteração do LED. |
| Overrun | Pause o atendimento por polling e injete mais quadros do que o receptor pode guardar. Retome o polling e inspecione os bytes e os erros. | Pode haver dados perdidos. DOR0 sinaliza a ocorrência conforme o ponto em que o receptor detectou a perda. |
| Paridade | Observe UPE0 com o periférico configurado em 8N1. Para testar a propagação da máscara, use um modelo que permita injetá-la antes de ler UDR0. | Em 8N1, UPE0 permanece zero. Se o modelo injeta UPE0, \`UART_RX_PARITY_ERROR\` aparece em \`errors\`. |
`,
};
