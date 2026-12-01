'use client';

import { useEffect, useRef } from 'react';
import { parts, terminalLabel } from './circuit';

const wiresColors = ['#a2abff', '#ebbb76', '#7ad4ae', '#e990a9', '#88c9ef', '#d9a9fb'];

function WireCanvas({ area, placed, wires }) {
  const canvas = useRef(null);
  useEffect(() => {
    const draw = () => {
      const surface = area.current;
      const layer = canvas.current;
      if (!surface || !layer) return;
      const bounds = surface.getBoundingClientRect();
      const width = surface.clientWidth;
      const height = surface.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      const scaleX = bounds.width / width;
      const scaleY = bounds.height / height;
      layer.width = Math.round(width * ratio);
      layer.height = Math.round(height * ratio);
      const painter = layer.getContext('2d');
      painter.scale(ratio, ratio);
      painter.lineWidth = 3;
      const endpoints = new Map(Array.from(surface.querySelectorAll('[data-terminal]'), terminal => {
        const box = terminal.getBoundingClientRect();
        return [terminal.dataset.terminal, [
          (box.left + box.width / 2 - bounds.left) / scaleX,
          (box.top + box.height / 2 - bounds.top) / scaleY,
        ]];
      }));
      wires.forEach(([first, second], index) => {
        const [x1, y1] = endpoints.get(first);
        const [x2, y2] = endpoints.get(second);
        const center = (x1 + x2) / 2;
        painter.strokeStyle = wiresColors[index % wiresColors.length];
        painter.beginPath();
        painter.moveTo(x1, y1);
        painter.bezierCurveTo(center, y1, center, y2, x2, y2);
        painter.stroke();
      });
    };
    draw();
    const size = new ResizeObserver(draw);
    size.observe(area.current);
    return () => size.disconnect();
  }, [area, placed, wires]);
  return <canvas className="challenge-wires" ref={canvas} aria-hidden="true" />;
}

export default function CircuitBoard({ area, placed, wires, outputs, selected, onWire, onDragPart, onDragOver, onDrop }) {
  const localArea = useRef(null);
  const surface = area ?? localArea;

  return <div className="challenge-scroll">
    <div className="challenge-board" ref={surface} onDragOver={onDragOver} onDrop={onDrop}>
      <WireCanvas area={surface} placed={placed} wires={wires} />
      {Object.entries(placed).map(([id, [left, top]]) => {
        const part = parts[id];
        const isLed = id === 'yellow' || id === 'green';
        const intensity = outputs?.[id === 'yellow' ? 9 : 10] ?? 0;
        return <section className={`challenge-part part-${id}`} key={id} style={{ left: left + '%', top: top + '%' }}>
          <div className="part-handle" draggable={Boolean(onDragPart)} onDragStart={onDragPart && (event => onDragPart(event, id))}>
            {isLed && <i className="challenge-lamp" aria-hidden="true" style={{ '--strength': intensity / 255 }} />}
            {part.name}
          </div>
          <div className="challenge-terminals">
            {part.terminals.map(([pin, label]) => {
              const terminal = id + '.' + pin;
              return onWire
                ? <button key={pin} data-terminal={terminal} aria-label={terminalLabel(terminal)} aria-pressed={selected === terminal} onClick={() => onWire(terminal)}>{label}</button>
                : <span key={pin} data-terminal={terminal}>{label}</span>;
            })}
          </div>
        </section>;
      })}
    </div>
  </div>;
}
