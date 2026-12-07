# Análise das fontes e proposta didática de AVR

O conjunto fornecido serve de base para um curso introdutório sobre Arduino Uno R3 e ATmega328P, mas reúne uma disciplina mais ampla do que cabe em cinco horas. A proposta é concentrar o encontro em representação de números, operações de bits, GPIO, leitura analógica e PWM. Timers, interrupções, UART, teclado matricial, motores e displays formam uma continuação com pré-requisitos explícitos.

Esta análise é autoral, baseada no texto das cinco exportações e no relatório de leitura dos materiais fotografados. Os dois arquivos de apresentação contêm 7 e 48 slides, respectivamente. As referências abaixo identificam os originais; não representam reprodução integral de seus textos, figuras ou avaliações. A inspeção textual também não certifica a montagem dos circuitos apresentados em imagens. Não foram incorporados nomes de alunos, notas ou fotografias.

## Documentos fornecidos e sua contribuição

| Documento original | Abrangência observada | Aproveitamento e ajuste recomendado |
| --- | --- | --- |
| [Introdução Microcontroladores](https://docs.google.com/presentation/d/1MzZXkfAspz-44SLYFmecNUui0hKkczsSX1K41mH28rI/edit) | Ementa, plataformas, arquitetura, linguagem C e panorama de periféricos. | Usar para situar placa, microcontrolador e firmware. Sua lista de periféricos é um mapa de estudos; watchdog, economia de energia e detalhes de instruções ficam fora das cinco horas. |
| [Microcontroladores — revisão de C](https://docs.google.com/presentation/d/1TJ2c-1KHi3bZmNBZUDDZ6bttRt7LN8L3A37mkC3dyt8/edit) | Compilação, funções, tipos, bases numéricas, lógica booleana, operações e máscaras de bits. | Selecionar apenas a sintaxe necessária à prática e dedicar atenção às diferenças entre operadores lógicos e operações por bit. Corrigir conversões e generalizações sobre tipos, deslocamentos e código de máquina. |
| [Introdução Arduino](https://docs.google.com/document/d/1Wlz6u4fQDqrVJS0lgdIRmBFX2XHV_ITUvwvmMSsMhJY/edit) | Passagem das funções Arduino para registradores, teclado, ADC, motor de passo, interrupções, temporização e serial. | É a principal ponte entre uma API conhecida e o hardware. Separar exemplos Arduino C++ de programas em C sem o core Arduino, corrigir as rotinas e distribuir os tópicos avançados em encontros posteriores. |
| [Exercícios Microcontroladores para prova](https://docs.google.com/document/d/1F3uw3W2G6EwCKp1j7ienSqg8xmbGGBs49ZX00E4H7xM/edit) | Condições com várias entradas, preservação de bits, alternância de direção, sequência temporal e registrador de deslocamento/display. | Extrair as competências: traduzir requisitos em condições, mapear pinos e justificar cada máscara. Elaborar novos problemas; a rotina de envio ao 74HC164 precisa de correção antes de ser usada. |
| [Prova microcontroladores](https://docs.google.com/document/d/1gnlhxVeKAzRLRbvumNpBYjKHgtMyLJ27v0LFTgMdaC4/edit) | ADC com indicação visual, display, Fast PWM, temporização sem bloqueio, debounce e medição de duração de sinal. | Usar como diagnóstico de competências e referência de aprofundamento. Rever limites de intervalos, interpretação do LDR e premissas temporais. Este link apareceu repetido no material recebido e corresponde a um único documento. |

O relatório das fotografias acrescenta dificuldades recorrentes de leitura de registradores: troca entre DDR e PORT, confusão entre número Arduino e índice do bit, comparação indevida do resultado de uma máscara com `1`, e mistura entre “algum” e “todos”. Os quatro enunciados impressos legíveis permitem verificar essas competências; trechos manuscritos cortados não sustentam a reconstrução de novos enunciados. O curso deve atacar essas dificuldades antes de apresentar periféricos adicionais.

## Público e passagem de Arduino para C

A recomendação é para quem já reconhece um circuito simples com LED, resistor, botão e divisor de tensão e conhece atribuição, `if`, funções e repetição. Quem ainda não domina isso deve fazer uma preparação curta antes do encontro. Cinco horas permitem uma introdução acompanhada e prática; não equivalem a domínio de C, eletrônica e periféricos simultaneamente.

Começar com um comportamento observável em `setup()` e `loop()`, associar cada chamada Arduino à sua finalidade e depois reescrever um exemplo pequeno com registradores. Usar uma tabela fixa de correspondência entre pino Arduino, nome AVR e bit. Por exemplo, D10 corresponde a PB2; A3 corresponde a PC3. O número do terminal físico depende do encapsulamento e não deve ser deduzido do nome Arduino.

Cada exemplo deve declarar seu ambiente. Um sketch `.ino` usa C++, o core Arduino e sua inicialização. Um programa AVR em C usa `main()`, headers apropriados e sua própria configuração de periféricos. Chamadas como `Serial.begin()` e `Serial.println()` pertencem ao ambiente Arduino; não devem aparecer como se fossem parte da linguagem C ou uma UART pronta em um programa sem esse core. Alterar registradores de timers em um sketch também pode afetar funções ou bibliotecas que já os utilizam.

## Sequência de cinco horas

Os tempos incluem explicação, demonstração e exercícios. A pausa faz parte dos 300 minutos; os aprofundamentos não entram nessa conta.

| Horário | Duração | Módulo na plataforma e resultado esperado |
| --- | --- | --- |
| 0:00–0:55 | 55 min | Da placa ao byte: alvo, ambiente C, startup, compilação, bases e tipos. |
| 0:55–2:00 | 65 min | Máscaras e GPIO: mapa dos pinos, preservação, DDR/PORT/PIN, LED e bancada. |
| 2:00–2:10 | 10 min | Pausa. |
| 2:10–3:30 | 80 min | Leitura, decisões e tempo: LOW ativo, botão, todos/algum, contador e exercícios. |
| 3:30–4:30 | 60 min | ADC e PWM: configuração, programas completos, bancadas e correções. |
| 4:30–5:00 | 30 min | Desafio de três pinos: tradução, configuração, preservação e explicação da solução. |

Os exercícios de integração descritos abaixo são sugestões para estudo posterior ou substituição planejada de uma atividade. Não se somam automaticamente ao roteiro de 300 minutos.

### Após placa e fluxo de desenvolvimento

**Exercício autoral:** classificar Uno R3, ATmega328P, arquivo fonte, compilador, bootloader e adaptador USB–serial segundo sua função no caminho entre escrever o programa e observar um LED.

**Justificativa:** previne a confusão entre a placa e o chip e entre compilar, transportar dados e gravar firmware. A Uno R3 é uma placa de desenvolvimento; shield é uma placa de expansão. O bootloader e a interface USB–serial permitem o envio usual ao ATmega328P já preparado, mas não constituem um gravador ISP genérico. O uso da placa como Arduino as ISP é uma configuração adicional.

### Após números e operações de bits

**Exercício autoral:** converter 89 decimal e, partindo separadamente do byte `0xA3`, definir os bits selecionados por `0x0C`, limpar os selecionados por `0x20` e alternar os selecionados por `0x81`. Identificar os bits preservados em cada caso.

**Referência de correção:** 89 = `0x59` = `0b01011001`; os três resultados são `0xAF`, `0x83` e `0x22`. As operações correspondem a `|=`, `&= ~` e `^=`. Mostrar o efeito em todos os oito bits é mais informativo que memorizar a expressão.

**Justificativa:** corrige a conversão problemática da revisão e prepara o aluno para modificar um registrador compartilhado sem destruir sua configuração restante. Usar `uint8_t` para explicitar o byte sem sinal; explicar que as promoções inteiras de C ainda existem nas expressões.

### Após GPIO

**Exercício autoral:** configurar um botão em A2/PC2 com pull-up e um LED em D9/PB1 como saída. Prever a leitura com botão aberto, pressionado para GND e entrada sem pull-up. Depois comparar uma saída HIGH livre com a mesma saída forçada externamente a LOW no modelo.

**Referência de correção:** entrada com pull-up e botão aberto tende a HIGH; o botão para GND produz LOW; a entrada aberta sem pull-up é flutuante. A oposição entre uma saída e uma fonte externa é conflito, não uma medição digital confiável. DDR define direção; em entrada, PORT controla o pull-up, sujeito a PUD; em saída, PORT define o latch LOW/HIGH. Ler PIN consulta o nível do pino.

**Justificativa:** distingue direção, latch e leitura física e evita ensinar que todo bit sem leitura definida vale zero. A configuração deve preservar os demais bits, e a ordem das escritas deve ser discutida quando houver exigência sobre transientes.

### Após condições e contador

**Exercício autoral:** com máscara `0x06`, comparar as leituras `0x00`, `0x02` e `0x06` e decidir se há algum HIGH, todos HIGH ou todos LOW. Em seguida, prever um contador `uint8_t` após 260 esperas ideais completas, com primeira escrita após a primeira espera.

**Referência de correção:** `(leitura & mascara) != 0` testa algum HIGH; `== mascara` testa todos HIGH; `== 0` testa todos LOW. Para `0x02`, há algum HIGH, mas não todos. O contador retorna a 4 (`0x04`) após 260 incrementos.

**Justificativa:** o resultado de uma máscara pode ser `2`, `4` ou `6`, e não apenas `1`. Parênteses evitam erros de precedência. A previsão do contador depende de uma origem temporal e de uma ordem de execução declaradas; o modelo ideal não calcula o instante real de cada escrita.

### Após ADC

**Exercício autoral:** dividir as leituras de um potenciômetro em quatro faixas sem sobreposição e testar os valores 255, 256, 511, 512, 767, 768 e 1023.

**Referência de correção:** uma divisão possível é 0–255, 256–511, 512–767 e 768–1023. O ADC continua tendo 1024 códigos possíveis, de 0 a 1023, mesmo que uma montagem específica tenha produzido no máximo 763. A referência e o circuito de entrada determinam como a tensão ocupa essa faixa.

**Justificativa:** torna os limites verificáveis e separa resolução do conversor de alcance observado do sensor. O LDR em divisor mede uma resposta à iluminação e precisa de caracterização para qualquer grandeza física pretendida; não constitui, por si só, um medidor de UV ou um classificador validado de risco de exposição.

### Após PWM

**Exercício autoral:** mapear a faixa ADC 0–1023 para o comando PWM 0–255 e explicar o que o LED recebe para um valor intermediário. Comparar o comando mínimo e máximo da API Arduino com os extremos de um Fast PWM configurado diretamente no Timer0.

**Referência de correção:** o mapeamento inteiro pode usar `leitura * 255UL / 1023`; 682 produz 170. O pino recebe pulsos, e o comando expressa uma proporção nominal de ativação. No Fast PWM não invertido com TOP `0xFF`, `OCR0A = 0` pode produzir um pulso estreito por período, enquanto `OCR0A = 255` produz saída continuamente HIGH. A API `analogWrite()` trata seus extremos de modo próprio, portanto não se deve prometer que escrever qualquer valor em OCR reproduz exatamente toda a API.

**Justificativa:** evita confundir uma faixa de comando com uma tensão analógica contínua ou ignorar os casos especiais do periférico. Um filtro e uma carga introduzem comportamento analógico adicional que não está contido no número escrito.

### Após a integração

**Exercício autoral:** controlar o brilho de um LED por potenciômetro e usar o botão ativo em LOW para impor brilho zero. Antes de executar, preencher uma tabela com extremos do ADC, botão aberto/pressionado e resultado esperado. Explicar quais registradores ou chamadas mudam em cada etapa.

**Justificativa:** reúne leitura, decisão e saída em um projeto pequeno, com resultados observáveis. A avaliação exige prever limites e preservar configurações; copiar um programa funcional sem explicar essas escolhas não demonstra a competência pretendida.

## Correções técnicas necessárias

### GPIO, C e operações de bits

| Ponto das fontes | Tratamento correto no curso |
| --- | --- |
| PIN apresentado como somente leitura. | No ATmega328P, PINx permite ler o nível e escrever `1` para alternar o bit correspondente do latch PORTx; escrever `0` não o altera. Para alternar um bit, preferir a escrita direta da máscara em PINx. Uma operação como `PINB |= mascara` pode reescrever outros bits lidos como `1` e alterná-los também. |
| DDRD chamado de registrador da porta B. | DDRD configura a porta D. No Uno R3, PD0–PD7 correspondem a D0–D7; D0 e D1 também participam da UART. |
| PB6/PB7 descritos como bits sem conexão física. | Esses pinos têm funções de clock. No Uno R3 são usados pelo oscilador e não estão disponíveis como GPIO nos conectores. PC6 é RESET na configuração usual; PC7 não é um GPIO existente no ATmega328P. |
| Base hexadecimal de 89 exibida como 71. | O correto é `0x59`, com binário `0101 1001`; em octal é `131`. Agrupar os bits do mesmo número, sem trocar sua representação no meio do cálculo. |
| C chamado de linguagem funcional por possuir funções. | C é normalmente ensinado como linguagem procedural/imperativa. Ter funções não o torna uma linguagem de programação funcional. Sketches Arduino são compilados como C++. |
| Tipos e deslocamentos descritos como universais. | Tamanho de `int`, sinal de `char`, representação de ponto flutuante e certas operações com valores assinados dependem do ambiente. Declarar a plataforma e preferir tipos de largura explícita para registradores e contadores. Não ensinar overflow de inteiro assinado como retorno modular garantido. |
| Um comando C associado a um ciclo de clock. | Uma instrução C pode gerar nenhuma, uma ou várias instruções de máquina. Duração depende da instrução AVR, otimização e caminho executado. Há instruções específicas de manipulação de bits no AVR; não afirmar que a CPU nunca trabalha com bits individuais. |
| Teste de bit igualado sempre a `1`. | Comparar a máscara com zero ou com a própria máscara, conforme o requisito. `PINB0`, por exemplo, é um índice de bit definido em header, não uma leitura de PB0. Distinguir `&`/`|` de `&&`/`||`. |
| Exemplo de paridade com mensagens invertidas. | Bit zero HIGH indica número ímpar para inteiros sem sinal; LOW indica par. A mensagem deve corresponder à condição efetivamente testada. |

### ADC e periféricos de apresentação

| Ponto das fontes | Tratamento correto no curso |
| --- | --- |
| Validação `if (pino < 9)` no leitor ADC. | Essa condição rejeita os canais válidos pretendidos. Para uma função limitada às entradas A0–A5 do Uno R3, aceitar somente canais 0–5 e rejeitar os demais antes de modificar o MUX. Seleções internas do ADC não equivalem automaticamente a entradas disponíveis na placa. |
| Ajuste do canal por soma indiscriminada em ADMUX. | Preservar referência e alinhamento, limpar os bits do campo MUX e inserir o canal já validado. Guardar os dez bits do resultado em tipo suficientemente largo. A tensão de referência não deve ser tratada como exatamente 5 V em toda montagem. |
| Faixa ADC confundida com o máximo observado no LDR. | Manter a definição 0–1023; declarar os limites medidos e usar intervalos sem sobreposição. Não converter arbitrariamente intensidade luminosa em risco UV. |
| Rotina do 74HC164 repete a seleção do MSB. | Após enviar cada bit e gerar o pulso de clock, avançar o byte, por exemplo com `c <<= 1` para uma transmissão do MSB ao LSB. Sem esse avanço, o código apresentado repete oito vezes o mesmo bit mais significativo. Verificar também a conexão das entradas e a polaridade do display. |
| PWM chamado ou interpretado como conversão D/A pronta. | O ATmega328P oferece PWM, mas não possui um DAC de uso geral integrado. Explicar frequência, proporção de ativação, extremos do modo escolhido e efeito da carga. |

### Temporização e interrupções: corrigir antes do aprofundamento

| Ponto das fontes | Tratamento correto no curso |
| --- | --- |
| `for` vazio ou `asm("")` como garantia de atraso. | O compilador pode transformar o código, e um assembly vazio não cria uma duração física calibrada. Para atrasos bloqueantes, declarar `F_CPU`, compilação e requisitos da avr-libc; para agendamento, usar uma base de tempo adequada. `_delay_ms()` é o nome da função da avr-libc; `delay_ms()` precisa de implementação identificada. |
| Timer2 CTC com `OCR2A = 250` para 1 ms. | Com 16 MHz e prescaler 64, o período de comparação é `(OCR2A + 1) * 64 / 16000000`. São 250 contagens: `OCR2A = 249`. Usar o nome `WGM21` ao configurar Timer2 e declarar explicitamente o modo completo. |
| Faixa de contador sem sinal de 32 bits descrita como `2^(32-1)`. | A faixa é 0 a `2^32 - 1`. Um contador de milissegundos volta a zero após `2^32` ms, cerca de 49,7 dias. O cálculo de tempo decorrido deve considerar essa aritmética modular e os limites do intervalo monitorado. |
| `volatile` tratado como proteção suficiente de um contador. | `volatile` não torna uma leitura de vários bytes atômica em uma CPU de oito bits. Para copiar um contador compartilhado com ISR, obter um snapshot protegido, por exemplo com `ATOMIC_BLOCK(ATOMIC_RESTORESTATE)`, e trabalhar com a cópia fora do bloco. |
| INT0 configurada apenas pelo modo em EICRA. | Além de configurar explicitamente ISC01/ISC00, habilitar INT0 em EIMSK e as interrupções globais com `sei()` quando o programa estiver pronto. A configuração do pino e do pull-up deve corresponder ao circuito. Manter a ISR curta e evitar comunicação bloqueante dentro dela. |
| `micros()` obtida pela simples soma de contador global e TCNT1. | A leitura pode misturar instantes anteriores e posteriores ao overflow. Uma implementação precisa proteger a captura, tratar overflow pendente e combinar base e contador de forma coerente. Apenas marcar a variável como `volatile`, ou ler as duas parcelas em sequência, não resolve a corrida. |
| Medição temporal descrita como “exata”. | Declarar resolução, erro do relógio, latência de leitura/interrupção, bloqueios e possibilidade de perder eventos. Uma simulação de tempo ideal não certifica precisão de hardware. |

## Aprofundamentos após as cinco horas

| Tema | Pré-requisito e proposta |
| --- | --- |
| Timers e agendamento sem bloqueio | Partir de contador sem sinal e condição temporal; depois calcular prescaler/TOP, tratar rollover e medir dois LEDs com períodos independentes. Identificar quem já utiliza cada timer no ambiente escolhido. |
| Interrupções externas e debounce | Partir de leitura ativa em LOW e estabilidade de botão; configurar INT0 por completo, usar sinalizadores e snapshot atômico. Comparar contagem de eventos elétricos com contagem de acionamentos válidos. |
| UART | Estudar baud rate, configuração, envio/recepção e buffers. Usar `Serial` no módulo Arduino C++ ou uma implementação explícita da UART no módulo AVR C. Tratar perda de dados e concorrência antes de apresentar um buffer como solução completa. |
| Teclado matricial | Exigir vetores, laços, máscaras e estados elétricos. Construir a varredura passo a passo, tratar entradas inativas, debounce e limitações de múltiplas teclas. |
| Motores | Exigir sequência de estados e agendamento; usar estágio de acionamento compatível com corrente e cargas indutivas. O GPIO fornece comando ao driver, não alimentação direta das bobinas. |
| Displays e 74HC164 | Exigir deslocamento, ordem de bits e tabelas de padrões. Primeiro testar um byte assimétrico para detectar repetição ou inversão; depois introduzir dígitos, limites de corrente e atualização visual. |

Esses temas devem ter exercícios próprios e medição em hardware ou ferramentas apropriadas. O panorama pode ser apresentado na conclusão do encontro, mas a implementação completa compete com o tempo necessário para consolidar GPIO e máscaras.

## Referências técnicas e limites de verificação

- [Microchip — ATmega328P](https://www.microchip.com/en-us/product/atmega328p): referência primária do componente e ponto de acesso à documentação oficial. A configuração da placa e do encapsulamento deve ser conferida junto à documentação da Uno R3.
- [Microchip — datasheet DS40002061A](https://ww1.microchip.com/downloads/en/DeviceDoc/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061A.pdf): referência técnica para GPIO, ADC, timers e interrupções. O endereço foi identificado na documentação do fabricante; o download falhou nesta sessão e o PDF não foi lido. Não se atribui a esta análise uma conferência página a página do datasheet.
- [Arduino — Port Manipulation](https://docs.arduino.cc/hacking/software/PortManipulation/): introduz DDR, PORT e PIN e o mapa de portas. A descrição simplificada de PIN como somente leitura deve ser complementada pela regra específica do ATmega328P de alternar PORT ao escrever `1` em PIN.
- [avr-libc — util/delay.h](https://avrdudes.github.io/avr-libc/avr-libc-user-manual/group__util__delay.html): referência para `_delay_ms()` e `_delay_us()`, definição de `F_CPU`, otimização e restrições dos argumentos. Usar a documentação correspondente à versão efetiva do toolchain.
- [avr-libc — util/atomic.h](https://avrdudes.github.io/avr-libc/avr-libc-user-manual/group__util__atomic.html): referência para proteção de acessos compartilhados de vários bytes e restauração do estado de interrupções.

As exportações foram usadas como evidência do conteúdo didático, e as páginas técnicas foram identificadas para consulta e revisão. Isso não substitui compilar os exemplos no toolchain escolhido, verificar o esquema ou medir o comportamento físico. Em especial, o acesso confirmado à página de um fabricante não equivale à leitura de seu PDF.

## Limites dos modelos educativos

A bancada de GPIO opera sobre oito bits e representa DDR, latch PORT, nível lógico, pull-up e estímulo externo. Ela distingue HIGH, LOW, flutuação e conflito; não calcula tensões intermediárias, correntes, limiares elétricos, danos, ruído, debounce físico ou sincronização interna. O mapa marca bits indisponíveis no Uno, mesmo quando a representação matemática continua mostrando o byte completo.

O contador usa esperas ideais inteiras e retorno modular de oito bits. Modelos de ADC, LDR, carga RC ou PWM precisam declarar suas curvas e aproximações. Eles apoiam previsão e comparação de resultados, mas não executam programas C, não compilam código e não emulam a CPU ou os ciclos do ATmega328P. Precisão de temporização, disputa de periféricos, interrupções simultâneas e comportamento elétrico exigem verificação própria.
