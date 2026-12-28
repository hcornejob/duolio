import { useEffect } from 'react';
import Mascot from './Mascot.jsx';
import {
  playLioVoice,
  playSfx,
  stopLioVoice,
} from '../utils/soundEffects.js';

export default function VictoryScreen({
  lessonTitle,
  language,
  baseXp,
  bonusXp,
  streak,
  totalXp,
  onContinue,
}) {
  useEffect(() => {
    playSfx('sfx_complete');
    playLioVoice('victory', language, 350);
    return () => stopLioVoice();
  }, [language]);

  const earnedXp = baseXp + bonusXp;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-between max-w-lg mx-auto px-5 py-8 animate-pop">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="animate-float mb-6">
          <Mascot variant="happy" size="lg" />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#10B981] text-white pop-badge text-xs font-bold uppercase tracking-wider mb-3">
          ✓ Meta cumplida
        </span>

        <h1 className="font-display text-3xl font-bold text-[var(--text)] tracking-tight">
          ¡Lección completada!
        </h1>
        <p className="text-[var(--text-muted)] font-medium mt-2 text-base">
          Dominaste{' '}
          <span className="font-bold text-[var(--text)]">{lessonTitle}</span>
        </p>

        {/* Tarjetas Editorial Pop de estadísticas */}
        <div className="grid grid-cols-2 gap-3.5 w-full mt-8">
          <div className="rounded-2xl bg-[var(--surface)] pop-card p-4 text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
              XP ganados
            </div>
            <div className="font-display text-2xl font-bold text-[var(--text)] mt-1">
              +{earnedXp} ⚡
            </div>
            <div className="text-xs font-medium text-[var(--text-muted)] mt-1">
              {bonusXp > 0
                ? `+${baseXp} base · +${bonusXp} sin errores`
                : `+${baseXp} por completar`}
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--surface)] pop-card p-4 text-center">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Racha diaria
            </div>
            <div className="font-display text-2xl font-bold text-[var(--text)] mt-1">
              {streak} {streak === 1 ? 'día' : 'días'} 🔥
            </div>
            <div className="text-xs font-medium text-[var(--text-muted)] mt-1">
              Total: {totalXp} XP
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          stopLioVoice();
          playSfx('sfx_tap');
          onContinue();
        }}
        className="btn-primary-pill pop-btn w-full py-4 font-bold text-base uppercase tracking-wider cursor-pointer"
      >
        Continuar
      </button>
    </div>
  );
}
