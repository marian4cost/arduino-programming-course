# Lab de minicursos

Plataforma de minicursos com explicações, exercícios e bancadas interativas. O site usa Next.js e executa as simulações no navegador.

## Percursos

A página inicial apresenta três trilhas. Cada card abre o mapa de módulos e lições; o botão **Começar trilha** leva à primeira etapa da bancada. O aluno pode navegar livremente e retomar a última etapa visitada.

| Minicurso | Caminho | Módulos | Roteiro previsto |
| --- | --- | --- | --- |
| Programação para Arduino | `/cursos/arduino/` | Primeiros passos; programação essencial; circuitos e programação; vetores e integração | 235 min de módulos + 55 min de desafio + 10 min de pausa = 5 h |
| C e registradores AVR | `/cursos/avr/` | Da placa ao byte; máscaras e GPIO; leitura, decisões e tempo; ADC e PWM | 260 min de módulos + 30 min de desafio + 10 min de pausa = 5 h |
| Eletrônica na prática | `/cursos/eletronica/` | Grandezas, cálculos e medições (60 min); resistores e montagem (80 min); sensores, capacitores e tempo (85 min); acionamento e diagnóstico (45 min) | 270 min de módulos + 20 min de projeto + 10 min de pausa = 5 h |

O curso de Arduino preserva os sketches, os LEDs externos, o Monitor Serial, o PWM e o desafio guiado de montagem e código. O curso de eletrônica aprofunda tensão, corrente, resistência, potência, medições, componentes e diagnóstico. Para acompanhar seus exemplos com código, recomenda-se fazer primeiro o curso de Arduino. As práticas de circuitos podem ser exploradas separadamente.

O catálogo e os roteiros ficam em `app/course-catalog.js`; o conteúdo teórico de eletrônica fica em `app/electronics-course-content.js`. O mapa usa `app/learning/course-map.jsx` e a bancada reutiliza o renderizador em `app/presentation.jsx`. Links antigos com os principais assuntos continuam redirecionando ao respectivo percurso e à etapa com o mesmo ID.

## Desenvolvimento

Com Node.js 20.9 ou superior, instale as dependências e abra a prévia.

```sh
npm ci
npm run dev
```

A prévia abre em http://localhost:3000. Para gerar os arquivos estáticos de produção, execute `npm run build`. O resultado fica em `out/`.

## Estudo autoguiado

Abra uma trilha, escolha uma lição no mapa e avance pela bancada dividida. O painel esquerdo explica o objetivo, acompanha a missão e oferece dicas em camadas. À direita ficam a explicação original, os códigos completos e as bancadas. A barra inferior permite verificar uma atividade guiada ou registrar a conclusão de uma etapa de exploração. O seletor superior permite ir a qualquer etapa.

As atividades guiadas de LED, botão, PWM e registradores começam com código-base e lacunas. O avaliador reconhece apenas os padrões previstos nesses exercícios; **não compila nem executa C/C++ arbitrário**. As bancadas anteriores continuam disponíveis, inclusive as que têm validação própria. Em outras etapas, a conclusão é registrada pelo aluno após explorar o conteúdo. Questões guardam a escolha e mantêm a correção comentada na etapa seguinte. O progresso, respostas e rascunhos são salvos em `localStorage`; a home oferece exportação/importação JSON e reset.

A implementação e as limitações estão em [Arquitetura da plataforma autoguiada](docs/arquitetura-plataforma-autoguiada.md).

## Experimentos

- Primeiro LED com intervalo ajustável, execução automática e passo a passo.
- Botão digital com INPUT_PULLUP e inversão da comparação entre HIGH e LOW.
- Potenciômetro com leitura de 10 bits em A0, conversão para PWM no D9 e brilho proporcional ilustrado no LED.
- Monitor Serial simulado com amostras e comparação de for e while, inclusive com limite zero.
- Sequência de três LEDs com vetor editável por inversão, índice visível e dois ritmos controlados pelo botão.

As bancadas de programação mostram o sketch Arduino comentado e permitem baixar o código como .ino. Crie uma pasta com o mesmo nome do arquivo antes de abri-lo na Arduino IDE. Os circuitos são representações didáticas das conexões e dos estados do programa. As respostas dos questionários permanecem entre visitas neste navegador.

Em eletrônica, os cálculos de lei de Ohm, potência, resistor de LED, divisor e RC aparecem antes das respectivas práticas. As explicações foram divididas em páginas menores, com exemplos resolvidos.

- **Multímetro:** exploração livre e quatro desafios: medir +5 V, medir 330 Ω, testar o fio B–E e investigar OL. A correção compara a configuração escolhida com a esperada em função, escala, preparação, bornes e pontas, justificando cada critério. Alterar a bancada limpa a correção anterior. Tensão possui faixas de 2/20/200 V; resistência, 200 Ω/2 kΩ; continuidade usa limiar fixo de 30 Ω, sem escala ajustável. O bipe é visual. A medição de corrente é explicada em uma página própria, sem simular amperímetro.
- **Resistores:** quatro faixas de cores, tolerância de ±5% e tabela de leitura em quatro escalas. Valores de amostra ilustram tolerância e resolução.
- **Protoboard:** exploração dos cinco furos de cada tira, separada da montagem do LED. Selecionar um furo destaca seu nó; a canaleta e os trilhos permanecem distintos.
- **Capacitores:** capacitância, tensão nominal e polaridade em páginas próprias; animação ilustrativa de ruptura por ligação inadequada, com reinício e respeito à preferência de movimento reduzido.
- **Bancadas com esquemas:** divisor ajustável, curva de carga/descarga RC, etapas do motor com flyback destacado e dimensionamento final de LED.

As bancadas usam modelos didáticos, sem prever todos os parasitas, transientes ou modos de falha de componentes reais. As referências estão nas respectivas páginas.

## Projetos que unem eletrônica e Arduino

- **Luminária com LDR:** o divisor fornece uma tensão a A0; a condição com limiar editável controla um LED externo em D9. Os atalhos de fronteira mostram por que `ADC = limiar` deixa o LED apagado. A aplicação está nos dois cursos e reutiliza leitura analógica e condicionais.
- **RC com LED em PWM:** o capacitor produz uma tensão variável, A0 faz a leitura e D9 ajusta o brilho. A prática de eletrônica compara carga e descarga, gráfico, ADC, PWM e Monitor Serial, com o sketch completo comentado. O programa mede a curva; a exponencial pertence ao modelo físico.

Os esquemas, molduras, legendas e controles de eletrônica usam uma hierarquia visual comum. O instrumento e os componentes preservam suas formas para facilitar a identificação.

### Distribuição das cinco horas

No curso de Arduino, a aplicação de LDR usa cerca de cinco minutos dentro do bloco de circuitos de 85 minutos, substituindo a repetição do teste com potenciômetro. O desafio final mantém 55 minutos; a pausa, 10 minutos. Total: 300 minutos.

Em eletrônica, os 60 minutos iniciais incluem cerca de 15 minutos para os três primeiros desafios do multímetro. Investigar OL pode substituir uma repetição quando a turma avança mais rápido. O bloco de sensores passa a 85 minutos para incluir as duas integrações com Arduino; resistores/montagem usa 80 minutos e acionamento/diagnóstico, 45 minutos, com menos repetição de demonstrações. Projeto final de 20 minutos e pausa de 10 minutos completam 300 minutos.

Para verificar modelos e desafios: `node --test tests/multimeter-model.test.mjs tests/multimeter-challenges.test.mjs tests/electronics-arduino-model.test.mjs`. Para conferir a integração Next.js: `npm run build`.

O slide Materiais da aula reúne o plano de ensino, a apresentação editável e os sketches do minicurso. A navegação por tópicos, o modo de tela cheia e a correção dos questionários foram inspirados na [apresentação de Projeto de Banco de Dados de Flaygner Matos Rebouças](https://flaygner.com.br/projeto-banco-de-dados/index.html).

## Desafio final

Na última atividade, a bancada permite adicionar e posicionar peças, ligar terminais e verificar o circuito. A aba de código executa localmente um subconjunto do Arduino C++ usado na aula. Ela simula D2, A0, os LEDs em D9 e D10 e o Monitor Serial. O arquivo .ino pode ser baixado para a Arduino IDE.


## Arduino por dentro: C e registradores

O terceiro percurso usa **Uno R3 / ATmega328P, 16 MHz e 5 V**. Recomenda-se concluir o curso básico de Arduino antes. A sequência ensina bases numéricas e máscaras antes de usar registradores, associa cada configuração ao circuito e compara programas C completos com sketches Arduino. Todos os exemplos C têm comentários em cada linha não vazia e download `.c`.

Há sete laboratórios: bits e máscaras; direção/latch/nível físico; algum/todos/nenhum; contador e retorno modular; ADC com testes 511/512/513; Fast PWM com forma de onda; e desafio de três pinos que verifica seis requisitos de preservação e configuração. Os exemplos de ADC e contador reutilizam exatamente o código da explicação. No PWM, a explicação mostra uma rampa e a bancada permite fixar e inspecionar um de seus níveis.

São 52 páginas incluindo capa, sumário, módulos, correções e encerramento. Os quatro módulos reservam 55/65/80/60 minutos. Timers CTC, interrupções, debounce, UART, teclado, motores e displays estão indicados como continuidade fora das cinco horas, sem prometer cobrir a disciplina inteira num encontro.

Consulte o [guia de uso e compilação AVR](docs/guia-avr.md) e a [análise dos materiais e correções técnicas](docs/analise-fontes-avr.md). Os arquivos de conteúdo são `app/avr-course-content.js` e `app/avr-sketches.js`; as bancadas estão em `app/avr-bench.jsx`. Os modelos não compilam nem executam C no navegador. A validação dos fontes com AVR-GCC verifica compilação para o alvo, sem substituir um teste na placa física.

Verificações: `node --test tests/*.test.mjs` e `npm run build`. Para reproduzir a compilação de um exemplo C, siga o guia AVR.
