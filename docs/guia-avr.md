# Guia do percurso C e registradores

O alvo dos exemplos é **Arduino Uno R3 com ATmega328P, 16 MHz, lógica de 5 V**. Faça primeiro o minicurso de programação para Arduino ou tenha familiaridade com variáveis, condições e laços. Uno R4, ESP32 e placas RP2040 têm arquiteturas e registradores diferentes.

## Como acompanhar

1. Abra `/cursos/avr/` e use o sumário para escolher um módulo.
2. Leia a explicação antes de abrir a bancada. Preveja o resultado em papel.
3. Nas páginas com comparação, alterne **C · registradores** e **Arduino · funções prontas**. São programas completos para ambientes diferentes.
4. Abra **Como usar esta atividade**, mude uma variável por vez e acompanhe o código e o resultado.
5. Responda à questão e avance para a correção. Uma resposta errada aparece ao lado da correta, com a diferença explicada.
6. No desafio, preserve também os bits que não foram pedidos. Conferir somente o LED é insuficiente.

A aula guiada reserva 260 minutos aos módulos, 30 ao desafio e 10 à pausa. Os assuntos de continuidade são estudos posteriores, fora das cinco horas. O tempo é um planejamento de aula, não uma limitação de uso da plataforma.

## Compilar um exemplo C

Baixe o arquivo pelo botão **Baixar .c**. Estes exemplos possuem `main(void)`, usam AVR-GCC e avr-libc e **não são sketches .ino**. Não os cole num projeto Arduino que já forneça `main` através do core.

Com `avr-gcc`, `avr-libc` e `avr-objcopy` disponíveis, compile um exemplo salvo como `main.c`:

Antes, execute `avr-gcc --version` e `avr-objcopy --version`. Se um comando não existir, instale a toolchain AVR da sua distribuição. Se a compilação reclamar que `avr/io.h` não foi encontrado, confira os cabeçalhos `avr-libc`; um erro que aponta uma linha do seu `.c` pede corrigir o código. Não use o compilador C do computador para este alvo.

```sh
avr-gcc -mmcu=atmega328p -std=gnu11 -Os -Wall -Wextra main.c -o main.elf
avr-objcopy -O ihex -R .eeprom main.elf main.hex
avr-size main.elf
```

O resultado esperado é `main.elf` após a compilação e `main.hex` após o `avr-objcopy`. `avr-size` mostra o uso de memória do ELF; isso ainda não grava nada na placa.

Os arquivos que usam atrasos declaram `F_CPU` antes de incluir `util/delay.h`. O valor informa a frequência às rotinas; não muda o oscilador nem os fusíveis. `-Os` habilita a otimização necessária às rotinas de atraso. Os cabeçalhos fornecem os nomes dos registradores e o startup prepara o ambiente C antes de chamar `main`.

A compilação produz um firmware, mas não o grava. Na placa física, confira o modelo, a interface, a porta e o procedimento de gravação apropriado ao bootloader ou programador. Nenhum exercício exige alterar fusíveis.

## Da bancada virtual à montagem

- Desconecte a alimentação para montar e confira o GND comum.
- Use LED externo com resistor de 330 Ω em série; confirme ânodo e cátodo. O brilho desenhado é ilustrativo.
- Botão de entrada com pull-up fecha para GND; pressionado é LOW.
- Potenciômetro de 10 kΩ: extremos em 5 V/GND e cursor em A0.
- PB6/PB7 são do oscilador no Uno R3; PC6 é RESET. Não os trate como conectores livres.
- D0/D1 compartilham a UART. O contador de PORTD inteiro é uma ilustração de registrador, sem comunicação serial simultânea.

O simulador trabalha com operações definidas pelos controles. Não compila C, não emula instruções AVR e não calcula correntes ou transientes de todos os componentes. Flutuação e conflito são indicados como estados indeterminados, em vez de uma falsa leitura LOW.

A página de ADC usa uma escala ideal de 1024 faixas, sem ruído, tolerância ou tempo de aquisição. A página de PWM descreve especificamente Fast PWM de Timer0, TOP 255 e prescaler 64. O tratamento de OCR0A = 0 difere do desligamento explícito feito por `analogWrite(6, 0)`.

## Referências

- [Microchip · ATmega328P e datasheet](https://www.microchip.com/en-us/product/atmega328p)
- [Arduino · manipulação de portas](https://docs.arduino.cc/retired/hacking/software/PortManipulation/) — a descrição simplificada de PIN como somente leitura deve ser complementada pela regra AVR de escrita de 1 para alternar PORT.
- [avr-libc · atrasos e F_CPU](https://avrdudes.github.io/avr-libc/avr-libc-user-manual/group__util__delay.html)
- [Análise dos materiais fornecidos e recomendações](analise-fontes-avr.md)
