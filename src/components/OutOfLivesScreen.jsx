import { useEffect } from 'react';
import Mascot from './Mascot.jsx';
import {
  playLioVoice,
  playSfx,
  stopLioVoice,
} from '../utils/soundEffects.js';

export default function OutOfLivesScreen({
  lessonTitle,
  language,
  onRetry,
  onBackToMap,
}) {
  useEffect(() => {
    playSfx('sfx_fail');
    playLioVoice('encourage', language, 300);
    return () => stopLioVoice();
  }, [language]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between max-w-lg mx-auto px-5 py-8 animate-pop">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="mb-6">
          <Mascot variant="encourage" size="lg" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F43F5E] text-white pop-badge text-xs font-bold uppercase tracking-wider mb-3">
          💔 0 vidas restantes
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
          ¡Te quedaste sin vidas!
        </h1>
        <p className="text-[var(--text-muted)] font-medium mt-2 max-w-xs">
          Cada error te ayuda a recordar mejor. Intenta de nuevo{' '}
          <span className="font-bold text-[var(--text)]">{lessonTitle}</span>.
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => {
            stopLioVoice();
            playSfx('sfx_tap');
            onRetry();
          }}
          className="btn-primary-pill pop-btn w-full py-4 font-bold text-base uppercase tracking-wider cursor-pointer"
        >
          Reintentar lección
        </button>

        <button
          type="button"
          onClick={() => {
            stopLioVoice();
            playSfx('sfx_tap');
            onBackToMap();
          }}
          className="pop-btn w-full py-3.5 rounded-full bg-[var(--surface)] text-[var(--text)] font-bold text-sm uppercase tracking-wider cursor-pointer"
        >
          Volver al mapa
        </button>
      </div>
    </div>
  );
}
