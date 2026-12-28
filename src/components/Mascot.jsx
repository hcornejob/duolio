import { useState } from 'react';

const MASCOT_CONFIG = {
  idle: {
    src: `${import.meta.env.BASE_URL}assets/mascots/mascot_idle.png`,
    emoji: '🐶',
    alt: 'Mascota amigable',
  },
  happy: {
    src: `${import.meta.env.BASE_URL}assets/mascots/mascot_happy.png`,
    emoji: '🎉',
    alt: 'Mascota celebrando',
  },
  encourage: {
    src: `${import.meta.env.BASE_URL}assets/mascots/mascot_encourage.png`,
    emoji: '💪',
    alt: 'Mascota dando ánimo',
  },
};

const SIZE_CLASSES = {
  sm: { box: 'w-14 h-14 rounded-2xl', emoji: 'text-3xl' },
  md: { box: 'w-20 h-20 rounded-3xl', emoji: 'text-5xl' },
  lg: { box: 'w-28 h-28 rounded-3xl', emoji: 'text-6xl' },
};

/**
 * Muestra la imagen de la mascota desde /assets/mascots/*.png
 * y cambia automáticamente al emoji de respaldo si la imagen no existe.
 */
export default function Mascot({
  variant = 'idle',
  size = 'md',
  className = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const config = MASCOT_CONFIG[variant] || MASCOT_CONFIG.idle;
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (imgFailed) {
    return (
      <div
        role="img"
        aria-label={config.alt}
        className={`inline-flex items-center justify-center bg-[var(--surface)] border border-[var(--border)] select-none shadow-sm ${dims.box} ${className}`}
      >
        <span className={`${dims.emoji} leading-none`}>{config.emoji}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden ${dims.box} ${className}`}
    >
      <img
        src={config.src}
        alt={config.alt}
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
