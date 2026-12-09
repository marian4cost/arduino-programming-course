const theory = (id, title, lead, details, everyday, extra = {}) => ({
  id: `uart-${id}`, kind: 'uart-theory', title, lead, details, everyday, ...extra,
});
const practice = (id, title, mode, lead) => ({ id: `uart-${id}`, kind: 'uart-practice', title, mode, lead });
const table = (caption, headers, rows) => ({ caption, headers, rows });
const exercise = (id, prompt, correct, options, title, steps) => {
  const questionId = `uart-${id}`;
  const question = { prompt, correct, options, walkthrough: { title, steps } };
  return [
    { id: questionId, kind: 'question', title: 'Preveja antes de conferir', questionId, question },
    { id: `${questionId}-resposta`, kind: 'answer', title: 'Resposta comentada', questionId, question },
  ];
};

const libraryFiles = ['include/uart.h', 'src/uart.c'];
const comparisonFiles = ['comparacoes/arduino_serial/arduino_serial.ino', 'comparacoes/registradores_diretos/main.c'];

export const uartCourseContent = [
  {
    id: 'uart-linha-quadro', title: 'Da linha serial ao byte', minutes: 45,
    lead: 'Identifique os sinais do Uno R3 e acompanhe um caractere pelos dez intervalos de um quadro 8N1.',
    topics: ['D0/RX, D1/TX e USB', 'Quadro 8N1', 'Bytes e ASCII'],
    slides: [
      theory('portas', 'Do terminal à USART0', 'Vamos usar um Arduino Uno R3 com ATmega328P e clock nominal de 16 MHz. É suficiente saber ler funções em C, representar bytes e aplicar máscaras de bits.', [
        ['Pinos e direções', 'D0 é PD0/RXD e recebe. D1 é PD1/TXD e transmite. O modo assíncrono da USART0 usa a UART sem uma linha de clock compartilhada.'],
        ['Ponte da placa', 'No Uno R3, a ponte USB–serial já liga essas linhas ao computador. Na bancada com USB, deixe D0 e D1 livres, inclusive durante a gravação. Conectar outro TX a D0 pode causar conflito com a ponte.'],
        ['Se usar outro circuito', 'UART entre dispositivos requer TX em RX, RX em TX, GND comum e níveis lógicos compatíveis. A UART do Uno usa lógica de 5 V. Uma porta RS-232 requer um transceptor apropriado antes de chegar a esses pinos.'],
      ], 'Um terminal serial permite enviar comandos e acompanhar respostas enquanto o microcontrolador executa o firmware.'),
      theory('quadro', 'Leia o quadro da esquerda para a direita', 'Em 8N1, a linha fica em HIGH no repouso. Um start LOW marca o início, seguido por oito bits de dados, sem paridade, e um stop HIGH.', [
        ['Ordem temporal', 'O bit 0 sai primeiro. Para 0x41, a escrita usual b7→b0 é 0100 0001, e a ordem na linha b0→b7 é 1, 0, 0, 0, 0, 0, 1, 0.'],
        ['Duração nominal', 'A 9600 baud, cada bit ocupa 1/9600 s ≈ 104,17 µs. O quadro 8N1 ocupa dez bits, cerca de 1,04 ms. Em sequência contínua, a taxa nominal máxima de dados é 960 bytes/s.'],
      ], 'Ao decodificar um sinal no analisador lógico, encontre primeiro o start, depois associe cada nível ao seu intervalo de bit.'),
      theory('texto-byte', 'O terminal interpreta os bytes', 'Em ASCII, A é o byte decimal 65 (0x41). O texto 65 tem os bytes de dois caracteres, 6 e 5.', [
        ['Byte bruto', 'Serial.write(65) transmite 0x41. O terminal que interpreta ASCII exibe A. O byte 0x00 é válido, mesmo sem um caractere visível na tela.'],
        ['Conversão para texto', 'Serial.print(65) formata o número em decimal e transmite 0x36 e 0x35. Com println, o core Arduino também envia CR e LF após o texto.'],
      ], 'O modo hexadecimal do terminal ajuda a identificar o que foi enviado quando a tela não exibe o byte ou quando a pontuação parece errada.'),
      practice('quadro-bancada', 'Reconstrua um quadro 8N1', 'frame', 'Use o byte 65 (0x41). Identifique start e stop, leia os oito bits na ordem de transmissão e confira o caractere.'),
      ...exercise('q-quadro', 'Qual é a sequência de níveis dos oito bits de dados do byte 0x41, na ordem em que saem pelo TX?', 1, [
        ['0, 1, 0, 0, 0, 0, 0, 1', 'Esta é a ordem usada para escrever o número do bit 7 ao bit 0.'],
        ['1, 0, 0, 0, 0, 0, 1, 0', '0x41 tem apenas os bits 0 e 6 em 1 e o bit 0 é enviado primeiro.'],
        ['0, 1, 0, 0, 0, 0, 0, 1, 0, 1', 'A sequência contém o start e o stop. A pergunta pede somente os oito níveis do campo de dados.'],
      ], 'Separe os dados do enquadramento', ['Converta 0x41 para 0100 0001 e numere os bits desde zero, a partir da direita.', 'Leia do bit 0 ao bit 7. Os níveis altos estão nas posições 0 e 6.', 'Para desenhar o quadro completo, coloque o start LOW antes da sequência e o stop HIGH depois.']),
    ],
  },
  {
    id: 'uart-tempo-configuracao', title: 'Baud rate e configuração do periférico', minutes: 45,
    lead: 'Calcule a taxa que o divisor inteiro gera e localize os bits que configuram a USART0.',
    topics: ['UBRR0 e U2X0', 'Baud nominal e erro', 'UCSR0A, UCSR0B e UCSR0C'],
    slides: [
      theory('baud-divisor', 'O divisor inteiro define o ritmo', 'Com clock de 16 MHz, baud efetivo = F_CPU ÷ [N × (UBRR0 + 1)]. N vale 16 no modo normal e 8 com U2X0=1.', [
        ['Escolha do divisor', 'Estime UBRR0 com F_CPU ÷ (N × baud desejado) − 1, compare os inteiros válidos próximos e recalcule a taxa. O campo do divisor tem 12 bits, de 0 a 4095.'],
        ['Erro em porcentagem', 'Use 100 × (baud efetivo − baud pedido) ÷ baud pedido. O sinal positivo indica um transmissor mais rápido que a taxa de referência.'],
      ], 'Ao configurar um terminal e um firmware, combine tanto a taxa quanto o formato do quadro.', {
        table: table('Resultados aproximados com clock nominal de 16 MHz', ['Pedido', 'Modo e divisor', 'Baud efetivo', 'Erro'], [
          ['9600', 'Normal, UBRR0=103', '9615,38', '+0,16%'],
          ['9600', 'U2X, UBRR0=207', '9615,38', '+0,16%'],
          ['115200', 'Normal, UBRR0=8', '111111,11', '−3,55%'],
          ['115200', 'U2X, UBRR0=16', '117647,06', '+2,12%'],
        ]),
      }),
      theory('baud-margem', 'O receptor também tem seu próprio clock', 'O erro de quantização é só parte da diferença de temporização entre as duas pontas.', [
        ['Compare os dois lados', 'Os osciladores reais têm tolerância. Um erro local de +2,12% a 115200 baud não garante a comunicação. Consulte no datasheet as margens de recepção por modo e comprimento de quadro.'],
        ['U2X muda a amostragem', 'No receptor, o clock de amostragem passa de 16 para 8 vezes o baud. Por isso, comparar somente o erro do divisor não descreve toda a margem. Comece a bancada em 9600, 8N1.'],
      ], 'Quando caracteres inesperados aparecem, confira a taxa, o formato do quadro, o clock real e as conexões.'),
      theory('config-registros', 'Configure 8N1 e habilite as duas direções', 'Separe divisor, enquadramento, habilitação e dados. Todos usam registradores da USART0.', [
        ['Taxa e quadro', 'UBRR0H/UBRR0L guardam o divisor e UCSR0A contém U2X0. Em UCSR0C, selecione modo assíncrono, paridade desativada, um stop e UCSZ01:0=11. Mantenha UCSZ02=0 em UCSR0B para oito bits.'],
        ['Habilitação e dados', 'RXEN0 e TXEN0 em UCSR0B habilitam o receptor e o transmissor. O firmware em C acessa UDR0 para entregar um byte ao TX ou obter um byte do RX. O endereço é compartilhado entre essas duas operações.'],
      ], 'Ao ler um firmware, associe cada escrita de registrador à decisão que ela implementa: taxa, quadro, direção ou transmissão de dados.'),
      practice('baud-bancada', 'Compare a taxa nominal à taxa calculada', 'baud', 'Com clock de 16 MHz, compare os dois modos primeiro em 9600 e depois em 115200 baud. Anote divisor, taxa efetiva e erro.'),
      ...exercise('q-baud', 'Com clock de 16 MHz, U2X0=1 e UBRR0=16, qual baud efetivo o AVR gera para um pedido de 115200?', 2, [
        ['115200, exatamente', 'O divisor inteiro não reproduz exatamente o valor solicitado.'],
        ['62500, aproximadamente', 'O cálculo precisa incluir UBRR0 + 1 e o divisor de amostragem do modo U2X.'],
        ['117647, aproximadamente', 'O denominador é 8 × (16 + 1) = 136 e o erro é de cerca de +2,12%.'],
      ], 'Recalcule a partir da configuração real', ['U2X seleciona N=8 para o modo assíncrono.', 'Use o valor gravado mais um: UBRR0 + 1 = 17.', 'Divida 16.000.000 por 136 e compare o resultado com 115200. A diferença entre os dois dispositivos ainda depende do clock remoto.']),
    ],
  },
  {
    id: 'uart-transmissao', title: 'Transmissão e conclusão no fio', minutes: 45,
    lead: 'Acompanhe a saída de um byte e compare Serial, registradores diretos e a biblioteca em C.',
    topics: ['UDRE0 e TXC0', 'Polling e buffer de TX', 'Transmissão de um byte'],
    slides: [
      theory('tx-estagios', 'Da escrita em UDR0 ao stop no pino', 'A escrita em UDR0 entrega um byte ao buffer de transmissão. O registrador de deslocamento envia o quadro pelo pino TX.', [
        ['UDRE0 · espaço para escrever', 'Com UDRE0=1, o buffer de transmissão pode receber o próximo byte. Isso pode ocorrer enquanto um quadro ainda percorre o fio.'],
        ['TXC0 · transmissão concluída', 'TXC0=1 sinaliza que todo o quadro saiu e que o buffer de TX está vazio. O bit é limpo ao escrever 1 nele. Ao acompanhar um novo envio, trate a flag para evitar interpretar uma conclusão anterior como atual.'],
      ], 'Use o espaço no buffer para alimentar o transmissor e a flag de conclusão quando precisar aguardar o último stop.'),
      theory('tx-comparar', 'Como três programas entregam um byte', 'O exemplo de transmissão envia a linha UART 9600 8N1 seguida por CR e LF uma vez por reset. Abra o terminal em 9600 e reinicie o Uno para observar a linha.', [
        ['Core Arduino', 'Serial.begin configura a USART0. Serial.write envia bytes, usando a saída direta ou o buffer de software conforme o estado. A função pode esperar por espaço se o buffer estiver cheio.'],
        ['Acesso direto', 'O exemplo em C configura divisor e quadro, consulta UDRE0 e escreve UDR0. O programa decide quando consultar disponibilidade.'],
        ['Biblioteca', 'uart_init concentra a configuração. O exemplo chama uart_write para cada caractere e depois aguarda uart_tx_idle. A tentativa uart_try_write permite que a aplicação adie o envio quando o hardware está ocupado.'],
      ], 'Na leitura dos exemplos, siga o ponto em que a aplicação entrega o byte e o ponto em que o periférico pode iniciar o quadro.', {
        example: 'transmit', files: ['examples/01_transmitir/main.c', ...libraryFiles],
      }),
      theory('tx-controle', 'Conserve o byte pendente quando houver BUSY', 'No modo por polling, o laço principal consulta o periférico para decidir se pode avançar.', [
        ['Tentativa imediata', 'uart_try_write verifica se pode escrever. Se retornar UART_BUSY, guarde o mesmo byte na aplicação e tente mais tarde. Avance para o próximo após receber UART_OK.'],
        ['Espera e ociosidade', 'uart_write espera por espaço para entregar o byte. uart_tx_idle retorna verdadeiro antes do primeiro envio e, após uma escrita, depende de TXC0. A biblioteca escreve UDR0 e limpa TXC0 logo em seguida, preservando U2X0.'],
      ], 'Um firmware que também atende entradas pode guardar uma resposta pendente e voltar a tentar o envio a cada passagem pelo laço.'),
      practice('tx-bancada', 'Siga cada estágio de uma transmissão', 'tx', 'Carregue os bytes no transmissor e observe quando UDRE0 volta a indicar espaço e quando TXC0 confirma o fim do último quadro.'),
      ...exercise('q-tx', 'UDRE0 está em 1 e TXC0 está em 0 depois do primeiro envio. O que o programa pode concluir?', 0, [
        ['Já pode entregar outro byte, mas a conclusão no fio ainda não foi sinalizada', 'UDRE0 verifica espaço no buffer de transmissão e TXC0 indica a conclusão.'],
        ['O stop do último quadro terminou', 'Para essa conclusão, consulte TXC0 após tratar sua flag para o novo envio.'],
        ['Precisa ler UDR0 para liberar o transmissor', 'Ler UDR0 consome um byte da recepção. A escrita em UDR0 alimenta o transmissor.'],
      ], 'Acompanhe as duas etapas em paralelo', ['Ao passar o byte do buffer ao registrador de deslocamento, o hardware pode liberar espaço para uma próxima escrita.', 'Durante o deslocamento do quadro, TXC0 pode permanecer em zero.', 'Use UDRE0 para decidir a próxima escrita e TXC0 para decidir se o último quadro terminou.']),
    ],
  },
  {
    id: 'uart-recepcao', title: 'Recepção, diagnóstico e eco', minutes: 50,
    lead: 'Leia o estado antes do dado, trate erros de recepção e devolva ao terminal cada byte válido.',
    topics: ['RXC0, FE0, DOR0 e UPE0', 'Vazio e byte zero', 'Eco e atraso no polling'],
    slides: [
      theory('rx-ordem', 'Capture UCSR0A antes de ler UDR0', 'Enquanto RXC0=1 há dados de recepção disponíveis. O estado de erro acompanha o próximo byte a ser consumido.', [
        ['Uma leitura para cada byte', 'Leia UCSR0A e teste RXC0. Se houver dado, salve FE0, DOR0 e UPE0 dessa leitura antes de ler UDR0. A leitura de UDR0 avança o buffer de RX e o próximo estado pode pertencer a outro byte.'],
        ['Ausência de dados', 'Com RXC0=0, retorne que a leitura está vazia. Com RXC0=1, 0x00 pode ser um byte recebido corretamente. Separe o estado do valor com um retorno e um parâmetro de saída.'],
      ], 'No eco em bancada, use um terminal em modo hexadecimal para comprovar a recepção e a resposta de 0x00.'),
      theory('rx-erros', 'As flags dizem o que observar', 'Consulte a flag junto ao byte ao diagnosticar uma recepção. No piloto, o eco e o projeto descartam a entrada sinalizada.', [
        ['Enquadramento e paridade', 'FE0 indica que o primeiro stop foi lido em LOW. UPE0 indica erro de paridade quando a verificação está habilitada. Em 8N1, a verificação de paridade está desabilitada.'],
        ['Dados perdidos', 'DOR0 indica que o hardware perdeu pelo menos um quadro porque a recepção não foi drenada a tempo. Um laço preso em uma espera de TX ou que demora para consultar RX reduz a margem para receber outra rajada.'],
      ], 'Um teste útil combina envio normal, formato incompatível e uma sequência rápida, registrando qual flag apareceu em cada situação.', {
        table: table('Status de recepção do próximo byte', ['Flag', 'Significado'], [
          ['RXC0', 'Há dados de recepção por ler'], ['FE0', 'Primeiro bit de stop inválido'],
          ['DOR0', 'Perda de dados na recepção'], ['UPE0', 'Erro de paridade com verificação ativa'],
        ]),
      }),
      theory('eco', 'Eco byte a byte', 'Configure o terminal para 9600 baud e 8N1. Ao receber um byte válido, envie o mesmo valor de volta.', [
        ['Bancada com terminal', 'Desative o eco local para ver apenas o retorno do firmware e escolha a opção sem fim de linha para testar um único caractere. Com fim de linha, o terminal também pode enviar CR ou LF.'],
        ['Fluxo da aplicação', 'Consulte uart_try_read. Quando houver um byte válido, encaminhe o valor à transmissão, inclusive 0x00. Descarte o byte marcado com erro. Se o TX estiver ocupado, o eco mantém a resposta pendente e só consulta o próximo byte de RX depois de entregá-la ao transmissor.'],
      ], 'A comparação pode usar um byte visível, como A, e um byte de controle, como 0x00, para ver onde termina a responsabilidade da UART e começa a apresentação do terminal.', {
        example: 'echo', files: ['examples/02_eco/main.c', ...libraryFiles],
      }),
      practice('rx-bancada', 'Siga a ordem das leituras no RX', 'rx', 'Receba 0x00 e um byte com stop inválido. Leia o estado associado a cada byte antes de consumir o dado. Depois provoque uma perda por excesso de quadros sem leitura.'),
      ...exercise('q-rx', 'RXC0 indica byte disponível e você quer associar possíveis erros ao byte correto. Qual sequência usar?', 1, [
        ['Ler UDR0 e depois guardar UCSR0A', 'A primeira leitura pode expor o próximo byte e mudar as flags associadas.'],
        ['Guardar UCSR0A, verificar RXC0 e, se houver byte, ler UDR0', 'As flags já estão guardadas no momento em que a leitura consome o byte correspondente.'],
        ['Ler UDR0 até retornar zero', '0x00 é um dado válido e RXC0 é que informa disponibilidade no periférico.'],
      ], 'Leia o estado do byte enquanto ele ainda está no topo', ['Capture o conteúdo de UCSR0A e verifique RXC0.', 'Com RXC0 em 1, preserve FE0, DOR0 e UPE0 da mesma amostra e leia UDR0 uma vez.', 'Trate o resultado a partir do estado salvo. Mesmo ao descartar um byte com erro, consuma-o para que a recepção avance.']),
    ],
  },
  {
    id: 'uart-biblioteca', title: 'Uma biblioteca em C para a USART0', minutes: 45,
    lead: 'Use o contrato do header, acompanhe a implementação e compile cada aplicação com a biblioteca.',
    topics: ['Interface .h e implementação .c', 'Polling e operações bloqueantes', 'Compilação e integração'],
    slides: [
      theory('biblioteca-interface', 'O header descreve o contrato da aplicação', 'include/uart.h declara a API. src/uart.c implementa a configuração e o acesso aos registradores. Cada aplicação escolhe quando chamar a biblioteca.', [
        ['Configuração', 'uart_init aceita UART_BAUD_9600 e UART_BAUD_115200 para o ATmega328P a 16 MHz com quadro 8N1. Um perfil inválido retorna UART_INVALID_ARG e preserva a configuração. Reconfigure somente com o enlace ocioso e depois de ler os dados de interesse, pois desabilitar RX esvazia a fila.'],
        ['Separação', 'A aplicação inclui uart.h e é compilada junto com uart.c. Em cada programa existe apenas um main. As comparações isoladas usam o próprio fluxo, seja ele C com avr-gcc ou sketch .ino com o core Arduino.'],
      ], 'Ao portar a aplicação, comece pelo contrato do header e localize as dependências do chip na implementação.', { files: libraryFiles }),
      theory('biblioteca-contratos', 'Escolha onde o programa pode esperar', 'A biblioteca usa polling, sem instalar rotinas de interrupção nem reservar timers. Arduino HardwareSerial usa buffers circulares em software e rotinas de interrupção para manter o fluxo.', [
        ['Tentativas e valores', 'uart_try_write devolve UART_OK ou UART_BUSY. uart_try_read(&recebido) preenche byte e errors em uart_rx_t quando retorna UART_OK. UART_EMPTY preserva a saída. Um destino nulo retorna UART_INVALID_ARG sem consumir dados.'],
        ['Escrita bloqueante', 'uart_write consulta repetidamente até UDR0 aceitar o byte. Já uart_tx_idle informa se todo o quadro já saiu pelo pino. A recepção do piloto só oferece a tentativa imediata uart_try_read.'],
      ], 'Em um programa que também precisa atender sensores, escolha as operações que retornam de imediato e garanta que o laço volte com frequência à UART.', {
        table: table('Decisão na aplicação', ['O que preciso saber?', 'Operação'], [
          ['Posso entregar um byte agora?', 'uart_try_write'], ['Há um byte recebido?', 'uart_try_read'],
          ['Posso esperar por espaço para escrever?', 'uart_write'], ['O último quadro já terminou?', 'uart_tx_idle'],
        ]),
      }),
      theory('biblioteca-compilar', 'Compile, carregue e confirme a porta', 'Extraia os materiais do curso e use o guia de bancada para compilar, gravar e abrir o terminal.', [
        ['Compilação manual do eco', 'Na raiz do pacote, execute avr-gcc -mmcu=atmega328p -DF_CPU=16000000UL -Os -std=c11 -Iinclude src/uart.c examples/02_eco/main.c -o eco.elf. Gere o HEX com avr-objcopy -O ihex -R .eeprom eco.elf eco.hex.'],
        ['Gravação em bancada', 'Selecione a porta e o método compatíveis com sua placa e feche o terminal antes da gravação. Depois abra o terminal na mesma porta com 9600 baud e 8N1. Se abrir a porta reiniciar o Uno, aguarde a aplicação iniciar antes de enviar bytes.'],
      ], 'Valide primeiro o eco conhecido e depois troque apenas o programa principal para testar o protocolo do projeto.'),
      practice('biblioteca-bancada', 'Planeje uma resposta sem bloquear o laço', 'tx', 'Tente escrever com o transmissor cheio. Guarde o byte ao observar BUSY, avance a transmissão até aparecer espaço e tente entregar o mesmo byte.'),
      ...exercise('q-biblioteca', 'uart_try_write devolveu BUSY enquanto a aplicação tentava enviar a próxima resposta. O que deve acontecer com esse byte?', 2, [
        ['Avançar para a próxima resposta', 'O byte ainda não foi aceito e seria perdido.'],
        ['Esperar que a biblioteca o envie automaticamente', 'O contrato da tentativa informa que não houve espaço. O byte fica sob responsabilidade da aplicação.'],
        ['Manter a resposta pendente e tentar o mesmo byte mais tarde', 'A aplicação conserva o byte até uma tentativa bem-sucedida.'],
      ], 'Avance a aplicação quando o hardware aceitar o byte', ['BUSY informa que a tentativa atual não podia escrever.', 'Preserve o valor pendente e volte a consultar quando o laço puder dedicar tempo à UART.', 'Ao confirmar que a escrita foi aceita, libere o valor pendente. Se o último stop importar, verifique uart_tx_idle separadamente.']),
    ],
  },
];

export const uartEnding = [
  {
    id: 'uart-projeto-final', kind: 'uart-practice', mode: 'project', minutes: 60,
    title: 'Controle um LED pelo terminal',
    lead: 'Implemente um protocolo de um byte para um LED externo em D10/PB2. Conecte D10 ao ânodo por um resistor de 330 Ω e ligue o cátodo ao GND. Comece com o LED apagado e a UART em 9600 baud, 8N1.',
    details: [
      ['10 min · especifique', 'L liga e responde 1. D apaga e responde 0. ? consulta e responde 1 ou 0 conforme o estado. As respostas são caracteres ASCII, sem fim de linha.'],
      ['25 min · implemente', 'Ignore CR e LF. Responda E a qualquer outro byte recebido sem erro. Consuma e descarte bytes com FE0, DOR0 ou UPE0, sem resposta nem mudança do LED.'],
      ['15 min · teste', 'Verifique L, ?, D, ? e espere 1, 1, 0, 0. Depois envie CR, LF e X. Espere silêncio para os dois primeiros e E para X. Na bancada virtual, injete um byte com erro e confira o descarte.'],
      ['10 min · explique', 'Aponte a ordem de leitura de UCSR0A e UDR0, o que o programa faz se o TX estiver ocupado e como distingue byte zero de recepção vazia.'],
    ],
  },
  theory('projeto-solucao', 'Solução do protocolo de um byte', 'Separe a leitura da UART, a decisão sobre o LED e a entrega da resposta ao transmissor.', [
    ['Estado e erros', 'Inicialize D10/PB2 em LOW. Em cada leitura, avance apenas quando houver byte disponível. Descarte leituras com erro antes de interpretar o comando. Conserve o estado do LED após CR, LF, ? ou qualquer comando inválido.'],
    ['Resposta de um caractere', 'L e D atualizam o LED. L, D e ? retornam o estado em ASCII. Outros bytes válidos, exceto CR e LF, retornam E. A solução usa uart_write, que conserva o byte durante a espera por espaço no TX.'],
    ['Compare os programas', 'As três versões usam o mesmo protocolo para bytes válidos. As duas versões AVR C verificam as flags de recepção. O sketch Arduino trata os bytes entregues por Serial.read, cuja API retorna −1 quando a fila está vazia e não expõe FE0, DOR0 e UPE0 por byte.'],
    ['Verificação', 'Além de testar a sequência de comandos, confira uma consulta com o LED inicialmente apagado, teste X com o LED ligado e simule erro durante um comando que mudaria o LED.'],
  ], 'O mesmo formato de protocolo serve para acionar um indicador ou consultar o estado de um equipamento a partir de um terminal.', {
    example: 'project', files: ['examples/03_comandos_led/main.c', ...libraryFiles, ...comparisonFiles],
  }),
  theory('materiais', 'Materiais para repetir a bancada', 'Baixe o ZIP do curso e extraia seu conteúdo para seguir o guia de bancada e abrir os fontes no editor.', [
    ['Código para começar', 'Use a biblioteca com o exemplo de transmissão e depois com o eco. Os programas em comparacoes permitem localizar no core Arduino e no AVR direto as mesmas operações que a biblioteca encapsula.'],
    ['Bancada no navegador', 'Os controles das práticas representam quadros, taxas, estado dos registradores e comandos. Com a placa, repita o teste previsto no guia e registre as observações do terminal.'],
  ], 'Guarde os fontes e a configuração do terminal junto ao seu registro de testes para reproduzir a montagem.', { materials: true, sources: [
    { title: 'Microchip · Datasheet do ATmega328P, seção USART0', url: 'https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf#page=144' },
    { title: 'Arduino · Uno R3, pinagem e esquema', url: 'https://docs.arduino.cc/hardware/uno-rev3/' },
    { title: 'Arduino AVR Core · implementação de HardwareSerial', url: 'https://github.com/arduino/ArduinoCore-avr/blob/master/cores/arduino/HardwareSerial.cpp' },
  ] }),
  theory('fechamento', 'Confira o percurso completo de um byte', 'São 230 min nas cinco primeiras aulas, uma pausa de 10 min após a terceira e 60 min na sexta aula, dedicada ao projeto.', [
    ['Na transmissão', 'Relacione byte, quadro 8N1, divisor de baud, disponibilidade em UDRE0 e conclusão em TXC0.'],
    ['Na recepção', 'Mostre como o programa preserva o estado de UCSR0A antes de consumir UDR0. Siga um byte válido até a saída e um byte com erro até o descarte.'],
  ], 'Use o eco e o protocolo do LED para reproduzir essa sequência sem precisar alterar a biblioteca.'),
];
