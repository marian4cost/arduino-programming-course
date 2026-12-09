# Arquitetura da plataforma autoguiada

## Escopo e rotas

O projeto mantém Next.js com exportação estática e as três trilhas de cinco horas: Arduino, Eletrônica e C/registradores AVR. A home é o hub. `/cursos/arduino/`, `/cursos/eletronica/` e `/cursos/avr/` são mapas de trilha. As bancadas ficam em `/cursos/<id>/estudar/#<id-da-etapa>`. Um link antigo `/cursos/<id>/#<id-da-etapa>` abre a etapa correspondente, preservando os IDs. Não há rota dinâmica em tempo de execução nem backend.

O piloto UART foi retirado do catálogo e do projeto: rota, dados do curso, componentes, modelos, fonte C, pacote ZIP, gerador e testes específicos. Menções a UART dentro da trilha AVR permanecem apenas como conteúdo técnico ou sugestão de continuidade.

## Fonte de dados e componentes

- `app/course-catalog.js` continua a ser a fonte dos módulos, capítulos, slides, IDs e tempos. `app/learning/syllabus.js` deriva o mapa de lições desses dados, sem duplicar a sequência.
- `app/learning/activities.json` descreve as atividades guiadas: conceito, missão, três dicas e código-base. Cada chave é um ID de etapa existente.
- `app/learning/guided-model.js` calcula verificações de padrões do editor e estimativas elétricas. Os testes verificam diagnóstico, lei de Ohm e curva RC.
- `app/learning/guided-workbench.jsx` mostra o editor com lacunas, placa/LED, botão, potenciômetro, Monitor Serial modelado, grandezas elétricas, registradores e comparador Raio-X.
- `app/learning/study-guide.jsx` apresenta a explicação curta, checklist, dicas e status.
- `app/learning/course-map.jsx` apresenta módulos, lições e progresso.
- `app/learning/progress.js` valida a forma dos dados, persiste no navegador e calcula progresso por curso e laboratórios.
- `app/presentation.jsx` continua a renderizar os componentes e conteúdos originais dentro do painel prático. O estudo usa a mesma árvore de slides filtrada para etapas; capa, sumário, introduções de módulo e encerramento não entram no contador do aluno.

## Validação e honestidade do modelo

Os editores guiados reconhecem apenas a sintaxe prevista para o microdesafio. Não são compiladores Arduino nem emuladores AVR. O circuito reage ao estado reconhecido; código arbitrário não é executado. O projeto integrador antigo conserva seu simulador de subconjunto, com limites descritos na interface. A bancada AVR mostra o estado didático de `DDRB`, `PORTB` e `PINB` no Uno R3; PB6/PB7 são reservados no contexto da placa. O multímetro e os cálculos de LED/RC são modelos ideais; testes em placa exigem componentes e medição reais.

As respostas e rascunhos são locais ao navegador. A importação filtra cursos e IDs inexistentes e limita o tamanho do arquivo. O JSON não contém conta de aluno, sincronização em nuvem ou dados pessoais. A conclusão automática existe nas atividades declaradas em `activities.json` e nas questões; as demais etapas são marcadas após exploração e não são apresentadas como teste automático.

## Progressão pedagógica

O mapa é aberto para permitir estudo independente, com sequência sugerida: Arduino padrão, eletrônica aplicada, depois arquitetura do ATmega328P. Cada prática guiada fica junto do tema correspondente: LED, botão, PWM, resistor do LED, RC e registradores. As demais explicações, códigos, questões, bancadas e projetos anteriores foram preservados.
