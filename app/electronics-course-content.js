const table = (caption, headers, rows) => ({ caption, headers, rows });
const theory = (id, title, lead, details, everyday, extra = {}) => ({ id, title, lead, details, everyday, ...extra });
const lab = (id, kind, title, extra = {}) => ({ id, kind, title, ...extra });
const calculation = (equation, steps, result) => ({ equation, steps, result });

export const electronicsCourseContent = [
  {
    id: 'e-fundamentos', title: 'Grandezas, cálculos e medições', minutes: 60,
    lead: 'Primeiro preveja com as contas; depois confira no circuito e no multímetro.',
    topics: ['Tensão, corrente e lei de Ohm', 'Potência, série e paralelo', 'Multímetro: medições e desafios corrigidos'],
    slides: [
      theory('e-grandezas', 'Tensão não é corrente', 'A fonte mantém uma diferença de potencial. A corrente pode circular quando existe um caminho fechado.', [
        ['Tensão · V', 'Compara o potencial de dois pontos. Uma fonte de 5 V mantém essa diferença entre o positivo e o negativo.'],
        ['Corrente · A', 'É a quantidade de carga que atravessa um ponto por segundo. No mesmo ramo em série, ela é igual em todos os componentes.'],
      ], 'Uma pilha fornece tensão à lanterna; fechar o interruptor permite a circulação de corrente.', {
        table: table('Leia as unidades antes de calcular', ['Grandeza', 'Unidade', 'Conversão útil'], [['Tensão', 'volt · V', '1 V = 1.000 mV'], ['Corrente', 'ampère · A', '1 A = 1.000 mA'], ['Resistência', 'ohm · Ω', '1 kΩ = 1.000 Ω']]),
      }),
      theory('e-ohm-calculo', 'Lei de Ohm, uma conta por vez', 'Num resistor, tensão, corrente e resistência estão relacionadas por V = R × I.', [
        ['Escolha a incógnita', 'Use I = V ÷ R para corrente, R = V ÷ I para resistência e V = R × I para tensão.'],
        ['Converta antes', 'Use volts, ohms e ampères na conta. Só depois converta o resultado para mA ou kΩ.'],
      ], 'Com a mesma fonte, aumentar o resistor reduz a corrente do indicador luminoso.', {
        calculation: calculation('I = V ÷ R', ['Dados: 5 V sobre um resistor de 1 kΩ.', '1 kΩ = 1.000 Ω.', 'I = 5 ÷ 1.000 = 0,005 A.', 'Como 1 A = 1.000 mA, temos 0,005 A = 5 mA.'], 'I = 5 mA'),
      }),
      theory('e-potencia-calculo', 'O resistor também aquece', 'A potência informa a energia transferida por segundo. A potência nominal da peça precisa comportar a dissipação.', [
        ['Calcule a dissipação', 'P = V × I. Para um resistor, também podemos usar P = I²R ou P = V² ÷ R.'],
        ['Escolha com margem', 'Uma potência nominal maior dá margem térmica. Confira a temperatura e as condições de uso no datasheet.'],
      ], 'Um resistor de chuveiro transforma energia elétrica em calor. Na bancada usamos baixas tensões e potências muito menores.', {
        calculation: calculation('P = V × I', ['No exemplo anterior: V = 5 V e I = 0,005 A.', 'P = 5 × 0,005 = 0,025 W.', '0,025 W = 25 mW.', '¼ W = 0,25 W: acima da dissipação calculada.'], 'P = 25 mW'),
      }),
      theory('e-serie-paralelo', 'Um caminho ou vários ramos?', 'Identifique os nós: pontos ligados diretamente por um condutor pertencem ao mesmo nó.', [
        ['Em série', 'A mesma corrente atravessa os componentes. As resistências se somam: 1 kΩ + 1 kΩ = 2 kΩ.'],
        ['Em paralelo', 'Os ramos recebem a mesma tensão. Dois resistores iguais de 1 kΩ em paralelo equivalem a 500 Ω.'],
      ], 'Pilhas em série somam suas tensões. Os ramos de uma luminária podem compartilhar a mesma fonte em paralelo.', {
        table: table('Dois resistores de 1 kΩ, fonte de 5 V', ['Ligação', 'Resistência equivalente', 'Corrente total'], [['Série', '2.000 Ω', '5 ÷ 2.000 = 2,5 mA'], ['Paralelo', '500 Ω', '5 ÷ 500 = 10 mA']]),
      }),
      lab('eletronica-fundamentos', 'electronics', 'Explore série e paralelo'),
      theory('e-multimetro', 'Meça tensão entre dois pontos', 'Selecione V contínua e conecte o multímetro em paralelo com o trecho que você deseja medir.', [
        ['Pontas e bornes', 'A ponta preta fica em COM. A vermelha fica em V/Ω. A fonte está ligada durante a medição de tensão.'],
        ['O sinal tem significado', 'A leitura é o potencial da ponta vermelha menos o da preta. Inverter as pontas troca o sinal de uma tensão contínua.'],
      ], 'Para conferir uma pilha, encoste uma ponta em cada polo e compare a leitura com a tensão indicada no corpo.', {
        table: table('Uma fonte ideal de 5 V', ['Ponta vermelha', 'Ponta preta', 'Leitura'], [['Positivo', 'Negativo', '+5 V'], ['Negativo', 'Positivo', '−5 V'], ['Mesmo nó', 'Mesmo nó', '0 V']]),
      }),
      theory('e-medindo-resistencia', 'Resistência e continuidade', 'Desligue a fonte e descarregue os capacitores antes de usar Ω ou continuidade.', [
        ['Resistência · Ω', 'Para medir a peça, isole ao menos um terminal de outros caminhos. A escala precisa ser maior que o valor esperado. OL pode indicar circuito aberto ou valor fora da escala.'],
        ['Continuidade', 'Serve para localizar fios ou pontos com resistência muito baixa. O limite do bip depende do aparelho; um resistor de 330 Ω pode conduzir sem produzir bip.'],
      ], 'Com o cabo desconectado, teste se existe continuidade entre as duas extremidades de cada condutor.', {
        sources: [{ title: 'Fluke · medição de resistência', url: 'https://www.fluke.com/en-us/learn/blog/digital-multimeters/how-to-measure-resistance' }],
        table: table('Escolha a função pela pergunta', ['Pergunta', 'Função', 'Fonte'], [['Qual a diferença de potencial?', 'V contínua', 'Ligada'], ['Qual a resistência da peça?', 'Ω · peça isolada', 'Desconectada'], ['Estes pontos estão ligados por um fio?', 'Continuidade', 'Desconectada']]),
      }),
      theory('e-medindo-corrente', 'Corrente é medida em série', 'O amperímetro precisa fazer parte do caminho por onde a corrente passa.', [
        ['Abra o ramo antes de inserir', 'Com a fonte desligada, abra o ramo e insira o multímetro no corte. Use a função, o borne e a faixa de corrente adequados ao aparelho; só então religue.'],
        ['Não confunda os bornes', 'Em modo de corrente, ligar as pontas diretamente aos polos da fonte pode provocar curto. Ao terminar, retorne a ponta vermelha ao borne V/Ω.'],
      ], 'Medir a corrente de uma carga é como contar o fluxo num ponto do caminho: ele precisa atravessar o instrumento.', {
        table: table('Duas montagens diferentes', ['Medição', 'Posição do instrumento'], [['Tensão', 'Em paralelo com a carga'], ['Corrente', 'Em série, no caminho da carga']]),
      }),
      { id: 'e-corrente-decisao', kind: 'question', title: 'Decida onde medir a corrente', questionId: 'e-corrente-decisao', question: {
        prompt: 'Um LED está aceso em série com seu resistor. Você quer medir a corrente desse ramo. Qual é o próximo procedimento?',
        correct: 1,
        options: [
          ['Encostar as pontas entre 5 V e GND com a fonte ligada', 'Isso põe o multímetro em modo de corrente diretamente sobre a fonte e pode causar curto.'],
          ['Desligar a fonte, abrir o ramo, mudar a ponta vermelha para o borne de corrente e inserir o aparelho em série', 'A corrente do LED precisa atravessar o instrumento. Escolha função e faixa adequadas antes de religar.'],
          ['Manter o circuito fechado e medir em paralelo com o LED', 'A ligação em paralelo serve para medir tensão, com a ponta no borne V/Ω.'],
        ],
        walkthrough: { title: 'Faça o caminho passar pelo instrumento', steps: ['Desligue a alimentação e escolha um ponto do ramo LED–resistor para abrir.', 'Confirme no manual do aparelho o borne de corrente, a função e uma faixa inicial apropriada. Insira o medidor no corte e só então religue.', 'Terminada a medição, desligue a fonte e devolva a ponta vermelha ao borne V/Ω. A bancada virtual atual ensina tensão, resistência e continuidade; não simula amperímetro.'] },
      } },
      lab('multimetro-pratica', 'multimeter', 'Laboratório do multímetro'),
    ],
  },
  {
    id: 'e-montagem', title: 'Resistores e montagem na protoboard', minutes: 80,
    lead: 'Identifique o resistor, dimensione o LED e descubra exatamente quais furos estão ligados.',
    topics: ['Cores, tolerância e escalas de resistência', 'Cálculo do resistor de LED', 'Nós, trilhos e GND na protoboard', 'Diodos e componentes usuais'],
    slides: [
      theory('e-resistores', 'Leia as quatro faixas do resistor', 'Num resistor de quatro faixas, as duas primeiras são dígitos, a terceira é o multiplicador e a quarta é a tolerância.', [
        ['Monte o número', 'Laranja, laranja e marrom: 33 × 10 = 330 Ω. A faixa dourada, normalmente afastada das demais, indica ±5%.'],
        ['Valor nominal não é valor exato', 'Em 330 Ω ±5%, a faixa esperada é 313,5 a 346,5 Ω nas condições especificadas. A leitura real pode variar dentro da tolerância.'],
      ], 'Dois resistores com as mesmas cores podem apresentar pequenas diferenças ao medir, sem estarem defeituosos.', {
        table: table('Quatro exemplos de resistores de 4 faixas', ['Faixas de valor', 'Conta', 'Nominal'], [['Laranja · laranja · marrom', '33 × 10', '330 Ω'], ['Marrom · preto · vermelho', '10 × 100', '1 kΩ'], ['Amarelo · violeta · vermelho', '47 × 100', '4,7 kΩ'], ['Marrom · preto · laranja', '10 × 1.000', '10 kΩ']]),
      }),
      theory('e-resistencia-escalas', 'Qual escala de resistência escolher?', 'Numa escala manual, escolha a menor faixa que comporte o valor esperado.', [
        ['Comece acima do esperado', 'Para 330 Ω, a escala de 200 Ω é pequena. A de 2 kΩ comporta a leitura e costuma oferecer mais resolução que uma escala muito maior.'],
        ['Interprete a unidade', '0,330 kΩ equivale a 330 Ω. OL não significa sempre resistor queimado: confira a escala e o contato das pontas.'],
      ], 'É parecido com escolher uma régua: ela precisa alcançar o comprimento, mas divisões muito grandes dificultam perceber pequenos detalhes.', {
        table: table('Referência didática para escalas manuais', ['Valor esperado', '200 Ω', '2 kΩ', '20 kΩ'], [['330 Ω', 'OL', '0,330 kΩ', '0,33 kΩ'], ['1 kΩ', 'OL', '1,000 kΩ', '1,00 kΩ'], ['4,7 kΩ', 'OL', 'OL', '4,70 kΩ']]),
      }),
      lab('resistores-pratica', 'resistor', 'Cores, tolerância e medição'),
      theory('e-led-resistor', 'Dimensione antes de ligar o LED', 'O resistor recebe a tensão que sobra após a queda no LED. Fonte de 5 V, LED vermelho de cerca de 2 V, alvo de 10 mA.', [
        ['Separe as tensões', 'A queda de aproximadamente 2 V é do LED. Sobram 5 − 2 = 3 V sobre o resistor.'],
        ['Escolha a peça comercial', 'A conta dá 300 Ω. Escolhendo 330 Ω, a corrente estimada cai para 9,1 mA. O resistor dissipa cerca de 27 mW, abaixo de ¼ W.'],
      ], 'O LED que indica se uma caixa de som está ligada também precisa de corrente limitada.', {
        calculation: calculation('R = (Vfonte − VLED) ÷ I', ['10 mA = 0,010 A.', 'R = (5 − 2) ÷ 0,010 = 300 Ω.', 'Escolha comercial: 330 Ω.', 'Confira: I = 3 ÷ 330 ≈ 0,0091 A.', 'P ≈ 3 × 0,0091 = 0,027 W.'], '330 Ω → cerca de 9,1 mA'),
      }),
      theory('e-protoboard', 'Um nó, cinco furos conectados', 'A protoboard esconde pequenas lâminas metálicas. Cada lâmina conecta um grupo de furos.', [
        ['Grupo central', 'A1, B1, C1, D1 e E1 compartilham uma ligação. F1 a J1 formam outro grupo. A canaleta separa os dois lados.'],
        ['Alimentação e retorno', 'Os trilhos distribuem positivo e GND. Eles não recebem alimentação sozinhos: é preciso ligar a fonte. Alguns modelos têm trilhos partidos no meio.'],
      ], 'Pense num grupo de cinco tomadas ligadas ao mesmo fio. Mudar de grupo significa mudar de nó.', {
        sources: [{ title: 'Adafruit · conexões da protoboard', url: 'https://learn.adafruit.com/breadboards-for-beginners?view=all' }],
        table: table('Preveja antes de clicar na bancada', ['Pontos', 'Conectados internamente?'], [['A1 e E1', 'Sim'], ['E1 e F1', 'Não · existe a canaleta'], ['A1 e A2', 'Não · são linhas diferentes'], ['Trilhos laterais', 'Confira a continuidade no seu modelo']]),
      }),
      lab('protoboard-pratica', 'breadboard', 'Conheça e monte na protoboard'),
      theory('e-polaridade-diodos', 'LED e diodo têm sentido', 'Na polarização direta, a corrente convencional atravessa o diodo do ânodo para o cátodo.', [
        ['Identifique os terminais', 'No diodo retificador, a faixa costuma marcar o cátodo. No LED comum, a perna longa costuma ser o ânodo e o chanfro indica o cátodo; confirme a ficha técnica.'],
        ['Confira antes de alimentar', 'LED em série com resistor e polaridade correta pode emitir luz. Um diodo de silício comum tem queda direta típica próxima de 0,7 V, que depende da corrente.'],
      ], 'Um diodo pode impedir uma corrente no sentido indesejado; no motor, ele também protege contra o pico de desligamento.', {
        table: table('Como reconhecer na bancada', ['Peça', 'Indicação usual do cátodo'], [['Diodo retificador', 'Faixa no corpo'], ['LED comum', 'Chanfro no encapsulamento']]),
      }),
      lab('componentes-eletronicos', 'components', 'Conheça os componentes por função'),
    ],
  },
  {
    id: 'e-sensores-e-tempo', title: 'Sensores, capacitores e tempo', minutes: 85,
    lead: 'Calcule a saída de um divisor e acompanhe como um capacitor responde com o tempo.',
    topics: ['Divisor, LDR e luminária com Arduino', 'Capacitância, polaridade e tensão nominal', 'Falha ilustrativa de capacitor', 'Circuito RC, leitura A0 e PWM'],
    slides: [
      theory('e-divisor-tensao', 'Uma tensão entre dois resistores', 'R1 fica entre a fonte e a saída. R2 fica entre a saída e o GND. A medição é feita entre a saída e o GND.', [
        ['Fração da tensão', 'Sem carga relevante, Vsaída = Vin × R2 ÷ (R1 + R2). Aumentar R2 faz a saída subir.'],
        ['Exemplo antes da prática', 'Com Vin = 5 V e R1 = R2 = 10 kΩ, a tensão se divide pela metade.'],
      ], 'O cursor de um controle de volume analógico escolhe uma fração da tensão do sinal.', {
        calculation: calculation('Vsaída = Vin × R2 ÷ (R1 + R2)', ['Some: 10 kΩ + 10 kΩ = 20 kΩ.', 'Calcule a fração: 10 ÷ 20 = 0,5.', 'Vsaída = 5 × 0,5 = 2,5 V.'], 'Vsaída = 2,5 V'),
      }),
      lab('divisor-de-tensao', 'electronics-depth', 'Divisor de tensão e sensores', { example: 'divider' }),
      theory('e-divisor-carga', 'A carga também participa da conta', 'Uma carga conectada entre a saída e o GND fica em paralelo com R2.', [
        ['O divisor muda', 'Se R2 = 10 kΩ e a carga também tem 10 kΩ, a resistência equivalente de baixo passa a ser 5 kΩ.'],
        ['Uso adequado', 'Uma entrada de alta impedância interfere menos na saída. Divisor de tensão é útil para sinais; não substitui uma fonte para alimentar um motor.'],
      ], 'Ao conectar outro aparelho a uma saída, a tensão pode mudar se essa saída não foi preparada para a carga.', {
        calculation: calculation('Vsaída = 5 × 5 ÷ (10 + 5)', ['Dois resistores iguais em paralelo: 10 kΩ ÷ 2 = 5 kΩ.', 'Agora o divisor tem 10 kΩ em cima e 5 kΩ embaixo.', 'Vsaída = 25 ÷ 15 ≈ 1,67 V.'], 'Com carga: cerca de 1,67 V'),
      }),
      theory('e-ldr-luz', 'Da luz para a tensão', 'A resistência do LDR diminui conforme a luz aumenta. A posição dele no divisor define o sentido da resposta.', [
        ['LDR no lado positivo', 'Com LDR entre 5 V e saída, e 10 kΩ entre saída e GND, mais luz faz a saída subir.'],
        ['LDR no lado do GND', 'Trocando a posição do LDR com a do resistor, mais luz faz a saída cair. Meça claro e escuro no ambiente real antes de escolher um limiar.'],
      ], 'Uma luminária de jardim precisa distinguir a claridade do dia e a sombra da noite.', {
        table: table('LDR no lado de 5 V; resistor de 10 kΩ no GND', ['Condição ilustrativa', 'LDR', 'Vsaída'], [['Claro', '5 kΩ', '5 × 10 ÷ 15 ≈ 3,33 V'], ['Escuro', '40 kΩ', '5 × 10 ÷ 50 = 1 V']]),
      }),
      lab('arduino-ldr-pratica', 'electronics-arduino', 'Luminária automática com LDR', { example: 'ldr' }),
      theory('e-capacitor', 'O que significa 100 µF?', 'Um capacitor armazena carga elétrica. A capacitância relaciona essa carga à tensão entre os terminais.', [
        ['Capacitância', 'C = Q ÷ V. Quanto maior C, mais carga pode ser armazenada para a mesma tensão. 100 µF = 0,0001 F.'],
        ['Dois números diferentes', '100 µF é a capacitância. 16 V é o limite nominal de tensão do exemplo; o componente não produz 16 V por conta própria.'],
      ], 'Capacitores próximos de um circuito integrado ajudam a fornecer carga durante mudanças rápidas de consumo.', {
        calculation: calculation('Q = C × V', ['C = 100 µF = 0,0001 F.', 'Para V = 5 V: Q = 0,0001 × 5.', 'Q = 0,0005 coulomb = 500 µC.'], 'A 5 V: Q = 500 µC'),
      }),
      theory('e-capacitor-polaridade', 'Confira o lado e o limite', 'Capacitores eletrolíticos de alumínio comuns são polarizados: os terminais não são intercambiáveis.', [
        ['Polaridade', 'A faixa no corpo costuma marcar o negativo. Nesta montagem, ele vai ao GND; o positivo recebe a tensão do circuito.'],
        ['Condição de falha', 'Polaridade invertida ou tensão excessiva podem causar aquecimento, gás, vazamento e abertura do respiro. O modo e o tempo da falha dependem da peça e das condições.'],
      ], 'Antes de trocar um capacitor numa placa, confira capacitância, tensão nominal, polaridade e especificações do circuito.', {
        table: table('Capacitor do exemplo: 100 µF / 16 V', ['Ligação', 'Interpretação'], [['5 V, polaridade correta', 'Dentro do limite de tensão do exemplo'], ['Polaridade invertida', 'Condição inadequada'], ['24 V sobre uma peça de 16 V', 'Acima da tensão nominal']]),
        sources: [{ title: 'Panasonic · falhas por polaridade invertida', url: 'https://industrial.panasonic.com/ww/faq/faq0012' }],
      }),
      lab('capacitores-pratica', 'capacitor', 'Polaridade e falha do capacitor'),
      theory('e-capacitor-rc', 'Quanto tempo demora para carregar?', 'O resistor limita a corrente de carga. A combinação R × C define a constante de tempo τ.', [
        ['Carga gradual', 'Partindo do capacitor descarregado, após uma constante de tempo a tensão chega a cerca de 63% do valor final. Após 5τ, chega a aproximadamente 99,3%.'],
        ['Descarga', 'Com o capacitor inicialmente carregado, desconecte a fonte e descarregue pelo resistor. Após 1τ, resta aproximadamente 37% da tensão inicial.'],
      ], 'Um filtro RC pode suavizar mudanças rápidas de um sinal, como pequenos pulsos no contato de um botão.', {
        calculation: calculation('τ = R × C', ['R = 10 kΩ = 10.000 Ω.', 'C = 100 µF = 0,0001 F.', 'τ = 10.000 × 0,0001 = 1 s.', 'Carga a 5 V, em 1 s: 5 × 0,632 ≈ 3,16 V.'], 'τ = 1 s'),
      }),
      lab('circuito-rc', 'electronics-depth', 'Capacitor e circuito RC', { example: 'rc' }),
      lab('arduino-rc-pratica', 'electronics-arduino', 'Capacitor RC com LED em PWM', { example: 'rc' }),
    ],
  },
  {
    id: 'e-acionamento-e-diagnostico', title: 'Acionamento e diagnóstico', minutes: 45,
    lead: 'Controle uma carga com transistor e investigue o circuito e seus sinais por etapas.',
    topics: ['NPN e MOSFET como chaves', 'Fonte externa e diodo de flyback', 'Diagnóstico por medições', 'millis(), debounce e filtragem'],
    slides: [
      theory('e-transistores-como-chaves', 'Um sinal controla uma carga', 'A corrente do motor vem da fonte externa. O GPIO envia o comando ao transistor.', [
        ['NPN', 'O controle entra na base por um resistor; o coletor vai à carga e o emissor ao GND. Dimensione a corrente de base com a ficha técnica.'],
        ['MOSFET de canal N', 'O dreno vai à carga e a fonte ao GND. Escolha RDS(on) especificada para a tensão de gate disponível; VGS(th) sozinha não garante boa condução.'],
      ], 'Um dimmer de fita LED usa um sinal de controle para chavear a corrente que vem da fonte.', {
        table: table('Chaves no lado do GND', ['Peça', 'Controle', 'Carga', 'GND'], [['NPN', 'Base via resistor', 'Coletor', 'Emissor'], ['MOSFET N', 'Gate', 'Dreno', 'Fonte']]),
      }),
      theory('e-motor-fonte-flyback', 'Proteja o acionamento do motor', 'Motor é uma carga indutiva: sua corrente não desaparece instantaneamente quando a chave abre.', [
        ['Fonte e referência', 'Dimensione a fonte e o transistor para a corrente de partida. Conecte os GNDs para estabelecer a referência do sinal de controle.'],
        ['Diodo de flyback', 'No acionamento de sentido único, o diodo fica em paralelo com o motor, com cátodo no positivo. Ao abrir a chave, ele oferece caminho à corrente que ainda circula.'],
      ], 'A ventoinha de um projeto pode consumir muito mais corrente na partida do que durante o giro normal.', {
        table: table('Siga o caminho da corrente', ['Estado', 'Caminho'], [['Ligado', 'Fonte → motor → transistor → GND'], ['Logo após desligar', 'Motor → diodo → motor, até a corrente cair']]),
      }),
      lab('driver-de-motor', 'electronics-depth', 'Transistor e diodo no acionamento de motor', { example: 'motor' }),
      theory('e-diagnostico', 'Meça, compare e localize', 'Procure a primeira etapa em que o valor medido deixa de combinar com o esperado.', [
        ['Com a fonte ligada', 'Confira a tensão da fonte sob carga, depois o comando do transistor e a tensão nos terminais do motor.'],
        ['Com a fonte desligada', 'Confira continuidade de fios e trilhos. Descarregue capacitores e isole componentes quando outros caminhos interferirem na medição.'],
      ], 'Pilhas fracas podem indicar tensão normal em repouso e cair quando um brinquedo tenta ligar o motor.', {
        table: table('Motor parado com comando ligado', ['Observação', 'Investigue'], [['Fonte cai sob carga', 'Fonte, contatos ou motor travado'], ['Gate sem comando', 'Programa, fio ou referência de GND'], ['Tensão nominal no motor', 'Travamento ou falha do motor']]),
      }),
      { id: 'e-diagnostico-decisao', kind: 'question', title: 'Escolha a próxima medição', questionId: 'e-diagnostico-decisao', question: {
        prompt: 'O motor não gira. A fonte mantém a tensão nominal sob carga, mas o gate do MOSFET permanece em 0 V quando o programa manda ligar. O que investigar primeiro?',
        correct: 2,
        options: [
          ['Trocar o motor imediatamente', 'Ainda não há evidência de falha do motor: o transistor sequer recebeu o comando esperado.'],
          ['Aumentar a tensão da fonte', 'A fonte já mantém a tensão nominal sob carga; aumentar a tensão não corrige o comando ausente no gate.'],
          ['Medir a saída de controle e conferir o fio e o GND comum até o gate', 'Siga o sinal desde o pino do microcontrolador até o gate para localizar o primeiro ponto diferente do esperado.'],
        ],
        walkthrough: { title: 'Isole a etapa que falhou', steps: ['A fonte está adequada nesta observação; o gate em 0 V é a primeira divergência encontrada.', 'Com as referências de GND corretas, confira se o pino de controle muda de nível e se o sinal chega pelo fio ao gate.', 'Só depois de confirmar comando e tensão na carga passe ao motor. O exemplo é diagnóstico orientado; a corrente de partida e o circuito real exigem medição própria.'] },
      } },
      theory('e-instrumentacao', 'Do contato real ao sinal estável', 'Observe a diferença entre o que o componente entrega e o que o programa interpreta.', [
        ['millis() e debounce', 'Compare tempos sem pausar todo o programa. Para o botão, confirme o estado somente após um intervalo de estabilidade.'],
        ['Calibração e média móvel', 'Calibre pelos extremos reais do sensor. A média das últimas amostras reduz oscilações e torna a resposta mais lenta.'],
      ], 'Uma balança digital suaviza pequenas oscilações para tornar a indicação mais estável.', {
        table: table('Compare nas próximas bancadas', ['Prática', 'Observe'], [['Botão', 'Contato bruto × estado confirmado'], ['Sensor', 'Leitura bruta × filtrada']]),
      }),
      lab('millis-debounce', 'timing', 'LED e botão com millis() e debounce'),
      lab('calibracao-media-movel', 'calibration', 'Calibração e média móvel com vetores'),
    ],
  },
];
