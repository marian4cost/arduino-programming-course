# Casos de teste do piloto UART

Registre a taxa selecionada, a montagem, a entrada, o resultado observado e se corresponde ao esperado. Os casos abaixo apresentam resultados esperados para execução em bancada ou em simulador com suporte à USART0.

## Terminal serial e LED

| Caso | Programa e estímulo | Resultado esperado |
| --- | --- | --- |
| Transmissão ao iniciar | Abra o terminal a 9 600 bit/s, 8N1 e reinicie `01_transmitir`. | Recebe os bytes de `UART 9600 8N1`, seguidos por `0D 0A` em hexadecimal. O texto aparece uma vez por reset. |
| Eco | Em `02_eco`, desligue o eco local e envie `abc` com intervalo entre os bytes. | Recebe `abc`, preservando ordem e caixa. |
| Eco binário | Em `02_eco`, envie `00 0D 0A FF` em hexadecimal e observe em modo hexadecimal. | Recebe `00 0D 0A FF` byte a byte. |
| Comandos | Reinicie `03_comandos_led` e envie, um por vez, `? L ? D ? x` (sem os espaços). | As respostas são `0 1 1 0 0 E` (sem os espaços). O LED acende com `L` e apaga com `D`. |
| Terminadores | Envie `L` seguido dos bytes `0D 0A`. | Recebe apenas um byte `1`. O LED fica ligado. |
| Outro perfil | Altere `02_eco` para `UART_BAUD_115200`, recompile, grave e ajuste o terminal. | Eco correto para bytes espaçados quando as duas pontas toleram as taxas reais. |
| Comparações | Repita comandos e terminadores nas versões Arduino e de registradores diretos. | As três versões têm o mesmo protocolo para bytes válidos. |

## Registradores e condições de erro

| Caso | Procedimento | Resultado esperado |
| --- | --- | --- |
| Perfis | Em um depurador ou simulador, observe `UBRR0`, `UCSR0A` e `UCSR0C` após cada inicialização. | 9 600 usa divisor 103 e U2X0 = 0. 115 200 usa divisor 16 e U2X0 = 1. Ambos usam 8N1 e têm RX/TX habilitados sem interrupções. |
| Argumento inválido | Ao testar o driver isolado, configure um perfil válido e chame `uart_init((uart_baud_t)99)`. | `UART_INVALID_ARG`, sem alteração da configuração ou do estado interno de TX. |
| Leitura vazia | Com RX vazio, inicialize os dois campos da variável de saída com valores conhecidos. Chame `uart_try_read`. | `UART_EMPTY` e os campos preservam seus valores. |
| Destino nulo | Com um byte disponível, chame `uart_try_read(NULL)` e depois passe um destino válido. | A primeira chamada devolve `UART_INVALID_ARG`. A segunda consome o byte pendente. |
| TX ocupado | Em duas ou mais tentativas consecutivas rápidas, acompanhe o valor de UDRE0 e faça uma tentativa enquanto ele for zero. | `UART_BUSY` e os bytes aceitos anteriormente saem sem alteração. Repetir a tentativa quando UDRE0 voltar a um permite enviar o byte pendente. |
| Eco com pendência | Em um simulador, mantenha UDRE0 em zero durante a tentativa de eco de um byte válido. Disponibilize outro byte em RX e depois libere UDRE0. | O primeiro byte permanece pendente. O seguinte só é lido após o primeiro ser aceito em TX. |
| TX concluído | Consulte `uart_tx_idle()` antes de escrever, logo após aceitar o byte e após observar o bit de parada do último quadro. | Verdadeiro após a inicialização, falso durante o envio e verdadeiro após a conclusão. Volta a falso ao enviar outro byte mesmo com TXC0 anteriormente em um. |
| Erro de quadro | Use uma fonte serial controlada (ou simulador) para apresentar `L` com bit de parada em nível baixo. Mantenha o LED inicialmente apagado. | FE0 acompanha o byte entregue pelo driver. As versões AVR C descartam o comando, sem resposta ou alteração do LED. |
| Overrun | Pause o atendimento por polling e injete mais quadros do que o receptor pode guardar. Retome o polling e inspecione os bytes e os erros. | Pode haver dados perdidos. DOR0 sinaliza a ocorrência conforme o ponto em que o receptor detectou a perda. |
| Paridade | Observe UPE0 com o periférico configurado em 8N1. Para testar a propagação da máscara, use um modelo que permita injetá-la antes de ler UDR0. | Em 8N1, UPE0 permanece zero. Se o modelo injeta UPE0, `UART_RX_PARITY_ERROR` aparece em `errors`. |
