export const electronicsCourseContent = [
  {
    id: 'e-fundamentos',
    title: 'Grandezas elétricas e medições',
    lead: 'Preveja o que acontece em um circuito de baixa tensão e escolha como medir cada grandeza.',
    minutes: 45,
    topics: ['Tensão, corrente, resistência e potência', 'Série e paralelo', 'Multímetro'],
    slides: [
      {
        id: 'e-grandezas',
        title: 'O que faz a corrente circular?',
        lead: 'A fonte estabelece uma diferença de potencial. Com um caminho fechado, pode haver circulação de carga.',
        details: [
          ['Tensão e corrente', 'A tensão compara dois pontos. A corrente mede quanta carga atravessa um ponto por segundo.'],
          ['Lei de Ohm', 'Num resistor, V = I × R. Com 5 V sobre 1 kΩ, circulam 5 mA.'],
          ['Potência', 'P = V × I é a energia transferida por segundo. O resistor do exemplo dissipa 5 V × 0,005 A = 0,025 W em calor.'],
        ],
        table: {
          caption: 'Grandezas e unidades',
          headers: ['Grandeza', 'Símbolo', 'Unidade'],
          rows: [
            ['Tensão', 'V', 'volt (V)'],
            ['Corrente', 'I', 'ampère (A)'],
            ['Resistência', 'R', 'ohm (Ω)'],
            ['Potência', 'P', 'watt (W)'],
          ],
        },
        everyday: 'Um aparelho de 10 W transfere 10 joules de energia por segundo enquanto opera nessa potência.',
      },
      {
        id: 'e-serie-paralelo',
        title: 'Caminhos em série e em paralelo',
        lead: 'Um nó reúne pontos ligados diretamente por condutores. Identifique os nós para descobrir quais caminhos a corrente pode seguir.',
        details: [
          ['Um caminho em série', 'A mesma corrente passa por todos os componentes do ramo. As quedas de tensão se somam ao longo do caminho.'],
          ['Ramos em paralelo', 'Os ramos compartilham os dois nós das extremidades e recebem a mesma tensão. As correntes dos ramos se somam na fonte.'],
          ['Abertura e curto', 'Uma abertura interrompe o ramo. Um caminho de resistência muito baixa entre os terminais da fonte pode puxar corrente alta e aquecer fios.'],
        ],
        table: {
          caption: 'Dois resistores de 1 kΩ ligados a 5 V',
          headers: ['Ligação', 'Tensão por resistor', 'Corrente da fonte'],
          rows: [
            ['Série', '2,5 V', '2,5 mA'],
            ['Paralelo', '5 V', '10 mA'],
          ],
        },
        everyday: 'Numa lanterna com duas pilhas de 1,5 V em série, as tensões se somam para fornecer cerca de 3 V.',
      },
      {
        id: 'e-multimetro',
        title: 'Tensão, corrente e continuidade no multímetro',
        lead: 'Selecione a função e confira o borne da ponta vermelha. A ponta preta fica em COM.',
        details: [
          ['Tensão contínua', 'Use V⎓ e o borne V/Ω. Com o circuito ligado, encoste as pontas nos dois pontos em paralelo com o trecho medido.'],
          ['Corrente contínua', 'Desligue a fonte, abra o ramo e insira o multímetro em série no corte. Selecione A⎓, o borne e a faixa adequados antes de religar. Em modo de corrente, ligar as pontas aos polos da fonte pode causar um curto.'],
          ['Continuidade', 'Desconecte a fonte e descarregue os capacitores antes de testar. O bip indica baixa resistência. Se houver outros caminhos, isole um terminal do componente para confirmar.'],
        ],
        table: {
          caption: 'Como posicionar as pontas',
          headers: ['Função', 'Ligação', 'Estado da fonte ao medir'],
          rows: [
            ['Tensão', 'Em paralelo', 'Ligada'],
            ['Corrente', 'Em série', 'Ligada após inserir o instrumento'],
            ['Continuidade', 'Entre os pontos a verificar', 'Desconectada'],
          ],
        },
        everyday: 'Você pode testar a continuidade de um cabo de áudio desconectado para descobrir se um condutor se rompeu.',
      },
    ],
  },
  {
    id: 'e-montagem',
    title: 'Montagem na protoboard e circuitos com diodos',
    lead: 'Traduza esquemas em ligações físicas e monte um indicador luminoso com corrente calculada.',
    minutes: 65,
    topics: ['Nós da protoboard', 'Resistor de LED e dissipação', 'Polaridade e condução dos diodos'],
    slides: [
      {
        id: 'e-protoboard',
        title: 'O que a protoboard conecta por baixo',
        lead: 'Cada grupo de furos interligados forma um nó. Monte seguindo os nós do esquema.',
        details: [
          ['Grupos centrais', 'Em protoboards comuns, cinco furos de cada lado da canaleta formam um grupo. A canaleta separa os dois lados.'],
          ['Trilhos laterais', 'Distribuem alimentação e GND. Alguns modelos interrompem o trilho no meio, então confirme a ligação antes de usar as duas metades.'],
          ['Do esquema para a bancada', 'Reserve um grupo por nó. Coloque os terminais de um resistor em grupos distintos e confira as ligações com a fonte desconectada.'],
        ],
        table: {
          caption: 'Como conferir os pontos de montagem',
          headers: ['Pontos', 'Conexão esperada numa placa comum'],
          rows: [
            ['Dentro do mesmo grupo de cinco', 'Ligados'],
            ['Em lados opostos da canaleta', 'Separados'],
            ['Em metades de um trilho lateral', 'Depende do modelo'],
          ],
        },
        everyday: 'Numa régua de tomadas, várias saídas compartilham a alimentação. Na protoboard, os trilhos distribuem a baixa tensão entre ramos.',
      },
      {
        id: 'e-led-resistor',
        title: 'Como dimensionar o resistor de um LED',
        lead: 'O resistor em série recebe a tensão que sobra após a queda no LED e limita a corrente do ramo.',
        details: [
          ['Alvo de 10 mA', 'Com uma fonte de 5 V e um LED com queda direta estimada de 2 V, sobram 3 V no resistor. R = 3 V ÷ 0,010 A = 300 Ω.'],
          ['Valor comercial', 'Escolha 330 Ω para ficar abaixo do alvo. A corrente estimada é 3 V ÷ 330 Ω ≈ 9,1 mA. Confira a corrente admissível na ficha do LED.'],
          ['Dissipação', 'O resistor dissipa cerca de 3 V × 0,0091 A ≈ 0,027 W. Um resistor de ¼ W oferece margem neste circuito.'],
        ],
        table: {
          caption: 'Estimativas para a fonte de 5 V e o LED de 2 V',
          headers: ['Resistor', 'Corrente', 'Potência no resistor'],
          rows: [
            ['300 Ω', '10 mA', '30 mW'],
            ['330 Ω', '9,1 mA', '27 mW'],
          ],
        },
        everyday: 'O indicador luminoso de uma caixa de som pode usar um resistor em série para limitar a corrente do LED.',
      },
      {
        id: 'e-polaridade-diodos',
        title: 'Como identificar e polarizar um diodo',
        lead: 'Um diodo comum conduz no sentido do ânodo para o cátodo quando polarizado diretamente. No sentido inverso, bloqueia quase toda a corrente dentro de seus limites.',
        details: [
          ['Diodo retificador', 'A faixa no corpo costuma marcar o cátodo. Na condução direta, um diodo de silício pode apresentar cerca de 0,7 V de queda, conforme a corrente.'],
          ['LED', 'Em muitos LEDs novos, a perna longa é o ânodo e o chanfro indica o cátodo. Confirme na ficha técnica se os terminais já foram cortados.'],
          ['Teste de diodo', 'Com o componente isolado e o circuito desenergizado, o multímetro costuma mostrar a queda direta em um sentido e OL no inverso. Alguns medidores têm tensão insuficiente para testar certos LEDs.'],
        ],
        table: {
          caption: 'Polarização com a fonte e o resistor em série',
          headers: ['Condição', 'Potencial do ânodo', 'Comportamento'],
          rows: [
            ['Direta', 'Acima do cátodo', 'Conduz quando há tensão direta suficiente'],
            ['Inversa', 'Abaixo do cátodo', 'Corrente muito pequena dentro dos limites'],
          ],
        },
        everyday: 'Uma ponte de diodos em um carregador faz a corrente seguir no mesmo sentido na saída a cada semiciclo da entrada alternada.',
      },
    ],
  },
  {
    id: 'e-sensores-e-tempo',
    title: 'Sensores resistivos e resposta ao tempo',
    lead: 'Transforme uma variação de resistência em tensão e use a carga de um capacitor para controlar a velocidade da resposta.',
    minutes: 75,
    topics: ['Divisor de tensão', 'Sensor de luz com LDR', 'Capacitor, polaridade e constante de tempo RC'],
    slides: [
      {
        id: 'e-divisor-tensao',
        title: 'Divisor de tensão e efeito da carga',
        lead: 'Dois resistores em série criam uma tensão intermediária. A saída é medida entre o nó central e o GND.',
        details: [
          ['Posição dos resistores', 'R1 vai da fonte até a saída. R2 vai da saída até o GND. Sem carga relevante, Vsaída = Vin × R2 ÷ (R1 + R2).'],
          ['Divisão pela metade', 'Com entrada de 5 V e dois resistores de 10 kΩ, a saída fica em 2,5 V.'],
          ['Efeito da carga', 'Uma carga entre a saída e o GND fica em paralelo com R2 e reduz a resistência efetiva desse lado. Use uma entrada de alta impedância para preservar a leitura.'],
        ],
        table: {
          caption: 'Divisor com entrada de 5 V e resistores de 10 kΩ',
          headers: ['Carga ligada à saída', 'Resistência efetiva até GND', 'Tensão de saída'],
          rows: [
            ['Sem carga', '10 kΩ', '2,5 V'],
            ['Resistor de 10 kΩ', '5 kΩ', '1,67 V'],
          ],
        },
        everyday: 'O controle de volume analógico de um rádio usa o cursor de um potenciômetro para selecionar uma fração da tensão do sinal.',
      },
      {
        id: 'e-ldr-luz',
        title: 'Da claridade para uma tensão',
        lead: 'A resistência de um LDR diminui conforme a luz aumenta. No divisor, essa mudança aparece como uma variação de tensão.',
        details: [
          ['Montagem', 'Ligue o LDR entre 5 V e a saída. Ligue um resistor de 10 kΩ entre a saída e o GND. Nessa ordem, mais luz eleva a tensão de saída.'],
          ['Inverter a resposta', 'Ao trocar a posição do LDR com a do resistor fixo, mais luz passa a reduzir a tensão de saída.'],
          ['Ajuste na bancada', 'Meça a saída sob luz e sombra no local de uso. Escolha um limiar entre as duas leituras se quiser distinguir claro de escuro.'],
        ],
        table: {
          caption: 'Exemplo com LDR ligado ao lado de 5 V',
          headers: ['Condição', 'Resistência ilustrativa do LDR', 'Saída aproximada'],
          rows: [
            ['Claro', '5 kΩ', '3,3 V'],
            ['Escuro', '40 kΩ', '1 V'],
          ],
        },
        everyday: 'Uma luminária de jardim pode usar um sensor de luz para decidir quando acender ao anoitecer.',
      },
      {
        id: 'e-capacitor-rc',
        title: 'Carga, descarga e polaridade do capacitor',
        lead: 'O capacitor armazena carga. Com um resistor no caminho, sua tensão muda gradualmente durante a carga ou a descarga.',
        details: [
          ['Montagem RC', 'Ligue 5 V ao resistor e o resistor ao nó do capacitor. O outro terminal do capacitor vai ao GND. A tensão medida no nó sobe à medida que ele carrega.'],
          ['Constante de tempo', 'τ = R × C. Com 10 kΩ e 100 µF, τ = 1 s. Ao descarregar pelo mesmo resistor, a tensão cai para cerca de 37% do valor inicial após 1 s.'],
          ['Capacitor polarizado', 'Num eletrolítico de alumínio comum, a faixa marca o terminal negativo. Ligue-o ao GND nesta montagem e escolha uma tensão nominal acima dos 5 V da fonte.'],
        ],
        table: {
          caption: 'Carga a partir de 0 V com uma fonte de 5 V',
          headers: ['Tempo', 'Fração do valor final', 'Tensão aproximada'],
          rows: [
            ['0 s', '0%', '0 V'],
            ['1 s', '63%', '3,2 V'],
            ['5 s', '99%', '4,97 V'],
          ],
        },
        everyday: 'Num circuito de botão, um filtro RC pode suavizar pulsos breves causados pelo contato mecânico ao apertar.',
      },
    ],
  },
  {
    id: 'e-acionamento-e-diagnostico',
    title: 'Acionamento de cargas e diagnóstico',
    lead: 'Use um sinal de controle para ligar uma carga e localize falhas comparando o esquema com as medições.',
    minutes: 85,
    topics: ['Transistor bipolar e MOSFET como chaves', 'Motor CC, fonte externa e flyback', 'Leitura de esquemas e diagnóstico', 'millis(), debounce, calibração e filtragem'],
    slides: [
      {
        id: 'e-transistores-como-chaves',
        title: 'Chavear uma carga com transistor',
        lead: 'Um transistor permite que um sinal de baixa potência controle uma corrente maior fornecida pela fonte da carga.',
        details: [
          ['Chave no retorno', 'Ligue a carga entre o positivo da fonte e o coletor do NPN ou dreno do MOSFET de canal N. Ligue emissor ou fonte do MOSFET ao GND.'],
          ['NPN', 'O resistor em série com a base limita a corrente do sinal. Verifique na ficha técnica a corrente de base necessária para a carga quando o NPN opera como chave.'],
          ['MOSFET de canal N', 'Use um modelo com RDS(on) especificada para a tensão entre gate e fonte disponível. Um resistor entre gate e GND mantém a chave desligada quando a entrada fica solta.'],
        ],
        table: {
          caption: 'Terminais nas duas montagens de chaveamento',
          headers: ['Componente', 'Controle', 'Ligado à carga', 'Ligado ao GND'],
          rows: [
            ['NPN', 'Base via resistor', 'Coletor', 'Emissor'],
            ['MOSFET de canal N', 'Gate', 'Dreno', 'Fonte'],
          ],
        },
        everyday: 'Numa fita de LED com dimmer, um MOSFET pode chavear a corrente da fita em resposta ao sinal do controlador.',
      },
      {
        id: 'e-motor-fonte-flyback',
        title: 'Acionar um motor CC com fonte externa',
        lead: 'A fonte externa fornece a corrente do motor. Com o GND em comum, o controlador e a chave eletrônica usam a mesma referência.',
        details: [
          ['Alimentação', 'Ligue o positivo da fonte externa ao motor e o outro terminal do motor à chave. Ligue o negativo dessa fonte ao GND do controlador e ao retorno da chave.'],
          ['Corrente de partida', 'Dimensione a fonte e a chave para a corrente de partida, que pode se aproximar da corrente com o eixo travado. O pino do controlador comanda a chave.'],
          ['Diodo de flyback', 'Em um acionamento de sentido único, ligue o diodo em paralelo com o motor, com o cátodo no positivo. Ao desligar a chave, o diodo conduz a corrente remanescente e limita o pico de tensão.'],
        ],
        table: {
          caption: 'Percurso da corrente no acionamento de sentido único',
          headers: ['Momento', 'Caminho da corrente do motor'],
          rows: [
            ['Chave ligada', 'Fonte externa → motor → chave → GND'],
            ['Logo após desligar', 'Motor e diodo formam um laço até a corrente cair'],
          ],
        },
        everyday: 'Um controlador de ventilador de baixa tensão pode usar esse arranjo para ligar e desligar um motor CC escovado.',
      },
      {
        id: 'e-diagnostico',
        title: 'Interpretar o esquema e localizar a falha',
        lead: 'Siga a alimentação, o sinal de controle e o caminho da carga. Compare a tensão esperada com a primeira leitura que foge do previsto.',
        details: [
          ['Mapeie os nós', 'Marque GND, positivo da fonte, controle e saída da chave. Siga os pontos de junção do esquema e confira se correspondem aos grupos da protoboard.'],
          ['Meça sob carga', 'Use GND como referência e confira a fonte com o comando ligado. Se a tensão cai nesse momento, investigue os limites da fonte e a resistência dos contatos.'],
          ['Isole a etapa', 'Com a fonte estável, confirme o comando na entrada da chave e depois a tensão nos terminais da carga. Se suspeitar de um fio ou trilho aberto, desenergize para testar continuidade.'],
        ],
        table: {
          caption: 'Motor parado com comando para ligar e MOSFET no retorno',
          headers: ['Leitura', 'Primeira hipótese a verificar'],
          rows: [
            ['Fonte cai ao ligar', 'Fonte insuficiente, mau contato ou motor travado'],
            ['Gate próximo de 0 V em relação à fonte do MOSFET', 'Comando ausente ou ligação de controle interrompida'],
            ['Tensão nominal nos terminais do motor', 'Eixo bloqueado ou falha interna no motor'],
          ],
        },
        everyday: 'Num brinquedo a pilhas, medir a tensão enquanto o motor tenta partir pode revelar pilhas fracas mesmo com leitura normal em repouso.',
      },
    ],
  },
];
