'use client';

import React, { useEffect, useState, useRef } from 'react';

/**
 * FpsMeter — medidor de frames por segundo em tempo real.
 * Mostra o FPS atual no canto inferior esquerdo da página (apenas em dev
 * ou quando a query string ?debug=fps está presente). Útil para verificar
 * o objetivo de ≥120 fps em ecrãs de 120 Hz.
 */
export function FpsMeter() {
  const [fps, setFps] = useState(0);
  const rafRef = useRef(0);
  const lastRef = useRef(performance.now());

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    if (!search.has('debug')) return; // só mostra com ?debug na URL

    let frameCount = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  if (!fps) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '8px',
        left: '8px',
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.6)',
        color: '#faf6f0',
        padding: '6px 10px',
        borderRadius: '6px',
        fontFamily: 'var(--font-mono), ui-monospace, monospace',
        fontSize: '12px',
        letterSpacing: '0.05em',
        pointerEvents: 'none',
        border: '1px solid rgba(212, 165, 116, 0.3)',
      }}
    >
      {fps} fps
    </div>
  );
};
