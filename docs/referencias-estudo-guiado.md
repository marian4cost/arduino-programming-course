# Estudo guiado: referências e aplicação

Pesquisa feita para evoluir os **três minicursos existentes**, sem transformar as bancadas em emuladores completos. A navegação continua livre e cada curso mantém 300 minutos planejados; os novos passos substituem tempo de explicação ou de revisão dentro dos módulos atuais.

| Plataforma e ponto forte | Situação encontrada no Lab | Melhor aplicação por trilha |
| --- | --- | --- |
| [Exercism: conceito pequeno, prática posterior e dica ligada à tarefa](https://exercism.org/docs/building/tracks/syllabus) | Há roteiro, questões comentadas e dicas, mas alguns primeiros passos presumiam experiência prévia. | Arduino: preparar o primeiro teste físico antes do Blink. AVR: diagnosticar a ferramenta antes de usar registradores. Manter a navegação livre, sem bloqueio obrigatório. |
| [freeCodeCamp: teoria, workshop, laboratório e revisão interativa](https://contribute.freecodecamp.org/how-to-work-on-coding-challenges/) | O site já alterna explicações, sketches e bancadas. | Manter exemplos completos e pedir uma previsão curta antes da simulação; evitar editor vazio ou texto repetido. |
| [Brilliant: modelo manipulável e feedback imediato durante o problema](https://brilliant.org/faq/) | As bancadas são reativas, mas algumas decisões de medição não eram cobradas. | Eletrônica: decidir se a medição é em série ou paralelo e escolher a próxima medição num diagnóstico, com explicação causal na mesma etapa. |
| [Wokwi: componente virtual e Monitor Serial integrados](https://docs.wokwi.com/guides/serial-monitor) | Já existem circuitos, LEDs e Monitor Serial. O modelo local não executa o sketch como Wokwi. | Arduino: comparar simulação e Uno físico no Blink e explicitar o resultado esperado. Preservar o aviso de que a bancada é um modelo didático. |
| [NandGame: construir um estado que satisfaça uma especificação](https://nandgame.com/) | O desafio de registradores já verifica estados e preservação dos demais bits. | AVR: manter o puzzle de DDR/PORT; antes dele, oferecer uma verificação de prontidão e diagnóstico de compilação. |

## Ordem de estudo autodidata adotada

1. **Preparar:** no mapa, ver pré-requisitos acionáveis, materiais e a primeira conta ou ponte recomendada.
2. **Prever:** identificar o comportamento esperado antes de mover um controle, escolher uma alternativa ou montar o circuito.
3. **Testar:** mudar uma variável por vez na bancada ou no Uno real, quando disponível.
4. **Explicar:** feedback identifica a diferença entre escolha e resultado, com o próximo teste útil.
5. **Retomar:** progresso local e roteiro aberto permitem voltar a qualquer etapa.

## Mudanças nesta rodada

- **Programação para Arduino:** roteiro do primeiro upload e diagnóstico de Blink no Uno físico, junto do exemplo e da bancada existentes.
- **Eletrônica:** dois casos de decisão com correção na mesma página: amperímetro em série e investigação de motor sem comando no gate. A bancada atual do multímetro continua limitada a tensão, resistência e continuidade; a questão de corrente é conceitual e não sugere uma simulação inexistente.
- **C e registradores:** teste da toolchain, resultado esperado do `.elf` e diagnóstico de `avr/io.h` ausente; pergunta curta logo após a explicação. O mapa aponta para a ponte pino–bit do Arduino básico.

As referências descrevem **mecânicas pedagógicas**, não garantias de eficácia para esta turma. O modelo ideal das bancadas não substitui medição nem validação de firmware em hardware real.
