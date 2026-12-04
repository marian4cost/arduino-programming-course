import { lessons, sketch } from './lessons';
import { questions } from './questions';
import { conditionSketch, repetitionSketch, serialSketch, variablesSketch } from './teaching-sketches';
import { stageMinutes } from './challenge/stages';

const experiments = Object.fromEntries(lessons.map(lesson => [lesson.id, lesson]));

function codeExcerpt(file, source, from, through, caption) {
  const lines = source.split('\n');
  const first = lines.findIndex(line => line.startsWith(from));
  const last = lines.findIndex((line, index) => index >= first && line.startsWith(through));
  if (first < 0 || last < 0) throw new Error(`Trecho de ${file} não encontrado: ${from} até ${through}`);
  return { file, source: lines.slice(first, last + 1).join('\n'), firstLine: first + 1, caption };
}

const blinkSketch = sketch('blink', { milliseconds: 500 });
const pwmSketch = sketch('pwm', {});
const arraySketch = sketch('arrays', { reversed: false });

const course = [
  {
    id: 'basics',
    title: 'Como a placa percebe e reage',
    summary: 'Comparação de placas, estrutura de um sketch, entradas, saídas e estados digitais.',
    slides: [
      { id: 'comparacao-de-placas', kind: 'board-comparison', title: 'Microcontrolador ou microcomputador?' },
      {
        id: 'setup-loop',
        title: 'Como o Arduino executa um sketch',
        lead: 'Ao ligar ou reiniciar a placa, o Arduino chama setup() uma vez. Quando setup() termina, chama loop() de novo e de novo.',
        details: [
          ['O que significa void', 'void indica que a função não devolve um valor. Os parênteses vazios indicam que ela não recebe argumentos. As chaves delimitam as instruções da função.'],
          ['O que entra em setup()', 'Configurações feitas uma vez por inicialização, como definir o modo de um pino ou iniciar a comunicação com o computador.'],
          ['O que entra em loop()', 'Ações que precisam se repetir, como ler um botão, decidir se acende um LED e aguardar antes da próxima leitura. Se loop() estiver vazio, a placa continua chamando a função sem realizar ações novas.'],
        ],
        visual: {
          file: 'estrutura.ino',
          source: `void setup() {  // A placa chama esta função uma vez.
  // Escreva aqui as configurações iniciais.
}  // A configuração terminou.

void loop() {  // A placa chama esta função em sequência.
  // Escreva aqui as instruções que devem se repetir.
}  // A placa volta ao início de loop().`,
          caption: 'Estrutura de um sketch. As linhas que começam com // são comentários para quem lê o código.',
        },
        everyday: 'Para abrir uma loja, você prepara o caixa uma vez. Depois, repete o atendimento a cada cliente.',
      },
      {
        id: 'entradas-saidas',
        title: 'Entradas e saídas',
        lead: 'O Arduino recebe informações pelas entradas, aplica uma regra e comanda uma saída.',
        details: [
          ['Entrada', 'Um botão informa se alguém o apertou. Um sensor pode informar um valor, como a intensidade da luz.'],
          ['Saída', 'O programa pode acender um LED, ligar um buzzer ou enviar uma mensagem ao computador.'],
        ],
        visual: {
          lesson: 'button',
          title: 'Do botão ao LED',
          caption: 'O botão envia informação pela entrada D2. A placa aplica a regra e comanda o LED externo pela saída D8.',
        },
        everyday: 'Uma campainha recebe o toque no botão e responde com som. Quem aperta o botão fornece a informação.',
      },
      {
        id: 'high-low',
        title: 'O que HIGH e LOW significam',
        lead: 'Um pino em modo digital reconhece dois níveis lógicos. Em um Uno clássico, ao escrever uma saída, HIGH fica perto de 5 V e LOW perto de 0 V em relação ao GND.',
        details: [
          ['Na entrada', 'A placa classifica a tensão medida como HIGH ou LOW. Tensões intermediárias próximas aos limites podem dar uma leitura indefinida.'],
          ['Na saída', 'O código escolhe o nível do pino. Com um LED externo ligado entre D8 e GND por um resistor, HIGH acende e LOW apaga. A ligação do circuito define o que cada nível faz.'],
        ],
        table: {
          caption: 'Estados da saída D8',
          headers: ['Nível', 'Saída digital no Uno', 'LED externo em D8'],
          rows: [['HIGH', 'Perto de 5 V', 'Aceso'], ['LOW', 'Perto de 0 V', 'Apagado']],
        },
        visual: {
          lesson: 'blink',
          title: 'LED externo em D8',
          ledOn: true,
          caption: 'Com D8 em HIGH, a corrente passa pelo resistor e pelo LED até o GND. O resistor limita a corrente.',
        },
        everyday: 'Uma placa de aberto ou fechado comunica dois estados. Você precisa saber qual estado está associado a cada posição da placa.',
      },
    ],
  },
  {
    id: 'serial',
    title: 'Monitor Serial',
    summary: 'Como acompanhar mensagens e valores enviados pelo Arduino ao computador.',
    slides: [
      {
        id: 'monitor-serial',
        title: 'Como usar o Monitor Serial',
        lead: 'O Monitor Serial é a janela da Arduino IDE que mostra as mensagens enviadas pela placa pela conexão USB. Use-o para conferir leituras, contagens e decisões enquanto o sketch roda.',
        details: [
          ['Como abrir', 'Conecte o Uno com um cabo USB de dados. Selecione a placa e a porta na Arduino IDE, carregue o sketch e abra o Monitor Serial.'],
          ['Onde configurar', 'Coloque Serial.begin(9600) em setup(). Selecione 9600 baud também no Monitor Serial. Essa velocidade descreve a transmissão de dados. O intervalo entre mensagens depende do código em loop().'],
          ['Se a saída estiver vazia ou ilegível', 'Confira se a porta é a da placa, se o sketch chegou a executar algum print e se as velocidades coincidem. No Uno clássico, abrir o monitor normalmente reinicia a placa e executa setup() novamente.'],
        ],
        visual: codeExcerpt('monitor_serial.ino', serialSketch, 'void setup()', '}', 'O sketch abre a comunicação em setup(). Selecione a mesma velocidade no Monitor Serial da IDE.'),
        everyday: 'É como o visor de uma máquina de lavar que informa a etapa atual. Você acompanha o que acontece sem abrir a máquina.',
      },
      {
        id: 'formatando-serial',
        title: 'Como ler uma linha do Monitor Serial',
        lead: 'No exemplo da bancada, o Arduino escreve um rótulo e um contador na mesma linha. A primeira mensagem é Leitura: 0.',
        details: [
          ['Serial.print', 'Escreve o texto Leitura: seguido de um espaço e mantém o cursor na mesma linha.'],
          ['Serial.println', 'Acrescenta o valor atual do contador e encerra a linha. O próximo rótulo começa na linha abaixo.'],
          ['Da primeira para a próxima linha', 'Depois de imprimir, o sketch soma 1 ao contador e espera 500 ms. Esse valor vem de delay(intervaloMs). Os 9600 baud continuam iguais.'],
        ],
        table: {
          caption: 'Primeiras linhas recebidas',
          headers: ['Momento aproximado', 'Linha recebida'],
          rows: [['0 ms', 'Leitura: 0'], ['500 ms', 'Leitura: 1'], ['1000 ms', 'Leitura: 2']],
        },
        visual: codeExcerpt('monitor_serial.ino', serialSketch, 'void loop()', '}', 'As duas chamadas à Serial escrevem uma única linha. O contador muda depois da impressão.'),
        everyday: 'Um painel de entregas pode registrar um número por linha. O rótulo ajuda a identificar o que cada número representa.',
      },
      { id: 'serial-pratica', kind: 'serial', title: 'Leituras no Monitor Serial' },
    ],
  },
  {
    id: 'variables',
    title: 'Variáveis, constantes e tipos',
    summary: 'Como guardar e atualizar valores. Acompanhe o resultado no Monitor Serial.',
    slides: [
      {
        id: 'variaveis',
        title: 'Variáveis, constantes e tipos',
        lead: 'Uma variável guarda um valor que o programa pode atualizar. O tipo define que valor ela pode guardar. Use const para um valor que deve ficar fixo.',
        details: [
          ['Números', 'int guarda inteiros, como uma contagem. float guarda valores com parte decimal, como 0,5 segundo. No código, escrevemos 0.5f.'],
          ['Estados e caracteres', 'bool guarda true ou false. char guarda um caractere, como a letra A entre aspas simples.'],
        ],
        visual: codeExcerpt('variaveis.ino', variablesSketch, 'const int limite', 'char modo', 'Cada declaração informa o tipo, o nome e o valor inicial. Somente limite foi declarado como const.'),
        everyday: 'Num painel de elevador, o andar pode ser um int, o tempo de espera um float, a porta aberta um bool e o bloco do prédio um char.',
      },
      { id: 'variaveis-pratica', kind: 'variables', title: 'Exemplo de variáveis no Monitor Serial' },
    ],
  },
  {
    id: 'electronics',
    title: 'Eletrônica básica',
    summary: 'Compare série e paralelo, conheça os componentes e teste a montagem na protoboard.',
    slides: [
      { id: 'eletronica-fundamentos', kind: 'electronics', title: 'Eletrônica além do Arduino' },
      { id: 'componentes-eletronicos', kind: 'components', title: 'Componentes dos primeiros projetos' },
      { id: 'protoboard-pratica', kind: 'breadboard', title: 'Prática de eletrônica básica' },
    ],
  },
  {
    id: 'blink',
    title: 'Primeiro LED',
    summary: 'Estrutura de um sketch, saída digital e tempo de pisca.',
    slides: [
      {
        id: 'blink',
        title: 'Como o primeiro LED pisca',
        lead: 'Neste circuito, setup() configura D8 como saída. Em loop(), o LED externo alterna entre HIGH e LOW com a mesma espera nos dois estados.',
        details: [
          ['Configuração', 'pinMode prepara o pino indicado pela constante led como saída. A constante led identifica D8, ligado ao LED externo por um resistor em série.'],
          ['Estado e tempo', 'digitalWrite altera o nível da saída. delay mantém o estado pelo número de milissegundos informado antes de ir à próxima instrução.'],
          ['Um ciclo completo', 'O exemplo começa com 500 ms aceso e 500 ms apagado. O padrão recomeça após 1000 ms, ou 1 segundo.'],
        ],
        visual: codeExcerpt(experiments.blink.file, blinkSketch, 'void loop()', '}', 'A rodada de loop() tem duas esperas iguais. A primeira mantém o LED aceso e a segunda o mantém apagado.'),
        everyday: 'Um sinalizador piscante na estrada alterna luz e pausa para chamar atenção com um ritmo constante.',
      },
      { id: 'blink-pratica', kind: 'practice', title: 'Primeiro LED', lesson: experiments.blink },
    ],
  },
  {
    id: 'analog',
    title: 'Leitura analógica',
    summary: 'Potenciômetro, tensão aproximada e leitura de A0 no Monitor Serial.',
    slides: [
      {
        id: 'leitura-analogica',
        title: 'Da tensão ao número do Arduino',
        lead: 'O potenciômetro varia a tensão em A0. O conversor analógico-digital (ADC) do Uno R3 representa essa tensão com um número inteiro.',
        details: [
          ['As três ligações', 'Os extremos vão a 5 V e GND. O terminal central, chamado cursor, vai a A0 e varia a tensão conforme a posição.'],
          ['O que chega no Monitor Serial', 'Com a referência padrão do Uno R3, analogRead usa 10 bits. São 1.024 códigos, de 0 a 1023. A tensão mostrada na bancada é estimada com uma referência de 5 V.'],
        ],
        visual: { lesson: 'analog', adc: 512, title: 'Potenciômetro ligado a A0', caption: 'O terminal central vai a A0. A alimentação e o GND vão às extremidades.' },
        table: { caption: 'Previsão para três posições', headers: ['Posição', 'Tensão aproximada', 'Leitura de A0'], rows: [['Mínimo', '0 V', '0'], ['Meio', '2,5 V', '≈ 512'], ['Máximo', '5 V', '1023']] },
        everyday: 'Um botão giratório informa a posição de um ajuste, como a do volume de um rádio.',
      },
      { id: 'leitura-analogica-pratica', kind: 'practice', title: 'Potenciômetro no Monitor Serial', lesson: experiments.analog },
    ],
  },
  {
    id: 'button',
    title: 'Botão e condições',
    summary: 'Por que usar INPUT_PULLUP e como if, else if e else escolhem o que executar.',
    slides: [
      {
        id: 'button',
        title: 'INPUT ou INPUT_PULLUP?',
        lead: 'Os dois modos leem um pino. INPUT_PULLUP liga um resistor interno para definir a leitura quando o botão está solto.',
        details: [
          ['INPUT', 'A entrada fica em alta impedância e precisa de um sinal definido. Com um botão aberto e sem resistor de pull-up ou pull-down, pode ficar flutuando e sofrer interferência.'],
          ['INPUT_PULLUP', 'O resistor interno mantém o pino em HIGH com o botão aberto. Ao apertar um botão ligado entre D2 e GND, o pino vai a LOW. Usamos esse modo para dispensar o resistor externo nesse circuito.'],
        ],
        table: {
          caption: 'Leitura no pino D2',
          headers: ['Montagem do botão entre D2 e GND', 'Solto', 'Pressionado'],
          rows: [['INPUT sem resistor externo', 'Indefinido', 'LOW'], ['INPUT_PULLUP', 'HIGH', 'LOW']],
        },
        visual: {
          lesson: 'button',
          title: 'Botão ligado entre D2 e GND',
          caption: 'O botão está solto. Com INPUT_PULLUP, o resistor interno mantém D2 em HIGH até o botão fechar o caminho para GND.',
        },
        everyday: 'Pense numa mola que devolve um interruptor à posição de repouso. O resistor define a posição padrão. O botão pressionado muda esse estado.',
      },
      {
        id: 'condicoes',
        title: 'Decisões com if, else if e else',
        lead: 'O if executa um bloco quando a condição é verdadeira. Cada else if testa outra condição se a anterior falhar. O else cobre o caso restante.',
        details: [
          ['Botão com dois estados', 'Na primeira bancada, o if testa se a leitura de D2 é LOW. A condição verdadeira acende o LED externo em D8. O else apaga o LED quando o botão está solto.'],
          ['Potenciômetro com três faixas', 'Com os limites padrão, de 0 a 299 é Escuro, de 300 a 699 é Meia-luz e de 700 a 1023 é Claro. Ao atingir um limite, a comparação com < fica falsa. Na bancada, mude os limites e veja qual ramo passa a executar.'],
          ['Operadores', 'Use < para comparar limites, == para testar igualdade e = para guardar um valor. No botão da bancada, digitalRead(botao) == LOW é o teste de pressionado.'],
        ],
        visual: codeExcerpt(experiments.condition.file, conditionSketch, '  if (leitura < limiteEscuro)', '  delay(200);', 'O ramo escolhido completa a mensagem do Monitor Serial e define a saída D8. Só a faixa Claro coloca D8 em HIGH.'),
        everyday: 'Um indicador de iluminação para leitura pode acender quando há luz suficiente. O programa verifica as faixas para decidir quando mostrar esse sinal.',
      },
      { id: 'button-pratica', kind: 'practice', title: 'Botão digital', lesson: experiments.button },
      { id: 'condicoes-pratica', kind: 'practice', title: 'Potenciômetro com três faixas', lesson: experiments.condition },
    ],
  },
  {
    id: 'pwm',
    title: 'Potenciômetro e PWM',
    summary: 'Leitura analógica, conversão de faixa e brilho do LED amarelo.',
    slides: [
      {
        id: 'pwm',
        title: 'Da leitura de A0 ao PWM em D9',
        lead: 'A leitura de A0 indica a posição do potenciômetro. Para ajustar o brilho do LED, converta a leitura para a faixa aceita pela saída PWM.',
        details: [
          ['Duas escalas', 'A0 entrega uma leitura de 0 a 1023. analogWrite() recebe no D9 um valor de 0 a 255 que define a proporção do período em HIGH.'],
          ['Conversão para a saída D9', 'map(leitura, 0, 1023, 0, 255) muda a escala de entrada para a faixa de PWM. Se a leitura for 512, o cálculo inteiro do exemplo resulta em 127. O Monitor Serial exibe a leitura original, enquanto o LED recebe o valor convertido.'],
        ],
        visual: {
          lesson: 'pwm',
          title: 'Potenciômetro em A0 e LED em D9',
          adc: 512,
          pwm: 127,
          caption: 'As pontas do potenciômetro vão a 5 V e GND. O cursor vai ao A0. A saída PWM D9 controla o LED amarelo.',
        },
        everyday: 'Um dimmer muda a intensidade percebida ao girar um controle. Aqui o giro vira uma leitura, e a leitura decide a duração dos pulsos.',
      },
      {
        id: 'pwm-tempo-em-high',
        title: 'Como o PWM muda o brilho',
        lead: 'D9 alterna rapidamente entre LOW e HIGH. O ciclo de trabalho é a porcentagem de cada período em que D9 permanece em HIGH.',
        details: [
          ['Qual parte muda', 'Aumentar o valor enviado a analogWrite prolonga o trecho em HIGH no mesmo período. Os níveis continuam perto de 0 V e 5 V no Uno.'],
          ['O que o LED mostra', 'Pulsos mais longos fazem o LED receber energia durante uma parcela maior do tempo. Ele parece mais brilhante.'],
        ],
        table: {
          caption: 'Ciclo de trabalho por valor PWM',
          headers: ['Valor PWM', 'Tempo em HIGH', 'Comportamento'],
          rows: [['0', '0%', 'Apagado'], ['64', '≈ 25%', 'Aceso cerca de ¼ do tempo'], ['128', '≈ 50%', 'Aceso cerca de metade do tempo'], ['192', '≈ 75%', 'Aceso cerca de ¾ do tempo'], ['255', '100%', 'Aceso continuamente']],
        },
        visual: codeExcerpt(experiments.pwm.file, pwmSketch, '  int leitura = analogRead', '  analogWrite(led, pwm);', 'O sketch lê A0, converte a escala e atualiza o PWM de D9.'),
        everyday: 'Uma lâmpada que pisca muito rápido parece mais intensa quando passa mais tempo acesa em cada pisca.',
      },
      { id: 'pwm-pratica', kind: 'practice', title: 'Potenciômetro e PWM', lesson: experiments.pwm },
    ],
  },
  {
    id: 'loops',
    title: 'Repetições com for e while',
    summary: 'Quando repetir com contador ou condição e como acompanhar cada volta no Monitor Serial.',
    slides: [
      {
        id: 'repeticao-for',
        title: 'Repetição com for',
        lead: 'Use for quando você quer reunir o início, o teste e o avanço do contador na mesma linha. A cada volta, o programa testa a condição antes de executar o corpo.',
        details: [
          ['Primeiro teste', 'int i = 0 inicia a contagem. i < limite decide se o corpo pode imprimir i.'],
          ['Próxima volta', 'Depois de imprimir, i++ soma 1. Com limite 3, o teste falha quando i chega a 3.'],
        ],
        visual: codeExcerpt('repeticao_for.ino', repetitionSketch('for'), '  for (int i', '  }', 'O cabeçalho do for reúne a inicialização, o teste e o incremento. A impressão ocorre apenas se o teste passar.'),
        everyday: 'Para etiquetar dez caixas numeradas, você pode começar pela primeira, verificar se ainda há caixas e avançar uma posição a cada etiqueta.',
      },
      {
        id: 'repeticao-while',
        title: 'Repetição com while',
        lead: 'Use while para repetir enquanto uma condição for verdadeira. O teste vem antes do corpo. Se a condição começar falsa, o corpo roda zero vezes.',
        details: [
          ['Contador separado', 'Neste exemplo, i começa antes do while e é incrementado dentro do corpo. A saída é a mesma do for.'],
          ['Condição de parada', 'Se a condição começou verdadeira e i não mudar, i < limite continua verdadeiro e o laço não termina. Em outro programa, a condição pode depender de uma nova leitura de sensor.'],
        ],
        visual: codeExcerpt('repeticao_while.ino', repetitionSketch('while'), '  int i = 0;', '  }', 'O teste vem no cabeçalho do while. A linha i++ dentro do bloco permite chegar à condição de parada.'),
        everyday: 'Enquanto a roupa estiver molhada, deixe-a secando. Você repete a verificação até que a condição deixe de ser verdadeira.',
      },
      { id: 'repeticoes-pratica', kind: 'repetition', title: 'Passo a passo com for e while' },
    ],
  },
  {
    id: 'timing',
    title: 'Temporização e debounce',
    summary: 'Piscar um LED e ler um botão no mesmo loop sem usar delay().',
    slides: [{ id: 'millis-debounce', kind: 'timing', title: 'LED e botão com millis() e debounce' }],
  },
  {
    id: 'arrays',
    title: 'Vetores, sizeof e inversão',
    summary: 'Índices, sequência de LEDs e média móvel para filtrar leituras de A0.',
    slides: [
      {
        id: 'arrays',
        title: 'Índices, vetores e for',
        lead: 'Um vetor reúne valores do mesmo tipo sob um único nome. No projeto, leds guarda os três números de pino. Use os colchetes para escolher uma posição.',
        details: [
          ['Índice e valor', 'Em leds[0], o 0 indica a primeira posição. O valor guardado nela é 8, que representa D8. Em leds[2], o valor guardado é 10.'],
          ['Limites', 'Com três elementos, os índices válidos são 0, 1 e 2. leds[3] está fora do vetor e o resultado desse acesso é indefinido no C++.'],
        ],
        table: {
          caption: 'Posições do vetor leds',
          headers: ['Índice', 'Expressão', 'Pino guardado'],
          rows: [['0', 'leds[0]', 'D8 · vermelho'], ['1', 'leds[1]', 'D9 · amarelo'], ['2', 'leds[2]', 'D10 · verde']],
        },
        visual: codeExcerpt(experiments.arrays.file, arraySketch, 'const int ledVermelho', 'int leds[]', 'Os números definidos nas constantes entram no vetor pela ordem vermelho, amarelo e verde.'),
        everyday: 'Numa fila de atendimento, a posição na fila e o número da senha são coisas diferentes. A posição zero guarda o primeiro número.',
      },
      {
        id: 'sizeof',
        title: 'O que sizeof mede?',
        lead: 'sizeof é um operador do C++. Ele informa quantos bytes um tipo ou objeto ocupa. Para saber quantos elementos há no vetor, divida os bytes do vetor pelos bytes de um elemento.',
        details: [
          ['Cálculo no Uno clássico', 'Cada int ocupa 2 bytes. Três posições ocupam 6 bytes. A expressão sizeof(leds) / sizeof(leds[0]) resulta em 6 ÷ 2 = 3.'],
          ['Onde calcular', 'Calcule onde leds ainda é o vetor completo. Em um parâmetro como int leds[], a função recebe um ponteiro. Passe junto a quantidade calculada fora dela.'],
        ],
        table: {
          caption: 'Bytes e elementos no Uno clássico',
          headers: ['Expressão em um vetor int leds[3]', 'Resultado no Uno clássico', 'Significado'],
          rows: [['sizeof(leds)', '6 bytes', 'Tamanho do vetor'], ['sizeof(leds[0])', '2 bytes', 'Tamanho de um int'], ['sizeof(leds) / sizeof(leds[0])', '3', 'Quantidade de elementos']],
        },
        visual: codeExcerpt(experiments.arrays.file, arraySketch, 'const size_t quantidade', 'const size_t quantidade', 'A divisão calcula a quantidade sem precisar escrever 3. Se a lista de LEDs aumentar, a expressão acompanha a mudança.'),
        everyday: 'Se três caixas iguais enchem 6 litros e uma caixa ocupa 2 litros, divida o total pelo volume de uma caixa para saber quantas há.',
      },
      {
        id: 'percorrer-vetor',
        title: 'Como o for percorre o vetor',
        lead: 'No exemplo, quantidade vale 3. O laço começa com i = 0, testa i < quantidade antes de cada volta e faz i++ ao terminar a volta.',
        details: [
          ['Em setup()', 'O primeiro laço configura como OUTPUT o pino encontrado em leds[i]. Cada volta configura um pino diferente.'],
          ['Em loop()', 'O segundo laço passa leds[i] para piscarLed. O índice escolhe a posição e o valor dessa posição identifica o LED físico. Quando i chega a 3, o teste falha antes de ler leds[3].'],
        ],
        table: {
          caption: 'Passo a passo do for com três LEDs',
          headers: ['i', 'i < 3?', 'Ação'],
          rows: [['0', 'Sim', 'Visita leds[0] · D8'], ['1', 'Sim', 'Visita leds[1] · D9'], ['2', 'Sim', 'Visita leds[2] · D10'], ['3', 'Não', 'Para antes de acessar o vetor']],
        },
        visual: codeExcerpt(experiments.arrays.file, arraySketch, '  for (size_t i = 0; i < quantidade;', '  }', 'Este for aparece em setup(). Em cada volta, leds[i] fornece um pino para pinMode.'),
        everyday: 'É como percorrer uma lista de três pedidos. Você usa a posição para encontrar cada pedido e para ao terminar a lista.',
      },
      {
        id: 'inverter-vetor',
        title: 'Como o botão Inverter vetor funciona',
        lead: 'A bancada copia a ordem atual, inverte essa cópia e volta para o índice 0. Em {8, 9, 10}, ela passa a visitar {10, 9, 8}.',
        details: [
          ['Como trocar os valores', 'Troque a primeira posição pela última e avance para o centro. No Arduino, uma variável temporária guarda um dos valores para que ele não seja sobrescrito. O elemento do meio fica no lugar.'],
          ['O que aparece no sketch da bancada', 'Inverter vetor muda a constante inverterOrdem para true. Quando o sketch começa, setup() chama inverterVetor() uma vez. O for continua contando de 0 a 2 e o índice 0 agora guarda D10.'],
        ],
        visual: codeExcerpt(experiments.arrays.file, arraySketch, 'void inverterVetor()', '}', 'Cada troca usa o índice i e a posição oposta. O laço para no meio para evitar que a segunda metade desfaça as trocas.'),
        everyday: 'Inverter a ordem de atendimento de uma fila muda quem é chamado primeiro. As pessoas continuam sendo as mesmas, assim como os pinos físicos dos LEDs.',
      },
      { id: 'arrays-pratica', kind: 'practice', title: 'Sequência com vetores', lesson: experiments.arrays },
      { id: 'calibracao-media-movel', kind: 'calibration', title: 'Calibração e média móvel com vetores' },
    ],
  },
];

const chapters = course.map(chapter => ({
  id: chapter.id,
  title: chapter.title,
  summary: chapter.summary,
  slides: [
    ...chapter.slides.map(slide => ({ kind: 'theory', ...slide, topic: chapter.title })),
    ...(questions[chapter.id] ?? []).flatMap((question, index) => {
      const questionId = question.id ?? `${chapter.id}-pergunta-${index + 1}`;
      return [
        { id: questionId, kind: 'question', title: `Questão ${index + 1}`, topic: chapter.title, question, questionId },
        { id: `${questionId}-resposta`, kind: 'answer', title: `Resposta ${index + 1}`, topic: chapter.title, question, questionId },
      ];
    }),
  ],
}));
const byChapter = Object.fromEntries(chapters.map(chapter => [chapter.id, chapter]));
const fromChapter = (chapter, id) => byChapter[chapter].slides.find(slide => slide.id === id);
const guidedVectors = {
    id: 'vetores-pratica-guiada',
    kind: 'practice',
    title: 'Prática de vetores · escolha a ordem',
    topic: 'Vetores, sizeof e inversão',
    editOrder: true,
    lesson: {
      ...experiments.arrays,
      title: 'Prática de vetores · escolha a ordem',
      file: 'vetor_ordem.ino',
      description: 'Escolha um pino por índice. Se ele já estiver em outra posição, os dois trocam de lugar.',
      challenge: 'Monte uma sequência que comece pelo D10 e termine pelo D9. Anote a previsão, use Próximo passo e acompanhe o índice, o pino e o LED. Compare com o vetor no código.',
    },
};

const moduleContents = [
  {
    id: 'modulo-programacao',
    title: 'Fundamentos de programação',
    lead: 'Preveja o que o código fará e acompanhe as mudanças de valores antes de montar um circuito.',
    topics: ['Variáveis e tipos de dados', 'Decisões com if, else if e else', 'Repetições com for e while', 'Vetores, índices e tamanho'],
    minutes: 60,
    chapters: [
      byChapter.variables,
      { title: 'Condicionais sem circuito', slides: [{ id: 'decisoes-programacao', kind: 'logic', title: 'Decisões com if, else if e else' }] },
      byChapter.loops,
      { ...byChapter.arrays, slides: byChapter.arrays.slides.filter(slide => !['arrays-pratica', 'calibracao-media-movel'].includes(slide.id)) },
    ],
  },
  {
    id: 'modulo-arduino',
    title: 'Arduino e eletrônica básica',
    lead: 'Leve a lógica para a placa. Use entradas, saídas e o Monitor Serial para testar cada circuito.',
    topics: ['Placas, pinos e estrutura do sketch', 'Protoboard, resistor e primeiro LED', 'Botão, potenciômetro e PWM', 'Temporização, debounce e sequência de LEDs'],
    minutes: 105,
    chapters: [
      byChapter.basics, byChapter.serial,
      { title: 'Protoboard e primeiro LED', slides: [fromChapter('electronics', 'protoboard-pratica'), ...byChapter.blink.slides] },
      byChapter.analog, byChapter.button, byChapter.pwm, byChapter.timing,
      { title: 'Vetores na bancada', slides: [fromChapter('arrays', 'arrays-pratica'), guidedVectors] },
    ],
  },
  {
    id: 'modulo-eletronica',
    title: 'Eletrônica e componentes',
    lead: 'Entenda como os componentes mudam a tensão, a corrente e o comportamento do circuito antes de tratar os dados no código.',
    topics: ['Série, paralelo e função dos componentes', 'Divisor de tensão e sensores resistivos', 'Capacitor e resposta de um circuito RC', 'Transistor, diodo de proteção e filtragem das leituras'],
    minutes: 50,
    chapters: [
      { title: 'Circuitos e componentes', slides: ['eletronica-fundamentos', 'componentes-eletronicos'].map(id => fromChapter('electronics', id)) },
      { title: 'Análise de circuitos', slides: [
        { id: 'divisor-de-tensao', kind: 'electronics-depth', title: 'Divisor de tensão e sensores', example: 'divider' },
        { id: 'circuito-rc', kind: 'electronics-depth', title: 'Capacitor e circuito RC', example: 'rc' },
        { id: 'driver-de-motor', kind: 'electronics-depth', title: 'Transistor e diodo no acionamento de motor', example: 'motor' },
      ] },
      { title: 'Tratamento de leituras', slides: [fromChapter('arrays', 'calibracao-media-movel')] },
    ],
  },
];

export const modules = moduleContents.map(module => ({
  ...module,
  intro: { id: module.id, kind: 'module', title: module.title, lead: module.lead, topics: module.topics },
}));

const classTiming = { pause: 10, challenge: stageMinutes, review: 20 };
export const classMinutes = modules.reduce((total, module) => total + module.minutes, 0) + Object.values(classTiming).reduce((total, minutes) => total + minutes, 0);

export const finalSlides = [
  { id: 'desafio-final', kind: 'challenge', title: 'Desafio final' },
  { id: 'desafio-final-solucao', kind: 'challenge-solution', title: 'Solução do desafio final' },
  { id: 'materiais', kind: 'materials', title: 'Materiais da aula' },
  { id: 'encerramento', kind: 'closing', title: 'Obrigada pela atenção' },
];

export const slides = [
  { id: 'inicio', kind: 'cover', title: 'Programação para Arduino' },
  { id: 'sumario', kind: 'summary', title: 'Sumário da aula' },
  ...modules.flatMap(module => [module.intro, ...module.chapters.flatMap(chapter => chapter.slides)]),
  ...finalSlides,
];
