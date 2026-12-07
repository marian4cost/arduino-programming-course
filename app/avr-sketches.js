// Cada exemplo é um programa independente para avr-gcc, ATmega328P, 16 MHz.
export const avrBlink = `#define F_CPU 16000000UL // Informa o clock às rotinas de atraso.
#include <avr/io.h> // Define registradores e índices dos bits do ATmega.
#include <util/delay.h> // Fornece atrasos de avr-libc.
int main(void) { // O startup da biblioteca chama esta função.
  PORTB &= ~(1 << PORTB2); // Prepara o latch PB2 em LOW.
  DDRB |= (1 << DDB2); // Configura D10/PB2 como saída.
  while (1) { // Repete o programa indefinidamente.
    PORTB ^= (1 << PORTB2); // Inverte somente PB2.
    _delay_ms(500); // Espera nominalmente meio segundo.
  } // Encerra uma iteração do laço.
} // Fim da função principal.
`;

export const avrBits = `#include <stdint.h> // Define uint8_t, inteiro de oito bits sem sinal.
int main(void) { // Programa de observação no depurador.
  volatile uint8_t valor = 0xA2; // Inicia em 10100010; volatile mantém o objeto observável.
  valor |= 0x04; // Liga bit 2: resultado 0xA6.
  valor &= (uint8_t)~0x0A; // Limpa bits 1 e 3: resultado 0xA4.
  valor ^= 0x20; // Inverte bit 5: resultado 0x84.
  while (1) { // Mantém o resultado disponível ao depurador.
    (void)valor; // Lê o objeto sem usar seu valor.
  } // Fim da repetição.
} // Fim do programa.
`;

export const avrGpio = `#include <avr/io.h> // Fornece DDR, PORT e PIN.
int main(void) { // Executa depois da inicialização do runtime.
  MCUCR &= ~(1 << PUD); // Permite pull-ups, sem habilitá-los individualmente.
  DDRC &= ~(1 << DDC3); // A3/PC3 torna-se entrada; preserva os outros bits.
  PORTC |= (1 << PORTC3); // Habilita pull-up em PC3; botão liga A3 ao GND.
  PORTB &= ~(1 << PORTB2); // Prepara D10 desligado antes de torná-lo saída.
  DDRB |= (1 << DDB2); // Configura PB2 como saída para LED.
  while (1) { // Consulta continuamente o nível do botão.
    if (!(PINC & (1 << PINC3))) { // LOW em A3 significa botão pressionado.
      PORTB |= (1 << PORTB2); // Acende o LED em PB2.
    } else { // Executa quando a amostra em PC3 é HIGH.
      PORTB &= ~(1 << PORTB2); // Apaga o LED preservando os demais bits.
    } // Encerra a decisão.
  } // Fim da repetição; não há debounce neste exemplo.
} // Fim do programa.
`;
export const avrButton = avrGpio
  .replaceAll('DDRC', 'DDRD').replaceAll('DDC3', 'DDD2')
  .replaceAll('PORTC', 'PORTD').replaceAll('PORTD3', 'PORTD2')
  .replaceAll('PINC', 'PIND').replaceAll('PIND3', 'PIND2')
  .replaceAll('A3/PC3', 'D2/PD2').replaceAll('PC3', 'PD2').replaceAll('A3', 'D2');

export const avrCounter = `#define F_CPU 16000000UL // Define o clock nominal do Uno R3.
#include <avr/io.h> // Disponibiliza DDRD e PORTD.
#include <stdint.h> // Disponibiliza o tipo uint8_t.
#include <util/delay.h> // Disponibiliza _delay_ms.
int main(void) { // Inicia o programa do contador.
  uint8_t c = 0; // Contador modular de oito bits, de 0 a 255.
  PORTD = 0; // Define explicitamente o valor inicial do latch.
  DDRD = 0xFF; // Usa os oito pinos de PORTD como saídas, inclusive RX/TX.
  while (1) { // Repete sem término.
    c = c + 1; // Incrementa antes da espera; após 255 retorna a zero.
    _delay_ms(1000); // Espera nominal de um segundo; instruções adicionam tempo.
    PORTD = c; // Publica o byte somente depois da espera.
  } // Fim da iteração.
} // Fim do programa.
`;

export const avrAdc = `#define F_CPU 16000000UL // Clock usado no cálculo do prescaler.
#include <avr/io.h> // Define os registradores do ADC e GPIO.
#include <stdint.h> // Fornece uint16_t para guardar dez bits.
static uint16_t adc_read(void) { // Lê somente ADC0, selecionado na inicialização.
  ADCSRA |= (1 << ADSC); // Solicita uma conversão única.
  while (ADCSRA & (1 << ADSC)) { // Aguarda enquanto o hardware converte.
  } // ADSC foi limpo pelo hardware ao terminar.
  return ADC; // avr-gcc lê ADCL antes de ADCH pelo acesso de 16 bits.
} // Fim da função de leitura.
int main(void) { // Programa independente, sem core Arduino.
  DDRC &= ~(1 << DDC0); // Configura A0/PC0 como entrada.
  PORTC &= ~(1 << PORTC0); // Desativa pull-up para não alterar o potenciômetro.
  DIDR0 |= (1 << ADC0D); // Desliga o buffer digital em ADC0 para esta leitura analógica.
  PORTB &= ~(1 << PORTB2); // Prepara LED de alerta desligado.
  DDRB |= (1 << DDB2); // Configura D10/PB2 como saída.
  ADMUX = (1 << REFS0); // AVCC como referência, ADLAR=0 e canal ADC0.
  ADCSRB = 0; // Mantém sem gatilho automático neste exemplo dedicado.
  ADCSRA = (1 << ADEN) | (1 << ADPS2) | (1 << ADPS1) | (1 << ADPS0); // Habilita ADC a 16 MHz/128=125 kHz.
  (void)adc_read(); // Descarta uma primeira conversão antes do uso contínuo.
  while (1) { // Faz medições sucessivas por consulta.
    uint16_t amostra = adc_read(); // Guarda 0..1023 sem perder os dois bits superiores.
    if (amostra > 512) { // Ativa acima do limiar, aproximadamente meia referência.
      PORTB |= (1 << PORTB2); // Acende o alerta.
    } else { // Inclui exatamente 512 na condição de LED apagado.
      PORTB &= ~(1 << PORTB2); // Apaga o alerta.
    } // Fim da comparação.
  } // Fim da repetição.
} // Fim do programa.
`;

export const avrPwm = `#define F_CPU 16000000UL // Define o clock nominal para atraso e frequência.
#include <avr/io.h> // Fornece os registradores do Timer0.
#include <stdint.h> // Fornece int16_t para percorrer 255 até zero sem underflow.
#include <util/delay.h> // Fornece o atraso entre níveis de brilho.
int main(void) { // Firmware C independente do core Arduino.
  PORTD &= ~(1 << PORTD6); // Prepara o latch PD6 em LOW.
  DDRD |= (1 << DDD6); // Define D6/PD6/OC0A como saída.
  TCCR0B = 0; // Para o Timer0 durante a configuração.
  TCCR0A = (1 << COM0A1) | (1 << WGM01) | (1 << WGM00); // Não invertido; Fast PWM com TOP=255.
  TCNT0 = 0; // Inicia a contagem no começo do período.
  OCR0A = 0; // Define o primeiro valor de comparação.
  TIMSK0 = 0; // Este programa usa PWM em hardware sem interrupção.
  TCCR0B = (1 << CS01) | (1 << CS00); // WGM02=0; prescaler 64; frequência 976,5625 Hz.
  while (1) { // Repete a rampa de brilho.
    for (int16_t nivel = 0; nivel <= 255; ++nivel) { // Sobe até o valor máximo.
      OCR0A = (uint8_t)nivel; // Atualiza o duty cycle no canal A.
      _delay_ms(5); // Espera nominalmente cinco milissegundos por nível.
    } // Fim da subida.
    for (int16_t nivel = 254; nivel >= 0; --nivel) { // Desce sem repetir o topo e sem retorno unsigned.
      OCR0A = (uint8_t)nivel; // Reduz gradualmente o tempo em HIGH.
      _delay_ms(5); // Dá tempo de observar a mudança de brilho.
    } // Fim da descida.
  } // A onda continua sendo gerada pelo periférico durante os atrasos.
} // Fim do programa; OCR0A=0 pode produzir um pulso estreito no modo Fast PWM.
`;

export const avrProject = `#include <avr/io.h> // Fornece registradores e nomes dos bits.
#include <stdint.h> // Define o tipo usado nas máscaras explícitas.
int main(void) { // Resolve a configuração final do desafio.
  DDRB = 0xA2; // Snapshot didático inicial; não é uma configuração geral do Uno.
  PORTB = 0x51; // Snapshot inicial do latch, com outros bits que devem ser preservados.
  DDRB &= (uint8_t)~0x0A; // Libera PB1/PB3 como entradas antes de alterar o latch.
  PORTB = (PORTB & (uint8_t)~0x0A) | 0x04; // Prepara PB2 HIGH e entradas sem pull-up: 0x55.
  DDRB |= 0x04; // Habilita PB2 como saída após preparar o latch: 0xA4.
  while (1) { // Mantém os registradores no estado final.
  } // Fim da repetição; não há garantia de transição atômica entre os dois registradores.
} // Fim do programa; PB6/PB7 preservados matematicamente, reservados ao cristal no Uno.
`;

export const avrSketches = {
  'avr-blink.c': avrBlink,
  'avr-bits.c': avrBits,
  'avr-gpio.c': avrGpio,
  'avr-button.c': avrButton,
  'avr-counter.c': avrCounter,
  'avr-adc.c': avrAdc,
  'avr-pwm.c': avrPwm,
  'avr-project.c': avrProject,
};
