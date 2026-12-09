# Compila os exemplos de AVR C, com e sem o driver UART.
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
	$(AVR_CC) $(CPPFLAGS) $(CFLAGS) $(AVR_CFLAGS) $(filter %.c,$^) -o $@

# A versão com registradores diretos compila de forma independente.
build/registradores_diretos.elf: comparacoes/registradores_diretos/main.c | build
	$(AVR_CC) $(CPPFLAGS) $(CFLAGS) $(AVR_CFLAGS) $< -o $@

build:
	mkdir -p $@

# Converte os ELFs para a imagem Intel HEX de cada exemplo.
hex: $(ELFS:.elf=.hex)

build/%.hex: build/%.elf
	$(AVR_OBJCOPY) -O ihex -R .eeprom $< $@

clean:
	rm -rf build
