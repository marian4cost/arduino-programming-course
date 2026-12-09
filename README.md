# Lab de minicursos

Plataforma de minicursos com explicações, exercícios e bancadas interativas. O site usa Next.js e executa as simulações no navegador.

## Percursos

A página inicial é um catálogo. Cada escolha abre uma apresentação independente com sumário, módulos, práticas, questões e encerramento.

| Minicurso | Caminho | Módulos | Roteiro previsto |
| --- | --- | --- | --- |
| Programação para Arduino | `/cursos/arduino/` | Primeiros passos; programação essencial; circuitos e programação; vetores e integração | 235 min de módulos + 55 min de desafio + 10 min de pausa = 5 h |
| C e registradores AVR | `/cursos/avr/` | Da placa ao byte; máscaras e GPIO; leitura, decisões e tempo; ADC e PWM | 260 min de módulos + 30 min de desafio + 10 min de pausa = 5 h |
| Eletrônica na prática | `/cursos/eletronica/` | Grandezas, cálculos e medições (60 min); resistores e montagem (80 min); sensores, capacitores e tempo (85 min); acionamento e diagnóstico (45 min) | 270 min de módulos + 20 min de projeto + 10 min de pausa = 5 h |

O curso de Arduino preserva os sketches, os LEDs externos, o Monitor Serial, o PWM e o desafio guiado de montagem e código. O curso de eletrônica aprofunda tensão, corrente, resistência, potência, medições, componentes e diagnóstico. Para acompanhar seus exemplos com código, recomenda-se fazer primeiro o curso de Arduino. As práticas de circuitos podem ser exploradas separadamente.

O catálogo e os roteiros ficam em `app/course-catalog.js`; o conteúdo teórico de eletrônica fica em `app/electronics-course-content.js`. As páginas dos cursos reutilizam `app/presentation.jsx`. Links antigos com os principais assuntos continuam redirecionando ao respectivo percurso.

## Desenvolvimento

Com Node.js 20.9 ou superior, instale as dependências e abra a prévia.

```sh
npm ci
npm run dev
```

A prévia abre em http://localhost:3000. Para gerar os arquivos estáticos de produção, execute `npm run build`. O resultado fica em `out/`.

## Apresentação em aula

Escolha um minicurso para abrir sua capa. Use os botões do rodapé ou as setas esquerda e direita para avançar e voltar. O menu **Roteiro** leva diretamente ao módulo, assunto ou atividade. **Minicursos** retorna ao catálogo.

O sumário abre os módulos, sem listar o tempo de cada item. Nas atividades dos três cursos, abra **Como usar esta atividade** para ver o objetivo, três passos e o que observar. As instruções se referem aos controles da página; nas questões, explicam também como abrir a correção. Os temas alternam explicações, exemplos do dia a dia, códigos comentados, bancadas e questões. O botão **Ver resposta** abre a justificativa no slide seguinte. Quando a escolha está errada, a correção compara a opção marcada com a correta. As setas continuam disponíveis para mover os seletores e navegar entre opções quando esses controles estão em foco.

## Experimentos

- Primeiro LED com intervalo ajustável, execução automática e passo a passo.
- Botão digital com INPUT_PULLUP e inversão da comparação entre HIGH e LOW.
- Potenciômetro com leitura de 10 bits em A0, conversão para PWM no D9 e brilho proporcional ilustrado no LED.
- Monitor Serial simulado com amostras e comparação de for e while, inclusive com limite zero.
- Sequência de três LEDs com vetor editável por inversão, índice visível e dois ritmos controlados pelo botão.

As bancadas de programação mostram o sketch Arduino comentado e permitem baixar o código como .ino. Crie uma pasta com o mesmo nome do arquivo antes de abri-lo na Arduino IDE. Os circuitos são representações didáticas das conexões e dos estados do programa. As respostas dos questionários permanecem durante a navegação no mesmo curso; o slide seguinte mostra a correção comentada. Ao sair de uma bancada, seus controles podem voltar aos valores iniciais.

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


## Piloto: construindo a biblioteca UART

O percurso `/cursos/uart/` é independente e mantém Uno R3, ATmega328P, 16 MHz e lógica de 5 V. Pressupõe C, funções, bits e organização `.h/.c`. São 230 minutos em cinco aulas, 60 de projeto e 10 de pausa após a terceira aula: 300 minutos. O projeto funciona como sexta aula.

O módulo inclui enquadramento 8N1, ASCII, cálculo de baud, registradores, UDRE/TXC, recepção e erros, contrato da biblioteca e terminal de comandos. As questões têm correção no slide seguinte. Cada bancada contém passos de uso e identifica os limites do modelo. As comparações permitem abrir os arquivos completos de Arduino, registradores diretos, aplicação, cabeçalho e implementação.

`app/uart-sources.js` é a fonte única do código exibido e dos downloads. `scripts/generate-uart-materials.mjs` gera arquivos e ZIP em `public/materiais/`; executa antes de dev/build. O pacote `/materiais/uart-piloto.zip` inclui a biblioteca, três exemplos C, comparação Arduino, exemplo direto, Makefile e guia de montagem/testes. Para compilar no alvo, extraia o ZIP e siga seu README. O build web não exige AVR-GCC; a compilação dos exemplos é uma verificação técnica separada.

As bancadas modelam quadro, baud, transmissão por passos e uma recepção simplificada de dois lugares. Não emulam a CPU, não acessam USB/Serial real e não garantem margens elétricas ou temporais. Na recepção, a perda sinalizada pelo modelo é explicitamente uma simplificação: o deslocador físico não é reproduzido. O protocolo usa L→1, D→0, ?→estado; CR/LF são ignorados, desconhecidos retornam E e bytes com erro são descartados. A biblioteca usa polling, sem buffers de software ou interrupções; rajadas podem causar perda. Ainda não há kernel cooperativo, servo ou LCD novos.

A validação abrange testes de modelos e sequência didática, build estático, compilação AVR dos fontes e inspeção no navegador. Não constitui teste na placa física. Nenhuma autoria é atribuída a colaboradores externos; materiais autorais usam referências Microchip e Arduino com links nas aulas e no pacote.
