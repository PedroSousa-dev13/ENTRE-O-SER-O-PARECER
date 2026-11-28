'use client';

import React, { useState } from 'react';

/** Botão "Instruções" no início da página. Ao passar o rato (ou ao receber
 *  foco) abre um pequeno menu com o propósito do site e os controlos. */
export const InstructionsButton: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <div
      className="instructions-help"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        type="button"
        className={`instructions-button ${open ? 'is-open' : ''}`}
        aria-expanded={open}
        aria-describedby="instrucoes-menu"
      >
        <span className="instructions-icon" aria-hidden="true">?</span>
        <span>Instruções</span>
      </button>

      <div
        id="instrucoes-menu"
        className={`instructions-menu ${open ? 'is-open' : ''}`}
        role="tooltip"
      >
        <strong>Entre o Ser e o Parecer</strong>
        <p>Uma viagem pelas camadas da consciência. Cada filósofo emerge com a sua própria moldura, citação e linha mais funda.</p>
        <ul>
          <li><span>↑ ↓</span> Viaja entre páginas (ou Page Up / Page Down).</li>
          <li><span>→</span> Abre a constelação da página do retrato visível (filósofos ou Einstein).</li>
          <li><span>← / Esc</span> Fecha a constelação e volta ao retrato.</li>
          <li>
            <span className="instructions-mouse">Mouse</span>
            <span className="instructions-touch">Toque</span>
            Revela a linha mais funda em cada retrato.
          </li>
          <li>Passa o cursor nas linhas da constelação para as acender.</li>
          <li>Os pontos à direita mostram a página atual — podes clicar para saltar.</li>
        </ul>
      </div>
    </div>
  );
};
