const question = (prompt, correct, options, details) => ({ prompt, correct, options, ...details });

export const questions = {
  basics: [
    question('Qual papel o botão tem no circuito de uma campainha?', 0, [
      ['Entrada', 'O botão envia ao controlador uma informação que o programa lê para decidir se toca a campainha.'],
      ['Saída', 'Uma saída recebe um comando do controlador. Nessa montagem, quem recebe o comando para tocar é a campainha.'],
      ['Entrada e saída ao mesmo tempo', 'Quem aperta o botão fornece informação. A resposta do circuito acontece em outro componente, que produz o som.'],
    ], { walkthrough: {
      title: 'Siga o caminho da informação',
      steps: [
        'Ao apertar, você fecha o contato. O pino configurado como entrada percebe a mudança de nível.',
        'O programa lê a entrada e aplica a regra. Ao detectar o toque, comanda o pino de saída.',
        'A campainha transforma esse comando em som. O botão inicia a ação e a campainha executa a resposta.',
      ],
    } }),
  ],
  variables: [
    question('Qual tipo guarda um estado como ligado ou desligado?', 2, [
      ['float', 'Use float para medidas que podem ter parte decimal, como 0,5 segundo. O estado ligado ou desligado é uma escolha entre duas possibilidades.'],
      ['char', 'Use char para um único caractere, como \'A\' para identificar um modo. Para usar letras como estados, o programa teria de comparar os caracteres.'],
      ['bool', 'bool representa diretamente os dois estados com true e false.'],
    ], { id: 'basics-pergunta-2', walkthrough: {
      title: 'Do estado à decisão',
      steps: [
        'Em bool ligado = false, bool define o tipo, ligado é o nome e false é o estado inicial. Em setup(), ligado = true atualiza esse estado.',
        'Numa condição if (ligado), o bloco executa se ligado contém true. Se contém false, o programa pula esse bloco.',
        'No Monitor Serial da bancada, Serial.println(ligado) exibe 1 para true e 0 para false.',
      ],
    } }),
  ],
  serial: [
    question('O sketch usa Serial.begin(9600). Como abrir o Monitor Serial?', 1, [
      ['Escolher qualquer velocidade', 'Com o monitor em 115200 e o sketch em 9600, por exemplo, a recepção interpreta o sinal com o ritmo errado e o texto pode ficar ilegível.'],
      ['Selecionar 9600 baud', 'A velocidade escolhida no monitor deve corresponder à configurada por Serial.begin no sketch.'],
      ['Selecionar 1023 baud', '1023 é o maior número retornado pela leitura analógica do Uno clássico. Neste sketch, quem define a comunicação é Serial.begin(9600).'],
    ], { walkthrough: {
      title: 'Velocidade de transmissão e intervalo entre mensagens',
      steps: [
        'Em setup(), Serial.begin(9600) configura a transmissão da placa. No monitor, selecione a porta da placa e 9600 baud.',
        'Quando loop() executa, Serial.print escreve o rótulo e Serial.println acrescenta o valor e encerra a linha. A primeira linha do exemplo é “Leitura: 0”.',
        'delay(intervaloMs) usa o valor de 500 ms para esperar entre leituras. Os 9600 baud definem como os dados de cada linha trafegam.',
      ],
    } }),
  ],
  blink: [
    question('Qual função executa uma vez quando o Arduino é reiniciado?', 1, [
      ['loop()', 'O Arduino chama loop() de novo sempre que o bloco termina. No projeto do LED, isso faz o padrão de pisca se repetir.'],
      ['setup()', 'O Arduino chama setup() uma vez por inicialização, inclusive depois de um reset.'],
      ['delay()', 'delay() é executada onde o sketch a chama. Cada chamada só determina quanto tempo esperar até a instrução seguinte.'],
    ], { walkthrough: {
      title: 'O que acontece depois de um reset',
      steps: [
        'A placa entra em setup() e executa pinMode(led, OUTPUT) para preparar D8 como saída.',
        'Quando setup() termina, começa loop(). O código acende o LED, espera, apaga o LED e espera de novo.',
        'Ao terminar loop(), a placa volta ao início de loop(). Um novo reset volta a executar setup().',
      ],
    } }),
    question('Se cada espera dura 200 ms, quanto dura um ciclo completo?', 1, [
      ['200 ms', 'Aos 200 ms o LED acabou de apagar. O intervalo apagado ainda precisa acontecer para completar o ciclo.'],
      ['400 ms', 'Um ciclo vai de um acendimento ao próximo. Entre eles há duas esperas de 200 ms.'],
      ['800 ms', '800 ms somam quatro intervalos de 200 ms, o equivalente a dois ciclos completos.'],
    ], { walkthrough: {
      title: 'Marque as mudanças na linha do tempo',
      steps: [
        'Em 0 ms, digitalWrite(led, HIGH) acende o LED. O primeiro delay(200) mantém o LED aceso por 200 ms.',
        'Por volta de 200 ms, digitalWrite(led, LOW) apaga o LED. O segundo delay(200) mantém esse estado por mais 200 ms.',
        'Por volta de 400 ms, loop() recomeça e acende o LED. O período é 200 + 200 = 400 ms, ou 0,4 segundo.',
      ],
    } }),
  ],
  button: [
    question('Qual é o valor lido em D2 com o botão solto e INPUT_PULLUP?', 0, [
      ['HIGH', 'Com o botão solto, o resistor interno mantém a tensão de D2 próxima à alimentação. digitalRead interpreta esse nível como HIGH.'],
      ['LOW', 'LOW corresponde ao botão pressionado nesta montagem. Nesse momento, o contato fechado liga D2 ao GND.'],
      ['Depende do LED', 'D2 recebe o sinal do botão. O LED em D8 recebe o comando depois que o programa lê D2 e avalia a condição.'],
    ], { walkthrough: {
      title: 'Acompanhe o pino D2 nos dois estados',
      steps: [
        'Solto, o contato com GND fica aberto. O resistor interno ligado à alimentação estabelece o nível HIGH e evita que a entrada fique flutuando.',
        'Pressionado, o contato leva D2 ao GND. A leitura é LOW, e o resistor limita a corrente que circula entre a alimentação e o GND.',
        'O sketch testa a leitura de D2 contra LOW. Por isso, na montagem padrão, apertar acende o LED e soltar o apaga.',
      ],
    } }),
    question('Qual operador testa se dois valores são iguais?', 1, [
      ['=', '= atribui um valor. Por exemplo, tempoMs = 400 guarda 400 em tempoMs.'],
      ['==', '== compara dois valores e produz true quando eles são iguais ou false quando são diferentes.'],
      ['++', '++ acrescenta 1 a uma variável. Em um for, i++ avança o contador depois de cada volta.'],
    ], { walkthrough: {
      title: 'Do valor lido ao bloco executado',
      steps: [
        'Na montagem padrão, digitalRead(botao) == LOW compara a leitura de D2 com LOW. O = guarda o resultado em acender.',
        'Com o botão pressionado, a leitura é LOW. A comparação é verdadeira, e if (acender) executa o bloco que acende o LED.',
        'Com o botão solto, a leitura é HIGH. A comparação é falsa, e o bloco do else apaga o LED.',
      ],
    } }),
  ],
  pwm: [
    question('Qual é a faixa de leituras de analogRead() no Uno clássico?', 1, [
      ['0 a 255', 'Essa é a faixa de escrita que analogWrite recebe em D9. O Arduino só usa essa escala depois de converter a leitura de A0 com map.'],
      ['0 a 1023', 'analogRead mede uma tensão no pino A0 e a representa com um inteiro. O conversor tem 10 bits, o que dá 1024 valores numerados de 0 a 1023.'],
      ['0 a 5', 'Essa é a faixa aproximada de tensão em volts com a referência padrão do Uno. O valor devolvido pelo código é uma contagem digital.'],
    ], { walkthrough: {
      title: 'Da tensão em A0 ao brilho em D9',
      steps: [
        'Os 10 bits da leitura permitem 2¹⁰ = 1024 valores. Com a referência padrão, GND corresponde a 0, 5 V a 1023 e cerca de 2,5 V a 512.',
        'map(512, 0, 1023, 0, 255) calcula 512 × 255 ÷ 1023 e descarta a parte decimal. O resultado é 127.',
        'Serial.println mostra a leitura original, 512. analogWrite recebe 127 e deixa D9 em HIGH por cerca de metade de cada período.',
      ],
    } }),
    question('O que aumenta quando o valor de PWM vai de 64 a 192?', 1, [
      ['A tensão de pico de D9', 'No Uno, o pico continua próximo de 5 V. Mesmo com brilho diferente, D9 alterna entre os mesmos níveis digitais.'],
      ['O tempo relativo em HIGH', 'O valor de PWM define a fração do período em que D9 está em HIGH. Ao mudar de 64 para 192, os pulsos ocupam uma parte maior do mesmo período.'],
      ['O valor da resistência', 'O resistor em série tem um valor físico fixo e limita a corrente quando o LED está aceso. A programação altera o tempo aceso em cada período.'],
    ], { walkthrough: {
      title: 'Comparando dois períodos',
      steps: [
        'Divida o valor PWM por 255 e multiplique por 100 para estimar a porcentagem do período em HIGH. Para 64, o resultado é cerca de 25%. Para 192, cerca de 75%.',
        'Compare dois ciclos de mesma duração. Com 64, o LED fica ligado por cerca de ¼ do ciclo. Com 192, fica ligado por cerca de ¾.',
        'O sinal continua alternando entre cerca de 0 V e 5 V. O LED parece mais brilhante porque a corrente circula por mais tempo a cada ciclo.',
        'Os extremos são casos contínuos. PWM 0 mantém D9 em LOW. PWM 255 mantém D9 em HIGH.',
      ],
    } }),
  ],
  loops: [
    question('O que for (int i = 0; i < 3; i++) imprime se o corpo imprime i?', 0, [
      ['0, 1 e 2', 'A primeira volta usa o valor inicial 0. O corpo roda somente enquanto o valor testado for menor que 3.'],
      ['1, 2 e 3', 'Para essa saída, seria preciso começar em 1 e permitir o 3 no teste. Aqui, o primeiro valor testado é 0 e o teste exclui o 3.'],
      ['0, 1, 2 e 3', 'O 3 apareceria se a condição incluísse o limite, como em i <= 3. Com i < 3, ele encerra o laço.'],
    ], { walkthrough: {
      title: 'Teste, impressão e avanço',
      steps: [
        'int i = 0 roda uma vez. Como 0 < 3, o corpo imprime 0. Só depois i++ muda i para 1.',
        '1 < 3 e 2 < 3 são verdadeiros. O corpo imprime 1 e 2, com um incremento ao fim de cada volta.',
        'Depois de imprimir 2, i chega a 3. O teste 3 < 3 é falso. O laço sai antes de imprimir de novo.',
      ],
    } }),
    question('Quando o corpo de um while executa pela primeira vez?', 1, [
      ['Sempre, antes de testar', 'Essa ordem é característica de do…while. O while testa a condição antes do corpo.'],
      ['Se a condição inicial for verdadeira', 'O while primeiro avalia a condição. Se ela já for falsa, o corpo executa zero vezes.'],
      ['Apenas depois que a condição fica falsa', 'Quando o teste fica falso, o programa segue para a próxima instrução depois do laço.'],
    ], { walkthrough: {
      title: 'Compare duas condições de partida',
      steps: [
        'Com i = 0, while (i < 3) avalia 0 < 3. O corpo pode imprimir 0 e incrementar i.',
        'Depois de cada volta, o while testa outra vez. Quando i chega a 3, a condição fica falsa e o laço termina.',
        'Se i já partir de 3, a primeira comparação é falsa. Nenhuma linha do corpo é executada.',
      ],
    } }),
  ],
  arrays: [
    question('Em {8, 9, 10}, qual expressão retorna 10?', 1, [
      ['leds[3]', 'O vetor tem três elementos, indexados de 0 a 2. O índice 3 já está fora do vetor.'],
      ['leds[2]', 'Os índices partem de zero. A terceira posição tem índice 2 e guarda o valor 10.'],
      ['leds[10]', 'O 10 identifica o conteúdo que queremos. Usá-lo entre colchetes tentaria acessar a décima primeira posição.'],
    ], { walkthrough: {
      title: 'Da posição ao pino físico',
      steps: [
        'Enumere as posições começando em zero. leds[0] guarda 8, leds[1] guarda 9 e leds[2] guarda 10.',
        'Se i vale 2, pinMode(leds[i], OUTPUT) recebe o valor 10 e configura o pino D10.',
        'O C++ pode permitir a compilação de um acesso fora do vetor. Ao executá-lo, o comportamento é indefinido.',
      ],
    } }),
    question('Qual condição percorre um vetor de n elementos a partir de i = 0, com i++?', 2, [
      ['i <= n', 'Inclui i igual a n, mas essa posição está fora do vetor. O último índice válido é n − 1.'],
      ['i > n', 'Com i começando em 0 e n sendo a quantidade de elementos, 0 > n já é falso. O laço roda zero vezes.'],
      ['i < n', 'O teste aceita os índices de 0 até n − 1 e encerra o laço quando i chega a n.'],
    ], { walkthrough: {
      title: 'Teste os limites com três elementos',
      steps: [
        'Para n = 3, os testes 0 < 3, 1 < 3 e 2 < 3 liberam os acessos a leds[0], leds[1] e leds[2].',
        'Após o último i++, o teste 3 < 3 é falso. A condição i <= n permitiria aquela volta extra e tentaria ler leds[3].',
        'Se n guardar a quantidade de elementos, a mesma condição funciona quando você acrescenta um LED ao vetor.',
      ],
    } }),
    question('Para int leds[3] no Uno clássico, quanto vale sizeof(leds) / sizeof(leds[0])?', 2, [
      ['6', '6 bytes é o resultado da primeira metade da expressão, sizeof(leds). A questão pede o resultado da divisão, em elementos.'],
      ['2', '2 bytes é o resultado da segunda metade, sizeof(leds[0]). Mede apenas um elemento do tipo int no Uno clássico.'],
      ['3', 'A expressão mede o vetor inteiro e divide pelo tamanho de um elemento. Como ambos são medidos em bytes, a divisão dá a quantidade de elementos.'],
    ], { walkthrough: {
      title: 'Por que 6 ÷ 2 dá três posições',
      steps: [
        'sizeof(leds[0]) mede o primeiro elemento pelo seu tipo, int. No Uno clássico ele ocupa 2 bytes, seja seu valor 8, 9 ou 10.',
        'sizeof(leds) mede o vetor completo. Com três int, são 3 × 2 bytes = 6 bytes.',
        'Divida 6 bytes por 2 bytes por elemento. O resultado é 3 elementos. Se você acrescentar um quarto int, a mesma expressão calcula 8 ÷ 2 = 4.',
        'Guarde o resultado em quantidade para usar i < quantidade no for. Calcule enquanto leds for o vetor completo. Se a função receber um ponteiro, passe a quantidade separadamente.',
      ],
    } }),
    question('O que acontece ao inverter a sequência {8, 9, 10}?', 0, [
      ['O primeiro valor passa a ser 10', 'Os valores 8 e 10 trocam de posição. O índice 0 passa a guardar 10, e o 9 permanece no meio.'],
      ['O for passa a contar de 2 até 0', 'O percurso dos índices continua 0, 1 e 2. O primeiro pino muda porque o valor guardado em leds[0] mudou.'],
      ['Os fios dos três LEDs precisam mudar', 'Os pinos físicos continuam os mesmos. A troca é na ordem em que o código visita os pinos.'],
    ], { walkthrough: {
      title: 'Faça a troca sem perder o primeiro valor',
      steps: [
        'Guarde o valor de leds[0], que é 8, numa variável temporária antes de sobrescrevê-lo.',
        'Copie leds[2], que vale 10, para leds[0]. Em seguida, grave o 8 guardado em leds[2].',
        'O vetor fica {10, 9, 8}. O for visita as mesmas posições e acende D10, depois D9 e por último D8.',
      ],
    } }),
  ],
};
