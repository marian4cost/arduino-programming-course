import { avrBlink, avrBits, avrButton, avrCounter, avrAdc, avrPwm, avrProject } from './avr-sketches.js';

const theory = (id, title, lead, details, everyday, extra = {}) => ({ id: `avr-${id}`, kind: 'avr-theory', title, lead, details, everyday, ...extra });
const practice = (id, title, mode, lead) => ({ id: `avr-${id}`, kind: 'avr-practice', title, mode, lead });
const table = (caption, headers, rows) => ({ caption, headers, rows });
const exercise = (id, prompt, correct, options, title, steps) => {
  const question = { prompt, correct, options, walkthrough: { title, steps } };
  return [
    { id: `avr-${id}`, kind: 'question', title: 'Preveja antes de conferir', questionId: `avr-${id}`, question },
    { id: `avr-${id}-resposta`, kind: 'answer', title: 'Resposta comentada', questionId: `avr-${id}`, question },
  ];
};

export const avrCourseContent = [
  {
    id: 'avr-fundamentos', title: 'Da placa ao byte', minutes: 55,
    lead: 'Reconheça o microcontrolador, o programa que o inicia e os oito bits que você vai controlar.',
    topics: ['Uno R3 e ATmega328P', 'C, C++ e ponto de entrada', 'Binário, hexadecimal e uint8_t'],
    slides: [
      theory('placa', 'A placa e o chip têm funções diferentes', 'Neste curso: Arduino Uno R3, ATmega328P, alimentação lógica de 5 V e clock nominal de 16 MHz.', [
        ['Placa Uno', 'Reúne alimentação, conectores, clock e interface USB–serial. O ATmega328P executa seu firmware; a placa não é um shield do próprio chip.'],
        ['Bare-metal', 'Vamos usar avr-gcc e avr-libc para acessar os periféricos diretamente. Não chamaremos o core Arduino nos programas C.'],
        ['Alvo específico', 'Uno R4, ESP32 e outras famílias não usam estes registradores do ATmega328P. Confira a placa selecionada antes de reutilizar um programa.'],
      ], 'A placa é a bancada montada; o microcontrolador é quem recebe instruções e controla os sinais.'),
      theory('c-cpp', 'C e o sketch Arduino', 'Um arquivo .c é compilado como C; sketches .ino passam pelo fluxo C++ do Arduino.', [
        ['Linguagens', 'C é uma linguagem de programação imperativa, com funções; não significa programação funcional. C++ permite classes, sobrecarga e outros recursos usados pelo core Arduino.'],
        ['Bibliotecas', 'pinMode e digitalWrite pertencem à API Arduino. DDRB e PORTB são registradores do ATmega definidos pelo header avr/io.h. Não basta trocar a extensão para misturar os dois ambientes.'],
      ], 'Duas ferramentas podem acender o mesmo LED, mas oferecem caminhos diferentes para chegar ao hardware.'),
      theory('inicio-programa', 'Quem chama main, setup e loop?', 'Após reset, o hardware começa pelo vetor de reset; o código de startup prepara o ambiente C antes de main.', [
        ['No C deste curso', 'O startup inicializa a pilha e as áreas de dados; main configura os periféricos e while (1) repete o trabalho. O bootloader da placa pode executar antes da aplicação.'],
        ['No Arduino', 'O core fornece main, faz sua inicialização, chama setup uma vez e chama loop repetidamente. O compilador não executa funções pelo nome espontaneamente.'],
      ], 'Antes de abrir uma loja, alguém prepara as ferramentas. Depois vem a rotina de atendimento.'),
      theory('compilar', 'Um arquivo .c, uma aplicação independente', 'Salve apenas um exemplo completo por arquivo. Não cole main num sketch .ino: o core já fornece seu próprio main.', [
        ['Antes de compilar', 'No terminal, confira avr-gcc --version e avr-objcopy --version. Se algum comando não for encontrado, instale a toolchain AVR da sua distribuição e tente novamente. Não use o compilador C do computador para estes registradores.'],
        ['Compilar', 'Com a toolchain AVR instalada: avr-gcc -mmcu=atmega328p -Os -std=c11 exemplo.c -o exemplo.elf. Cada exemplo é compilado separadamente; não reúna vários main no mesmo executável.'],
        ['Confira o resultado', 'Se o comando termina sem erros, exemplo.elf foi gerado. Se aparecer avr/io.h: No such file or directory, faltam os cabeçalhos AVR ou a instalação da toolchain está incompleta. Um erro de código com linha indicada pede corrigir o fonte, não trocar a placa.'],
        ['Gerar e gravar', 'avr-objcopy -O ihex -R .eeprom exemplo.elf exemplo.hex gera o arquivo para gravação. Use o gravador ou bootloader compatível com sua placa, porta e configuração; os exemplos não contêm setup, loop ou Serial.'],
      ], 'O fonte é a receita; a compilação produz o firmware que o microcontrolador consegue executar.'),
      ...exercise('q-compilar', 'Ao compilar exemplo.c aparece “avr/io.h: No such file or directory”. Qual é a próxima ação mais útil?', 1, [
        ['Renomear exemplo.c para exemplo.ino e manter main()', 'O core Arduino já define main; trocar a extensão não fornece os cabeçalhos ausentes ao fluxo C independente.'],
        ['Conferir a instalação da toolchain AVR e dos cabeçalhos avr-libc', 'avr/io.h fornece os nomes de registradores do alvo. Verifique avr-gcc --version e a instalação dos headers antes de repetir a compilação.'],
        ['Retirar #include <avr/io.h> e declarar DDRB por conta própria', 'Isso mascara a causa e perde as definições oficiais do dispositivo selecionado.'],
      ], 'Diagnostique a etapa que falhou', ['O pré-processador não encontrou um arquivo de cabeçalho; ainda não é um problema de fiação ou upload.', 'Confirme o compilador AVR e os headers avr-libc. Em seguida compile com -mmcu=atmega328p e confira se exemplo.elf foi gerado.', 'Gerar exemplo.hex e gravar a placa são passos posteriores; nenhum deles corrige um header ausente.']),
      theory('bits-pesos', 'Oito posições, oito pesos', 'Da direita para a esquerda: 1, 2, 4, 8, 16, 32, 64 e 128. O bit menos significativo é o bit 0.', [
        ['Monte o valor', '0b00101100 tem bits 5, 3 e 2 em 1: 32 + 8 + 4 = 44. Os zeros não contribuem para a soma.'],
        ['Deslocamento', '1 << 3 desloca o único 1 três posições: 0b00001000, decimal 8. O número 3 é o índice; 8 é a máscara.'],
      ], 'Um painel com oito interruptores pode representar 256 combinações, de 0 a 255.', { table: table('Mesmo byte, três escritas', ['Binário', 'Hexadecimal', 'Decimal'], [['00001111', '0x0F', '15'], ['00101100', '0x2C', '44'], ['11111111', '0xFF', '255']]) }),
      theory('hex-tipos', 'Hexadecimal agrupa quatro bits', 'Cada dígito hexadecimal representa quatro bits: 0–9 e A–F. 0x7B equivale a 0111 1011.', [
        ['Faça a conta', '7 × 16 + 11 = 123. Escrever 0x7B ou 123 atribui o mesmo valor; o formato não muda o estado elétrico. 0b é aceito no fluxo avr-gcc usado aqui.'],
        ['Escolha o tipo', 'uint8_t, de stdint.h, tem oito bits sem sinal neste alvo: 0..255. char pode ter sinal; int no ABI usual do avr-gcc para este chip tem 16 bits. Não trate todo int como oito bits.'],
      ], 'Trocar a unidade na etiqueta não troca o objeto: decimal e hexadecimal descrevem o mesmo byte.'),
      practice('bits-bancada', 'Mude os bits e leia o byte', 'bits', 'Primeiro forme 0x2C. Depois observe como o resultado muda ao selecionar uma máscara.'),
      ...exercise('q-byte', 'Um indicador usa o padrão 0x24. Quais posições estão em 1 e qual é seu valor decimal?', 1, [
        ['Bits 2 e 4; decimal 24', 'Os dígitos hexadecimais não são a escrita decimal, e o nibble 2 ocupa a casa de peso 16.'],
        ['Bits 2 e 5; decimal 36', '0x24 = 0010 0100: 32 + 4 = 36.'],
        ['Bits 3 e 6; decimal 72', 'Esses são os pesos do padrão 0x48, um deslocamento a mais.'],
      ], 'Separe os dois grupos de quatro bits', ['2 em hexadecimal equivale a 0010 e 4 equivale a 0100: concatene 0010 0100.', 'Numere desde zero a partir da direita. Os únicos 1 estão nas posições 5 e 2.', 'Some 2⁵ + 2² = 32 + 4 = 36. O resultado cabe em uint8_t.']),
    ],
  },
  {
    id: 'avr-mascaras-gpio', title: 'Máscaras e configuração dos pinos', minutes: 65,
    lead: 'Altere apenas o que foi pedido e conecte o byte ao estado físico da entrada ou saída.',
    topics: ['Mapa Uno e portas B/C/D', 'Atribuição, OR, AND e XOR', 'DDRx, PORTx, PINx e pull-up'],
    slides: [
      theory('mapa', 'Número Arduino não é índice do bit', 'D10 é PB2, A3 é PC3 e D13 é PB5. Sempre traduza antes de construir a máscara.', [
        ['Três nomes', 'D10 identifica um conector da placa; PB2 identifica porta B, bit 2; o número do terminal físico depende do encapsulamento. Eles não são intercambiáveis.'],
        ['Limites do Uno', 'PB6/PB7 estão ligados ao cristal no Uno típico e não são GPIO livres. A tabela resume os conectores usuais, não todo o encapsulamento.'],
      ], 'O número de uma casa não é o andar do prédio: cada sistema de endereços precisa de tradução.', { table: table('Mapa de referência Uno R3', ['Conector', 'Porta e bits', 'Exemplo de máscara'], [['D0–D7', 'PD0–PD7', 'D6 → 1 << 6 = 0x40'], ['D8–D13', 'PB0–PB5', 'D10 → 1 << 2 = 0x04'], ['A0–A5', 'PC0–PC5', 'A3 → 1 << 3 = 0x08']]) }),
      theory('operacoes', 'Quatro operações, quatro intenções', 'Uma máscara marca com 1 os bits que você quer selecionar. A operação determina o que acontecerá com eles.', [
        ['Substituir ou preservar', 'R = 0x04 substitui os oito bits. R |= 0x04 faz OR: bit 2 vira 1 e os outros mantêm seu valor. R &= ~0x04 faz AND com a máscara invertida: bit 2 vira 0.'],
        ['Alternar', 'R ^= 0x04 faz XOR: só o bit 2 troca. Para combinar seleções use OR, por exemplo (1 << 1) | (1 << 3) = 0x0A.'],
      ], 'Ao acender uma luz da sala, normalmente você quer preservar as demais chaves.', { code: avrBits, codeFile: 'avr-bits.c' }),
      theory('preservacao', 'Por que AND com o complemento preserva?', 'No AND, x & 1 = x e x & 0 = 0. No OR, x | 0 = x e x | 1 = 1.', [
        ['Exemplo guiado', 'Antes 1010 0010; máscara de limpeza 0000 1010; complemento de oito bits 1111 0101. O AND resulta em 1010 0000: 0xA0.'],
        ['Promoção em C', '~ pode produzir um int com mais de oito bits. (uint8_t)~mascara explicita os oito bits de interesse; atribuir a um registrador de oito bits também conserva apenas os oito bits baixos.'],
      ], 'Uma máscara de pintura deixa exposta apenas a região que será alterada.'),
      theory('ddr-port', 'Direção e latch se combinam', 'DDRx escolhe entrada ou saída. PORTx é o latch: em saída pede LOW/HIGH; em entrada solicita pull-up.', [
        ['Entrada', 'DDR=0 desliga o driver forte. PORT=0 deixa sem pull-up; PORT=1 habilita pull-up se PUD=0. Hi-Z não é sinônimo de LOW.'],
        ['Saída', 'DDR=1 habilita o driver e PORT seleciona o nível. Uma fonte externa forçando o nível oposto pode causar corrente excessiva; não conecte saídas opostas.'],
      ], 'O pull-up é uma tendência fraca para o nível alto: um botão conectado ao GND consegue produzir LOW.', { table: table('GPIO digital normal, sem função alternativa; PUD=0', ['DDRx bit', 'PORTx bit', 'Comportamento'], [['0', '0', 'Entrada Hi-Z, sem pull-up'], ['0', '1', 'Entrada com pull-up interno'], ['1', '0', 'Saída LOW'], ['1', '1', 'Saída HIGH']]) }),
      theory('pin-leitura', 'PIN lê o nível; PORT guarda o pedido', 'Um pino solto, sem pull-up e sem circuito externo, não fornece uma leitura lógica confiável.', [
        ['Leitura', 'PINB & (1 << PINB2) retorna zero ou 0x04, não necessariamente 0 ou 1. PINB2 é uma constante com índice 2; não lê o pino por si só.'],
        ['Exceção de escrita', 'No ATmega328P, PINB = (1 << PINB5) alterna o latch PORTB5. Evite PINB |= máscara: a leitura anterior pode devolver outros 1 que serão escritos e também alternados.'],
      ], 'O pedido de ligar uma lâmpada e a leitura do sensor de luz descrevem coisas diferentes, ainda que normalmente concordem.'),
      theory('led-fisico', 'Do bit à luz: feche o caminho', 'LED externo: D10 → resistor de 330 Ω → ânodo do LED; cátodo → GND. O resistor pode ficar em qualquer lado do LED no mesmo ramo em série.', [
        ['Corrente estimada', 'Para 5 V e queda no LED de aproximadamente 2 V: I ≈ (5 − 2)/330 = 9,1 mA. HIGH permite corrente; LOW apaga nesta ligação.'],
        ['Referência comum', 'Ligue o GND da montagem ao GND do Uno. Monte com alimentação desconectada; confirme polaridade e evite curto. Um GPIO com pull-up não substitui uma saída para alimentar a carga.'],
      ], 'O byte escolhe a chave; o LED só acende se houver um caminho elétrico completo e corrente limitada.'),
      theory('blink', 'Um primeiro programa completo em C', 'O LED externo em D10 corresponde a PB2. Cada passagem pelo laço alterna o latch e espera meio segundo.', [
        ['Ler a sequência', 'PORTB prepara LOW; DDRB torna PB2 saída. XOR troca 0 por 1 ou 1 por 0 somente no bit selecionado. O período completo do pisca é nominalmente 1 s.'],
        ['Clock declarado', 'F_CPU informa a frequência ao código de atraso; não configura os fusíveis nem muda o oscilador. Compile para atmega328p com otimização, por exemplo -Os.'],
      ], 'O indicador de espera de um aparelho repete uma pequena sequência mesmo sem interação.', { code: avrBlink, codeFile: 'avr-blink.c', circuit: 'led', arduinoCode: 'const int pinoLed = 10; // LED externo em D10/PB2.\nvoid setup() { // O core chama uma vez.\n  pinMode(pinoLed, OUTPUT); // Configura D10.\n} // Fim da configuração.\nvoid loop() { // O core repete esta função.\n  digitalWrite(pinoLed, HIGH); // Acende.\n  delay(500); // Espera meio segundo.\n  digitalWrite(pinoLed, LOW); // Apaga.\n  delay(500); // Completa o ciclo.\n} // Fim de uma passagem.' }),
      practice('gpio-bancada', 'Explore direção, pull-up e nível externo', 'gpio', 'Configure PB2 como saída HIGH. Em seguida transforme-o em entrada e observe por que o latch sozinho não garante o nível.'),
      theory('ddrd-exemplo', 'Configure metade da porta sem apagar a outra', 'Pedido: PD4–PD7 como saídas; PD0–PD3 preservados. Uma atribuição basta: DDRD = DDRD | 0xF0;', [
        ['A máscara', '0xF0 = 1111 0000. OR com 1 força saída; OR com 0 mantém a direção anterior. DDRD = 0xF0 apagaria as quatro direções inferiores.'],
        ['Conferência', 'Se DDRD começa em 0x05, termina em 0xF5. As funções RX/TX em D0/D1 exigem atenção: não altere seu uso sem planejar a comunicação.'],
      ], 'Modificar um setor de um painel não deve reiniciar os setores vizinhos.'),
      ...exercise('q-mascara', 'Uma placa já tem DDRB = 0x11. Queremos apenas tornar D10 uma saída. Qual instrução preserva as demais direções?', 0, [
        ['DDRB |= 0x04;', 'D10 é PB2. OR com 0x04 liga esse bit e conserva os demais.'],
        ['DDRB = 0x04;', 'Substitui o byte e limpa PB0 e PB4, que já eram saídas.'],
        ['DDRB |= (1 << 10);', '10 é o número Arduino, não um índice válido no registrador de oito bits.'],
      ], 'Traduza, selecione e só então escreva', ['Traduza D10 → PB2: a máscara é 1 << 2 = 0x04.', 'Antes: 0x11 = 0001 0001. OR com 0000 0100 produz 0001 0101 = 0x15.', 'PB0 e PB4 permanecem em 1. Os outros bits que não foram selecionados permanecem como estavam. Isso configura direção; PORTB ainda determina o nível da saída.']),
    ],
  },
  {
    id: 'avr-leitura-logica', title: 'Leitura, decisões e tempo', minutes: 80,
    lead: 'Transforme níveis físicos em condições corretas e acompanhe exatamente quando um byte chega à saída.',
    topics: ['LOW ativo e botão com pull-up', 'Operadores lógicos e testes com máscaras', 'Contador e linha do tempo'],
    slides: [
      theory('low-ativo', 'O evento pode acontecer em LOW', 'Com pull-up e botão entre A3 e GND: solto tende a HIGH; pressionado é LOW.', [
        ['A expressão', 'PINC & 0x08 isola PC3. ! converte zero em 1 e qualquer não zero em 0: !(PINC & 0x08) é verdadeiro em LOW.'],
        ['Entrada definida', 'DDRC &= ~(1 << DDC3) configura entrada preservando o restante. PORTC escolhe o pull-up separadamente. PINC também pode ser lido em saída; para um sensor externo, configure a direção apropriada.'],
      ], 'Uma campainha pode usar o fechamento de um contato ao GND como sinal de pressionamento.'),
      theory('botao-codigo', 'Um botão controla um LED', 'Nesta montagem, o programa consulta PD2/D2 e mantém PB2 ligado enquanto a entrada está em LOW.', [
        ['Configuração completa', 'Botão entre D2 e GND; LED externo em D10/PB2, com 330 Ω até GND. O pull-up define o estado solto. MCUCR limpa PUD para permitir pull-ups; DDRD e PORTD escolhem o modo local.'],
        ['Limite desta prática', 'Isto é controle por nível, sem contagem de pressionamentos. Contatos mecânicos podem quicar; debounce e detecção de borda ficam para a continuidade. Alternar o LED em cada volta do laço faria-o trocar muito rapidamente enquanto o botão fosse mantido.'],
      ], 'Uma luz de teste pode acompanhar o estado de um contato sem precisar lembrar o evento anterior.', { code: avrButton, codeFile: 'avr-button.c', circuit: 'button', arduinoCode: 'const int pinoLed = 10; // LED externo em D10/PB2.\nconst int pinoBotao = 2; // Botão em D2/PD2 para GND.\nvoid setup() { // Configuração do sketch.\n  pinMode(pinoBotao, INPUT_PULLUP); // Entrada com polarização interna.\n  pinMode(pinoLed, OUTPUT); // LED.\n} // Fim da configuração.\nvoid loop() { // Consulta contínua.\n  digitalWrite(pinoLed, digitalRead(pinoBotao) == LOW); // Acompanha o botão.\n} // Fim de uma passagem.' }),
      theory('operadores-logicos', '! não faz o trabalho de ~', 'Operações bit a bit trabalham com posições; operações lógicas trabalham com verdadeiro ou falso.', [
        ['! e ~', '!0x08 resulta em 0. O complemento de oito bits de 0x08 é 0xF7. Use ! para negar uma condição e ~ para construir a máscara de limpeza.'],
        ['& e &&', '0x08 & 0x04 = 0, pois não compartilham bits em 1. 0x08 && 0x04 = 1, pois ambos são não zero. && faz curto-circuito: só avalia a direita se a esquerda for verdadeira.'],
      ], 'Perguntar “as duas lâmpadas estão acesas?” é uma condição; selecionar suas posições no painel é uma operação sobre bits.'),
      theory('todos-algum', 'Todos HIGH e algum HIGH são perguntas diferentes', 'Use uma amostra única: uint8_t leitura = PINB; e uma máscara não nula, por exemplo 0x0A para PB1 e PB3.', [
        ['Todos HIGH', '(leitura & mascara) == mascara exige que cada posição selecionada tenha 1. Com leitura 0x02 e máscara 0x0A, falta PB3: falso.'],
        ['Algum ou nenhum', '(leitura & mascara) != 0 aceita qualquer selecionado HIGH; == 0 exige todos LOW. Use parênteses, pois == tem precedência sobre & em C.'],
      ], 'Uma máquina pode exigir dois sensores ao mesmo tempo; um alarme pode disparar com qualquer um deles.', { table: table('Máscara 0x0A, bits 1 e 3', ['Amostra', 'Todos HIGH?', 'Algum HIGH?'], [['0x00', 'Não', 'Não'], ['0x02', 'Não', 'Sim'], ['0x08', 'Não', 'Sim'], ['0x0A', 'Sim', 'Sim']]) }),
      practice('logica-bancada', 'Troque a pergunta sem trocar a amostra', 'logic', 'Use máscara 0x0A e amostra 0x02. Compare “todos HIGH”, “algum HIGH” e “todos LOW”.'),
      ...exercise('q-logica', 'D9 e D11 são entradas com níveis externos definidos. Uma trava só libera quando ambos estão HIGH. Qual condição usar?', 2, [
        ['(PINB & 0x0A) != 0', 'Libera com apenas PB1 ou apenas PB3 em HIGH.'],
        ['(PINB & 0x0A) == 1', 'O resultado mascarado pode ser 0x00, 0x02, 0x08 ou 0x0A; nunca 1.'],
        ['(PINB & 0x0A) == 0x0A', 'Compara todas as posições selecionadas ao padrão completo.'],
      ], 'Compare o conjunto completo, preservando as posições', ['Traduza D9 → PB1 e D11 → PB3. Combine (1 << 1) | (1 << 3) = 0x0A.', 'O AND elimina da comparação os bits não selecionados. Não altera o registrador nem o circuito.', 'A igualdade a 0x0A só passa com os dois bits em 1. Para sinais que mudam no tempo, capture uma amostra única antes de fazer vários testes relacionados.']),
      theory('contador', 'O contador muda antes de a saída mudar', 'Inicialize PORTD=0. A cada iteração: incremente c, espere 1000 ms e publique PORTD=c.', [
        ['Linha do tempo ideal', 'Em t=0, c já chega a 1, mas PORTD continua em 0. Em t=1 s a primeira escrita publica 1. Enquanto espera a próxima escrita, c e PORTD podem ser diferentes.'],
        ['Modelo e hardware', 'O modelo considera o custo das outras instruções zero. No hardware, overhead e erro do clock alteram o instante da escrita. DDRD=0xFF ocupa inclusive D0/RX e D1/TX; não use UART simultaneamente.'],
      ], 'Um placar pode preparar o próximo número antes do instante em que ele será mostrado.', { code: avrCounter, codeFile: 'avr-counter.c' }),
      practice('contador-bancada', 'Preveja o byte em 123 segundos', 'counter', 'Avance para 123 s. Leia o byte de PD7 para PD0 e depois relate os pinos em ordem crescente.'),
      theory('contador-resposta', '123 = 0x7B = 0111 1011', 'Imediatamente após a 123ª escrita ideal, PORTD vale 123. Ordem dos pinos 0→7: 1, 1, 0, 1, 1, 1, 1, 0.', [
        ['Verificação pelos pesos', '64 + 32 + 16 + 8 + 2 + 1 = 123. PD2 e PD7 estão LOW; PD0, PD1, PD3, PD4, PD5 e PD6 estão HIGH. Imediatamente antes dessa escrita, a saída ainda seria 122.'],
        ['O tipo importa', 'Até 123, char de oito bits assinado ou não comporta o valor. Depois de 127, converter para char assinado um valor fora da faixa depende da implementação. uint8_t garante retorno modular 255→0 neste alvo.'],
      ], 'Leia a legenda da ordem: inverter “pinos 0→7” e “bits 7→0” muda a descrição, não o circuito.'),
    ],
  },
  {
    id: 'avr-adc-pwm', title: 'Da tensão ao número, do tempo ao brilho', minutes: 60,
    lead: 'Aprofundamento guiado: configure um ADC e um PWM completos, mantendo referência, frequência e circuito explícitos.',
    topics: ['ADC0 e referência AVCC', 'Fast PWM em Timer0/PD6', 'Comparação com analogRead e analogWrite'],
    slides: [
      theory('adc-conceito', 'ADC mede uma fração da referência', 'O ADC de 10 bits produz códigos de 0 a 1023. Com referência de 5 V, um passo nominal é 5/1024 ≈ 4,88 mV.', [
        ['Referência', 'AVCC é a referência escolhida: sua tensão real afeta a interpretação. Código 512 indica aproximadamente meia referência, não uma garantia de exatamente 2,500 V.'],
        ['Montagem', 'Potenciômetro de 10 kΩ: extremos em 5 V e GND; cursor em A0/PC0/ADC0. Mantenha a entrada entre GND e AVCC. No Uno, use a alimentação e o desacoplamento da placa; não aplique referência externa em AREF neste exemplo.'],
      ], 'Um termômetro digital primeiro transforma uma grandeza física em tensão e depois em um código numérico.'),
      theory('adc-registros', 'Três decisões antes de converter', 'ADMUX escolhe referência, alinhamento e canal. ADCSRA habilita e comanda o ADC.', [
        ['Configuração', 'REFS0=1 e REFS1=0 selecionam AVCC; ADLAR=0 alinha à direita; MUX=0 escolhe ADC0. ADPS2:0=111 divide 16 MHz por 128: clock do ADC de 125 kHz.'],
        ['Sequência', 'Ligue ADEN, coloque ADSC em 1, aguarde ADSC voltar a 0 e leia ADC em uint16_t. Uma conversão normal leva 13 clocks do ADC; a primeira após habilitar requer mais tempo. O código descarta essa primeira leitura.'],
      ], 'Escolha o canal, a régua de referência e o ritmo da medição antes de pedir o resultado.'),
      theory('adc-programa', 'Programa completo: alerta acima de 512', 'O LED externo em D10/PB2 acende quando ADC0 ultrapassa o limiar. Em exatamente 512, permanece apagado.', [
        ['Leia com atenção', 'adc_read não recebe canal: este exemplo dedica o ADC ao canal 0. O acesso ADC de 16 bits usa a ordem de leitura requerida pelo periférico. A espera é bloqueante.'],
        ['Comparação Arduino', 'analogRead(A0) retorna uma amostra usando a configuração do core. A comparação > 512 é a mesma decisão; aqui mostramos explicitamente como o periférico é configurado. Perto do limiar, ruído pode causar alternância; histerese é uma extensão.'],
      ], 'Um detector de luminosidade pode ligar um indicador ao cruzar um valor previamente medido e escolhido.', { code: avrAdc, codeFile: 'avr-adc.c', circuit: 'adc', arduinoCode: 'const int pinoLed = 10; // LED externo em D10/PB2.\nconst int pinoPotenciometro = A0; // Cursor do potenciômetro em A0/PC0.\nvoid setup() { // Configura o sketch.\n  analogReference(DEFAULT); // No Uno, usa a alimentação como referência.\n  pinMode(pinoLed, OUTPUT); // LED de alerta.\n} // Fim da configuração.\nvoid loop() { // Mede e decide continuamente.\n  int amostra = analogRead(pinoPotenciometro); // Obtém código de 10 bits.\n  digitalWrite(pinoLed, amostra > 512); // Acende acima do limiar.\n} // Fim da passagem.' }),
      practice('adc-bancada', 'Ajuste a tensão e preveja o alerta', 'adc', 'Mude a tensão do cursor em ADC0. Compare o código com 512 e confira o LED externo em D10.'),
      ...exercise('q-adc', 'Com AVCC medida em 4,8 V, o código ADC é aproximadamente 512. Qual tensão de entrada ele indica?', 1, [
        ['5 V', 'O ADC não produz uma tensão fixa e a referência real não é 5 V neste caso.'],
        ['2,4 V', '512 é aproximadamente metade de 1024; metade de 4,8 V é 2,4 V.'],
        ['512 V', '512 é um código sem unidade de tensão.'],
      ], 'Converta usando a referência real', ['Calcule a fração: 512/1024 = 0,5.', 'Multiplique por AVCC medida: 0,5 × 4,8 V = 2,4 V aproximadamente.', 'A quantização e as tolerâncias do ADC limitam a exatidão. Guardar a amostra em uint8_t perderia parte dos dez bits; use uint16_t.']),
      theory('pwm-conceito', 'PWM alterna níveis; não é uma saída analógica contínua', 'O duty cycle informa a fração do período em HIGH. A carga recebe pulsos entre aproximadamente 0 e 5 V.', [
        ['Frequência e duty', 'A frequência diz quantas repetições ocorrem por segundo. Duty maior mantém HIGH por mais tempo e aumenta a corrente média no LED; percepção de brilho não é linear.'],
        ['Circuito', 'D6/PD6/OC0A → 330 Ω → ânodo do LED; cátodo → GND. A corrente de pico ainda depende do resistor. Um multímetro pode indicar uma média, mas não mostra o formato da onda.'],
      ], 'Uma luz pode parecer menos intensa quando recebe energia durante uma fração menor de cada ciclo.'),
      theory('pwm-configuracao', 'Timer0 conta; OC0A comanda PD6', 'Fast PWM, TOP=255, modo não invertido, prescaler 64: f = 16.000.000/(64 × 256) = 976,5625 Hz.', [
        ['Bits de modo', 'WGM02:0=011 seleciona Fast PWM com TOP=0xFF. COM0A1:0=10 conecta OC0A não invertido à saída. CS02:0=011 escolhe o divisor 64.'],
        ['Comparação', 'OCR0A define o ponto de comparação a cada período. Na região intermediária, o duty é aproximadamente (OCR0A + 1)/256. OCR0A=0 tem caso especial de pulso estreito; OCR0A=255 produz HIGH contínuo neste modo.'],
      ], 'O periférico é um metrônomo que continua batendo enquanto o programa principal faz outras tarefas.'),
      theory('pwm-programa', 'Programa completo: subir e descer o brilho', 'A onda é gerada pelo hardware; o laço apenas altera OCR0A e espera 5 ms por nível.', [
        ['Evite o laço infinito acidental', 'A descida usa int16_t: um contador uint8_t com condição nivel >= 0 nunca termina, pois não representa números negativos.'],
        ['Comparação Arduino', 'analogWrite(6, valor) abstrai a configuração e trata 0/255 como desligado/ligado. Nosso Fast PWM direto tem a nuance do pulso estreito em zero. Reconfigurar Timer0 dentro do core Arduino afeta millis e delay: este arquivo é C independente.'],
      ], 'A CPU escolhe o brilho desejado e o circuito temporizador repete os pulsos sem executar uma instrução para cada borda.', { code: avrPwm, codeFile: 'avr-pwm.c', circuit: 'pwm', arduinoCode: 'const int pinoLed = 6; // LED externo em D6/PD6/OC0A.\nvoid setup() { // Configura o pino usado no sketch.\n  pinMode(pinoLed, OUTPUT); // D6 é saída PWM no Uno.\n} // Fim da configuração.\nvoid loop() { // Repete a rampa.\n  for (int n = 0; n <= 255; ++n) { // Aumenta o brilho.\n    analogWrite(pinoLed, n); // A API escolhe o duty.\n    delay(5); // Espera entre níveis.\n  } // Fim da subida.\n  for (int n = 254; n >= 0; --n) { // Diminui sem underflow.\n    analogWrite(pinoLed, n); // Atualiza o duty.\n    delay(5); // Espera entre níveis.\n  } // Fim da descida.\n} // Fim da passagem.' }),
      practice('pwm-bancada', 'Congele um nível da rampa e examine os pulsos', 'pwm', 'O programa completo varia o brilho. Nesta bancada, fixe OCR0A e compare frequência, tempo em HIGH e brilho médio.'),
      ...exercise('q-pwm', 'No Fast PWM de Timer0 com TOP=255 e prescaler 64, aumentar apenas OCR0A de 63 para 127 faz o quê?', 0, [
        ['Aumenta o duty de cerca de 25% para 50%, mantendo a frequência', 'O divisor e o TOP permanecem iguais; só o instante de comparação muda.'],
        ['Dobra a frequência', 'A frequência depende do clock, prescaler e TOP, que não foram alterados.'],
        ['Produz uma tensão contínua exata de 2,5 V', 'O pino continua alternando níveis digitais. Uma média depende da carga e da medição.'],
      ], 'Separe duração do período e duração em HIGH', ['O contador percorre os mesmos 256 estados com clock dividido por 64: o período permanece 1,024 ms.', 'No modo não invertido, (63 + 1)/256 = 25% e (127 + 1)/256 = 50%.', 'Na bancada, fixe um valor da rampa para examinar sua onda; o programa completo percorre todos os níveis. O LED recebe mais tempo de corrente em cada período. O pico da corrente deve continuar limitado pelo resistor de 330 Ω.']),
    ],
  },
];

export const avrEnding = [
  {
    id: 'avr-projeto-final', kind: 'avr-project', mode: 'challenge', title: 'Configure sem apagar os demais',
    lead: 'Parta de DDRB=0xA2 e PORTB=0x51. Deixe D10 saída HIGH; D9/D11 entradas sem pull-up. Preserve todos os outros bits.',
    details: [['5 min · tradução', 'Identifique os três bits e a máscara de cada intenção.'], ['15 min · construção', 'Aplique operações no painel e confira cada requisito. Não substitua o byte por um valor decorado.'], ['10 min · explicação', 'Justifique as máscaras e a ordem de escrita e teste outro estado inicial. Registre direção, latch e o que foi preservado.']],
  },
  theory('projeto-solucao', 'Solução: limpar 0x0A e definir 0x04', 'DDRB termina em 0xA4 e PORTB em 0x55. O método funciona também com outros bytes iniciais; a sequência prepara o latch antes de habilitar a saída.', [
    ['Raciocínio', 'D9/PB1 e D11/PB3 formam 0x0A. Primeiro libere PB1/PB3 em DDRB. Prepare PORTB: AND com o complemento de 0x0A e OR com 0x04. Só então habilite PB2 em DDRB, evitando começar essa nova saída com o latch em LOW. A máscara de todos os bits afetados é 0x0E; todos os demais conservam o valor anterior.'],
    ['Escopo físico', 'PB6/PB7 são preservados como bits, mas continuam reservados ao cristal no Uno. O desafio avalia estado final: as escritas de registrador não são uma transição atômica e a ordem deve ser planejada se pulsos transitórios forem críticos.'],
  ], 'Concluir a tarefa inclui mostrar que os outros setores do painel continuam como estavam.', { code: avrProject, codeFile: 'avr-project.c' }),
  theory('fontes-continuidade', 'Fontes e roteiro opcional além das cinco horas', 'São 260 min de módulos + 30 min de projeto + 10 min de pausa = 300 min. Faça a pausa após o módulo 2.', [
    ['Consolide o percurso', 'Antes de avançar, explique o caminho completo: número do conector → porta e bit → máscara → direção e latch → nível físico → condição de controle. Use o datasheet para confirmar cada novo periférico.'],
    ['Continuidade opcional · fora das 5 h', 'Timers CTC e temporização sem bloqueio; interrupções e debounce; UART; varredura de teclado; 74HC164 e display de sete segmentos. Exigem novas montagens, datasheets e validação própria, não são pré-requisitos para concluir o desafio.'],
    ['Próximas verificações', 'Em CTC, conte de 0 até OCR inclusive: para 1 ms a 16 MHz/64 use OCR=249. volatile não torna leituras de múltiplos bytes atômicas. No 74HC164, avance o byte a cada bit transmitido; display exige polaridade, resistores e mapa de segmentos explícitos.'],
  ], 'Após dominar uma porta com três pinos, amplie uma responsabilidade por vez e confirme o comportamento no hardware.', { sources: [
    { title: 'Microchip · ATmega328P e datasheet', url: 'https://www.microchip.com/en-us/product/ATmega328P' },
    { title: 'Arduino · Uno Rev3', url: 'https://docs.arduino.cc/hardware/uno-rev3/' },
    { title: 'avr-libc · atrasos de tempo', url: 'https://avrdudes.github.io/avr-libc/avr-libc-user-manual/group__util__delay.html' },
  ] }),
];
