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
