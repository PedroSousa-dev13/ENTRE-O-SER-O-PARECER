'use client';

import React, { useEffect, useRef } from 'react';

const STAR_COLORS = ['250, 246, 240', '212, 165, 116', '168, 85, 247', '78, 205, 196'];

interface Star {
  nx: number;
  ny: number;
  z: number;
  r: number;
  mag: number;
  freq: number;
  phase: number;
  color: string;
  sprite: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

interface SkyStar {
  x: number;
  y: number;
  mag: number;
  name?: string;
}

export interface Constellation {
  name: string;
  color: string;
  stars: SkyStar[];
  edges: Array<[number, number]>;
  faintEdges: Array<[number, number]>;
}

type RawStar = [number, number, number, string?];

const makeConstellation = (
  name: string,
  color: string,
  raw: RawStar[],
  edges: Array<[number, number]>,
  faintEdges: Array<[number, number]>
): Constellation => ({
  name,
  color,
  stars: raw.map(([x, y, mag, starName]) => ({ x, y, mag, name: starName })),
  edges,
  faintEdges,
});

// Stylized figures of real constellations: seven bright named stars plus five
// fainter companions each. Coordinates are artistic, not ephemeris-accurate.
export const CONSTELLATIONS: Constellation[] = [
  makeConstellation('Ursa Maior', '212, 165, 116', [
    [-0.45, -0.25, 1.8, 'Dubhe'], [-0.45, 0.15, 2.4, 'Merak'],
    [-0.1, 0.2, 2.4, 'Phecda'], [-0.1, -0.05, 3.3, 'Megrez'],
    [0.2, -0.1, 1.8, 'Alioth'], [0.45, -0.05, 2.2, 'Mizar'],
    [0.7, 0.1, 1.9, 'Alkaid'], [-0.52, -0.45, 3.8], [-0.32, -0.5, 4.0],
    [-0.2, -0.36, 4.2], [-0.05, -0.28, 3.9], [0.12, -0.36, 4.1],
  ], [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
    [[0, 7], [7, 8], [8, 9], [9, 10], [10, 4], [11, 4]]),

  makeConstellation('Orion', '168, 85, 247', [
    [-0.4, -0.5, 0.5, 'Betelgeuse'], [0.35, -0.45, 1.2, 'Bellatrix'],
    [-0.15, -0.05, 1.7, 'Alnitak'], [0, -0.02, 1.7, 'Alnilam'],
    [0.15, 0, 2.2, 'Mintaka'], [-0.3, 0.45, 1.8, 'Saiph'],
    [0.4, 0.5, 0.1, 'Rigel'], [0, -0.75, 3.4, 'Meissa'],
    [-0.3, -0.35, 3.5], [-0.2, -0.3, 3.7], [-0.1, -0.25, 3.6], [0.25, -0.35, 2.9],
  ], [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [7, 0], [7, 1]],
    [[8, 0], [9, 2], [10, 3], [11, 1], [7, 8], [7, 11]]),

  makeConstellation('Cassiopeia', '78, 205, 196', [
    [-0.6, -0.1, 2.3, 'Caph'], [-0.3, -0.35, 2.2, 'Schedar'],
    [0, -0.05, 2.1, 'Gamma Cas'], [0.3, -0.3, 2.7, 'Ruchbah'],
    [0.6, -0.05, 3.4, 'Segin'], [-0.15, 0.2, 3.6], [0.15, 0.2, 3.5],
    [-0.45, -0.25, 4.1], [-0.15, -0.45, 4.0], [0.15, -0.45, 4.2],
    [0.45, -0.35, 4.0], [0.7, -0.25, 4.3],
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [2, 6]],
    [[7, 0], [8, 1], [9, 2], [10, 3], [11, 4], [5, 6]]),

  makeConstellation('Cisne', '96, 165, 250', [
    [0, -0.6, 1.3, 'Deneb'], [0, -0.05, 2.2, 'Sadr'],
    [0, 0.6, 3.1, 'Albireo'], [-0.5, 0, 2.5, 'Gienah'],
    [0.45, 0.1, 2.9, 'Delta Cyg'], [-0.25, -0.3, 3.8], [0.25, 0.35, 3.9],
    [-0.3, -0.45, 4.2], [0.3, -0.25, 4.0], [-0.35, 0.35, 4.1],
    [0.35, 0.45, 4.3], [0.1, -0.4, 4.4],
  ], [[0, 1], [1, 2], [3, 1], [1, 4], [5, 0], [6, 2]],
    [[5, 7], [0, 8], [3, 9], [4, 10], [1, 11], [6, 10]]),

  makeConstellation('Lira', '244, 114, 182', [
    [0, -0.5, 0.03, 'Vega'], [-0.3, -0.1, 3.5, 'Sheliak'],
    [0.25, -0.05, 3.5, 'Sulafat'], [0.35, 0.2, 4.2, 'Delta Lyr'],
    [-0.25, 0.25, 4.3, 'Zeta Lyr'], [0.05, 0.05, 4.4, 'Epsilon Lyr'],
    [0.1, -0.25, 3.9, 'Gamma Lyr'], [-0.4, -0.25, 4.6], [0.4, -0.3, 4.5],
    [-0.35, 0.1, 4.7], [0.3, 0.4, 4.8], [0.15, -0.45, 4.6],
  ], [[0, 6], [6, 1], [6, 2], [1, 4], [2, 3], [4, 5], [5, 3]],
    [[7, 1], [8, 2], [9, 4], [10, 3], [11, 6], [5, 7]]),

  makeConstellation('Leão', '212, 165, 116', [
    [-0.5, 0.35, 1.4, 'Regulus'], [0.55, -0.1, 2.1, 'Denebola'],
    [-0.2, 0.05, 2.3, 'Algieba'], [0.25, -0.25, 2.6, 'Zosma'],
    [0.05, 0.3, 3.3, 'Chertan'], [-0.25, -0.1, 3.4, 'Adhafera'],
    [-0.45, -0.05, 3.9, 'Rasalas'], [-0.55, 0.1, 4.2], [-0.35, -0.2, 4.4],
    [-0.1, -0.3, 4.3], [0.15, 0.15, 4.5], [0.4, 0.05, 4.6],
  ], [[6, 5], [5, 2], [2, 0], [2, 3], [3, 1], [0, 4], [4, 1]],
    [[7, 0], [8, 5], [9, 2], [10, 4], [11, 1], [6, 7]]),

  makeConstellation('Escorpião', '244, 114, 182', [
    [-0.5, -0.35, 2.6, 'Acrab'], [-0.35, -0.2, 2.9, 'Dschubba'],
    [-0.1, -0.05, 3.0, 'Pi Sco'], [0, 0, 1.0, 'Antares'],
    [0.25, 0.2, 3.0, 'Sargas'], [0.45, 0.45, 1.6, 'Shaula'],
    [0.55, 0.65, 2.7, 'Lesath'], [-0.55, -0.2, 4.0], [-0.3, -0.45, 4.1],
    [-0.05, -0.2, 4.2], [0.15, 0.05, 4.3], [0.35, 0.3, 4.4],
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
    [[7, 0], [8, 1], [9, 2], [10, 3], [11, 4], [5, 11]]),

  makeConstellation('Gémeos', '34, 211, 238', [
    [-0.35, -0.45, 1.6, 'Castor'], [-0.2, -0.5, 1.1, 'Pollux'],
    [0.35, 0.35, 1.9, 'Alhena'], [0.05, -0.05, 3.1, 'Wasat'],
    [0.25, 0.1, 3.0, 'Mebsuta'], [0.4, 0.25, 3.2, 'Mekbuda'],
    [-0.1, 0.4, 3.5, 'Tejat'], [-0.5, -0.3, 4.1], [-0.4, -0.6, 4.2],
    [0.15, 0.25, 4.3], [0.5, 0.1, 4.4], [-0.25, 0.25, 4.5],
  ], [[0, 3], [3, 6], [1, 3], [3, 4], [4, 5], [5, 2], [0, 1]],
    [[7, 0], [8, 1], [9, 4], [10, 5], [11, 6], [6, 2]]),

  makeConstellation('Pégaso', '168, 85, 247', [
    [-0.4, 0.35, 2.5, 'Markab'], [-0.4, -0.25, 2.4, 'Scheat'],
    [0.35, 0.3, 2.8, 'Algenib'], [0.35, -0.3, 2.1, 'Alpheratz'],
    [0.6, 0.6, 2.4, 'Enif'], [0.55, 0.15, 3.4, 'Matar'],
    [-0.15, 0.55, 3.6, 'Homam'], [-0.5, 0.1, 4.1], [-0.25, -0.4, 4.2],
    [0.15, -0.45, 4.3], [0.45, 0.45, 4.0], [0.1, 0.55, 4.4],
  ], [[1, 3], [3, 2], [2, 0], [0, 1], [2, 4], [2, 5], [0, 6]],
    [[7, 1], [8, 3], [9, 2], [10, 4], [11, 6], [5, 4]]),

  makeConstellation('Águia', '96, 165, 250', [
    [0.1, 0, 0.8, 'Altair'], [0.2, -0.15, 3.4, 'Tarazed'],
    [0.05, 0.15, 3.7, 'Alshain'], [-0.25, 0.05, 3.4, 'Delta Aql'],
    [-0.15, -0.2, 3.6, 'Zeta Aql'], [0.35, 0.25, 4.0, 'Theta Aql'],
    [-0.4, 0.3, 4.2, 'Lambda Aql'], [0.15, -0.35, 4.4], [-0.3, -0.35, 4.5],
    [0.25, 0.4, 4.6], [-0.45, 0.1, 4.7], [0.05, -0.3, 4.3],
  ], [[1, 0], [0, 2], [0, 3], [3, 4], [0, 5], [3, 6]],
    [[7, 1], [8, 4], [9, 5], [10, 6], [11, 0], [2, 9]]),

  makeConstellation('Touro', '212, 165, 116', [
    [0.35, 0.2, 0.9, 'Aldebaran'], [0.1, -0.45, 1.7, 'Elnath'],
    [0.05, -0.35, 3.0, 'Zeta Tau'], [-0.1, -0.1, 3.8, 'Hyadum'],
    [-0.5, 0.35, 3.5, 'Alcyone'], [-0.55, 0.2, 3.9, 'Atlas'],
    [-0.7, 0.35, 4.1, 'Electra'], [-0.3, 0.1, 4.3], [-0.4, -0.2, 4.4],
    [0.2, -0.3, 4.5], [-0.6, 0.45, 4.6], [0.25, 0.35, 4.7],
  ], [[1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6], [6, 4]],
    [[7, 3], [8, 1], [9, 2], [10, 6], [11, 0], [4, 7]]),

  makeConstellation('Cão Maior', '78, 205, 196', [
    [-0.2, -0.4, -1.5, 'Sirius'], [-0.45, -0.2, 2.0, 'Mirzam'],
    [0.3, 0.35, 2.4, 'Wezen'], [0.15, 0.5, 2.6, 'Adhara'],
    [0.45, 0.6, 2.8, 'Aludra'], [-0.3, 0.1, 3.0, 'Muliphein'],
    [0, 0.45, 3.1, 'Furud'], [-0.5, -0.4, 4.2], [-0.35, -0.05, 4.3],
    [0.1, 0.15, 4.4], [0.4, 0.45, 4.5], [0.2, 0.6, 4.6],
  ], [[1, 0], [0, 5], [5, 6], [6, 2], [2, 3], [3, 4]],
    [[7, 0], [8, 5], [9, 6], [10, 2], [11, 3], [1, 7]]),

  makeConstellation('Ursa Menor', '168, 85, 247', [
    [0, -0.6, 2.0, 'Polaris'], [0.15, 0.15, 2.2, 'Kochab'],
    [-0.1, 0.3, 3.0, 'Pherkad'], [0.05, -0.4, 4.3, 'Yildun'],
    [0.2, 0.45, 4.4, 'Epsilon UMi'], [-0.2, 0.05, 4.5, 'Zeta UMi'],
    [0.25, -0.2, 4.6, 'Eta UMi'], [-0.15, -0.5, 4.8], [0.1, -0.25, 4.7],
    [-0.25, 0.2, 4.9], [0.3, 0.3, 4.8], [0.05, 0.45, 4.9],
  ], [[3, 0], [0, 6], [6, 1], [1, 2], [2, 4], [5, 1]],
    [[7, 0], [8, 3], [9, 2], [10, 1], [11, 4], [5, 9]]),

  makeConstellation('Coroa Boreal', '212, 165, 116', [
    [0, -0.4, 2.2, 'Alphecca'], [-0.35, -0.1, 3.9, 'Nusakan'],
    [-0.2, 0.15, 3.8, 'Gamma CrB'], [0.1, 0.3, 3.9, 'Delta CrB'],
    [0.35, 0.2, 4.1, 'Epsilon CrB'], [0.5, -0.05, 4.2, 'Iota CrB'],
    [0.45, -0.3, 4.3, 'Theta CrB'], [-0.5, -0.25, 4.8], [-0.4, 0.05, 4.7],
    [-0.05, 0.4, 4.9], [0.25, 0.45, 4.8], [0.55, 0.15, 4.9],
  ], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0]],
    [[7, 1], [8, 2], [9, 3], [10, 4], [11, 5], [0, 8]]),
];

// Constellation assigned to each philosopher (index into CONSTELLATIONS).
export const PHILOSOPHER_CONSTELLATIONS: Record<string, number> = {
  'Platão': 0,          // Ursa Maior
  'Aristóteles': 1,     // Orion
  'Descartes': 2,       // Cassiopeia
  'Espinosa': 3,        // Cisne
  'Hume': 4,            // Lira
  'Kant': 13,           // Coroa Boreal
  'Nietzsche': 5,       // Leão
  'Marco Aurélio': 9,   // Águia
  'Simone de Beauvoir': 6, // Escorpião
  'Wittgenstein': 7,    // Gémeos
  'Søren Kierkegaard': 8, // Pégaso
  'Albert Einstein': 12,  // Ursa Menor
};

const NEBULAE = [
  { nx: 0.22, ny: 0.28, r: 0.42, color: '168, 85, 247', a: 0.055 },
  { nx: 0.78, ny: 0.7, r: 0.46, color: '78, 205, 196', a: 0.04 },
  { nx: 0.52, ny: 0.12, r: 0.36, color: '212, 165, 116', a: 0.035 },
];

const makeRandom = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Pre-rendered glow sprites. Creating a radial gradient for every star on
// every frame was the single biggest cost of this canvas (hundreds of
// gradient objects per frame). One sprite per colour is drawn with drawImage
// and a globalAlpha instead.
const STAR_SPRITE_RADIUS = 32;
const makeStarSprite = (color: string): HTMLCanvasElement => {
  const size = STAR_SPRITE_RADIUS * 2;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (sctx) {
    const g = sctx.createRadialGradient(
      STAR_SPRITE_RADIUS, STAR_SPRITE_RADIUS, 0,
      STAR_SPRITE_RADIUS, STAR_SPRITE_RADIUS, STAR_SPRITE_RADIUS
    );
    g.addColorStop(0, `rgba(${color}, 1)`);
    g.addColorStop(0.35, `rgba(${color}, 0.32)`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    sctx.fillStyle = g;
    sctx.fillRect(0, 0, size, size);
  }
  return sprite;
};

/**
 * Deepest background: a quiet star field with drifting nebulae and meteors.
 * Constellation figures live in their own dedicated overlay pages.
 */
export const AtmosphereCanvas: React.FC<{ prefersReducedMotion: boolean }> = ({ prefersReducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const cx = cv.getContext('2d');
    if (!cx) return;

    let W = 0;
    let H = 0;
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let raf = 0;
    let lastT = 0;
    let lastDrawAt = 0;
    let lastSy = window.scrollY;
    let nextMeteorAt = 2500;
    const random = makeRandom(77123);
    const sprites = STAR_COLORS.map(makeStarSprite);
    // Modo recuperação depois de um F5 seguinte a uma sessão lenta.
    const safeMode = document.documentElement.dataset.perfRecovery === '1';

    const size = () => {
      // 1.5x is plenty for a soft star field and cuts fill rate by ~44%
      // versus 2x on high-density screens.
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const seeded = makeRandom(20261124);
      const count = Math.round(Math.min(360, (W * H) / 6000));
      stars = Array.from({ length: count }, () => ({
        nx: seeded(),
        ny: seeded(),
        z: 0.25 + seeded() * 0.75,
        // Smaller stars stay subtle; the biggest ones can be a real point of
        // interest in the field.
        r: 0.3 + seeded() * 1.5,
        mag: Math.min(3, 0.5 + seeded() * 2.5),
        freq: 0.5 + seeded() * 0.6,
        phase: seeded() * Math.PI * 2,
        color: STAR_COLORS[Math.floor(seeded() * STAR_COLORS.length)],
        sprite: 0,
      }));
      for (const star of stars) {
        star.sprite = STAR_COLORS.indexOf(star.color);
      }
    };

    const spawnMeteor = (): Meteor => {
      const fromLeft = random() > 0.5;
      const speed = 300 + random() * 280;
      return {
        x: fromLeft ? -80 : W * 0.35 + random() * W * 0.65,
        y: random() * H * 0.55,
        vx: (fromLeft ? 1 : -1) * speed,
        vy: speed * (0.3 + random() * 0.25),
        len: 90 + random() * 130,
        life: 0,
        maxLife: 1.1 + random() * 0.7,
      };
    };

    // Solid point so a star reads as a sharp object rather than a haze.
    const drawStarCore = (x: number, y: number, r: number, color: string, alpha: number) => {
      cx.fillStyle = `rgba(${color}, ${Math.min(1, alpha)})`;
      cx.beginPath();
      cx.arc(x, y, r, 0, Math.PI * 2);
      cx.fill();
    };

    const draw = (t: number) => {
      // rAF can run at 120 Hz; redrawing the sky that often only burns GPU.
      // 60 Hz is already visually smooth and leaves headroom for the rest.
      if (!prefersReducedMotion && t - lastDrawAt < 15) {
        raf = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (t - lastT) / 1000));
      lastT = t;
      lastDrawAt = t;
      const sy = prefersReducedMotion ? 0 : window.scrollY;
      const vy = sy - lastSy;
      lastSy = sy;
      const traveling = document.documentElement.classList.contains('page-traveling');
      const boost = traveling ? 2.4 : 1;

      cx.clearRect(0, 0, W, H);

      cx.save();
      cx.globalCompositeOperation = 'screen';
      for (const n of NEBULAE) {
        const x = n.nx * W + Math.sin(t / 13000 + n.ny * 7) * 24 - sy * 0.008;
        const y = n.ny * H + Math.cos(t / 16000 + n.nx * 9) * 20 - sy * 0.018;
        const r = n.r * Math.max(W, H);
        const g = cx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${n.color}, ${n.a * boost})`);
        g.addColorStop(0.5, `rgba(${n.color}, ${n.a * 0.4 * boost})`);
        g.addColorStop(1, `rgba(${n.color}, 0)`);
        cx.fillStyle = g;
        cx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      cx.restore();

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const x = ((s.nx * W + Math.sin(t / 9000 + s.phase) * 8 - sy * 0.006 * s.z) % W + W) % W;
        const y = ((s.ny * H - t / 1000 * (0.1 + s.z * 0.25) - sy * 0.014 * s.z) % H + H) % H;
        const brightness = Math.min(s.mag / 2.4, 1);
        const wobble = Math.abs(Math.sin(t / 1900 + s.freq + s.phase * 4));
        const tw = prefersReducedMotion
          ? 0.9
          : Math.min(1, 0.28 + 0.72 * brightness + 0.15 * wobble);
        const alpha = (0.08 + s.z * 0.3) * tw;
        const size = s.r * (0.6 + s.z) + (s.mag < 2.4 ? 1.2 : 0);
        const glowR = size * 2.4;
        const sprite = sprites[s.sprite] ?? sprites[0];
        const ys = [y];
        if (y < glowR) ys.push(y + H);
        if (y > H - glowR) ys.push(y - H);
        for (const yy of ys) {
          cx.globalAlpha = alpha;
          cx.drawImage(sprite, x - glowR, yy - glowR, glowR * 2, glowR * 2);
          cx.globalAlpha = 1;
          // Solid core: a point of clarity in the middle of the glow.
          drawStarCore(x, yy, s.r * (0.6 + s.z), s.color, alpha * 1.5);
          if (s.mag < 2.4) {
            // The brightest stars carry a wider, fainter halo: depth and interest.
            const haloR = glowR * 2.4;
            cx.globalAlpha = alpha * 0.3;
            cx.drawImage(sprite, x - haloR, yy - haloR, haloR * 2, haloR * 2);
            cx.globalAlpha = 1;
          }
        }

        if (!prefersReducedMotion && !safeMode && Math.abs(vy) > 2) {
          const trail = Math.min(30, Math.abs(vy) * 0.28) * s.z * boost;
          cx.strokeStyle = `rgba(${s.color}, ${alpha * 0.5})`;
          cx.lineWidth = Math.max(0.6, s.r * 0.8);
          cx.beginPath();
          cx.moveTo(x, y);
          cx.lineTo(x, y + Math.sign(vy) * trail);
          cx.stroke();
        }
      }

      if (!prefersReducedMotion) {
        if (t > nextMeteorAt) {
          meteors.push(spawnMeteor());
          nextMeteorAt = t + (traveling ? 700 + random() * 900 : 5000 + random() * 7000);
        }
        meteors = meteors.filter((m) => {
          m.life += dt;
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.life > m.maxLife || m.x < -200 || m.x > W + 200 || m.y > H + 200) return false;
          const fade = Math.sin((m.life / m.maxLife) * Math.PI);
          const speed = Math.hypot(m.vx, m.vy);
          const tx = m.x - (m.vx / speed) * m.len;
          const ty = m.y - (m.vy / speed) * m.len;
          const g = cx.createLinearGradient(tx, ty, m.x, m.y);
          g.addColorStop(0, 'rgba(212, 165, 116, 0)');
          g.addColorStop(1, `rgba(250, 246, 240, ${(0.75 * fade).toFixed(3)})`);
          cx.strokeStyle = g;
          cx.lineWidth = 1.6;
          cx.shadowBlur = safeMode ? 0 : 10;
          cx.shadowColor = 'rgba(250, 246, 240, 0.5)';
          cx.beginPath();
          cx.moveTo(tx, ty);
          cx.lineTo(m.x, m.y);
          cx.stroke();
          cx.shadowBlur = 0;
          return true;
        });
        raf = document.hidden ? 0 : requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf && !prefersReducedMotion) {
        lastT = performance.now();
        raf = requestAnimationFrame(draw);
      }
    };

    size();
    window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', onVisibility);
    if (prefersReducedMotion) draw(0);
    else raf = document.hidden ? 0 : requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', size);
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(raf);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="atmosphere-canvas"
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, zIndex: 3, pointerEvents: 'none' }}
    />
  );
};
