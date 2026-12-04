# Lab de minicursos

Plataforma de minicursos com explicações, exercícios e bancadas interativas. O site usa Next.js e executa as simulações no navegador.

## Percursos

A página inicial é um catálogo. Cada escolha abre uma apresentação independente com sumário, módulos, práticas, questões e encerramento.

| Minicurso | Caminho | Módulos | Roteiro previsto |
| --- | --- | --- | --- |
| Programação para Arduino | `/cursos/arduino/` | Primeiros passos; programação essencial; circuitos e programação; vetores e integração | 235 min de módulos + 55 min de desafio + 10 min de pausa = 5 h |
| Eletrônica na prática | `/cursos/eletronica/` | Grandezas, cálculos e medições (60 min); resistores e montagem (85 min); sensores, capacitores e tempo (70 min); acionamento e diagnóstico (55 min) | 270 min de módulos + 20 min de projeto + 10 min de pausa = 5 h |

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

O sumário abre os módulos, sem listar o tempo de cada item. Os temas alternam explicações, exemplos do dia a dia, códigos comentados, bancadas e questões. O botão **Ver resposta** abre a justificativa no slide seguinte. Quando a escolha está errada, a correção compara a opção marcada com a correta. As setas continuam disponíveis para mover os seletores e navegar entre opções quando esses controles estão em foco.

## Experimentos

- Primeiro LED com intervalo ajustável, execução automática e passo a passo.
- Botão digital com INPUT_PULLUP e inversão da comparação entre HIGH e LOW.
- Potenciômetro com leitura de 10 bits em A0, conversão para PWM no D9 e brilho proporcional ilustrado no LED.
- Monitor Serial simulado com amostras e comparação de for e while, inclusive com limite zero.
- Sequência de três LEDs com vetor editável por inversão, índice visível e dois ritmos controlados pelo botão.

As bancadas de programação mostram o sketch Arduino comentado e permitem baixar o código como .ino. Crie uma pasta com o mesmo nome do arquivo antes de abri-lo na Arduino IDE. Os circuitos são representações didáticas das conexões e dos estados do programa. As respostas dos questionários permanecem durante a navegação no mesmo curso; o slide seguinte mostra a correção comentada. Ao sair de uma bancada, seus controles podem voltar aos valores iniciais.

Em eletrônica, os cálculos de lei de Ohm, potência, resistor de LED, divisor e RC aparecem antes das respectivas práticas. As explicações foram divididas em páginas menores, com exemplos resolvidos.

- **Multímetro:** tensão contínua, resistência e continuidade, bornes, seleção das pontas, fonte desconectável, resistor isolável, escala manual e feedback de leitura. O bipe é visual. A medição de corrente é explicada em uma página própria, sem simular amperímetro.
- **Resistores:** quatro faixas de cores, tolerância de ±5% e tabela de leitura em quatro escalas. Valores de amostra ilustram tolerância e resolução.
- **Protoboard:** exploração dos cinco furos de cada tira, separada da montagem do LED. Selecionar um furo destaca seu nó; a canaleta e os trilhos permanecem distintos.
- **Capacitores:** capacitância, tensão nominal e polaridade em páginas próprias; animação ilustrativa de ruptura por ligação inadequada, com reinício e respeito à preferência de movimento reduzido.
- **Bancadas com esquemas:** divisor ajustável, curva de carga/descarga RC, etapas do motor com flyback destacado e dimensionamento final de LED.

As bancadas usam modelos didáticos, sem prever todos os parasitas, transientes ou modos de falha de componentes reais. As referências estão nas respectivas páginas.

Para verificar o modelo do multímetro: `node --test tests/multimeter-model.test.mjs`. Para conferir a integração Next.js: `npm run build`.

O slide Materiais da aula reúne o plano de ensino, a apresentação editável e os sketches do minicurso. A navegação por tópicos, o modo de tela cheia e a correção dos questionários foram inspirados na [apresentação de Projeto de Banco de Dados de Flaygner Matos Rebouças](https://flaygner.com.br/projeto-banco-de-dados/index.html).

## Desafio final

Na última atividade, a bancada permite adicionar e posicionar peças, ligar terminais e verificar o circuito. A aba de código executa localmente um subconjunto do Arduino C++ usado na aula. Ela simula D2, A0, os LEDs em D9 e D10 e o Monitor Serial. O arquivo .ino pode ser baixado para a Arduino IDE.
