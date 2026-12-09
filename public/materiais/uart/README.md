# Piloto UART em AVR C

Use um Arduino Uno R3 com ATmega328P a 16 MHz, lógica de 5 V e USART0 assíncrona em 8N1 (8 bits, sem paridade e um bit de parada). O driver consulta os registradores por polling e roda em um único fluxo, sem ISR, filas de software ou alocação dinâmica.

## Montagem e terminal

- Conecte o Uno R3 ao computador pela USB e abra a sua porta serial. D0/PD0 é RX e D1/PD1 é TX. Deixe ambos livres ao usar a interface USB da placa.
- Para o exemplo de comandos, ligue D10/PB2 ao ânodo de um LED por um resistor de 330 Ω. Conecte o cátodo ao GND.
- Use 9 600 bit/s, 8N1, sem controle de fluxo e com eco local do terminal desativado. O firmware de comandos aceita terminal com ou sem CR/LF.
- Se for medir os sinais, compartilhe o GND com o instrumento e use entradas compatíveis com 5 V. A USART da placa trabalha com níveis lógicos digitais de 0 a 5 V.

## Compilação e execução

1. Extraia o pacote e entre na pasta que contém o Makefile. Instale GNU Make, AVR-GCC, avr-libc e AVR Binutils.
2. Execute `make` para gerar quatro ELFs em `build/`, ou `make hex` para também gerar os arquivos Intel HEX.
3. Grave um programa por vez. Para um Uno R3 com bootloader padrão, feche o terminal e use o AVRDUDE com a porta da sua placa. Exemplo com `01_transmitir` em Linux:

   ```sh
   avrdude -p atmega328p -c arduino -P /dev/ttyACM0 -b 115200 -D -U flash:w:build/01_transmitir.hex:i
   ```

   Os 115 200 bit/s do comando são a taxa de gravação do bootloader. Após gravar, abra o terminal a 9 600 bit/s. Para observar a primeira mensagem, pressione RESET com o terminal aberto.
4. Para a comparação Arduino, abra `comparacoes/arduino_serial/arduino_serial.ino` no Arduino IDE, selecione Arduino Uno e faça o upload como sketch.

| Programa | Comportamento a observar |
| --- | --- |
| `01_transmitir` | Envia `UART 9600 8N1` uma vez, seguido por CR e LF. Aguarda o fim físico do envio. |
| `02_eco` | Devolve cada byte válido, inclusive CR, LF e bytes que o terminal não exibe como texto. |
| `03_comandos_led` | Liga, desliga ou consulta o LED com a biblioteca UART. |
| `registradores_diretos` | Executa o protocolo usando os registradores diretamente em AVR C. |
| `arduino_serial.ino` | Executa o protocolo para bytes entregues por `Serial` e controla o LED com o core Arduino. |

## Perfis e API

Em modo assíncrono, a taxa real é `16 000 000 / (N × (UBRR0 + 1))`, com `N = 16` na velocidade normal e `N = 8` na velocidade dupla. Um quadro 8N1 ocupa dez tempos de bit, contando início e parada.

| Perfil | U2X0 | UBRR0 | Taxa calculada | Erro relativo à taxa nominal |
| --- | --- | --- | --- | --- |
| `UART_BAUD_9600` | 0 | 103 | 9 615,38 bit/s | +0,16% |
| `UART_BAUD_115200` | 1 | 16 | 117 647,06 bit/s | +2,12% |

O erro calculado vem da divisão inteira. O relógio e a tolerância do outro dispositivo também afetam a comunicação. Os programas de demonstração começam em 9 600 bit/s. Para testar o segundo perfil, altere a chamada de inicialização de um dos três exemplos do driver, recompile, grave e ajuste a taxa do terminal.

| Operação | Contrato |
| --- | --- |
| `uart_init(perfil)` | Chame antes das operações de leitura e escrita. Perfis inválidos devolvem `UART_INVALID_ARG` e preservam o estado. Reconfigure somente com o enlace ocioso e sem dados de interesse na recepção, pois desabilitar RX esvazia a fila de hardware. |
| `uart_try_write(byte)` | Verifica `UDRE0`. Retorna `UART_OK` quando UDR0 aceita o byte ou `UART_BUSY` quando ainda está ocupado. |
| `uart_write(byte)` | Bloqueia até UDR0 aceitar o byte. O quadro pode continuar saindo após o retorno. |
| `uart_try_read(&recebido)` | Captura `UCSR0A` antes de ler `UDR0`. Com `UART_OK`, preenche `byte` e `errors`. Com `UART_EMPTY`, preserva a saída. Com ponteiro nulo, devolve `UART_INVALID_ARG` sem consumir dados. |
| `uart_tx_idle()` | Retorna verdadeiro após a inicialização, antes do primeiro envio. Depois, consulta `TXC0`, que sinaliza fila de TX vazia e último bit de parada concluído. |

Na escrita, o driver carrega `UDR0` e imediatamente limpa `TXC0` escrevendo 1 no bit. Assim, um quadro anterior que terminou entre as operações não deixa um indicador antigo para o novo envio. A segunda escrita ocorre em poucos ciclos em execução sem interrupções, enquanto o novo quadro leva pelo menos 1 360 ciclos. A máscara preserva `U2X0` e evita copiar os outros bits de status de volta ao registrador.

`errors` reúne FE0 (parada inválida), DOR0 (perda de um ou mais quadros por excesso de dados) e UPE0 (paridade incorreta quando habilitada). Em 8N1, UPE0 permanece em zero. O eco guarda um byte pendente quando TX está ocupado e espera UDR0 aceitá-lo antes de buscar outro. A recepção por hardware tem capacidade limitada. Rajadas acima da capacidade de atendimento podem perder dados. Use envio interativo ou aguarde a resposta antes de mandar o próximo comando.

## Protocolo do LED

| Entrada ASCII | Efeito | Resposta ASCII |
| --- | --- | --- |
| `L` | Liga o LED | `1` |
| `D` | Desliga o LED | `0` |
| `?` | Consulta o estado | `1` ou `0` |
| CR ou LF | Ignora | Nenhum byte |
| Qualquer outro byte válido | Preserva o estado | `E` |

Cada resposta contém um único byte, sem quebra de linha. As duas versões AVR C descartam os bytes cujas marcações de erro são diferentes de zero, antes de qualquer ação no LED. O sketch Arduino opera apenas sobre os bytes que o core disponibiliza. A API `Serial` não expõe FE0, DOR0 e UPE0 ao sketch por byte.

Use [os casos de teste](testes/casos.md) para registrar o comportamento observado em sua placa ou simulador.

## Referências

- [Datasheet do ATmega328P, seção USART0](https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf#page=144)
- [Pinagem do Arduino Uno R3](https://content.arduino.cc/assets/A000066-full-pinout.pdf)
- [Arduino Serial.begin](https://docs.arduino.cc/language-reference/en/functions/communication/serial/begin/)
