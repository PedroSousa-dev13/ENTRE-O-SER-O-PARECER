'use client';

import React, { useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import { constellationSlug } from './ConstellationPage';

type EraKey = 'antiquity' | 'imperial-rome' | 'baroque' | 'enlightenment' | 'romantic' | 'modern';

// Ornamentos vectoriais leves para a moldura "mecânica" — sem ficheiros
// externos nem filtros caros, para não penalizar o orçamento de frames.
const GearSvg: React.FC = () => (
  <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <g fill="currentColor">
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="44" y="2" width="12" height="20" rx="2" transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="31" />
    </g>
    <circle cx="50" cy="50" r="19" fill="#17110a" />
    <circle cx="50" cy="50" r="13" fill="currentColor" opacity="0.35" />
    <circle cx="50" cy="50" r="7" fill="#17110a" />
  </svg>
);

const CompassSvg: React.FC = () => (
  <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="4" />
    <circle cx="50" cy="50" r="29" stroke="currentColor" strokeWidth="1" opacity="0.6" />
    <path d="M50 14 L58 50 L50 86 L42 50 Z" fill="currentColor" />
    <path d="M50 14 L50 86 M42 50 L58 50" stroke="#17110a" strokeWidth="2" />
    <circle cx="50" cy="50" r="5" fill="#17110a" stroke="currentColor" strokeWidth="2" />
  </svg>
);

const EyeSvg: React.FC = () => (
  <svg viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <path d="M8 50 Q50 16 92 50 Q50 84 8 50 Z" stroke="currentColor" strokeWidth="4" />
    <circle cx="50" cy="50" r="17" fill="currentColor" opacity="0.85" />
    <circle cx="50" cy="50" r="8" fill="#17110a" />
    <circle cx="44" cy="44" r="3" fill="#f7e7c2" />
  </svg>
);

// Cada filósofo tem uma moldura diferente, com motivos ligados à sua obra:
// academia, Liceu, mecânica cartesiana, unidade, fluxo, crítica, vontade,
// império, libertação, linguagem e solidão existencial.
type FrameMotif =
  | 'academy' | 'lyceum' | 'mechanism' | 'unity' | 'empiricism' | 'critique'
  | 'will' | 'empire' | 'freedom' | 'language' | 'existence';

interface FramePersona {
  sigil: string;
  accent: string;
  rim: string;
  motif: FrameMotif;
}

const FRAME_PERSONAS: Record<string, FramePersona> = {
  'Platão': { sigil: '◐', accent: '#d4a574', rim: '#6b451c', motif: 'academy' },
  'Aristóteles': { sigil: 'Δ', accent: '#4ecdc4', rim: '#1f5c5a', motif: 'lyceum' },
  'Descartes': { sigil: 'π', accent: '#a855f7', rim: '#4c2a6b', motif: 'mechanism' },
  'Espinosa': { sigil: '∴', accent: '#34d399', rim: '#1f5c45', motif: 'unity' },
  'Hume': { sigil: '≈', accent: '#60a5fa', rim: '#244b78', motif: 'empiricism' },
  'Kant': { sigil: '§', accent: '#8b5cf6', rim: '#3f2a6b', motif: 'critique' },
  'Nietzsche': { sigil: 'N', accent: '#f87171', rim: '#7a2f2f', motif: 'will' },
  'Marco Aurélio': { sigil: '☀', accent: '#f59e0b', rim: '#7a5410', motif: 'empire' },
  'Simone de Beauvoir': { sigil: '♀', accent: '#f472b6', rim: '#7a2f52', motif: 'freedom' },
  'Wittgenstein': { sigil: '§', accent: '#7c3aed', rim: '#3b2a6b', motif: 'language' },
  'Søren Kierkegaard': { sigil: 'K', accent: '#10b981', rim: '#1f5c45', motif: 'existence' },
};

const frameFor = (name: string, fallbackColor: string): FramePersona =>
  FRAME_PERSONAS[name] ?? {
    sigil: name.charAt(0).toUpperCase(),
    accent: fallbackColor,
    rim: '#6b451c',
    motif: 'language',
  };

// Pequena arte vectorial que muda com a pessoa retratada.
const MotifSvg: React.FC<{ motif: FrameMotif }> = ({ motif }) => {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (motif) {
    case 'academy':
      return <svg viewBox="0 0 100 100" {...common}><path d="M50 14 L86 82 H14 Z" /><circle cx="50" cy="58" r="13" /></svg>;
    case 'lyceum':
      return <svg viewBox="0 0 100 100" {...common}><path d="M22 82 Q50 24 80 78" /><path d="M48 40 Q66 36 70 50 M40 56 Q24 50 22 64 M54 68 Q72 66 74 80" /></svg>;
    case 'mechanism':
      return <GearSvg />;
    case 'unity':
      return <svg viewBox="0 0 100 100" {...common}><circle cx="50" cy="50" r="36" /><circle cx="50" cy="50" r="22" /><circle cx="50" cy="50" r="8" /></svg>;
    case 'empiricism':
      return <svg viewBox="0 0 100 100" {...common}><path d="M12 38 Q31 22 50 38 T88 38 M12 58 Q31 42 50 58 T88 58 M12 78 Q31 62 50 78 T88 78" /></svg>;
    case 'critique':
      return <svg viewBox="0 0 100 100" {...common}><path d="M50 18 V82 M22 34 H78 M22 34 L10 62 H34 Z M78 34 L66 62 H90 Z" /></svg>;
    case 'will':
      return <svg viewBox="0 0 100 100" {...common}><path d="M20 78 L58 36 M48 26 L74 52 M64 16 L84 36 L74 46 L54 26 Z" /><path d="M18 84 L34 68" /></svg>;
    case 'empire':
      return <svg viewBox="0 0 100 100" {...common}><path d="M26 78 Q12 48 50 22 Q88 48 74 78" /><path d="M35 70 Q26 50 50 34 Q74 50 65 70" /><path d="M50 22 V78" /></svg>;
    case 'freedom':
      return <svg viewBox="0 0 100 100" {...common}><circle cx="30" cy="50" r="12" /><circle cx="70" cy="50" r="12" /><path d="M42 44 L58 56 M42 56 L58 44" /></svg>;
    case 'language':
      return <svg viewBox="0 0 100 100" {...common}><path d="M30 86 H74 M34 68 H70 M38 50 H66 M42 32 H62 M46 16 H58 M48 16 V86 M56 16 V86" /></svg>;
    case 'existence':
      return <svg viewBox="0 0 100 100" {...common}><path d="M50 12 V88 M28 38 H72" /><path d="M50 88 Q24 70 32 48 M50 88 Q76 70 68 48" /></svg>;
  }
};

interface PhilosopherData {
  name: string;
  quote: string;
  deepLine: string;
  birthDeath: string;
  school: string;
  era: EraKey;
  layerIndex: number;
  startDepth: number;
  position: 'left' | 'center' | 'right';
  label: string;
  delay?: number;
  color: string;
  glowColor: string;
  particleColor: string;
}

// Fallback silhouettes live in /portraits; the real photos are in /filosofos.
const philosopherSeeds: Record<string, string> = {
  'Platão': 'plato',
  'Aristóteles': 'aristotle',
  'Descartes': 'descartes',
  'Nietzsche': 'nietzsche',
  'Simone de Beauvoir': 'beauvoir',
  'Espinosa': 'spinoza',
  'Hume': 'hume',
  'Wittgenstein': 'wittgenstein',
  'Søren Kierkegaard': 'kierkegaard',
  'Marco Aurélio': 'marco-aurelio',
};

// Recortes 4:5 gerados de public/filosofos/, com os olhos a 50% da altura.
// As fotos originais permanecem intactas (ver scripts/face_center.py).
const philosopherPhotos: Record<string, string> = {
  'Platão': 'centered/aristoteles.jpg',
  'Aristóteles': 'centered/platao.jpg',
  'Descartes': 'centered/descartes.jpg',
  'Nietzsche': 'centered/nietzsche.jpg',
  'Espinosa': 'centered/espinosa.jpg',
  'Hume': 'centered/hume.jpg',
  'Simone de Beauvoir': 'centered/beauvoir.jpg',
  'Wittgenstein': 'centered/wittgenstein.jpg',
  'Kant': 'centered/kant.jpg',
  'Søren Kierkegaard': 'centered/kierkegaard.jpg',
  'Marco Aurélio': 'centered/marco-aurelio.jpg',
};

interface PhilosopherSectionProps {
  philosopher: PhilosopherData;
  scrollProgress: number;
  prefersReducedMotion: boolean;
  isTouch: boolean;
}

interface EmergenceState {
  currentDepth: number;
  scale: number;
  opacity: number;
  blur: number;
  brightness: number;
  contrast: number;
  saturate: number;
  rotateY: number;
  rotateX: number;
  rotateZ: number;
  translateY: number;
  glowIntensity: number;
}

// Emergência discreta: o retrato já está na página, mas vem da camada de fundo
// (mais pequeno, desfocado, apagado) para a tona à medida que o scroll avança.
// Não há duração própria nem overshoot — o estado é uma função do scroll,
// pelo que voltar atrás apenas o devolve suavemente à camada de fundo.
const calculateEmergence = (
  scrollProgress: number,
  startDepth: number,
  targetDepth: number,
  prefersReducedMotion: boolean
): EmergenceState => {
  if (prefersReducedMotion) {
    return {
      currentDepth: targetDepth,
      scale: 1,
      opacity: 1,
      blur: 0,
      brightness: 1,
      contrast: 1,
      saturate: 1,
      rotateY: 0,
      rotateX: 0,
      rotateZ: 0,
      translateY: 0,
      glowIntensity: 0.12,
    };
  }

  const smooth = (x: number) => x * x * (3 - 2 * x);
  const t = smooth(Math.min(1, Math.max(0, (scrollProgress - 0.06) / 0.4)));

  return {
    currentDepth: startDepth + (targetDepth - startDepth) * t,
    scale: 0.978 + 0.022 * t,
    opacity: 0.55 + 0.45 * t,
    blur: Math.round(4 * (1 - t)),
    brightness: 0.84 + 0.16 * t,
    contrast: 0.94 + 0.06 * t,
    saturate: 0.86 + 0.14 * t,
    rotateY: 0,
    rotateX: 0,
    rotateZ: 0,
    translateY: 12 * (1 - t),
    glowIntensity: 0.08 + 0.08 * t,
  };
};

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

const PhilosopherPortrait: React.FC<PhilosopherSectionProps> = ({
  philosopher,
  scrollProgress,
  prefersReducedMotion,
  isTouch,
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const seed = philosopherSeeds[philosopher.name] || philosopher.name.toLowerCase().replace(/\\s+/g, '-');
  const persona = frameFor(philosopher.name, philosopher.color);
  const photo = philosopherPhotos[philosopher.name];
  const fallbackUrl = `/ENTRE-O-SER-O-PARECER/portraits/${seed}.svg`;
  const localUrl = photo ? `/ENTRE-O-SER-O-PARECER/filosofos/${photo}` : '';
  const hasPhoto = Boolean(localUrl);

  // isActive calculado localmente para evitar dependência de prop externa
  const isActive = scrollProgress > 0.4;

  const emergence = useMemo(() =>
    calculateEmergence(scrollProgress, philosopher.startDepth, philosopher.layerIndex, prefersReducedMotion),
    [scrollProgress, philosopher.startDepth, philosopher.layerIndex, prefersReducedMotion]
  );

  // ---- Flashlight (ninja technique): a circle window through the portrait
  // reveals the deeper line living on the background layer beneath it.
  const light = useRef({
    x: 0, y: 0, tx: 0, ty: 0,
    r: 0, rFrom: 0, rTo: 0, rStart: 0,
    inside: false, raf: 0 as number | null,
  });

  const radius = () => {
    const el = frameRef.current;
    if (!el) return 130;
    return Math.max(90, Math.min(170, Math.min(el.clientWidth, el.clientHeight) * 0.42));
  };
  const facePoint = () => {
    const el = frameRef.current;
    if (!el) return { x: 160, y: 140 };
    return { x: el.clientWidth / 2, y: el.clientHeight * 0.35 };
  };

  const applyLight = () => {
    const el = frameRef.current;
    if (!el) return;
    const s = light.current;
    el.style.setProperty('--x', `${s.x}px`);
    el.style.setProperty('--y', `${s.y}px`);
    el.style.setProperty('--r', `${s.r}px`);
    el.style.setProperty('--ro', String(Math.min(1, s.r / radius())));
  };

  const setRadius = (to: number) => {
    const s = light.current;
    s.rFrom = s.r;
    s.rTo = to;
    s.rStart = performance.now();
  };

  const tick = (now: number) => {
    const s = light.current;
    const el = frameRef.current;
    if (!el) { s.raf = null; return; }

    if (isTouch && !prefersReducedMotion && isActive) {
      const p = facePoint();
      const t = now / 1000;
      const a = Math.min(el.clientWidth, el.clientHeight) * 0.08;
      s.tx = p.x + Math.sin(t * 0.7) * a * 1.4;
      s.ty = p.y + Math.sin(t * 1.1) * a;
    }

    const __last = (s as { lastT?: number }).lastT ?? now;
    const __dt = Math.min(0.1, (now - __last) / 1000);
    (s as { lastT?: number }).lastT = now;
    const __k = 1 - Math.exp(-__dt * 8);
    s.x += (s.tx - s.x) * __k;
    s.y += (s.ty - s.y) * __k;
    const k = Math.min(1, (now - s.rStart) / 600);
    s.r = s.rFrom + (s.rTo - s.rFrom) * easeOutCubic(k);
    applyLight();

    const settled = Math.abs(s.r - s.rTo) < 0.5;
    if (s.inside || !settled || (isTouch && isActive && !prefersReducedMotion)) {
      s.raf = requestAnimationFrame(tick);
    } else {
      s.raf = null;
    }
  };

  const startLoop = () => {
    const s = light.current;
    if (s.raf === null) s.raf = requestAnimationFrame(tick);
  };

  const openAt = (x: number, y: number) => {
    const s = light.current;
    s.x = s.tx = x;
    s.y = s.ty = y;
    s.inside = true;
    setRadius(radius());
    startLoop();
  };

  const close = () => {
    const s = light.current;
    s.inside = false;
    setRadius(0);
    startLoop();
  };

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const s = light.current;

    if (prefersReducedMotion) {
      const p = facePoint();
      s.x = s.tx = p.x;
      s.y = s.ty = p.y;
      s.r = s.rTo = radius();
      applyLight();
      return;
    }

    if (isTouch) {
      const p = facePoint();
      s.x = s.tx = p.x;
      s.y = s.ty = p.y;
      setRadius(radius());
      startLoop();
      return () => { if (s.raf !== null) cancelAnimationFrame(s.raf); s.raf = null; };
    }

    const onEnter = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      openAt(e.clientX - b.left, e.clientY - b.top);
    };
    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      s.tx = e.clientX - b.left;
      s.ty = e.clientY - b.top;
    };
    const onLeave = () => close();
    const onFocus = () => { const p = facePoint(); openAt(p.x, p.y); };
    const onBlur = () => close();

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('focus', onFocus);
    el.addEventListener('blur', onBlur);
    return () => {
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('focus', onFocus);
      el.removeEventListener('blur', onBlur);
      if (s.raf !== null) cancelAnimationFrame(s.raf);
      s.raf = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion, isTouch, isActive]);

  const eyeOffsetX = `calc(var(--mx, 0) * 8 * ${emergence.opacity})`;
  const eyeOffsetY = `calc(var(--my, 0) * 5 * ${emergence.opacity})`;

  const filter = `blur(${emergence.blur}px) brightness(${emergence.brightness}) contrast(${emergence.contrast}) saturate(${emergence.saturate})`;
  const motionTransform = `
    translate3d(${eyeOffsetX}, calc(${emergence.translateY}px + ${eyeOffsetY}), 0)
    scale(${emergence.scale})
  `;

  const glowStyle = {
    boxShadow: `
      0 0 ${40 * emergence.glowIntensity}px ${10 * emergence.glowIntensity}px ${philosopher.glowColor}${Math.round(emergence.glowIntensity * 255).toString(16).padStart(2, '0')},
      0 0 ${80 * emergence.glowIntensity}px ${20 * emergence.glowIntensity}px ${philosopher.glowColor}${Math.round(emergence.glowIntensity * 128).toString(16).padStart(2, '0')},
      inset 0 0 ${60 * emergence.glowIntensity}px ${philosopher.glowColor}${Math.round(emergence.glowIntensity * 100).toString(16).padStart(2, '0')}
    `,
    borderRadius: '16px',
  };

  return (
    <div
      className="philosopher-portrait-wrapper"
      style={{
        opacity: emergence.opacity,
        zIndex: 50 + philosopher.layerIndex * 2,
      }}
      data-position={philosopher.position}
      data-philosopher={philosopher.name}
      data-depth={emergence.currentDepth.toFixed(1)}
      data-progress={scrollProgress.toFixed(2)}
    >
      <div
        className="portrait-motion"
        data-era={philosopher.era}
        style={{
          transform: motionTransform,
          transformOrigin: 'center center',
          willChange: !prefersReducedMotion && scrollProgress > 0 && scrollProgress < 0.46 ? 'transform, filter' : 'auto',
          filter,
          color: philosopher.color,
          transition: prefersReducedMotion ? 'none' : 'opacity 0.12s linear, filter 0.12s linear, transform 0.12s linear',
          viewTransitionName: prefersReducedMotion ? 'none' : `portrait-${constellationSlug(philosopher.name)}`,
        }}
      >
        <div
          className="philosopher-glow"
          style={{
            ...glowStyle,
            position: 'absolute',
            inset: -20,
            borderRadius: '20px',
            pointerEvents: 'none',
            opacity: emergence.glowIntensity,
          }}
          aria-hidden="true"
        />

        <div className="portrait-era-frame" aria-hidden="true">
          {philosopher.era === 'antiquity' && (
            <>
              {/* Meandro grego — topo e fundo */}
              <span className="era-greek lado top" />
              <span className="era-greek lado bottom" />
              {/* Colunas dóricas nas laterais */}
              <span className="era-greek coluna left">
                <i className="capitel" /><i className="fuste" /><i className="base" />
              </span>
              <span className="era-greek coluna right">
                <i className="capitel" /><i className="fuste" /><i className="base" />
              </span>
              {/* Cantos com roseta de bronze */}
              <span className="era-greek canto tl" /><span className="era-greek canto tr" />
              <span className="era-greek canto bl" /><span className="era-greek canto br" />
            </>
          )}
        </div>

        {/* Moldura própria de cada filósofo: o motivo muda com a sua obra. */}
        <div
          className="portrait-ornate"
          data-persona={philosopher.name}
          data-motif={persona.motif}
          style={{
            ['--frame-accent' as string]: persona.accent,
            ['--frame-rim' as string]: persona.rim,
          } as React.CSSProperties}
          aria-hidden="true"
        >
          <span className="ornate-gear ornate-gear--tl"><GearSvg /></span>
          <span className="ornate-gear ornate-gear--tr"><GearSvg /></span>
          <span className="ornate-corner ornate-corner--tl"><MotifSvg motif={persona.motif} /></span>
          <span className="ornate-corner ornate-corner--tr"><MotifSvg motif={persona.motif} /></span>
          <span className="ornate-medallion"><span>{persona.sigil}</span></span>
          <span className="ornate-compass"><CompassSvg /></span>
          <span className="ornate-motif"><MotifSvg motif={persona.motif} /></span>
          <span className="ornate-eye"><EyeSvg /></span>
          <span className="ornate-plate">{philosopher.label}</span>
        </div>

        <div
          className="portrait-container"
          ref={frameRef}
          tabIndex={0}
          role="img"
          aria-label={`${philosopher.name}. ${philosopher.deepLine}`}
          style={{
            color: philosopher.color,
            pointerEvents: 'auto',
            position: 'relative',
          }}
        >
          {/* Deeper layer: the phrase lives on the background beneath the portrait */}
          <div className="portrait-deep">
            <p className="portrait-deep-line">&ldquo;{philosopher.deepLine}&rdquo;</p>
          </div>

          {hasPhoto ? (
            <Image
              className="portrait-base portrait-surface"
              src={localUrl}
              alt=""
              width={320}
              height={400}
              sizes="(max-width: 480px) 220px, (max-width: 768px) 260px, (max-width: 1024px) 280px, 320px"
              quality={75}
              decoding="async"
              priority={philosopher.name === 'Platão'}
              aria-hidden="true"
              // As fotos já saem centradas do recorte 4:5; o translateY do CSS
              // criava uma faixa vazia no topo e desalinhava o rosto.
              style={{ objectPosition: '50% 50%', transform: 'none' }}
            />
          ) : (
            <img
              className="portrait-base portrait-surface"
              src={fallbackUrl}
              alt=""
              decoding="async"
              aria-hidden="true"
            />
          )}
          <div
            className="portrait-surface"
            style={{
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(135deg, ${philosopher.color}20, transparent)`,
              opacity: Math.min(emergence.saturate * 0.35, 0.35),
              mixBlendMode: 'soft-light',
              pointerEvents: 'none',
            }}
            aria-hidden="true"
          />
          <div
            className="portrait-surface"
            style={{
              position: 'absolute',
              inset: 0,
              boxShadow: `inset 0 0 100px 40px ${philosopher.glowColor}${Math.round(emergence.glowIntensity * 200).toString(16).padStart(2, '0')}`,
              pointerEvents: 'none',
              borderRadius: '16px',
            }}
            aria-hidden="true"
          />
          <div className="portrait-ring" aria-hidden="true" />
        </div>

      </div>
    </div>
  );
};

export const PhilosopherSection: React.FC<PhilosopherSectionProps> = ({
  philosopher,
  scrollProgress,
  prefersReducedMotion,
  isTouch,
}) => {
  // O texto acompanha o mesmo progresso do retrato: profundidade contínua,
  // sem chegada anunciada nem atrasos escalonados.
  const raw = prefersReducedMotion ? 1 : Math.min(1, Math.max(0, (scrollProgress - 0.06) / 0.4));
  const depth = raw * raw * (3 - 2 * raw);

  return (
    <section
      className="philosopher-section"
      data-philosopher={philosopher.name}
      data-position={philosopher.position}
    >
      <div className="philosopher-stage">
      <PhilosopherPortrait
        philosopher={philosopher}
        scrollProgress={scrollProgress}
        prefersReducedMotion={prefersReducedMotion}
        isTouch={isTouch}
      />

      <div
        className="philosopher-content"
        style={{
          opacity: 0.6 + 0.4 * depth,
          transform: `translate3d(0, ${(10 * (1 - depth)).toFixed(2)}px, 0)`,
          filter: `blur(${(3 * (1 - depth)).toFixed(2)}px)`,
          transition: prefersReducedMotion ? 'none' : 'opacity 0.12s linear, transform 0.12s linear, filter 0.12s linear',
        }}
      >
        <div className="philosopher-meta" style={{ marginBottom: '16px' }}>
          <span className="philosopher-label" style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(11px, 2vw, 13px)',
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            color: philosopher.color,
            display: 'block',
            marginBottom: '8px',
            opacity: 0.8,
          }}>
            {philosopher.label}
          </span>
          <h2 className="philosopher-name" style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(32px, 6vw, 56px)',
            fontWeight: 400,
            lineHeight: 1.1,
            color: 'var(--text-primary)',
            marginBottom: '4px',
            fontStyle: 'italic',
          }}>
            {philosopher.name}
          </h2>
          <div className="philosopher-details" style={{
            display: 'flex',
            gap: '24px',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(12px, 1.8vw, 14px)',
            color: 'var(--text-muted)',
          }}>
            <span>{philosopher.birthDeath}</span>
            <span style={{ color: philosopher.color }}>•</span>
            <span>{philosopher.school}</span>
          </div>
        </div>

        <blockquote className="philosopher-quote" style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(20px, 3.5vw, 28px)',
          fontWeight: 300,
          lineHeight: 1.4,
          color: 'var(--text-primary)',
          position: 'relative',
          fontStyle: 'italic',
          ['--pc' as string]: philosopher.color,
        }}>
          &ldquo;{philosopher.quote}&rdquo;
        </blockquote>

        {/* As instruções e o indicador de profundidade vivem agora no botão
            "Instruções" do hero; aqui fica apenas o conteúdo filosófico. */}
      </div>
      </div>
    </section>
  );
};

export const philosophersData: PhilosopherData[] = [
  {
    name: 'Platão',
    quote: 'A verdade é a sombra do ser, e o filósofo é aquele que sai da caverna para ver o sol, não o reflexo na parede.',
    deepLine: 'O começo é a parte mais importante de qualquer trabalho.',
    birthDeath: '427–347 a.C.',
    school: 'Academia / Idealismo',
    era: 'antiquity',
    layerIndex: 5,
    startDepth: 1,
    position: 'left',
    label: 'O Arquétipo',
    delay: 0,
    color: '#a855f7',
    glowColor: '#d8b4fe',
    particleColor: 'rgba(168, 85, 247, 0.9)',
  },
  {
    name: 'Aristóteles',
    quote: 'O homem é por natureza um animal político; fora da polis, ou é um deus ou uma besta.',
    deepLine: 'A esperança é o sonho do homem acordado.',
    birthDeath: '384–322 a.C.',
    school: 'Liceu / Realismo',
    era: 'antiquity',
    layerIndex: 5,
    startDepth: 2,
    position: 'right',
    label: 'O Sistemático',
    delay: 100,
    color: '#4ecdc4',
    glowColor: '#99f6e4',
    particleColor: 'rgba(76, 205, 196, 0.9)',
  },
  {
    name: 'Descartes',
    quote: 'Penso, logo existo.',
    deepLine: 'Nada está absolutamente no nosso poder senão os nossos próprios pensamentos.',
    birthDeath: '1596–1650',
    school: 'Racionalismo',
    era: 'baroque',
    layerIndex: 5,
    startDepth: 1,
    position: 'center',
    label: 'O Metódico',
    delay: 200,
    color: '#f472b6',
    glowColor: '#fbcfe8',
    particleColor: 'rgba(244, 114, 182, 0.9)',
  },
  {
    name: 'Espinosa',
    quote: 'Deus não é a causa das coisas pelo seu querer, mas pela sua natureza; tudo flui da necessidade divina.',
    deepLine: 'Não há medo sem esperança, nem esperança sem medo.',
    birthDeath: '1632–1677',
    school: 'Racionalismo / Panteísmo',
    era: 'baroque',
    layerIndex: 5,
    startDepth: 2,
    position: 'left',
    label: 'O Uno',
    delay: 100,
    color: '#d4a574',
    glowColor: '#f0d9b5',
    particleColor: 'rgba(212, 165, 116, 0.9)',
  },
  {
    name: 'Hume',
    quote: 'A razão é e deve ser apenas a escrava das paixões; nunca pode pretender outro ofício senão servi-las e obedecer-lhes.',
    deepLine: 'Um homem sábio proporciona a sua crença à evidência.',
    birthDeath: '1711–1776',
    school: 'Empirismo / Ceticismo',
    era: 'enlightenment',
    layerIndex: 5,
    startDepth: 1,
    position: 'right',
    label: 'O Cético',
    delay: 200,
    color: '#60a5fa',
    glowColor: '#bfdbfe',
    particleColor: 'rgba(96, 165, 250, 0.9)',
  },
  {
    name: 'Kant',
    quote: 'Iluminismo é a saída do homem da menoridade que ele mesmo lhe é imputável.',
    deepLine: 'Sapere aude! Tem coragem de servir-te do teu próprio entendimento.',
    birthDeath: '1724–1804',
    school: 'Iluminismo / Crítica',
    era: 'enlightenment',
    layerIndex: 5,
    startDepth: 1,
    position: 'center',
    label: 'O Crítico',
    delay: 300,
    color: '#8b5cf6',
    glowColor: '#c084fc',
    particleColor: 'rgba(139, 92, 246, 0.9)',
  },
  {
    name: 'Nietzsche',
    quote: 'Quem luta com monstros deve velar para que não se torne um monstro; se olhas muito para o abismo, o abismo olha para ti.',
    deepLine: 'Quem tem um porquê para viver pode suportar quase qualquer como.',
    birthDeath: '1844–1900',
    school: 'Vitalismo / Existencialismo',
    era: 'romantic',
    layerIndex: 5,
    startDepth: 1,
    position: 'center',
    label: 'O Martelo',
    delay: 0,
    color: '#f87171',
    glowColor: '#fecaca',
    particleColor: 'rgba(248, 113, 113, 0.9)',
  },
  {
    name: 'Marco Aurélio',
    quote: 'Tudo o que ouvimos é uma opinião, não um facto. Tudo o que vemos é uma perspetiva, não a verdade.',
    deepLine: 'O obstáculo ao caminho torna-se o caminho.',
    birthDeath: '121–180',
    school: 'Estoicismo / Império Romano',
    era: 'imperial-rome',
    layerIndex: 5,
    startDepth: 4,
    position: 'left',
    label: 'O Imperador-Filósofo',
    delay: 200,
    color: '#f59e0b',
    glowColor: '#fde68a',
    particleColor: 'rgba(245, 158, 11, 0.9)',
  },
  {
    name: 'Simone de Beauvoir',
    quote: 'Não se nasce mulher, torna-se mulher; a liberdade não é um dado, é uma conquista diária.',
    deepLine: 'Livremente inspirado em Simone de Beauvoir.',
    birthDeath: '1908–1986',
    school: 'Existencialismo / Feminismo',
    era: 'modern',
    layerIndex: 5,
    startDepth: 2,
    position: 'left',
    label: 'A Liberdade',
    delay: 100,
    color: '#f472b6',
    glowColor: '#fbcfe8',
    particleColor: 'rgba(244, 114, 182, 0.9)',
  },
  {
    name: 'Wittgenstein',
    quote: 'Os limites da minha linguagem significam os limites do meu mundo; sobre o que não se pode falar, deve-se calar.',
    deepLine: 'O que pode ser mostrado não pode ser dito.',
    birthDeath: '1889–1951',
    school: 'Linguística / Analítica',
    era: 'modern',
    layerIndex: 5,
    startDepth: 1,
    position: 'right',
    label: 'O Silêncio',
    delay: 200,
    color: '#a855f7',
    glowColor: '#d8b4fe',
    particleColor: 'rgba(168, 85, 247, 0.9)',
  },
  {
    name: 'Søren Kierkegaard',
    quote: 'O mistério não é o que está oculto, mas o que é evidente e não vemos.',
    deepLine: 'A verdade é a subjetividade.',
    birthDeath: '1813–1855',
    school: 'Existencialismo / Cristianismo',
    era: 'romantic',
    layerIndex: 5,
    startDepth: 3,
    position: 'center',
    label: 'O Dinamarquês',
    delay: 100,
    color: '#10b981',
    glowColor: '#a7f3d0',
    particleColor: 'rgba(16, 185, 129, 0.9)',
  },
];
