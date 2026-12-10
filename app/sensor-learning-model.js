export const analogScenarios = [
  { id: 'minimo', label: 'Cursor no GND', adc: 0 },
  { id: 'meio', label: 'Cursor no meio', adc: 512 },
  { id: 'maximo', label: 'Cursor em 5 V', adc: 1023 },
];

export function conditionScenarios([lower, upper]) {
  return [
    { id: 'antes-primeiro', label: `Antes de ${lower}`, adc: lower - 1, branch: 'if', name: 'Escuro' },
    { id: 'no-primeiro', label: `Igual a ${lower}`, adc: lower, branch: 'else if', name: 'Meia-luz' },
    { id: 'antes-segundo', label: `Antes de ${upper}`, adc: upper - 1, branch: 'else if', name: 'Meia-luz' },
    { id: 'no-segundo', label: `Igual a ${upper}`, adc: upper, branch: 'else', name: 'Claro' },
  ];
}

export function conditionReason(adc, [lower, upper]) {
  if (adc < lower) return `${adc} < ${lower} é verdadeiro. O if executa; else if e else são ignorados. D8 fica em LOW.`;
  if (adc < upper) return `${adc} < ${lower} é falso; ${adc} < ${upper} é verdadeiro. O else if executa e D8 fica em LOW.`;
  return `${adc} < ${lower} e ${adc} < ${upper} são falsos. O else executa e D8 fica em HIGH.`;
}
