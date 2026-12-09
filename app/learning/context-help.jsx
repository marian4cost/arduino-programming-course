'use client';

import { useRef } from 'react';

export default function ContextHelp({ hints, title }) {
  const dialog = useRef(null);
  if (!hints?.length) return null;
  return <>
    <button className="secondary study-help-trigger" onClick={() => dialog.current?.showModal()}>Preciso de uma dica</button>
    <dialog className="study-help-dialog" ref={dialog} onClick={event => { if (event.target === dialog.current) dialog.current.close(); }} aria-label={`Dicas para ${title}`}>
      <div className="study-help-head"><h2>Dicas · {title}</h2><button className="text-button" onClick={() => dialog.current?.close()} aria-label="Fechar dicas">✕</button></div>
      {hints.map((hint, index) => <details key={index}><summary>{index === hints.length - 1 ? 'Ver solução comentada' : `Dica ${index + 1}`}</summary><p>{hint}</p></details>)}
    </dialog>
  </>;
}
