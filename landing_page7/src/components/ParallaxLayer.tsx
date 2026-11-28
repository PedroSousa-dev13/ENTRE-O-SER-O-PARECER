'use client';

import React, { memo } from 'react';

export interface ParallaxLayerConfig {
  depth: number;
  blur: number;
  opacity: number;
  mouse: number;
  scale: number;
}

// Depth cues: far layers = slow drift, faint, blurred; near layers = quicker,
// sharper. Drift is bounded (sine of scroll) so the fog field never slides away.
export const PARALLAX_LAYERS_CONFIG: ParallaxLayerConfig[] = [
  { depth: 1, blur: 3, opacity: 0.5, mouse: 6, scale: 1.02 },
  { depth: 2, blur: 2.5, opacity: 0.55, mouse: 10, scale: 1.03 },
  { depth: 3, blur: 2, opacity: 0.6, mouse: 14, scale: 1.04 },
  { depth: 4, blur: 1.2, opacity: 0.7, mouse: 18, scale: 1.05 },
  { depth: 5, blur: 0.6, opacity: 0.8, mouse: 22, scale: 1.06 },
  { depth: 6, blur: 0, opacity: 0.9, mouse: 26, scale: 1.07 },
  { depth: 7, blur: 0, opacity: 0.95, mouse: 30, scale: 1.08 },
  { depth: 8, blur: 0, opacity: 1, mouse: 34, scale: 1.09 },
];

const ATMOSPHERE_HUES = ['#a855f7', '#4ecdc4', '#d4a574', '#f472b6', '#60a5fa', '#34d399', '#a855f7', '#4ecdc4'];

interface ParallaxLayerProps {
  config: ParallaxLayerConfig;
  children?: React.ReactNode;
}

/**
 * Motion lives in CSS custom properties (--sy/--mx/--my) written once per
 * frame by the landing's rAF loop, so scrolling never re-renders React and
 * the compositor interpolates nothing but transforms.
 */
export const ParallaxLayer = memo<ParallaxLayerProps>(({ config, children }) => {
  const { depth, blur, opacity, mouse, scale } = config;
  const hue = ATMOSPHERE_HUES[(depth - 1) % ATMOSPHERE_HUES.length];

  const rate = 0.00035 + depth * 0.00009;
  const phase = depth * 1.7;
  const amp = 26 + depth * 9;

  const style = {
    '--rate': rate,
    '--phase': phase,
    '--amp': `${amp}px`,
    '--rate2': rate * 0.6,
    '--phase2': phase + 2.1,
    '--amp2': `${Math.round(amp * 0.35)}px`,
    '--mxm': mouse,
    '--mym': Math.round(mouse * 0.6),
    '--blur': `${blur}px`,
    '--op': opacity,
    '--scale': scale,
    background: `
      radial-gradient(ellipse 26% 24% at ${depth % 2 === 0 ? 72 : 28}% ${depth % 3 === 0 ? 76 : 24}%, ${hue}10, transparent 100%),
      radial-gradient(ellipse 22% 20% at ${depth % 2 === 0 ? 26 : 74}% ${depth % 3 === 0 ? 28 : 72}%, ${hue}0c, transparent 100%)
    `,
  } as React.CSSProperties;

  return (
    <div className="parallax-layer" style={style} data-depth={depth}>
      <div className="layer-content">{children}</div>
    </div>
  );
});
ParallaxLayer.displayName = 'ParallaxLayer';

interface ParallaxSystemProps {
  prefersReducedMotion: boolean;
  isTouch: boolean;
  renderLayer?: (config: ParallaxLayerConfig) => React.ReactNode;
  systemRef?: React.RefObject<HTMLDivElement>;
}

export const ParallaxSystem = memo<ParallaxSystemProps>(({ renderLayer, systemRef }) => (
  <div
    ref={systemRef}
    className="parallax-system"
    style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden' }}
  >
    {PARALLAX_LAYERS_CONFIG.map((config) => (
      <ParallaxLayer key={config.depth} config={config}>
        {renderLayer ? renderLayer(config) : null}
      </ParallaxLayer>
    ))}
  </div>
));
ParallaxSystem.displayName = 'ParallaxSystem';