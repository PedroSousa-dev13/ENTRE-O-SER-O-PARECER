'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { ParallaxSystem } from './ParallaxLayer';
import { AtmosphereCanvas, PHILOSOPHER_CONSTELLATIONS } from './AtmosphereCanvas';
import { ContentBlock, Quote, Fragment, PhilosophicalFragment, SectionDivider } from './ContentBlock';
import { PhilosopherSection, philosophersData } from './PhilosopherImage';
import { ConstellationPage } from './ConstellationPage';
import { FpsMeter } from './FpsMeter';
import { PerformanceGuard } from './PerformanceGuard';
import { InstructionsButton } from './InstructionsButton';
import { MusicPlayer } from './MusicPlayer';
import { HonorableMentions, HONORABLE_MENTIONS } from './HonorableMentions';

const FLOATING_SHAPES = [
  { top: '12%', left: '8%', width: '140px', height: '140px', borderRadius: '16px', rotate: '12deg', type: 'geometric', anim: 'float-geometric' },
  { top: '62%', left: '78%', width: '90px', height: '90px', borderRadius: '50%', rotate: '0deg', type: 'organic', anim: 'float-organic' },
  { top: '28%', left: '88%', width: '70px', height: '70px', borderRadius: '50%', rotate: '-25deg', type: 'geometric', anim: 'float-geometric' },
  { top: '18%', left: '3%', width: '2px', height: '120px', borderRadius: '0', rotate: '0deg', type: 'line', anim: 'float-line-v' },
  { top: '82%', left: '92%', width: '120px', height: '2px', borderRadius: '0', rotate: '0deg', type: 'line', anim: 'float-line-h' },
  { top: '48%', left: '12%', width: '110px', height: '110px', borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%', rotate: '15deg', type: 'organic', anim: 'float-organic' },
];

const SHAPE_CLASS: Record<string, string> = {
  geometric: 'geometric-shape',
  organic: 'organic-blob',
  line: 'ethereal-line',
};

// hero + filósofos + blocos de reflexão (block-0 … block-4). Mantém o rail
// correto mesmo no HTML inicial, antes de o efeito de medição correr.
const REFLECTION_BLOCK_COUNT = 3;

// Einstein não tem secção de filósofo: fecha a caminhada no bloco final e a
// sua constelação abre pelo retrato. Perfil mínimo para o ConstellationPage.
const EINSTEIN_PROFILE = {
  name: 'Albert Einstein',
  quote: 'A imaginação é mais importante que o conhecimento.',
  birthDeath: '1879–1955',
  label: 'O Observador',
  color: '#d4a574',
  school: 'Física / Relatividade',
};

const FloatingElements: React.FC<{ depth: number; prefersReducedMotion: boolean }> = ({ depth, prefersReducedMotion }) => (
  <div
    className="layer-floating-elements"
    style={{
      opacity: depth === 2 ? 0.6 : 0.3,
      filter: depth === 4 ? 'blur(2px)' : 'none',
    }}
    aria-hidden="true"
  >
    {FLOATING_SHAPES.map((el, i) => (
      <div
        key={i}
        className={`floating-element ${SHAPE_CLASS[el.type]}`}
        style={{
          top: el.top,
          left: el.left,
          width: el.width,
          height: el.height,
          borderRadius: el.borderRadius,
          transform: `rotate(${el.rotate})`,
          animation: prefersReducedMotion ? 'none' : `${el.anim} ${15 + depth * 2}s ease-in-out infinite`,
        }}
      />
    ))}
  </div>
);

export const PhilosophicalLanding: React.FC = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [openConstellation, setOpenConstellation] = useState<string | null>(null);
  // Número de paragens é estado React para os dots serem renderizados com a
  // contagem correta; o dot ativo continua a ser atualizado só no DOM.
  const [navTotal, setNavTotal] = useState(1 + philosophersData.length + REFLECTION_BLOCK_COUNT);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const returnScrollRef = useRef<number | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const navRectRef = useRef<DOMRect | null>(null);
  const navHideTimerRef = useRef<number | null>(null);
  const navReadyRef = useRef(false);

  // O rail é discreto: aparece quando há movimento, some ao fim de 3 s e
  // reaparece se o rato se aproximar. Tudo por classes no DOM, sem re-render.
  const hideNav = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    nav.classList.remove('is-visible');
    nav.inert = true;
    if (navHideTimerRef.current !== null) {
      clearTimeout(navHideTimerRef.current);
      navHideTimerRef.current = null;
    }
  }, []);

  const scheduleHideNav = useCallback((delay: number) => {
    if (navHideTimerRef.current !== null) clearTimeout(navHideTimerRef.current);
    navHideTimerRef.current = window.setTimeout(() => {
      navHideTimerRef.current = null;
      hideNav();
    }, delay);
  }, [hideNav]);

  const showNav = useCallback(() => {
    const nav = navRef.current;
    if (!nav) return;
    nav.classList.add('is-visible');
    nav.inert = false;
    if (navHideTimerRef.current !== null) clearTimeout(navHideTimerRef.current);
    navHideTimerRef.current = window.setTimeout(() => {
      navHideTimerRef.current = null;
      hideNav();
    }, 3000);
  }, [hideNav]);

  useEffect(() => {
    document.documentElement.classList.toggle('constellation-open', openConstellation !== null);
    document.documentElement.dataset.constelacaoAberta = openConstellation || '';
    if (openConstellation !== null) hideNav();
    return () => {
      document.documentElement.classList.remove('constellation-open');
      delete document.documentElement.dataset.constelacaoAberta;
    };
  }, [openConstellation, hideNav]);

  // A Fullscreen API exige um gesto do utilizador: não é possível obrigar o
  // browser a entrar em ecrã inteiro ao carregar a página. O botão do hero
  // chama requestFullscreen() (equivalente ao F11) e este listener mantém o
  // rótulo sincronizado se o utilizador sair com F11/Esc.
  useEffect(() => {
    const sync = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // O browser ainda pode recusar (sem gesto, iframe ou API indisponível).
      setIsFullscreen(!!document.fullscreenElement);
    }
  }, []);

  // Deteção de proximidade do rato usa um retângulo em cache (o rail é fixed).
  useEffect(() => {
    const measureRect = () => {
      if (navRef.current) {
        navRectRef.current = navRef.current.getBoundingClientRect();
        if (!navRef.current.classList.contains('is-visible')) navRef.current.inert = true;
      }
    };
    measureRect();
    window.addEventListener('resize', measureRect);
    const onMove = (e: MouseEvent) => {
      const r = navRectRef.current;
      if (!r) return;
      if (
        e.clientX > r.left - 80 && e.clientX < r.right + 80 &&
        e.clientY > r.top - 48 && e.clientY < r.bottom + 48
      ) showNav();
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('resize', measureRect);
      window.removeEventListener('mousemove', onMove);
    };
  }, [showNav]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)');

    setPrefersReducedMotion(mediaQuery.matches);
    setIsTouch(touchQuery.matches);

    const mediaHandler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    const touchHandler = (e: MediaQueryListEvent) => setIsTouch(e.matches);

    mediaQuery.addEventListener('change', mediaHandler);
    touchQuery.addEventListener('change', touchHandler);

    return () => {
      mediaQuery.removeEventListener('change', mediaHandler);
      touchQuery.removeEventListener('change', touchHandler);
    };
  }, []);

  // Smooth motion: one rAF loop lerps scroll/mouse and writes CSS vars on the
  // parallax system (ninja technique). Layer transforms never re-render React;
  // a emergência é lida diretamente do scroll, não de um estado de velocity.
  const systemRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef({ sy: 0, mx: 0, my: 0, tmx: 0, tmy: 0 });
  const sectionsRef = useRef<Array<{ name: string; top: number; height: number }>>([]);
  const [philosopherProgress, setPhilosopherProgress] = useState<Record<string, number>>({});
  const progressRef = useRef<Record<string, number>>({});
  const pageSelector = '.hero-section, .philosopher-section, .content-block';
  const pageIndexRef = useRef<number | null>(null);
  const navIndexRef = useRef(0);
  const navTotalRef = useRef(0);
  const navStopsRef = useRef<Array<{ el: HTMLElement; top: number; height: number; name: string }>>([]);
  const dotOffsetsRef = useRef<number[]>([]);
  const chapterDotsRef = useRef<HTMLDivElement>(null);
  const travelRafRef = useRef(0);
  const travelYRef = useRef<number | null>(null);
  // A emergência é lenta: ~10 fps de estado React chegam, o resto vive em CSS.
  const rafStateRef = useRef({ lastProgressUpdate: 0 });
  const PROGRESS_UPDATE_MS = 100;

  const updateProgress = useCallback((sy: number) => {
    const vh = window.innerHeight;
    const map: Record<string, number> = {};
    for (const s of sectionsRef.current) {
      const bottom = s.top + s.height - sy;
      // Quantise to 2% steps: the emergence animation is slow, so a new
      // React render for every sub-pixel change is wasted work.
      const p = Math.max(0, Math.min(1, 1 - bottom / (vh + s.height)));
      map[s.name] = Math.round(p * 50) / 50;
    }
    const changed = Object.keys(map).some(k => map[k] !== (progressRef.current[k] ?? -1));
    progressRef.current = map;
    if (changed) setPhilosopherProgress(map);

    // Os blocos de reflexão emergem com o scroll, de forma contínua e
    // reversível. Escrever a variável no DOM evita um re-render por frame.
    for (const stop of navStopsRef.current) {
      if (!stop.el.classList.contains('content-block')) continue;
      const p = Math.max(0, Math.min(1, (sy + vh * 0.9 - stop.top) / (vh * 0.7)));
      stop.el.style.setProperty('--emerge', String(Math.round(p * 100) / 100));
    }
  }, []);

  // Cancela qualquer travel em curso (teclado, dots ou scroll manual).
  const cancelTravel = useCallback(() => {
    if (travelRafRef.current) cancelAnimationFrame(travelRafRef.current);
    travelRafRef.current = 0;
    travelYRef.current = null;
    document.documentElement.classList.remove('page-traveling');
  }, []);

  // Vai para uma posição de scroll. Sem movimento reduzido, o scroll real é
  // movido a cada frame para não haver um "voltar" no fim do movimento.
  // Com movimento reduzido, o salto é direto e não depende de rAF — num
  // separador em segundo plano o rAF pode estar estrangulado e a navegação
  // por setas ficaria presa a meio do caminho.
  const travelTo = useCallback((targetY: number) => {
    showNav();
    // Uma nova viagem cancela a anterior. Sem isto, dois rAF disputam o scroll
    // e uma tecla rapidamente repetida "desaparece" ou salta duas páginas.
    cancelTravel();

    if (prefersReducedMotion) {
      window.scrollTo({ top: targetY, behavior: 'auto' });
      motionRef.current.sy = targetY;
      syncNav(targetY, false);
      updateProgress(targetY);
      return;
    }

    const TRAVEL_MS = 900;
    const from = travelYRef.current ?? window.scrollY;
    const to = targetY;
    const start = performance.now();
    travelYRef.current = from;
    document.documentElement.classList.add('page-traveling');

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / TRAVEL_MS);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const y = from + (to - from) * eased;
      travelYRef.current = y;
      window.scrollTo(0, y);
      syncNav(y, false);
      if (now - rafStateRef.current.lastProgressUpdate > 100) {
        updateProgress(y);
        rafStateRef.current.lastProgressUpdate = now;
      }
      if (p < 1) {
        travelRafRef.current = requestAnimationFrame(step);
      } else {
        window.scrollTo(0, to);
        travelYRef.current = null;
        motionRef.current.sy = to;
        cancelTravel();
        // O índice de página é do chamador (tecla/dot): syncNav não o altera.
        syncNav(to, false);
        updateProgress(to);
      }
    };
    travelRafRef.current = requestAnimationFrame(step);
  }, [cancelTravel, prefersReducedMotion, showNav, updateProgress]);

  // Mede as "paradas" de navegação (hero, seções, blocos de reflexão) e
  // mantém navIndex sincronizado com a posição do scroll para destacar o dot ativo.
  useEffect(() => {
    const measureStops = () => {
      const stops = Array.from(document.querySelectorAll<HTMLElement>(pageSelector)).map((el) => ({
        el,
        top: el.offsetTop,
        height: el.offsetHeight,
        name: el.getAttribute('data-philosopher') || el.className,
      }));
      navStopsRef.current = stops;
      navTotalRef.current = stops.length;
      setNavTotal(stops.length);

      // Medir a posição dos dots uma única vez por resize/load (nunca por
      // frame de scroll) para o indicador acompanhar o gap real do CSS.
      if (chapterDotsRef.current) {
        dotOffsetsRef.current = Array.from(
          chapterDotsRef.current.querySelectorAll<HTMLElement>('.chapter-dot')
        ).map((d) => d.offsetTop);
      }
      updateNavDotsUI(stops.length, 0);
    };
    measureStops();
    window.addEventListener('resize', measureStops);
    window.addEventListener('load', measureStops);
    return () => {
      window.removeEventListener('resize', measureStops);
      window.removeEventListener('load', measureStops);
    };
  }, []);

  // Move o indicador de capítulo (bola) suavemente com o scroll entre os dots.
  function updateIndicatorPosition(scrollY: number = window.scrollY) {
    if (!chapterDotsRef.current || dotOffsetsRef.current.length === 0) return;
    const indicator = chapterDotsRef.current.querySelector<HTMLElement>('.chapter-dot-indicator');
    if (!indicator) return;
    const offsets = dotOffsetsRef.current;
    const idx = navIndexRef.current;
    const lastIdx = offsets.length - 1;
    // Só existe uma bola: o indicador. O dot ativo é apenas um contorno vazio
    // até o indicador chegar a ele (is-traveling desligado).
    const setTraveling = (traveling: boolean) => indicator.classList.toggle('is-traveling', traveling);

    if (idx >= lastIdx) {
      indicator.style.transform = `translate(-50%, ${offsets[lastIdx]}px)`;
      setTraveling(false);
      return;
    }

    const stops = navStopsRef.current;
    const currentStop = stops[idx];
    const nextStop = stops[idx + 1];
    if (!currentStop || !nextStop) {
      indicator.style.transform = `translate(-50%, ${offsets[idx]}px)`;
      setTraveling(false);
      return;
    }

    const sectionHeight = currentStop.height;
    let progress = (scrollY - currentStop.top) / sectionHeight;
    progress = Math.max(0, Math.min(1, progress));

    const y = offsets[idx] + progress * (offsets[idx + 1] - offsets[idx]);
    indicator.style.transform = `translate(-50%, ${y}px)`;
    setTraveling(progress > 0.02 && progress < 0.98);
  }

  // Fonte única de verdade para o rail. Recebe a posição "virtual" de scroll,
  // para que as setas/dots mantenham contador, dots e bola sincronizados
  // durante o tween por transform (em que window.scrollY ainda não mudou).
  function syncNav(scrollY: number, updatePageIndex = true) {
    const stops = navStopsRef.current;
    if (stops.length === 0) return;
    const center = scrollY + window.innerHeight / 2;
    let idx = 0;
    let bestDist = Infinity;
    stops.forEach((s, i) => {
      const dist = Math.abs(s.top + s.height / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        idx = i;
      }
    });
    if (idx !== navIndexRef.current) {
      navIndexRef.current = idx;
      if (updatePageIndex) pageIndexRef.current = idx;
      updateNavDotsUI(navTotalRef.current, idx);
    }
    updateIndicatorPosition(scrollY);
  }

  useEffect(() => {
    const onScroll = () => {
      // Durante o travel é o próprio travelTo que chama syncNav(y, false).
      if (document.documentElement.classList.contains('page-traveling')) return;
      syncNav(window.scrollY);
      if (navReadyRef.current) showNav();
    };
    onScroll();
    navReadyRef.current = true;
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (navHideTimerRef.current !== null) clearTimeout(navHideTimerRef.current);
    };
  }, [showNav]);

  // Atualiza o rail de navegação diretamente no DOM (sem re-render React)
  // para evitar stutter durante o scroll e o travel entre páginas.
  function updateNavDotsUI(total: number, active: number) {
    const counter = document.querySelector('.chapter-counter');
    const newText = `${String(active + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (counter) {
      const wasChanging = counter.classList.contains('is-changing');
      if (counter.textContent !== newText && !wasChanging) {
        counter.classList.add('is-changing');
        setTimeout(() => counter.classList.remove('is-changing'), 400);
      }
      counter.textContent = newText;
    }
    const dots = document.querySelectorAll('.chapter-dot');
    dots.forEach((dot, i) => {
      if (i === active) {
        dot.classList.add('is-active');
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.classList.remove('is-active');
        dot.removeAttribute('aria-current');
      }
    });
    // As posições dos dots são medidas em measureStops(); nada de layout
    // reads aqui. O indicador é atualizado por syncNav() com a mesma posição.
  }

  useEffect(() => {
    const measure = () => {
      sectionsRef.current = Array.from(document.querySelectorAll('.philosopher-section')).map((s) => {
        const el = s as HTMLElement;
        return { name: el.getAttribute('data-philosopher') || '', top: el.offsetTop, height: el.offsetHeight };
      });
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
    };
  }, []);

  useEffect(() => {
    const m = motionRef.current;

    if (prefersReducedMotion) {
      const sy = window.scrollY;
      m.sy = sy;
      updateProgress(sy);
      const el = systemRef.current;
      if (el) {
        el.style.setProperty('--sy', '0');
        el.style.setProperty('--mx', '0');
        el.style.setProperty('--my', '0');
      }
      document.documentElement.style.setProperty('--mx', '0');
      document.documentElement.style.setProperty('--my', '0');
      const onScroll = () => updateProgress(window.scrollY);
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const onMove = (e: MouseEvent) => {
      m.tmx = e.clientX / window.innerWidth - 0.5;
      m.tmy = e.clientY / window.innerHeight - 0.5;
    };
    if (!isTouch) window.addEventListener('mousemove', onMove, { passive: true });

    let raf = 0;
    let lastT = performance.now();
    const loop = () => {
      const frameNow = performance.now();
      const dt = Math.min(0.1, (frameNow - lastT) / 1000);
      lastT = frameNow;
      if (isTouch) {
        m.tmx = Math.sin(frameNow / 5200) * 0.22;
        m.tmy = 0;
      }
      const target = window.scrollY;
      const kSy = 1 - Math.exp(-dt * 8);
      m.sy += (target - m.sy) * kSy;
      if (Math.abs(target - m.sy) < 0.5) m.sy = target;
      const kM = 1 - Math.exp(-dt * 10);
      m.mx += (m.tmx - m.mx) * kM;
      m.my += (m.tmy - m.my) * kM;

      const el = systemRef.current;
      if (el) {
        el.style.setProperty('--sy', m.sy.toFixed(2));
        el.style.setProperty('--mx', m.mx.toFixed(4));
        el.style.setProperty('--my', m.my.toFixed(4));
      }
      // Expose mouse CSS vars on the root so every portrait can read them
      // without React props (compositor-only, no re-render).
      document.documentElement.style.setProperty('--mx', m.mx.toFixed(4));
      document.documentElement.style.setProperty('--my', m.my.toFixed(4));

      const now = performance.now();
      const needsProgressUpdate = now - rafStateRef.current.lastProgressUpdate > PROGRESS_UPDATE_MS;
      const isTraveling = document.documentElement.classList.contains('page-traveling');
      if (!isTraveling && needsProgressUpdate) {
        updateProgress(window.scrollY);
        rafStateRef.current.lastProgressUpdate = now;
      }

      // Não acumula frames enquanto a tab está escondida: o browser até
      // estrangula rAF, mas manter o loop ativo consumia CPU à mesma.
      raf = document.hidden ? 0 : requestAnimationFrame(loop);
    };
    raf = document.hidden ? 0 : requestAnimationFrame(loop);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      if (!isTouch) window.removeEventListener('mousemove', onMove);
    };
  }, [prefersReducedMotion, isTouch, updateProgress]);

  // Arrow keys move one "page" at a time across every layer: hero, the eight
  // philosopher sections, and the reflection blocks after them. Right opens
  // the current philosopher's constellation; Left closes it (or, with no
  // constellation open, walks one page back).
  useEffect(() => {
    const pageSelector = '.hero-section, .philosopher-section, .content-block';

    // Navegação por teclado entre páginas (hero, seções, blocos de reflexão).
    // Right abre constelação; Left fecha/volta; Cima/Baixo/PageUp/PageDown viajam.

    const isTyping = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
    };

    const topFor = (el: HTMLElement) => {
      const rectTop = el.getBoundingClientRect().top + window.scrollY;
      return el.offsetHeight < window.innerHeight
        ? Math.max(0, rectTop - (window.innerHeight - el.offsetHeight) / 2)
        : rectTop;
    };

    // Só as páginas com retrato têm constelação: as secções dos filósofos e o
    // bloco final do Einstein. Os blocos de reflexão (só texto) não têm acesso
    // a constelações. Usamos o centro do viewport — a mesma medida do rail —
    // para funcionar também quando a página é mais baixa que o ecrã e fica
    // centrada depois do travel.
    const constellationOwnerAtCenter = () => {
      const center = window.scrollY + window.innerHeight / 2;
      const page = Array.from(
        document.querySelectorAll<HTMLElement>('.philosopher-section, .final-block')
      ).find((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        return center >= top && center < top + el.offsetHeight;
      });
      if (!page) return null;
      const isEinstein = page.classList.contains('final-block');
      const name = isEinstein ? EINSTEIN_PROFILE.name : page.dataset.philosopher || '';
      if (PHILOSOPHER_CONSTELLATIONS[name] === undefined) return null;
      const portrait = page.querySelector<HTMLElement>(
        isEinstein ? '.final-portrait' : '.portrait-container'
      );
      return { name, portrait };
    };

    const closeConstellation = (returnFocus = true) => {
      if (returnScrollRef.current !== null) {
        window.scrollTo({ top: returnScrollRef.current, behavior: 'auto' });
        returnScrollRef.current = null;
      }
      const focusTarget = returnFocus ? lastFocusRef.current : null;
      lastFocusRef.current = null;
      setOpenConstellation(null);
      if (focusTarget && document.body.contains(focusTarget)) {
        // O focus trap da constelação ainda está ativo neste tick e rouba o
        // foco de volta para o painel (mesmo depois de fechado). Devolver o
        // foco no frame seguinte, quando o efeito já foi limpo.
        requestAnimationFrame(() => {
          if (document.body.contains(focusTarget)) {
            focusTarget.focus({ preventScroll: true });
          }
        });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', 'Escape'].includes(e.key)) return;
      if (isTyping(e.target)) return;

      // Escape fecha a constelação aberta e devolve o foco ao retrato.
      if (e.key === 'Escape' && openConstellation !== null) {
        e.preventDefault();
        closeConstellation(true);
        return;
      }

      // Left arrow fecha a constelação; com nenhuma aberta, recua uma página.
      if (e.key === 'ArrowLeft' && openConstellation !== null) {
        e.preventDefault();
        closeConstellation(true);
        return;
      }

      // Enquanto a constelação está aberta, nenhuma outra tecla a troca.
      // Antes a seta direita chegava aqui e, conforme o scroll, substituía a
      // constelação aberta por outra: no bloco final, a Ursa Menor do Einstein
      // era trocada pela Pégaso do Kierkegaard (o filósofo mais próximo).
      if (openConstellation !== null) return;

      // Right arrow opens the constellation of the page actually on screen.
      // Só as secções de filósofos e o bloco final do Einstein têm constelação;
      // os blocos de reflexão (só texto) não abrem nada.
      if (e.key === 'ArrowRight') {
        const owner = constellationOwnerAtCenter();
        if (!owner) return;
        e.preventDefault();
        returnScrollRef.current = window.scrollY;
        // Guarda o retrato da página para devolver o foco ao fechar.
        if (owner.portrait) lastFocusRef.current = owner.portrait;
        // View Transitions: retrato expande-se para a constelação.
        if (document.startViewTransition && !prefersReducedMotion) {
          document.startViewTransition(() => {
            setOpenConstellation(owner.name);
          });
        } else {
          setOpenConstellation(owner.name);
        }
        return;
      }

      // One page per animation: while a travel is running, ignore further
      // navigation keys. Pressing arrows rapidly used to start overlapping
      // rAF loops (both writing scrollY) and advance the page index several
      // times, which made the landing jump around. Escape / opening and
      // closing the constellation stay responsive — only page travel is
      // locked. Manual scroll (wheel/touch) calls cancelTravel(), so the
      // lock is released immediately when the user takes back control.
      if (travelRafRef.current !== 0) return;

      const stops = Array.from(document.querySelectorAll<HTMLElement>(pageSelector));
      if (stops.length === 0) return;

      const backwardKeys = ['ArrowUp', 'PageUp', 'ArrowLeft'];
      const forward = !backwardKeys.includes(e.key);
      let current = pageIndexRef.current;
      if (current === null || current >= stops.length) {
        const center = window.scrollY + window.innerHeight / 2;
        current = stops.findIndex((el) => {
          const top = el.getBoundingClientRect().top + window.scrollY;
          return center >= top && center < top + el.offsetHeight;
        });
        if (current < 0) {
          current = stops.reduce(
            (best, el, idx) => el.getBoundingClientRect().top + window.scrollY <= window.scrollY + 4 ? idx : best,
            -1
          );
        }
      }

      // Already at the last page: nothing further forward.
      if (forward && current >= stops.length - 1) return;

      // At the hero, Up/Left have nowhere to go: stay put instead of jumping down.
      if (current < 0 && !forward) return;

      const next = Math.min(stops.length - 1, Math.max(0, current + (forward ? 1 : -1)));
      pageIndexRef.current = next;
      const el = stops[next];

      const rectTop = el.getBoundingClientRect().top + window.scrollY;
      const top = el.offsetHeight < window.innerHeight
        ? Math.max(0, rectTop - (window.innerHeight - el.offsetHeight) / 2)
        : rectTop;

      e.preventDefault();
      if (next === current) return;
      travelTo(top);
    };

    // Manual scrolling takes control back from the arrow-key page index.
    const onManualScroll = () => {
      // O scroll real já está onde o travel o deixou: basta parar o tween.
      cancelTravel();
      pageIndexRef.current = null;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onManualScroll, { passive: true });
    window.addEventListener('touchstart', onManualScroll, { passive: true });
    return () => {
      cancelTravel();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onManualScroll);
      window.removeEventListener('touchstart', onManualScroll);
    };
  }, [prefersReducedMotion, updateProgress, openConstellation, travelTo, cancelTravel]);

  const renderLayer = useCallback(
    (config: { depth: number }) =>
      config.depth === 2 || config.depth === 4 ? (
        <FloatingElements depth={config.depth} prefersReducedMotion={prefersReducedMotion} />
      ) : null,
    [prefersReducedMotion]
  );

  const openEinsteinConstellation = () => {
    if (openConstellation !== null) return;
    returnScrollRef.current = window.scrollY;
    lastFocusRef.current = document.querySelector<HTMLElement>('.final-portrait');
    if (document.startViewTransition && !prefersReducedMotion) {
      document.startViewTransition(() => setOpenConstellation(EINSTEIN_PROFILE.name));
    } else {
      setOpenConstellation(EINSTEIN_PROFILE.name);
    }
  };

  return (
    <div className="philosophical-landing">
      {/* Mist veil that breathes during arrow-key travel */}
      <div className="travel-veil" aria-hidden="true" />

      {/* Ambient dust field behind everything */}
      <AtmosphereCanvas prefersReducedMotion={prefersReducedMotion} />

      {/* Parallax System - 8 depth layers, motion via CSS vars + rAF lerp */}
      <ParallaxSystem
        prefersReducedMotion={prefersReducedMotion}
        isTouch={isTouch}
        systemRef={systemRef}
        renderLayer={renderLayer}
      />

      <main className="content-wrapper" style={{ position: 'relative', zIndex: 10 }}>
        {/* Hero Section */}
        <header className="hero-section" role="banner" style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: '0 clamp(24px, 5vw, 72px)',
          position: 'relative',
        }}>
          <InstructionsButton />

          <div className="hero-badge" style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(11px, 2vw, 13px)',
            textTransform: 'uppercase',
            letterSpacing: '0.3em',
            color: 'var(--accent-violet)',
            marginBottom: '24px',
            opacity: 0,
            animation: prefersReducedMotion ? 'none' : 'heroWhisper 1.35s cubic-bezier(0.22, 1, 0.36, 1) 0.2s forwards',
          }}>
            EXPERIÊNCIA FILOSÓFICA
          </div>

          <h1 className="hero-title" style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(48px, 10vw, 120px)',
            fontWeight: 300,
            lineHeight: 1.05,
            color: 'var(--text-primary)',
            marginBottom: '24px',
            letterSpacing: '-0.02em',
            opacity: 0,
            animation: prefersReducedMotion ? 'none' : 'heroReveal 1.8s cubic-bezier(0.22, 1, 0.36, 1) 0.4s forwards',
          }}>
            Entre o Ser<br />
            <span style={{ color: 'var(--accent-gold)' }}>e o Parecer</span>
          </h1>

          <p className="hero-subtitle" style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'clamp(18px, 3vw, 24px)',
            fontWeight: 300,
            lineHeight: 1.6,
            color: 'var(--text-muted)',
            maxWidth: '600px',
            marginBottom: '48px',
            opacity: 0,
            animation: prefersReducedMotion ? 'none' : 'heroCopy 1.2s cubic-bezier(0.22, 1, 0.36, 1) 0.9s forwards',
          }}>
            Uma jornada surreal através das camadas da consciência.
            Cada passo revela uma aparição — filósofos emergindo das profundezas
            para confrontar-te com o que pensas saber.
          </p>

          <button
            type="button"
            className="fullscreen-hint"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Sair do ecrã inteiro' : 'Entrar em ecrã inteiro'}
          >
            {isFullscreen
              ? '⛶ sair do ecrã inteiro (Esc / F11)'
              : '⛶ usar ecrã inteiro (ou F11)'}
          </button>

          <div className="scroll-indicator" aria-hidden="true" style={{
            position: 'absolute',
            bottom: 'clamp(32px, 5vh, 48px)',
            left: 'clamp(24px, 5vw, 72px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: '12px',
            opacity: 0,
            animation: prefersReducedMotion ? 'none' : 'heroPrompt 1.1s cubic-bezier(0.22, 1, 0.36, 1) 1.2s forwards',
          }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              color: 'var(--text-muted)',
            }}>
              ↓ ↑ páginas · → constelação
            </span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{
              width: '28px',
              height: '28px',
              color: 'var(--accent-gold)',
              animation: prefersReducedMotion ? 'none' : 'bounce 2s ease-in-out infinite',
            }}>
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </div>
        </header>

        {/* Philosopher Emergence Sections */}
        {philosophersData.map((philosopher) => (
          <PhilosopherSection
            key={philosopher.name}
            philosopher={philosopher}
            scrollProgress={philosopherProgress[philosopher.name] || 0}
            prefersReducedMotion={prefersReducedMotion}
            isTouch={isTouch}
          />
        ))}

        {/* Philosophical Reflections - Between sections */}
        <SectionDivider />

        <ContentBlock>
          <Fragment>
            A <PhilosophicalFragment>percepção</PhilosophicalFragment> é seletiva.
            Olhamos para o centro e as bordas desfocam-se.
            Fixamos o primeiro plano e o fundo torna-se atmosfera.
            Esta página convida-o a notar o que está nas margens —
            as formas geométricas que flutuam, as linhas que derivam,
            as manchas orgânicas que pulsam.
          </Fragment>
          <Fragment>
            No <PhilosophicalFragment>silêncio entre os movimentos</PhilosophicalFragment>,
            há espaço para a contemplação.
            A paralaxe cria intervalos, pausas visuais onde o significado
            pode emergir sem ser forçado.
          </Fragment>
        </ContentBlock>

        <SectionDivider />

        <ContentBlock>
          <Fragment>
            As <PhilosophicalFragment>cores</PhilosophicalFragment> desta página não são acidentais.
            O dourado da sabedoria antiga. O turquesa da clareza moderna.
            O violeta do mistério insondável. O rosa da compaixão humana.
            Juntas, formam a paleta do pensamento que não se contenta com respostas fáceis.
          </Fragment>
          <Fragment>
            Quando o <PhilosophicalFragment>modo de movimento reduzido</PhilosophicalFragment> está ativo,
            a dança para. As camadas fixam-se. O movimento cessa.
            Mas o conteúdo permanece — porque a filosofia não depende do movimento,
            apenas da atenção.
          </Fragment>
        </ContentBlock>

        <SectionDivider />

        <ContentBlock className="final-block">
          <button
            type="button"
            className="final-portrait"
            aria-label="Abrir a constelação de Albert Einstein"
            onClick={openEinsteinConstellation}
          >
            <Image
              src="/ENTRE-O-SER-O-PARECER/filosofos/einstein.jpg"
              alt=""
              width={180}
              height={180}
              sizes="180px"
              quality={75}
              decoding="async"
            />
          </button>
          <Quote
            text="A imaginação é mais importante que o conhecimento."
            author="Albert Einstein"
          />
          <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            Obrigado por caminhar connosco através das camadas.
          </p>
          <p style={{ textAlign: 'center', marginTop: '1rem', fontFamily: 'var(--font-mono)', fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', opacity: 0.6 }}>
            Clica no retrato para ver a constelação
          </p>
        </ContentBlock>

        {/* Menções honrosas — três citações por página, no estilo do bloco final */}
        <HonorableMentions mentions={HONORABLE_MENTIONS} />

        {/* Footer */}
        <footer style={{
          padding: 'clamp(48px, 8vh, 80px) clamp(24px, 5vw, 72px)',
          textAlign: 'center',
          borderTop: '1px solid var(--glass-border)',
          marginTop: 'clamp(48px, 8vh, 80px)',
        }}>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(12px, 1.8vw, 14px)',
            color: 'var(--text-muted)',
            marginBottom: '8px',
          }}>
            Entre o Ser e o Parecer — 2026
          </p>
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'clamp(14px, 2vw, 16px)',
            color: 'var(--text-muted)',
            opacity: 0.6,
          }}>
            Uma experiência de paralaxe filosófica
          </p>
        </footer>
      </main>

      {/* Constellation panels live outside .content-wrapper so position:fixed
          stays anchored to the viewport while the content recedes. */}
      {philosophersData
        .filter((philosopher) => PHILOSOPHER_CONSTELLATIONS[philosopher.name] !== undefined)
        .map((philosopher) => (
          <ConstellationPage
            key={`constelacao-${philosopher.name}`}
            philosopher={philosopher}
            isOpen={openConstellation === philosopher.name}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      <ConstellationPage
        philosopher={EINSTEIN_PROFILE}
        isOpen={openConstellation === EINSTEIN_PROFILE.name}
        prefersReducedMotion={prefersReducedMotion}
      />
      <FpsMeter />
      <PerformanceGuard />
      <MusicPlayer />

      {/* Rail de navegação visível: contador de capítulo + dots clicáveis. */}
      <nav
        ref={navRef}
        className="chapter-nav"
        aria-label="Navegação por capítulos"
        onPointerEnter={showNav}
        onPointerLeave={() => scheduleHideNav(1200)}
      >
        <span className="chapter-counter">
          {String(navIndexRef.current + 1).padStart(2, '0')} / {String(navTotal).padStart(2, '0')}
        </span>
        <div className="chapter-dots" ref={chapterDotsRef}>
          <span className="chapter-dot-indicator" aria-hidden="true" />
          {Array.from({ length: navTotal }, (_, i) => (
            <button
              key={i}
              className={`chapter-dot ${navIndexRef.current === i ? 'is-active' : ''}`}
              aria-label={`Página ${i + 1} de ${navTotal}`}
              aria-current={navIndexRef.current === i ? 'true' : undefined}
              onClick={() => {
                const stop = navStopsRef.current[i];
                if (stop) {
                  navIndexRef.current = i;
                  pageIndexRef.current = i;
                  updateNavDotsUI(navTotalRef.current, i);
                  travelTo(stop.top);
                }
              }}
            />
          ))}
        </div>
      </nav>
    </div>
  );
};