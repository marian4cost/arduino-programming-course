# Jornada simulada: do Arduino básico ao bare-metal

**Persona simulada:** Lia, aluna que concluiu o primeiro curso. Montou LEDs em D8–D10, botão em D2 e potenciômetro em A0, mas nunca programou registradores. Percorreu a trilha “Arduino por dentro” sem consultar soluções primeiro. Esta é uma avaliação didática simulada, não um teste com uma aluna real.

| Momento | Frustração da Lia | Adaptação no curso de Programação para Arduino |
| --- | --- | --- |
| Mapa de portas | “D10 é o bit 10?” | Tabela com os mesmos pinos do projeto e exercício de previsão de bit; D10 corresponde a PB2 no Uno R3. |
| Primeira máscara | “Se escrevo PORTB inteiro, por que os outros LEDs mudam?” | Comparação entre função Arduino e `|=`/`&= ~`, que preservam outros bits; diferença entre `|` e `||`. |
| Botão com pull-up | “Pressionado deveria ser HIGH.” | Código completo com botão entre D2 e GND e explicação solto=HIGH, pressionado=LOW; ligação entre DDRD, PORTD e PIND. |
| Ciclo do programa | “Onde foram parar setup() e loop()?” | Sketch Arduino e programa C completos lado a lado, com `main()` e `while (1)`. |
| ADC e PWM | “analogWrite é só ligar PORTB?” | Aviso de que ADC e timer são periféricos; desafio distingue D9/PB1/OC1A no curso básico de D6/PD6/OC0A no exemplo bare-metal. |

## Sequência adotada

Depois da prática de vetores e antes do desafio final: (1) mapa de pinos e registradores; (2) dois códigos completos para o mesmo circuito; (3) três previsões com correção causal. A aluna pode avançar livremente, e a prática registra conclusão após as três respostas corretas.

O minicurso continua com **300 minutos**: 65 + 75 + 45 + 50 minutos de módulos, 55 minutos de projeto e 10 minutos de pausa. A ponte ocupa os últimos **10 minutos dos 50** de “Vetores e integração”; as atividades anteriores desse módulo ocupam os 40 minutos restantes. O curso bare-metal continua sendo o lugar para aprofundar registradores, ADC e timers.

## Limites

- Os exemplos usam especificamente **Arduino Uno R3 com ATmega328P**; Uno R4, ESP32 e Raspberry Pi têm arquitetura e mapeamento diferentes.
- A bancada de previsão é um modelo didático; ela verifica escolhas conceituais e não executa C nem simula eletricamente o circuito.
- O programa C pressupõe compilação e gravação para ATmega328P. A montagem física precisa de resistor em série com o LED.

## Referências técnicas

- [Pinout oficial do Arduino Uno R3](https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf)
- [ATmega328P, datasheet da Microchip](https://www.microchip.com/en-us/product/ATmega328P)
- [Arduino: Secrets of Arduino PWM](https://docs.arduino.cc/tutorials/generic/secrets-of-arduino-pwm/)
