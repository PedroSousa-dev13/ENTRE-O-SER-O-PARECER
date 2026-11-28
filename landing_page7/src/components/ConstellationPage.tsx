'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CONSTELLATIONS, PHILOSOPHER_CONSTELLATIONS } from './AtmosphereCanvas';

interface ConstellationPageProps {
  philosopher: {
    name: string;
    quote: string;
    birthDeath: string;
    label: string;
    color: string;
    school?: string;
    position?: 'left' | 'center' | 'right';
  };
  isOpen: boolean;
  prefersReducedMotion: boolean;
}

export const constellationSlug = (name: string) =>
  name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-');

const makeRandom = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

interface ConstellationMeaning {
  motif: string;
  description: string;
}

// What each figure can mean, beyond its astronomical coordinates. One reading
// per philosopher's constellation, written to sit beside the drawing.
const CONSTELLATION_MEANINGS: Record<string, ConstellationMeaning> = {
  'Ursa Maior': {
    motif: 'A Orientação',
    description:
      'Gerações de viajantes encontraram no céu a mesma figura: uma colher de sete estrelas inclinada sobre o polo. A Ursa Maior não indica um destino; oferece uma direção. Ensina que orientar-se é aceitar uma medida exterior ao desejo — a ordem que Platão procurava para além das sombras da caverna. As suas linhas não conduzem a lugar nenhum, mas tornam possível todo o caminho.',
  },
  Orion: {
    motif: 'A Ordem',
    description:
      'Orion é a figura mais reconhecível do céu e, por isso, a mais humana: um caçador feito de distâncias. O cinto de três estrelas funciona como uma régua lançada sobre o invisível; os ombros e os pés lembram que até o cosmos precisa de extremos para ser pensado. Aristóteles veria aqui a prova de que o mundo sensível não é caos: há causas, hierarquias e um lugar para cada coisa. O espanto começa quando se descobre que essa ordem também nos inclui.',
  },
  Cassiopeia: {
    motif: 'A Dúvida',
    description:
      'Nenhuma constelação muda tanto de forma conforme o lado do céu: trono, W, M, coroa partida. Cassiopeia foi condenada a girar para sempre em torno do polo, sem repouso, por ter preferido a aparência à verdade. A sua instabilidade é uma escola de dúvida. Descartes reconheceria o movimento: tudo o que os sentidos oferecem pode ser invertido; só resta o pensamento que, ao duvidar, se descobre a si mesmo. A figura não nos diz o que é verdadeiro — obriga-nos a perguntar.',
  },
  Cisne: {
    motif: 'A Necessidade',
    description:
      'O Cisne atravessa a Via Láctea com as asas abertas, indiferente à admiração que provoca. Não escolheu a rota, não pediu a luz; simplesmente segue a inclinação do céu. Espinosa chamaria a isto liberdade: não a ausência de causas, mas o conhecimento do encadeamento que nos constitui. Seguir o pescoço do cisne até Deneb é compreender que cada coisa é necessária — e que a serenidade nasce quando deixamos de exigir que o real fosse diferente.',
  },
  Lira: {
    motif: 'O Costume',
    description:
      'A Lira tem cordas de luz e nenhuma mão que as toque. Vega brilha sobre um instrumento vazio, como se a música tivesse sobrevivido ao músico. É a imagem da mente segundo Hume: um feixe de percepções que o hábito faz soar como melodia. Não há um eu escondido atrás das cordas, apenas a vibração e a expectativa de que a nota seguinte se siga à anterior. A harmonia existe, mas como costume — e talvez baste.',
  },
  Leão: {
    motif: 'A Afirmação',
    description:
      'O Leão ergue-se no céu de primavera com uma foice de estrelas por juba. Regulus, o pequeno rei, arde no seu coração: não um trono sobre os outros, mas a coragem de querer o que retorna. Nietzsche viu nesta figura a metamorfose do espírito que conquista a liberdade e diz sim ao destino. Rugir não é vencer o abismo; é aceitar habitá-lo sem lhe pedir sentido. A constelação brilha como uma afirmação sem desculpa.',
  },
  Escorpião: {
    motif: 'A Ambiguidade',
    description:
      'O Escorpião curva a cauda sobre o horizonte austral, e o seu coração vermelho — Antares — pulsa como uma ferida que não se fecha. A figura fere e protege-se; envenena e sobrevive. Beauvoir reconheceria aqui a ambiguidade da condição humana: somos corpo e liberdade, situação e projeto, aquilo que nos é dado e aquilo que fazemos disso. Nenhuma existência é pura; toda a liberdade se conquista contra alguma coisa. Até no céu, a beleza tem veneno.',
  },
  Gémeos: {
    motif: 'O Silêncio',
    description:
      'Gémeos são dois e, no entanto, uma só figura. Castor e Pollux partilham o mito e separam-se no destino: um desce à morte, o outro permanece na luz. Entre eles não há uma ponte, apenas o espaço que os olha. Wittgenstein chamaria a isso o limite da linguagem: o que se pode dizer desenha-se nas palavras, mas o que se mostra permanece no silêncio que as separa. Duas colunas de luz: a filosofia começa quando aceitamos habitá-las.',
  },
  Pégaso: {
    motif: 'O Salto',
    description:
      'Pégaso nasce do sangue de Medusa e não caminha: levanta-se de uma vez, já inteiro, na direção do céu. O seu grande quadrado de estrelas é uma sala sem porta — não se entra por degraus, entra-se de um salto. Kierkegaard reconheceria aqui o movimento que a razão não sabe dar: a fé não é o último passo do raciocínio, é um risco que se dá com a pessoa inteira. A verdade é subjetividade porque não pode ser depositada num conceito alheio; tem de ser vivida por quem salta. Não é a coragem de quem não tem medo — é a coragem de quem salta sem ver o chão do outro lado.',
  },
  Águia: {
    motif: 'A Serenidade',
    description:
      'Altair atravessa o céu de verão com o voo de uma águia — a mesma ave que os legionários levavam nas insígnias e que Marco Aurélio carregou até ao trono. A águia não vence o vento: inclina-se contra ele e sobe. Era assim que ele entendia o poder, não como domínio sobre os outros, mas como o trabalho silencioso de governar o próprio juízo. Tarazed e Alshain acompanham-na sem jamais a escolherem: o dever não pede companhia nem aplauso. O obstáculo não se retira do caminho; torna-se o caminho quando se aprende a voar com ele.',
  },
  'Coroa Boreal': {
    motif: 'A Lei',
    description:
      'A coroa que os deuses deram a Ariadne nunca se fecha: sete estrelas desenham um arco que promete um todo sem o concluir. Alphecca, a mais brilhante, não reina sobre as outras — é apenas a que melhor guarda a forma partilhada. Kant reconheceria aqui a arquitetura da razão: não uma coroa recebida do céu, mas uma ordem que o entendimento dá a si mesmo. Olhar para cima não dita deveres; a lei moral dentro de nós é que torna legível a regularidade de fora. A dignidade não habita o centro da figura — habita a disciplina de continuar a traçá-la.',
  },
  'Ursa Menor': {
    motif: 'O Observador',
    description:
      'Polaris parece imóvel enquanto todo o céu gira à sua volta — mas não é o centro do mundo, é apenas o ponto que o nosso olhar escolheu como eixo. Einstein desconfiou de todas as imobilidades: não há repouso absoluto, nem um lugar de onde se veja o universo "como ele é". Kochab e Pherkad, as guardiãs da ursa, descrevem com ela a mesma rotação que qualquer outro observador poderia chamar de centro. O tempo não corre igual para todos os relógios; a simultaneidade é uma convenção partilhada. O que esta constelação desenha não é o mapa do céu — é a assinatura de quem olha.',
  },
};

export const ConstellationPage: React.FC<ConstellationPageProps> = ({ philosopher, isOpen, prefersReducedMotion }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 0, y: 0, inside: false });
  const [isTouch, setIsTouch] = useState(false);
  const index = PHILOSOPHER_CONSTELLATIONS[philosopher.name] ?? 0;
  const constellation = CONSTELLATIONS[index];
  const meaning = CONSTELLATION_MEANINGS[constellation.name] ?? {
    motif: constellation.name,
    description: '',
  };
  const titleId = `constelacao-${constellationSlug(philosopher.name)}-titulo`;

  // O desenho progressivo é calculado dentro do próprio loop do canvas.
  // Um estado React actualizado a cada frame obrigava a re-renderizar o
  // painel inteiro 60 vezes por segundo durante a abertura.

  // Detect touch capability
  useEffect(() => {
    const touchQuery = window.matchMedia('(hover: none), (pointer: coarse)');
    setIsTouch(touchQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsTouch(e.matches);
    touchQuery.addEventListener('change', handler);
    return () => touchQuery.removeEventListener('change', handler);
  }, []);

  // Reopening should always start at the top of the reading column.
  useEffect(() => {
    if (isOpen) sectionRef.current?.scrollTo(0, 0);
  }, [isOpen]);

  // Focus trap: while the constellation is open, keyboard focus never leaves
  // the panel. The canvas (tabIndex 0) and the back button are the focusable
  // targets; tabbing past the last element wraps back to the first.
  useEffect(() => {
    if (!isOpen || !sectionRef.current) return;
    const section = sectionRef.current;
    const focusables = Array.from(
      section.querySelectorAll<HTMLElement>('[tabindex], a, button, [role="button"], input, select, textarea')
    ).filter((el) => el.tabIndex >= 0 && !el.hasAttribute('aria-hidden'));
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    const onFocusCapture = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (!section.contains(target)) {
        e.preventDefault();
        (first ?? section).focus({ preventScroll: true });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      if (focusables.length === 0) return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    // Put focus on the canvas when the panel opens.
    first?.focus({ preventScroll: true });

    document.addEventListener('focus', onFocusCapture, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('focus', onFocusCapture, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const safeMode = document.documentElement.dataset.perfRecovery === '1';
    const rnd = makeRandom(900 + index * 37);

    // Only the labelled stars form the figure on this page. The anonymous
    // companions were texture for the background sky and read as loose
    // extra vertices here.
    const principalIndexes = constellation.stars.flatMap((star, i) => (star.name ? [i] : []));
    const points = principalIndexes.map((starIndex, i) => {
      const star = constellation.stars[starIndex];
      return {
        x: star.x,
        y: star.y,
        z: (i % 3 - 1) * 0.26 + (rnd() - 0.5) * 0.12,
        mag: star.mag,
        name: star.name,
      };
    });
    const principalEdges = constellation.edges
      .map(([a, b]) => [principalIndexes.indexOf(a), principalIndexes.indexOf(b)] as [number, number])
      .filter(([a, b]) => a >= 0 && b >= 0);

    // Near dust: a foreground layer that makes the constellation sit inside
    // the same sky as the philosopher pages, not on top of a separate screen.
    const motes = Array.from({ length: 130 }, () => ({
      nx: rnd() * 2 - 1,
      ny: rnd() * 2 - 1,
      z: 0.15 + rnd() * 0.85,
      r: 0.35 + rnd() * 1.15,
      a: 0.16 + rnd() * 0.4,
      phase: rnd() * Math.PI * 2,
      color: ['250, 246, 240', '212, 165, 116', '168, 85, 247', '78, 205, 196'][
        Math.floor(rnd() * 4)
      ],
    }));

    // Slow coloured clouds echo the nebulae drifting behind the philosopher pages.
    const clouds = [
      { nx: -0.34, ny: 0.18, r: 0.58, color: constellation.color, a: 0.055, speed: 0.07 },
      { nx: 0.38, ny: -0.22, r: 0.5, color: '212, 165, 116', a: 0.035, speed: 0.05 },
      { nx: 0.22, ny: 0.42, r: 0.44, color: '168, 85, 247', a: 0.03, speed: 0.06 },
    ];

    let W = 0;
    let H = 0;
    let raf = 0;
    let framePending = false;
    let lastDrawAt = 0;
    // The pointer drives the three-dimensional tilt. The drawn tilt eases
    // towards the target so entering and leaving the canvas feel gentle:
    // moving on picks the tilt up over a fraction of a second, and removing
    // the pointer lets it settle back to the quiet idle rotation instead of
    // snapping to normal.
    let smoothedAy = 0;
    let smoothedAx = 0;
    let lastTiltAt = 0;
    const start = performance.now();

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = cv.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      cv.width = Math.max(1, Math.round(W * dpr));
      cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: MouseEvent) => {
      // The canvas is now one column of the page, not the whole viewport, so
      // pointer coordinates must be relative to its own box.
      const rect = cv.getBoundingClientRect();
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, inside: true };
      // If the animation frame is being throttled, redraw right away so the
      // branch under the pointer lights without waiting for the next tick.
      if (!reduced && performance.now() - lastDrawAt > 50) {
        draw(performance.now());
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      const rect = cv.getBoundingClientRect();
      const touch = e.touches[0];
      if (!touch) return;
      mouse.current = { x: touch.clientX - rect.left, y: touch.clientY - rect.top, inside: true };
      if (!reduced && performance.now() - lastDrawAt > 50) {
        draw(performance.now());
      }
      e.preventDefault();
    };
    const onTouchStart = (e: TouchEvent) => {
      const rect = cv.getBoundingClientRect();
      const touch = e.touches[0];
      if (!touch) return;
      mouse.current = { x: touch.clientX - rect.left, y: touch.clientY - rect.top, inside: true };
      draw(performance.now());
      e.preventDefault();
    };
    const onTouchEnd = () => {
      mouse.current.inside = false;
      if (!reduced && performance.now() - lastDrawAt > 50) {
        draw(performance.now());
      }
    };
    const onLeave = () => {
      mouse.current.inside = false;
      if (!reduced && performance.now() - lastDrawAt > 50) {
        draw(performance.now());
      }
    };

    const project = (
      p: { x: number; y: number; z: number },
      ay: number,
      ax: number,
      cx: number,
      cy: number,
      focal: number
    ) => {
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y1 = p.y * cosX - z1 * sinX;
      const z2 = p.y * sinX + z1 * cosX;
      const f = focal / (focal - z2);
      return { x: cx + x1 * f, y: cy + y1 * f, z: z2, f };
    };

    const distanceToSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
      return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
    };

    const pointOnSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy;
      const t = len2 === 0 ? 0 : clamp(((px - x1) * dx + (py - y1) * dy) / len2, 0, 1);
      return { x: x1 + t * dx, y: y1 + t * dy };
    };

    const draw = (now: number) => {
      lastDrawAt = now;
      const t = (now - start) / 1000;
      const reveal = reduced ? 1 : clamp(t / 0.85, 0, 1);
      const rv = reveal * reveal * (3 - 2 * reveal);
      // 700 ms line-drawing, derived from the same clock as the canvas so no
      // React state update is needed per frame.
      const revealProgress = reduced ? 1 : clamp(t / 0.7, 0, 1);

      // The background of a constellation page is the fixed atmosphere
      // canvas rendered by PhilosophicalLanding (dynamic stars/nebulae). The
      // figure itself is pointer-independent too: the pointer only lights the
      // individual lines under it (see drawEdges).
      const m = mouse.current;
      const mx = m.inside ? m.x / cv.width - 0.5 : 0;
      const my = m.inside ? m.y / cv.height - 0.5 : 0;
      // Ease-out of ~0.3s: modest amplitude, gentle entry, gentle return.
      const tiltK = clamp((now - lastTiltAt) / 300, 0.06, 1);
      lastTiltAt = now;
      const targetAy = mx * 0.12 + (reduced ? 0 : Math.sin(t * 0.18) * 0.015);
      const targetAx = -my * 0.09 + (reduced ? 0 : Math.cos(t * 0.14) * 0.011);
      smoothedAy += (targetAy - smoothedAy) * tiltK;
      smoothedAx += (targetAx - smoothedAx) * tiltK;
      const ay = smoothedAy;
      const ax = smoothedAx;

      // Fit every figure to the screen with the same breathing room, centred
      // on its own bounding box rather than on the raw coordinate origin.
      const xs = points.map((p) => p.x);
      const ys = points.map((p) => p.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      const spanX = Math.max(0.001, maxX - minX);
      const spanY = Math.max(0.001, maxY - minY);
      const fit = Math.min((W * 0.74) / spanX, (H * 0.74) / spanY);
      const zScale = fit * 0.35;
      const focal = fit * 2.6;
      const cx = W / 2;
      const cy = H / 2;

      ctx.clearRect(0, 0, W, H);

      // ---- coloured depth clouds, same language as the site's nebulae ----
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const c of clouds) {
        const x = cx + c.nx * W + Math.sin(t * c.speed + c.ny * 8) * 26;
        const y = cy + c.ny * H + Math.cos(t * c.speed * 0.8 + c.nx * 9) * 22;
        const r = c.r * Math.max(W, H) * 0.6;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${c.color}, ${(c.a * rv).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${c.color}, ${(c.a * 0.35 * rv).toFixed(3)})`);
        g.addColorStop(1, `rgba(${c.color}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.restore();

      // ---- near dust: small twinkling specks on the foreground layer ----
      for (const mote of (safeMode ? motes.slice(0, 50) : motes)) {
        const px = cx + mote.nx * W * 0.55 * (0.82 + mote.z * 0.3);
        const py = cy + mote.ny * H * 0.55 * (0.82 + mote.z * 0.3);
        const twinkle = reduced ? 0.75 : 0.55 + 0.45 * Math.sin(t * 0.9 + mote.phase);
        ctx.fillStyle = `rgba(${mote.color}, ${(mote.a * twinkle * rv).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, mote.r * (0.7 + mote.z * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }

      // ---- project the constellation into the same space ----
      const projected = points.map((p) =>
        project(
          { x: (p.x - midX) * fit, y: (p.y - midY) * fit, z: p.z * zScale },
          ay,
          ax,
          cx,
          cy,
          focal
        )
      );

      // Soft halo around the figure so it breathes inside the star field.
      const centroid = projected.reduce(
        (acc, p) => ({ x: acc.x + p.x / projected.length, y: acc.y + p.y / projected.length }),
        { x: 0, y: 0 }
      );
      const haloR = fit * 0.95;
      const halo = ctx.createRadialGradient(centroid.x, centroid.y, 0, centroid.x, centroid.y, haloR);
      halo.addColorStop(0, `rgba(${constellation.color}, ${(0.075 * rv).toFixed(3)})`);
      halo.addColorStop(0.5, `rgba(${constellation.color}, ${(0.026 * rv).toFixed(3)})`);
      halo.addColorStop(1, `rgba(${constellation.color}, 0)`);
      ctx.fillStyle = halo;
      ctx.fillRect(centroid.x - haloR, centroid.y - haloR, haloR * 2, haloR * 2);

      // ---- individual line interaction ----
      let hovering = false;
      const hoveredStars = new Set<number>();
      // Generous enough to catch a thin branch without hunting for the exact
      // pixel, but still local: only the branch under the pointer responds.
      const hitRadius = clamp(Math.min(W, H) * 0.042, 20, 30);
      // When the pointer crosses a line, a travelling light pulses along the
      // line from the entry point out to each vertex: the highlight happens
      // through the motion, not as an instant switch.
      const TRAIL_DURATION = 0.9;
      const trails = new Map<string, { start: number; lastSeen: number }>();

      const drawPulse = (from: { x: number; y: number }, to: { x: number; y: number }, p: number) => {
        const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
        const amount = clamp(p, 0, 1) * Math.min(26, len);
        const px = from.x + ((to.x - from.x) / len) * amount;
        const py = from.y + ((to.y - from.y) / len) * amount;
        const alpha = clamp(1 - p, 0.4, 0.98);
        // A radial halo at the moving point so the light reads as a point of
        // glow rather than a thin ray, plus a faint beam from the entry.
        const g = ctx.createRadialGradient(px, py, 0, px, py, 9);
        g.addColorStop(0, `rgba(250, 246, 240, ${alpha})`);
        g.addColorStop(0.5, `rgba(250, 246, 240, ${alpha * 0.4})`);
        g.addColorStop(1, `rgba(250, 246, 240, 0)`);
        ctx.save();
        ctx.shadowBlur = 22;
        ctx.shadowColor = `rgba(250, 246, 240, ${alpha})`;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(250, 246, 240, ${alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.restore();
      };

      const drawEdges = (edges: Array<[number, number]>) => {
        edges.forEach(([a, b]) => {
          const p1 = projected[a];
          const p2 = projected[b];
          const d = mouse.current.inside
            ? distanceToSegment(mouse.current.x, mouse.current.y, p1.x, p1.y, p2.x, p2.y)
            : Infinity;
          const hovered = d < hitRadius;
          if (hovered) {
            hovering = true;
            hoveredStars.add(a);
            hoveredStars.add(b);
            // Continuous light: the pulse record starts at the first frame the
            // pointer is over the line and is drawn each frame until it moves off.
            const id = `${a}-${b}`;
            const rec = trails.get(id) ?? { start: now, lastSeen: now };
            rec.lastSeen = now;
            trails.set(id, rec);
          }

          const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
          // Desenho progressivo: as arestas são "desenhadas" à medida que
          // revealProgress avança de 0 para 1 ao abrir a constelação.
          const dashOffset = len * (1 - revealProgress);
          const alpha = (hovered ? 0.95 : 0.52) * rv * revealProgress;
          ctx.save();
          ctx.setLineDash([len, len]);
          ctx.lineDashOffset = dashOffset;
          ctx.strokeStyle = hovered
            ? 'rgba(250, 246, 240, 0.95)'
            : `rgba(212, 165, 116, ${alpha})`;
          ctx.lineWidth = hovered ? 2.4 : 1.15;
          ctx.shadowBlur = hovered ? 20 : 9;
          ctx.shadowColor = hovered ? 'rgba(250, 246, 240, 0.8)' : 'rgba(212, 165, 116, 0.4)';
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
          ctx.restore();
          ctx.setLineDash([]);

          if (hovered) {
            const rec = trails.get(`${a}-${b}`);
            if (rec) {
              const p = clamp((now - rec.start) / TRAIL_DURATION, 0, 1);
              const entry = pointOnSegment(mouse.current.x, mouse.current.y, p1.x, p1.y, p2.x, p2.y);
              drawPulse(entry, p2, p);
              drawPulse(entry, p1, p);
            }
          }
        });
      };

      // Drop the trails once the pointer has been away for a while.
      trails.forEach((rec, id) => {
        if (now - rec.lastSeen > 1.4) trails.delete(id);
      });

      drawEdges(principalEdges);

      // ---- stars, back to front ----
      const font = clamp(Math.round(Math.min(W, H) / 54), 11, 15);
      projected
        .map((p, i) => ({ p, i }))
        .sort((a, b) => a.p.z - b.p.z)
        .forEach(({ p, i }) => {
          const star = points[i];
          const isBright = star.mag < 2.3;
          const radius = clamp((5.7 - star.mag * 0.85) * p.f * (fit / 430), 1.6, 9);
          const hoveredStar = hoveredStars.has(i);

          if (hoveredStar) {
            ctx.strokeStyle = 'rgba(250, 246, 240, 0.55)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, radius + 8, 0, Math.PI * 2);
            ctx.stroke();
          }

          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 3.6);
          glow.addColorStop(0, `rgba(250, 246, 240, ${((isBright ? 0.92 : 0.6) * rv).toFixed(3)})`);
          glow.addColorStop(0.28, `rgba(${constellation.color}, ${(0.3 * rv).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${constellation.color}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 3.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isBright ? `rgba(250, 246, 240, ${rv})` : `rgba(${constellation.color}, ${rv})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();

          if (isBright) {
            const spike = radius * 2.4;
            ctx.strokeStyle = `rgba(250, 246, 240, ${(0.4 * rv).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x - spike, p.y);
            ctx.lineTo(p.x + spike, p.y);
            ctx.moveTo(p.x, p.y - spike);
            ctx.lineTo(p.x, p.y + spike);
            ctx.stroke();
          }

          if (star.name) {
            ctx.fillStyle = `rgba(250, 246, 240, ${(0.6 * rv).toFixed(3)})`;
            ctx.font = `${font}px "JetBrains Mono", ui-monospace, monospace`;
            ctx.fillText(star.name, p.x + 10, p.y + (i % 2 === 0 ? -font : font + 6));
          }
        });

      cv.style.cursor = hovering ? 'pointer' : 'default';
      if (!reduced && !framePending && performance.now() - lastDrawAt >= 16) {
        framePending = true;
        raf = requestAnimationFrame((next) => {
          framePending = false;
          draw(next);
        });
      }
    };

    resize();
    window.addEventListener('resize', resize);
    cv.addEventListener('mousemove', onMove);
    cv.addEventListener('mouseleave', onLeave);
    cv.addEventListener('touchmove', onTouchMove, { passive: false });
    cv.addEventListener('touchstart', onTouchStart, { passive: false });
    cv.addEventListener('touchend', onTouchEnd);
    // With reduced motion there is no animation loop, so redraw only when the
    // pointer or the viewport changes. This keeps line hover working.
    const redraw = () => {
      if (reduced) draw(performance.now());
    };
    window.addEventListener('resize', redraw);
    cv.addEventListener('mousemove', redraw);
    cv.addEventListener('touchmove', redraw, { passive: false });
    draw(performance.now());
    // Ensure the reveal animation completes and constellations are drawn
    // even when the pointer is not moving (no pointer events to trigger rAF).
    const revealRaf = requestAnimationFrame(() => {
      draw(performance.now());
      requestAnimationFrame(() => draw(start + 1000));
    });

    return () => {
      cancelAnimationFrame(revealRaf);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      cv.removeEventListener('mousemove', onMove);
      cv.removeEventListener('mouseleave', onLeave);
      cv.removeEventListener('touchmove', onTouchMove);
      cv.removeEventListener('touchstart', onTouchStart);
      cv.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('resize', redraw);
      cv.removeEventListener('mousemove', redraw);
      cv.removeEventListener('touchmove', redraw);
    };
  }, [isOpen, index, constellation]);

  return (
    <section
      ref={sectionRef}
      className={`constellation-page ${isOpen ? 'is-open' : ''}`}
      id={`constelacao-${constellationSlug(philosopher.name)}`}
      data-philosopher={philosopher.name}
      data-constelacao={constellation.name}
      data-position={philosopher.position ?? 'left'}
      aria-labelledby={titleId}
      aria-hidden={!isOpen}
      role={isOpen ? 'dialog' : undefined}
      aria-modal={isOpen}
      style={{
        ['--cc' as string]: constellation.color,
        viewTransitionName: isOpen && !prefersReducedMotion ? `constellation-${constellationSlug(philosopher.name)}` : 'none',
      }}
    >
      <div className="constellation-stage">
        <div className="constellation-visual">
          <canvas
          ref={canvasRef}
          className="constellation-canvas"
          aria-hidden="true"
          tabIndex={0}
          role="img"
          aria-label={`Constelação ${constellation.name}, ${meaning.motif}. ${meaning.description}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              // Focus the back button for keyboard users
              const backBtn = sectionRef.current?.querySelector('.constellation-back') as HTMLElement;
              backBtn?.focus();
            }
          }}
        />
        </div>

        <article className="constellation-panel">
          <span className="constellation-panel-label">Constelação</span>
          <h2 className="constellation-panel-name" id={titleId}>
            {constellation.name}
          </h2>
          <p className="constellation-panel-meta">
            <span>{philosopher.name}</span>
            <span className="constellation-dot" aria-hidden="true">
              •
            </span>
            <span>{philosopher.birthDeath}</span>
            {philosopher.school && (
              <>
                <span className="constellation-dot" aria-hidden="true">
                  •
                </span>
                <span>{philosopher.school}</span>
              </>
            )}
          </p>

          <h3 className="constellation-motif">{meaning.motif}</h3>
          <p className="constellation-description">{meaning.description}</p>

          <p className="constellation-hint" aria-hidden="true">
            {isTouch ? 'Toque nas linhas — cada uma acende' : 'Passa o cursor nas linhas — cada uma acende'}
          </p>

          <div className="constellation-back" tabIndex={0} role="button" onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); } }}>
            <span className="constellation-key">←</span>
            voltar
          </div>
        </article>
      </div>
    </section>
  );
};
