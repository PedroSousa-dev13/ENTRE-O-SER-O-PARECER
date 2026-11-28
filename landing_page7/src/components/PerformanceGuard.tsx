'use client';

import { useEffect } from 'react';

/**
 * Vigia de desempenho leve (um único rAF, sem estado React).
 *
 * - Mede FPS em janelas de 5 s.
 * - Se duas janelas seguidas ficarem abaixo de 50 fps, guarda um flag na
 *   sessionStorage.
 * - No carregamento seguinte (ou seja, ao dar F5 depois de um sessão lenta),
 *   o flag é lido, limpo e ativa um "modo recuperação" por essa sessão:
 *   menos partículas, sem rasto de estrelas e sem sombras caras.
 * - O modo recuperação dura apenas essa sessão; o F5 seguinte volta ao normal.
 */
export function PerformanceGuard() {
  useEffect(() => {
    const store = {
      get: () => {
        try { return sessionStorage.getItem('lp-perf-degraded'); } catch { return null; }
      },
      set: () => {
        try { sessionStorage.setItem('lp-perf-degraded', '1'); } catch { /* modo privado */ }
      },
    };
    if (store.get() === '1') {
      try { sessionStorage.removeItem('lp-perf-degraded'); } catch { /* ignora */ }
      document.documentElement.dataset.perfRecovery = '1';
    }

    let raf = 0;
    let frames = 0;
    let start = performance.now();
    let badWindows = 0;

    const publish = (fps: number) => {
      (window as unknown as { __lpPerf?: { fps: number; degraded: boolean } }).__lpPerf = {
        fps,
        degraded: document.documentElement.dataset.perfRecovery === '1',
      };
    };

    const tick = (now: number) => {
      frames++;
      const elapsed = now - start;
      if (elapsed >= 5000) {
        const fps = Math.round((frames * 1000) / elapsed);
        publish(fps);
        if (fps < 50) {
          badWindows++;
          if (badWindows >= 2) {
            store.set();
            badWindows = 0;
          }
        } else {
          badWindows = 0;
        }
        frames = 0;
        start = now;
      }
      raf = document.hidden ? 0 : requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        frames = 0;
        start = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onHide = () => cancelAnimationFrame(raf);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onHide);
    if (!document.hidden) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onHide);
    };
  }, []);

  return null;
}
