import { useId, useState } from 'react';
import { defaultConditionLimits } from './teaching-sketches';

export default function ConditionControls({ limits, onLimitsChange, adc, onRead, branch }) {
  const id = useId();
  const [draft, setDraft] = useState(limits.map(String));
  const [message, setMessage] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [lower, upper] = limits;

  function applyLimits(event) {
    event.preventDefault();
    const [nextLower, nextUpper] = draft.map(Number);
    if (!draft.every(value => /^\d+$/.test(value)) || nextLower < 1 || nextUpper > 1023 || nextLower >= nextUpper) {
      setInvalid(true);
      setMessage('Use inteiros entre 1 e 1023. O início de Meia-luz precisa ser menor que o início de Claro.');
      return;
    }
    updateLimits([nextLower, nextUpper]);
  }

  function updateLimits(next) {
    onLimitsChange(next);
    setDraft(next.map(String));
    setInvalid(false);
    setMessage(`Limites aplicados: ${next.join(' e ')}.`);
  }

  return <div className="condition-controls">
    <form onSubmit={applyLimits}>
      <fieldset>
        <legend>Limites das faixas</legend>
        <div className="condition-fields">
          {['Início de Meia-luz', 'Início de Claro'].map((label, index) => <label key={label}>{label}
            <input type="text" inputMode="numeric" value={draft[index]} aria-invalid={invalid || undefined}
              aria-describedby={id + '-limits'}
              onChange={event => {
                setDraft(draft.map((value, position) => position === index ? event.target.value : value));
                setInvalid(false);
                setMessage('');
              }} />
          </label>)}
        </div>
        <p id={id + '-limits'}>Em uso: {lower} e {upper}. Os valores também aparecem no sketch.</p>
        <div className="actions">
          <button className="secondary" type="submit">Aplicar limites</button>
          <button className="text-button" type="button" onClick={() => updateLimits(defaultConditionLimits)}>Restaurar 300 e 700</button>
        </div>
        {message && <p className={invalid ? 'condition-error' : undefined} role={invalid ? 'alert' : 'status'}>{message}</p>}
      </fieldset>
    </form>
    <fieldset>
      <legend>Testes de fronteira</legend>
      {[['Início de Meia-luz', lower], ['Início de Claro', upper]].map(([label, limit]) => <div className="condition-probes" key={label}>
        <span>{label}</span>
        <div className="actions" role="group" aria-label={label}>
          <button className="small-button" onClick={() => onRead(limit - 1)}>Testar {limit - 1}</button>
          <button className="small-button" onClick={() => onRead(limit)}>Testar {limit}</button>
        </div>
      </div>)}
    </fieldset>
    <div className="condition-trace">
      <h3>Ordem de avaliação</h3>
      <ol aria-live="polite">
        <li data-active={branch === 'if'}><code>if ({adc}{' < '}{lower})</code><span>{branch === 'if' ? 'Verdadeiro · executado' : 'Falso'}</span></li>
        <li data-active={branch === 'else if'}><code>else if ({adc}{' < '}{upper})</code><span>{branch === 'if' ? 'Não avaliado' : branch === 'else if' ? 'Verdadeiro · executado' : 'Falso'}</span></li>
        <li data-active={branch === 'else'}><code>else</code><span>{branch === 'else' ? 'Executado · os dois testes falharam' : 'Ignorado'}</span></li>
      </ol>
    </div>
  </div>;
}
