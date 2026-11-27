'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

// Domínio público / CC0. Os ficheiros vivem em /music e só são descarregados
// quando o utilizador reproduz (preload="none").
const TRACKS = [
  { title: 'Sonata ao Luar', composer: 'Beethoven', src: '/music/beethoven-moonlight.mp3' },
  { title: 'As Quatro Estações · Verão', composer: 'Vivaldi', src: '/music/vivaldi-summer.mp3' },
  { title: 'Gymnopédie n.º 1', composer: 'Satie', src: '/music/satie-gymnopedie.mp3' },
];

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(false);
  // Começa em 0 para o HTML servido e o cliente hidratarem igual; a faixa
  // aleatória é escolhida depois de montar (ver efeito abaixo).
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.load();
    if (playingRef.current) audio.play().catch(() => { /* gesto do utilizador necessary */ });
  }, [index]);

  // Escolhe uma faixa diferente em cada refresh. O último índice fica em
  // sessionStorage para a faixa nunca se repetir de imediato (por tab).
  useEffect(() => {
    let pick = Math.floor(Math.random() * TRACKS.length);
    try {
      const last = window.sessionStorage.getItem('music:lastTrack');
      if (TRACKS.length > 1 && String(pick) === last) {
        pick = (pick + 1 + Math.floor(Math.random() * (TRACKS.length - 1))) % TRACKS.length;
      }
      window.sessionStorage.setItem('music:lastTrack', String(pick));
    } catch { /* sessionStorage pode estar bloqueado */ }
    setIndex(pick);
  }, []);

  const setPlayState = useCallback((value: boolean) => {
    playingRef.current = value;
    setPlaying(value);
  }, []);

  // Os browsers proíbem autoplay com som sem gesto do utilizador. Assim que
  // o utilizador interage com a página (clique, tecla ou toque), a música
  // arranca sozinha. Os cliques nos controlos do player são ignorados aqui
  // para o botão play/pause não entrar em conflito com este arranque.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const detach = () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
      window.removeEventListener('touchstart', start);
    };

    const start = (e: Event) => {
      const player = playerRef.current;
      if (player && e.target instanceof Node && player.contains(e.target)) return;
      detach();
      audio.play()
        .then(() => setPlayState(true))
        .catch(() => {
          setPlayState(false);
          // Ainda bloqueado: tenta de novo no próximo gesto.
          window.addEventListener('pointerdown', start);
          window.addEventListener('keydown', start);
          window.addEventListener('touchstart', start);
        });
    };

    window.addEventListener('pointerdown', start);
    window.addEventListener('keydown', start);
    window.addEventListener('touchstart', start);
    return detach;
  }, [setPlayState]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setPlayState(true);
      } catch {
        setPlayState(false);
      }
    } else {
      audio.pause();
      setPlayState(false);
    }
  };

  const next = () => setIndex((i) => (i + 1) % TRACKS.length);

  return (
    <div
      ref={playerRef}
      className={`music-player ${expanded ? 'is-expanded' : ''}`}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setExpanded(false);
      }}
    >
      <button
        type="button"
        className="music-toggle"
        onClick={toggle}
        aria-label={playing ? 'Pausar música' : 'Reproduzir música'}
      >
        <span className="music-icon" aria-hidden="true">{playing ? '♫' : '♪'}</span>
      </button>

      <div className="music-details">
        <span className="music-title">{TRACKS[index].title}</span>
        <span className="music-composer">{TRACKS[index].composer}</span>
      </div>

      <button type="button" className="music-next" onClick={next} aria-label="Faixa seguinte">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
          <path d="M6 5v14l9-7zM17 5h2v14h-2z" />
        </svg>
      </button>

      <input
        className="music-volume"
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Volume"
      />

      <audio
        ref={audioRef}
        src={TRACKS[index].src}
        preload="none"
        onEnded={next}
        onPlay={() => setPlayState(true)}
      />
    </div>
  );
}
