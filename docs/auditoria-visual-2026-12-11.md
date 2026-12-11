# Auditoria visual das trilhas — 11/12/2026

Foram percorridas no navegador local as 54 etapas de Programação para Arduino, 42 de Eletrônica na Prática e 41 de Arduino por Dentro. A checagem de largura a 1280 px não encontrou rolagem horizontal da página. As dez capturas enviadas também orientaram a revisão visual dos tipos de etapa abaixo.

| Páginas / padrão observado | Problema | Ajuste aplicado |
| --- | --- | --- |
| Arduino: teoria de condicionais e outras teorias sem figura | A estrutura reservava metade da tela para uma coluna vazia. | Coluna visual só é criada quando há cálculo, diagrama ou tabela; texto usa largura de leitura. |
| Arduino: decisão, leitura analógica, PWM e demais práticas de previsão | Campos de escolha pequenos e alinhamento irregular; cartões muito altos quando o código da outra coluna era longo. | Fonte herdada nos campos, controles em sequência vertical e cartões com altura própria. |
| Arduino: prática de vetores e montagem de circuitos | Lista de montagem se confundia com o conteúdo seguinte e se aproximava da borda. | Lista virou cartão com borda, espaçamento interno e quebra de texto. |
| Eletrônica: série e paralelo | Simulação estreita demais em telas amplas. | Área útil ampliada, preservando o limite de leitura. |
| Eletrônica: multímetro e demais bancadas | Alguns controles e legendas ficavam muito espalhados em monitores grandes. | Limite de largura comum para as atividades. |
| AVR: teoria introdutória e demais leituras | Cartões de texto ocupavam quase toda a largura de monitores grandes. | Limite de largura de leitura aplicado às teorias. |
| AVR: prática de registradores | Título da lição não aparecia no início; bancada auxiliar longa competia com a prática guiada. | Título e introdução restaurados; bancada completa fica em seção expansível. |
| Práticas guiadas das três trilhas | O primeiro título visível era genérico, como “Editor e circuito virtual”. | Título da etapa agora vem antes da bancada. |

## Pontos para uma próxima rodada

- Testar visualmente as larguras de 390, 768 e 1920 px em um navegador com controle de viewport. A sessão atual só ofereceu 1280 px; os ajustes responsivos foram verificados pelo build e pela inspeção das regras CSS.
- Considerar uma indicação de rolagem lateral dentro das tabelas e montagens largas em celular. A página não transborda, mas alguns componentes têm rolagem própria.
- Considerar um resumo do resultado da verificação junto ao botão fixo do rodapé; hoje o feedback detalhado fica na própria bancada.
