# Percurso simulado: Lia, aluna iniciante

**Perfil.** Lia nunca programou uma placa. Ela conhece um LED e um botão, mas ainda confunde pino, variável e valor. Quer concluir o minicurso de cinco horas sem depender de explicações externas. Esta é uma persona simulada para auditar a experiência, não o relato de uma aluna real.

| Momento do percurso | Frustração observada | Mudança aplicada |
| --- | --- | --- |
| Início | “Li sobre outras placas e vários conceitos antes de conseguir fazer algo funcionar.” | O primeiro LED passou para o primeiro módulo, após `setup()`, entradas/saídas e HIGH/LOW. A comparação entre placas vem depois da primeira prática. |
| Primeiro LED | “A teoria mostrava D8, mas a atividade usava D9 e só deixava o LED aceso.” | A atividade guiada usa D8, exige HIGH, LOW e as duas esperas, mostra cada fase e a duração do ciclo. |
| Variáveis | “Mudei apenas a contagem; ainda não sei ver `float`, `bool`, `char` e `const` no código.” | Um laboratório curto permite prever e conferir a saída de cada tipo, com sketch completo e motivo da resposta. |
| Vetores | “Li sobre bytes e `sizeof` antes de estar segura sobre o índice zero.” | A escolha de `leds[0]` a `leds[3]` e o percurso com `for` aparecem antes de `sizeof`. |
| Desafio final | “Os exemplos anteriores estavam prontos, mas a integração começava com funções vazias.” | O sketch inicial já configura botão, LEDs e Serial; três tarefas localizadas pedem PWM, mensagem e alternância. |

## Critérios pedagógicos usados

Em cada laboratório novo, Lia lê um exemplo completo, escolhe uma previsão, testa e recebe uma explicação específica. O resultado da atividade não é apresentado como compilação de C++ arbitrário: as bancadas de tipos e vetores são modelos didáticos. O circuito real exige resistor em série, polaridade correta e GND comum, explicados também no minicurso de Eletrônica.

## Pontos para uma próxima rodada de observação

- A conclusão automática do desafio final ainda depende de testes de comportamento mais abrangentes; a bancada atual verifica a montagem e executa um subconjunto da linguagem.
- O progresso das bancadas antigas pode ser registrado manualmente. As novas práticas de tipos e índices registram conclusão após todos os casos terem sido conferidos.
- Testar presencialmente com alunos iniciantes o tempo gasto em cada módulo e as palavras que ainda exigem explicação da ministrante.

## Segunda rodada: onde Lia ainda travava

| Obstáculo | Adaptação | Como verificar na aula |
| --- | --- | --- |
| Errar uma previsão de tipo ou índice já contava como prática concluída. | Somente o acerto marca cada caso; a justificativa continua visível e convida a tentar outra vez. | Escolha uma resposta errada e confira se o contador permanece igual. |
| No `for` e no `while`, Lia via a lista de números, mas não acompanhava teste, impressão, avanço e parada. | A bancada mostra o rastro de cada volta e compara onde fica `i++`. Ela também permite remover o avanço do `while` para diagnosticar um laço sem fim sem travar o navegador. | Teste `for` e `while` com limite 3 e `while` com limite 0. Depois retire `i++`. |
| A caixa da primeira decisão parecia um assunto separado do potenciômetro. | A lição de aplicação explica que `analogRead(A0)` substitui o número fixo; o mesmo `if / else if / else` continua classificando o valor. | Compare a fronteira 4 da caixa com as fronteiras 300 e 700 de A0. |
| Lia entendia o número do PWM, mas não ligava A0, `map()`, tempo em HIGH e brilho. | A bancada reúne o caminho completo, o circuito com LED amarelo, a forma de onda e uma explicação após cada previsão. | Teste A0 em 0, 512 e 1023; confira PWM 0, 127 e 255 e o aspecto do LED. |
| O botão genérico dava a impressão de avaliar aprendizagem mesmo em páginas apenas lidas. | As bancadas de decisão, repetição e PWM só registram conclusão após acertos em situações distintas. A ação manual restante distingue leitura ou exploração de verificação. | Avance sem responder e observe que a etapa prática não fica concluída. |

O roteiro continua com 300 minutos previstos. O progresso salvo representa as verificações feitas nesta plataforma; acertar uma previsão não substitui montar o circuito real nem depurar um sketch na IDE.
