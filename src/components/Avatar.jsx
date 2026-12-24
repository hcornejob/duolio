import { useEffect, useState } from 'react';
import { getAvatarConfig, getAvatarSrc } from '../utils/avatars.js';

const SIZE_CLASSES = {
  xs: { box: 'w-9 h-9', emoji: 'text-lg' },
  sm: { box: 'w-11 h-11', emoji: 'text-2xl' },
  md: { box: 'w-14 h-14', emoji: 'text-3xl' },
  lg: { box: 'w-20 h-20', emoji: 'text-4xl' },
  xl: { box: 'w-24 h-24', emoji: 'text-5xl' },
};

/**
 * Renderiza el avatar circular desde /assets/avatars/{avatarId}.png
 * con respaldo automático al emoji definido en assets_manifest.md.
 */
export default function Avatar({
  avatarId,
  name,
  size = 'md',
  className = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const config = getAvatarConfig(avatarId);
  const src = getAvatarSrc(config.id);
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const label = name ? `Avatar de ${name}` : `Avatar ${config.label}`;

  useEffect(() => {
    setImgFailed(false);
  }, [config.id]);

  if (imgFailed) {
    return (
      <div
        role="img"
        aria-label={label}
        className={`inline-flex items-center justify-center rounded-full bg-[var(--primary-soft)] border-2 border-[var(--border)] select-none shrink-0 overflow-hidden ${dims.box} ${className}`}
      >
        <span className={`${dims.emoji} leading-none`}>{config.emoji}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center rounded-full bg-[var(--primary-soft)] border-2 border-[var(--border)] shrink-0 overflow-hidden ${dims.box} ${className}`}
    >
      <img
        src={src}
        alt={label}
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}
