# Percurso simulado: Bia, aluna de eletrônica que começa a programar

**Perfil.** Bia está no começo dos dois minicursos. Ela sabe reconhecer LED, resistor, potenciômetro e GND, mas ainda não consegue traduzir uma tensão do circuito em uma decisão do sketch. Esta é uma persona simulada para revisar a didática; não é um relato de uma aluna real.

| Momento no curso de Eletrônica | Frustração de Bia | Adaptação no minicurso de Programação para Arduino |
| --- | --- | --- |
| Divisor e sensor | “A conta dá uma tensão, mas de onde vem o número que aparece no Monitor Serial?” | A explicação de A0 segue a sequência resistência do potenciômetro → tensão no cursor → código ADC → `Serial.println`. A prática pede previsões nos extremos e no meio. |
| Luminária com LDR | “Não sei se o LED mudou por causa do sensor ou do `if`.” | A prática de condicionais pede uma previsão antes de aplicar cada fronteira e mostra leitura, comparação, ramo e estado de D8 em sequência. |
| Primeira simulação | “Vejo o circuito e o código, mas não encontro a linha que corresponde à mudança.” | Após testar A0 ou uma fronteira, cada passo do sinal pode destacar a linha correspondente no sketch completo. |
| Troca de componente | “A caixa, o potenciômetro e o LDR parecem exigir regras diferentes.” | A teoria explica que o `if` mantém a mesma lógica: muda a origem do valor. O LDR e o divisor são aprofundados na trilha de Eletrônica. |
| Montagem real | “O desenho garante que liguei a protoboard corretamente?” | As bancadas do Arduino exibem uma verificação curta de pinos, resistor, polaridade e GND, distinguindo o modelo virtual do circuito real, com link para a lição de Eletrônica. |

## Critério de observação

Nas práticas de A0 e condicionais, Bia deve prever, testar, ler a justificativa e conseguir apontar no sketch a instrução responsável pelo resultado. Uma tentativa errada não conclui o caso. A navegação continua livre. Os 300 minutos do minicurso de Programação permanecem distribuídos entre os mesmos módulos e projeto.

## Limite do modelo

A bancada não mede a montagem física, não modela ruído ou tolerância dos componentes e não compila C++ arbitrário. A leitura real precisa ser conferida no Monitor Serial com o circuito montado. A clareza da sequência deve ser testada com estudantes reais em uma aula piloto.
