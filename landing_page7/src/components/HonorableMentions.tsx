'use client';

import React, { useState } from 'react';

export interface HonorableMention {
  author: string;
  quote: string;
  birthDeath: string;
  school: string;
  color: string;
}

// Citações adicionais de filósofos, reunidas no fim da página.
// As aspas tipográficas vêm da classe .quote, nunca dos textos.
export const HONORABLE_MENTIONS: HonorableMention[] = [
  {
    author: 'Søren Kierkegaard',
    quote: 'A vida só pode ser compreendida olhando para trás, mas deve ser vivida olhando para a frente.',
    birthDeath: '1813–1855',
    school: 'Existencialismo / Cristianismo',
    color: '#10b981',
  },
  {
    author: 'Sócrates',
    quote: 'Só sei que nada sei.',
    birthDeath: '469–399 a.C.',
    school: 'Filosofia Socrática / Ética',
    color: '#a855f7',
  },
  {
    author: 'Heráclito',
    quote: 'Ninguém se banha duas vezes no mesmo rio.',
    birthDeath: 'c. 535–475 a.C.',
    school: 'Pré-Socráticos / Devir',
    color: '#4ecdc4',
  },
  {
    author: 'Epicuro',
    quote: 'Não temas a morte: quando ela existe, tu não existes; quando tu existes, ela não existe.',
    birthDeath: '341–270 a.C.',
    school: 'Epicurismo / Serenidade',
    color: '#f59e0b',
  },
  {
    author: 'Séneca',
    quote: 'Não é porque as coisas são difíceis que não as fazemos; é porque não as fazemos que parecem difíceis.',
    birthDeath: 'c. 4 a.C.–65 d.C.',
    school: 'Estoicismo / Ética',
    color: '#f472b6',
  },
  {
    author: 'Pascal',
    quote: 'Toda a desgraça do homem vem de não saber ficar sozinho no seu quarto.',
    birthDeath: '1623–1662',
    school: 'Racionalismo / Existencialismo',
    color: '#d4a574',
  },
  {
    author: 'Schopenhauer',
    quote: 'A arte afasta-nos da vontade e do seu domínio.',
    birthDeath: '1788–1860',
    school: 'Idealismo / Vontade',
    color: '#8b5cf6',
  },
  {
    author: 'Albert Camus',
    quote: 'No meio do inverno, descobri que havia em mim um verão invencível.',
    birthDeath: '1913–1960',
    school: 'Absurdo / Humanismo',
    color: '#60a5fa',
  },
  {
    author: 'Simone Weil',
    quote: 'A atenção é a forma mais rara e pura de generosidade.',
    birthDeath: '1909–1943',
    school: 'Mística / Filosofia Política',
    color: '#f87171',
  },
  {
    author: 'Marco Aurélio',
    quote: 'A alma torna-se tingida com a cor dos seus pensamentos.',
    birthDeath: '121–180',
    school: 'Estoicismo / Império Romano',
    color: '#f59e0b',
  },
];

const PER_PAGE = 3;

export const HonorableMentions: React.FC<{ mentions: HonorableMention[] }> = ({ mentions }) => {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(mentions.length / PER_PAGE));
  const current = Math.min(page, pageCount - 1);
  const visible = mentions.slice(current * PER_PAGE, current * PER_PAGE + PER_PAGE);

  const goTo = (next: number) => setPage(Math.max(0, Math.min(pageCount - 1, next)));

  // As setas esquerda/direita paginam as menções quando o foco está aqui.
  // preventDefault impede que a navegação entre páginas da landing reaja também.
  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      e.stopPropagation();
      goTo(current + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      e.stopPropagation();
      goTo(current - 1);
    }
  };

  return (
    <section
      className="honorable-mentions"
      aria-labelledby="honorable-mentions-title"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <h2 id="honorable-mentions-title">Menções honrosas</h2>

      <div className="honorable-quotes">
        {visible.map((mention) => (
          <blockquote className="quote honorable-quote" key={mention.author}>
            {mention.quote}
            <cite>— {mention.author}</cite>
          </blockquote>
        ))}
      </div>

      <div className="honorable-pager" role="group" aria-label="Páginas de menções honrosas">
        <button
          type="button"
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          aria-label="Menções anteriores"
        >
          &#8592;
        </button>
        <span aria-live="polite">
          {String(current + 1).padStart(2, '0')} / {String(pageCount).padStart(2, '0')}
        </span>
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          disabled={current >= pageCount - 1}
          aria-label="Menções seguintes"
        >
          &#8594;
        </button>
      </div>
    </section>
  );
};
