export const activityGuides = {
  'comparacao-de-placas': {
    goal: 'Escolher uma placa de acordo com a tarefa.',
    steps: [
      'Leia as definições de Microcontrolador e Microcomputador.',
      'Compare a coluna Lógica dos pinos do Uno R3 e do ESP32 DevKitC.',
      'Na coluna Exemplo, procure uma placa que rode um navegador.',
    ],
    observe: 'O nível lógico dos pinos precisa ser compatível com o circuito.',
  },
  'serial-pratica': {
    goal: 'Relacionar a saída do Monitor Serial à velocidade do sketch.',
    steps: [
      'Use «Emitir próxima linha» duas vezes e compare os valores.',
      'Troque a Velocidade do monitor para 115200 baud.',
      'Selecione a velocidade indicada em Serial.begin() e emita outra linha.',
    ],
    observe: 'O monitor só interpreta a mensagem quando as velocidades coincidem.',
  },
  'variaveis-pratica': {
    goal: 'Identificar como diferentes tipos de dados aparecem no Serial.',
    steps: [
      'No sketch, localize as declarações das variáveis.',
      'Use «Executar setup()» e associe cada linha a uma variável.',
      'Use «Reiniciar» e execute setup() de novo.',
    ],
    observe: 'Os valores aparecem uma vez a cada execução de setup().',
  },
  'decisoes-programacao': {
    goal: 'Descobrir qual ramo é escolhido em cada limite.',
    steps: [
      'Selecione «3 cm» e «4 cm» e compare a Caixa.',
      'Repita com «7 cm» e «8 cm».',
      'No sketch, acompanhe os testes das duas comparações com <.',
    ],
    observe: 'Quando a largura é igual ao limite, o teste com < é falso.',
  },
  'eletronica-fundamentos': {
    goal: 'Comparar o caminho da corrente em série e em paralelo.',
    steps: [
      'Selecione «Em série» e clique em «Abrir caminho de L1».',
      'Mude para «Em paralelo» e deixe o caminho de L1 aberto.',
      'Compare quais lâmpadas continuam acesas nas duas ligações.',
    ],
    observe: 'Em paralelo, L2 tem um caminho próprio.',
  },
  'componentes-eletronicos': {
    goal: 'Distinguir componentes de entrada, saída e proteção.',
    steps: [
      'Em «Entradas», identifique um componente que envia um sinal.',
      'Em «Saídas», identifique um componente que responde a um sinal.',
      'Em «Acionamento e proteção», procure o papel do diodo.',
    ],
    observe: 'Sensores, atuadores e componentes de proteção cumprem funções diferentes.',
  },
  'protoboard-pratica': {
    goal: 'Usar as conexões internas da protoboard para fechar um circuito.',
    steps: [
      'Selecione A1 e F1 para comparar os furos conectados.',
      'Clique em «Montar o LED» e escolha C3 como retorno ao GND.',
      'Clique em «Ligar 5 V» e confira o estado do LED.',
    ],
    observe: 'C3 e o cátodo em E3 pertencem à mesma tira metálica.',
  },
  'blink-pratica': {
    goal: 'Relacionar o intervalo do sketch ao ritmo do LED.',
    steps: [
      'Antes de executar, preveja: com delay(500) em HIGH e LOW, quanto dura um ciclo completo?',
      'Use «Próximo passo» para alternar a Saída D8.',
      'Mude o Intervalo do Blink e clique em «Executar».',
      'Compare o Ciclo completo com o valor de delay() no sketch.',
      'No Uno físico, monte o LED com resistor, selecione placa e porta, use Verificar e Carregar; compare o ritmo com a bancada.',
    ],
    observe: 'Um ciclo inclui HIGH e LOW: com 500 ms em cada estado, são 1000 ms. Se a placa não corresponder ao modelo, revise a montagem antes de mudar o sketch.',
  },
  'button-pratica': {
    goal: 'Entender a leitura de um botão com INPUT_PULLUP.',
    steps: [
      'Clique em «Pressionar botão D2» e confira a Entrada D2.',
      'Clique em «Soltar botão D2» e compare o estado do LED externo.',
      'Use «Inverter comparação» e repita o teste.',
    ],
    observe: 'O botão pressionado dá LOW. A comparação no sketch decide quando acender o LED.',
  },
  'leitura-analogica-pratica': {
    goal: 'Relacionar a tensão em A0 à leitura digital.',
    steps: [
      'Leve o Potenciômetro ao extremo de 0 V.',
      'Mova o controle até perto de 2,5 V e confira o Monitor Serial.',
      'Vá até 5 V e localize a chamada analogRead(potenciometro).',
    ],
    observe: 'A leitura aumenta de 0 a 1023 conforme a tensão sobe.',
  },
  'pwm-pratica': {
    goal: 'Relacionar a leitura de A0, o sinal PWM e o brilho.',
    steps: [
      'Deixe o Potenciômetro perto de 0 V e confira o PWM D9.',
      'Mova o Potenciômetro até o meio e compare o Tempo em HIGH.',
      'Vá até 5 V e observe a forma de onda e o LED.',
    ],
    observe: 'O brilho varia com a fração do período em HIGH.',
  },
  'condicoes-pratica': {
    goal: 'Verificar quando muda o ramo de uma condição.',
    steps: [
      'Em Testes de fronteira, compare «Testar 299» e «Testar 300».',
      'Altere o Início de Meia-luz para 400 e use «Aplicar limites».',
      'Compare «Testar 399» e «Testar 400» e confira o sketch.',
    ],
    observe: 'A leitura igual ao limite já pertence à nova faixa.',
  },
  'repeticoes-pratica': {
    goal: 'Comparar a mesma contagem com for e while.',
    steps: [
      'Escolha for em Estrutura e 3 em Limite.',
      'Use «Executar uma volta» e acompanhe o teste i < limite.',
      'Selecione while e use «Executar até o fim» para comparar a saída.',
    ],
    observe: 'As duas estruturas param quando i chega ao limite.',
  },
  'millis-debounce': {
    goal: 'Comparar o sinal bruto de um botão com o sinal filtrado.',
    steps: [
      'Clique em «Pressionar botão D2» com o relógio parado.',
      'Use «Avançar 5 ms» algumas vezes e compare D2 bruto e D2 confirmado.',
      'Use «Rodar relógio» e clique em «Soltar botão D2».',
    ],
    observe: 'O estado confirmado só muda quando a leitura se estabiliza.',
  },
  'arrays-pratica': {
    goal: 'Relacionar o índice do vetor à ordem dos LEDs.',
    steps: [
      'Use «Próximo passo» até percorrer os três índices.',
      'Clique em «Inverter vetor».',
      'Use «Próximo passo» de novo e compare o Vetor de pinos com o LED aceso.',
    ],
    observe: 'A ordem do vetor determina a sequência sem trocar os fios.',
  },
  'vetores-pratica-guiada': {
    goal: 'Montar e testar uma sequência própria de LEDs.',
    steps: [
      'Em Escolha a ordem dos LEDs, mude o Índice 0 para D10.',
      'Confira a ordem resultante no Vetor de pinos e no sketch.',
      'Use «Próximo passo» para percorrer os índices.',
    ],
    observe: 'A cada passo, o índice seleciona o pino que acende.',
  },
  'calibracao-media-movel': {
    goal: 'Comparar leituras e calibrar uma faixa útil do sensor.',
    steps: [
      'Marque «Simular ruído» e use «Iniciar amostragem».',
      'Mova a Posição do potenciômetro para perto de 25% e, após estabilizar, use «Capturar mínimo».',
      'Repita perto de 75% com «Capturar máximo» e teste uma posição intermediária.',
    ],
    observe: 'A curva filtrada oscila menos e a leitura calibrada usa os extremos capturados.',
  },
  'multimetro-pratica': {
    goal: 'Resolver uma medição e conferir cada escolha.',
    steps: [
      'Em «Atividade», escolha um desafio e leia o objetivo.',
      'Prepare o circuito, escolha função e escala, depois posicione as pontas.',
      'Use «Conferir desafio», leia a correção e ajuste os critérios para tentar novamente.',
    ],
    observe: 'A correção distingue função, escala, preparação, bornes e pontas.',
  },
  'resistores-pratica': {
    goal: 'Comparar o valor nominal do resistor à medição simulada.',
    steps: [
      'Em Resistor de quatro faixas, escolha um valor.',
      'Combine o 1º dígito, o 2º dígito e o Multiplicador.',
      'Ajuste a Escala do multímetro e compare a leitura à faixa de tolerância.',
    ],
    observe: 'A leitura pode diferir do nominal e ainda respeitar a tolerância.',
  },
  'capacitores-pratica': {
    goal: 'Identificar as condições de alimentação de um eletrolítico.',
    steps: [
      'Em Ligação da fonte, escolha «5 V com polaridade correta».',
      'Clique em «Simular alimentação» e observe o resultado.',
      'Selecione a polaridade invertida e simule de novo.',
    ],
    observe: 'Importam a orientação dos terminais e o limite de tensão.',
  },
  'divisor-de-tensao': {
    goal: 'Relacionar a resistência de R2 à tensão de saída.',
    steps: [
      'Clique em «1 kΩ» e confira a Tensão de saída.',
      'Clique em «10 kΩ» e compare com a tensão da fonte.',
      'Selecione «20 kΩ» e compare a leitura com a equação.',
    ],
    observe: 'Com resistores iguais, a saída é metade da tensão da fonte.',
  },
  'circuito-rc': {
    goal: 'Comparar a tensão do capacitor durante carga e descarga.',
    steps: [
      'Em «Carga», compare os instantes de «0 s» e «1 s».',
      'Selecione «Descarga» e compare os mesmos instantes.',
      'Use «5 s» nos dois modos e compare as tensões finais.',
    ],
    observe: 'A variação de tensão é maior no começo de cada curva.',
  },
  'driver-de-motor': {
    goal: 'Acompanhar o caminho da corrente no driver de motor.',
    steps: [
      'Selecione «Motor ligado» e siga a corrente até o motor.',
      'Selecione «Instante após desligar» e localize o diodo no caminho.',
      'Selecione «Sem corrente» e compare com o instante anterior.',
    ],
    observe: 'O diodo dá à corrente um caminho breve quando a chave desliga.',
  },
  'desafio-final': {
    goal: 'Testar a montagem e o sketch em etapas.',
    steps: [
      'Em «Circuito», monte a etapa atual e use «Conferir montagem».',
      'Em «Código Arduino», confira o sketch e use «Executar simulação».',
      'Compare as saídas com o esperado antes de passar à «Próxima etapa».',
    ],
    observe: 'As etapas permitem conferir os LEDs, as entradas no Serial e a integração com PWM.',
  },
  'e-projeto': {
    goal: 'Dimensionar um resistor para manter a corrente do LED até 10 mA.',
    steps: [
      'Escolha a Tensão da fonte e um Resistor em série.',
      'Estime a corrente e clique em «Conferir dimensionamento».',
      'Mude o Resistor em série, confira de novo e compare a corrente.',
    ],
    observe: 'Com a mesma fonte e o mesmo LED, um resistor maior reduz a corrente.',
  },
  'arduino-ldr-pratica': {
    goal: 'Relacionar a claridade, a leitura em A0 e a decisão do sketch.',
    steps: [
      'Mude a claridade e confira a leitura no Monitor Serial.',
      'Use «Limiar igual a A0» e depois «Limiar um ponto acima de A0».',
      'Compare a saída do LED com a condição no sketch.',
    ],
    observe: 'A saída muda quando a leitura atravessa o limiar.',
  },
  'arduino-rc-pratica': {
    goal: 'Relacionar o tempo de carga e descarga à leitura em A0.',
    steps: [
      'Selecione «Carga» e varie o tempo.',
      'Selecione «Descarga» e compare os mesmos instantes.',
      'Compare A0 e PWM no Monitor Serial e no sketch comentado.',
    ],
    observe: 'Em carga, a leitura sobe. Em descarga, ela desce.',
  },
};
