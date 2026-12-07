'use client';

import { useId, useRef, useState } from 'react';

const sketchTokens = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\/\/.*|\b(?:bool|char|const|else|false|float|for|if|int|long|return|size_t|true|uint8_t|uint16_t|uint32_t|unsigned|void|volatile|while)\b|\b(?:0x[\dA-Fa-f]+|0b[01]+|\d+(?:\.\d+)?f?)\b/g;

function colorTokens(line) {
  const parts = [];
  let offset = 0;
  for (const match of line.matchAll(sketchTokens)) {
    const [token] = match;
    const kind = token.startsWith('//') ? 'comment' : /^["'\d]/.test(token) ? 'literal' : 'keyword';
    parts.push(line.slice(offset, match.index), <span key={match.index} className={`code-${kind}`}>{token}</span>);
    offset = match.index + token.length;
  }
  return [...parts, line.slice(offset)];
}

function SketchLines({ source, firstLine = 1, activeLine, editor, language = 'C++' }) {
  return <pre ref={editor} tabIndex="0" aria-label={language === 'C' ? 'Programa C comentado' : 'Sketch Arduino comentado'}><code>
    {source.split('\n').map((line, index) => <span key={index} className={`code-line${activeLine && line.includes(activeLine) ? ' highlight' : ''}`}>
      <span className="line-no" aria-hidden="true">{firstLine + index}</span><span className="code-text">{line ? colorTokens(line) : ' '}</span>{'\n'}
    </span>)}
  </code></pre>;
}

function EditorFile({ file, language = 'C++' }) {
  return <div className="editor-file"><span className="symbol" aria-hidden="true">▧</span> <span>{file}</span><span className="language">{language}</span></div>;
}

export function SketchPreview({ file, source, firstLine, caption, language = 'C++' }) {
  return <figure className="card sketch-figure">
    <div className="editor"><EditorFile file={file} language={language} /><SketchLines source={source} firstLine={firstLine} language={language} /></div>
    <figcaption>{caption}</figcaption>
  </figure>;
}

export default function SketchCode({ file, source, activeLine, liveLabel, language = 'C++', title = 'Código do Arduino', extension = 'ino' }) {
  const panelId = useId();
  const [copiedSource, setCopiedSource] = useState(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const editor = useRef(null);
  const copyStatus = copiedSource === source ? 'Copiado' : copyFailed ? 'Selecione o código' : 'Copiar';
  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setCopiedSource(source);
      setCopyFailed(false);
    } catch {
      setCopyFailed(true);
    }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([source + '\n'], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = file;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className="card code-card" aria-labelledby={`${panelId}-code-heading`}>
    <div className="card-head"><h2 id={`${panelId}-code-heading`}><span className="symbol" aria-hidden="true">‹/›</span> {title}</h2><div className="code-actions"><button className="small-button" onClick={copy}>{copyStatus}</button><button className="small-button" onClick={download} aria-label={extension === 'ino' ? 'Baixar sketch .ino' : `Baixar programa .${extension}`}>Baixar .{extension}</button></div></div>
    <div className="editor">
      <EditorFile file={file} language={language} />
      <SketchLines source={source} activeLine={activeLine} editor={editor} language={language} />
      {liveLabel && <button className="editor-status" onClick={() => editor.current.querySelector('.highlight')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })} aria-label={`Mostrar linha em destaque: ${liveLabel}`}><span className="status-dot" /><span>{liveLabel}</span></button>}
    </div>
  </section>;
}
