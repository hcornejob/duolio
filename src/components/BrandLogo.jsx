import { useState } from 'react';

const FACE_SRC = `${import.meta.env.BASE_URL}assets/mascots/mascot_face.png`;
const FALLBACK_SRC = `${import.meta.env.BASE_URL}assets/mascots/mascot_idle.png`;

const SIZE_CLASSES = {
  sm: {
    wrap: 'gap-1.5',
    icon: 'w-9 h-9',
    text: 'text-lg sm:text-xl',
  },
  md: {
    wrap: 'gap-2',
    icon: 'w-12 h-12',
    text: 'text-2xl',
  },
  lg: {
    wrap: 'gap-3',
    icon: 'w-20 h-20 sm:w-24 sm:h-24',
    text: 'text-4xl sm:text-5xl',
  },
};

export default function BrandLogo({
  size = 'md',
  showIcon = true,
  className = '',
}) {
  const [imgSrc, setImgSrc] = useState(FACE_SRC);
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div
      className={`inline-flex items-center shrink-0 select-none ${dims.wrap} ${className}`}
    >
      {showIcon && (
        <img
          src={imgSrc}
          alt="DuoLío"
          onError={() => {
            if (imgSrc !== FALLBACK_SRC) {
              setImgSrc(FALLBACK_SRC);
            }
          }}
          className={`object-contain shrink-0 ${dims.icon}`}
        />
      )}
      <span
        className={`font-display font-black tracking-tight leading-none ${dims.text}`}
      >
        <span className="text-[var(--text)]">Duo</span>
        <span className="text-[var(--primary)]">Lío</span>
      </span>
    </div>
  );
}
