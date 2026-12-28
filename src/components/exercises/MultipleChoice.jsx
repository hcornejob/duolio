import { useState } from 'react';
import { isAudioSupported, speakText } from '../../utils/speech.js';
import { playSfx } from '../../utils/soundEffects.js';

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function AudioControls({ audioText, language, exerciseId }) {
  if (!audioText) return null;
  const supported = isAudioSupported();

  return (
    <div className="flex items-center gap-2.5 mt-3.5">
      <button
        type="button"
        onClick={() => speakText(audioText, language, 1.0, exerciseId)}
        disabled={!supported}
        title={
          supported
            ? 'Escuchar pronunciación'
            : 'Tu navegador no soporta audio ni síntesis de voz'
        }
        className="btn-primary-pill pop-btn inline-flex items-center gap-2 px-4 py-2.5 font-bold text-sm disabled:opacity-50 cursor-pointer"
      >
        <span className="text-base leading-none" aria-hidden="true">
          🔊
        </span>
        <span>Escuchar</span>
      </button>

      <button
        type="button"
        onClick={() => speakText(audioText, language, 0.72, exerciseId)}
        disabled={!supported}
        title="Escuchar más lento"
        className="pop-btn inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[var(--surface)] text-[var(--text)] font-bold text-sm hover:bg-[var(--primary-soft)] disabled:opacity-50 cursor-pointer"
      >
        <span aria-hidden="true">🐢</span>
        <span>Lento</span>
      </button>
    </div>
  );
}

export default function MultipleChoice({
  exercise,
  selectedOption,
  onSelect,
  disabled,
  feedbackStatus,
}) {
  const [shuffledOptions] = useState(() => shuffleArray(exercise.options));

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-3">
        {shuffledOptions.map((option, idx) => {
          const isSelected = selectedOption === option;
          const isCorrectOption = option === exercise.correct_answer;

          let cardClasses =
            'bg-[var(--surface)] text-[var(--text)] pop-btn';
          let indexBadgeClasses =
            'border-[var(--ink)] bg-[var(--bg)] text-[var(--text)]';

          if (feedbackStatus) {
            if (isCorrectOption) {
              cardClasses = 'bg-[#10B981] text-white pop-card';
              indexBadgeClasses = 'border-white/80 bg-black/15 text-white';
            } else if (isSelected && feedbackStatus === 'wrong') {
              cardClasses = 'bg-[#F43F5E] text-white pop-card animate-shake';
              indexBadgeClasses = 'border-white/80 bg-black/15 text-white';
            } else {
              cardClasses =
                'bg-[var(--surface)] border-2 border-[var(--border)] text-[var(--text-muted)] opacity-55';
              indexBadgeClasses =
                'border-[var(--border)] text-[var(--text-muted)]';
            }
          } else if (isSelected) {
            cardClasses = 'pop-selected text-[var(--text)]';
            indexBadgeClasses =
              'border-[var(--ink)] bg-[var(--accent)] text-[var(--accent-text)]';
          }

          return (
            <button
              key={`${exercise.id}-opt-${idx}`}
              type="button"
              disabled={disabled}
              onClick={() => {
                playSfx('sfx_tap');
                onSelect(option);
              }}
              className={`w-full text-left px-4 py-3.5 rounded-2xl font-semibold text-base flex items-center gap-3 cursor-pointer disabled:cursor-default ${cardClasses}`}
            >
              <span
                className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center text-xs font-display font-bold shrink-0 ${indexBadgeClasses}`}
              >
                {idx + 1}
              </span>
              <span className="flex-1">{option}</span>
              {isSelected && !feedbackStatus && (
                <span
                  className="w-7 h-7 rounded-full border-2 border-[var(--ink)] bg-[var(--accent)] text-[var(--accent-text)] flex items-center justify-center text-sm font-display font-bold shrink-0"
                  aria-hidden="true"
                >
                  ✓
                </span>
              )}
              {feedbackStatus && isCorrectOption && (
                <span
                  className="w-7 h-7 rounded-full border-2 border-white/80 bg-black/15 text-white flex items-center justify-center text-sm font-display font-bold shrink-0"
                  aria-hidden="true"
                >
                  ✓
                </span>
              )}
              {feedbackStatus === 'wrong' && isSelected && !isCorrectOption && (
                <span
                  className="w-7 h-7 rounded-full border-2 border-white/80 bg-black/15 text-white flex items-center justify-center text-sm font-display font-bold shrink-0"
                  aria-hidden="true"
                >
                  ✕
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
