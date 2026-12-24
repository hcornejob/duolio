import { isAudioSupported, speakText } from '../../utils/speech.js';
import { playTapSound } from '../../utils/sounds.js';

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
        className="btn-primary-pill inline-flex items-center gap-2 px-4 py-2.5 font-bold text-sm disabled:opacity-50 cursor-pointer"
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
        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] font-bold text-sm shadow-sm hover:bg-[var(--primary-soft)] active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
      >
        <span aria-hidden="true">🐢</span>
        <span>Lento</span>
      </button>
    </div>
  );
}

export default function MultipleChoice({
  exercise,
  language,
  selectedOption,
  onSelect,
  disabled,
  feedbackStatus,
}) {
  return (
    <div className="w-full">
      <div className="mb-6">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full mb-2.5">
          Selección múltiple
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)] leading-snug">
          {exercise.prompt}
        </h2>
        <AudioControls
          audioText={exercise.audio_text}
          language={language}
          exerciseId={exercise.id}
        />
      </div>

      <div className="grid grid-cols-1 gap-3">
        {exercise.options.map((option, idx) => {
          const isSelected = selectedOption === option;
          const isCorrectOption = option === exercise.correct_answer;

          let cardClasses =
            'bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]';
          let inlineStyle = { boxShadow: 'var(--card-shadow)' };

          if (feedbackStatus) {
            if (isCorrectOption) {
              cardClasses =
                'ring-2 ring-[#10B981] border border-[#10B981] bg-[#10B981]/12 text-[#10B981]';
            } else if (isSelected && feedbackStatus === 'wrong') {
              cardClasses =
                'ring-2 ring-[#F43F5E] border border-[#F43F5E] bg-[#F43F5E]/12 text-[#F43F5E] animate-shake';
            } else {
              cardClasses =
                'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] opacity-55';
              inlineStyle = undefined;
            }
          } else if (isSelected) {
            cardClasses =
              'bg-[var(--primary-soft)] border border-[var(--primary)] ring-2 ring-[var(--primary)] text-[var(--text)]';
          }

          return (
            <button
              key={`${exercise.id}-opt-${idx}`}
              type="button"
              disabled={disabled}
              onClick={() => {
                playTapSound();
                onSelect(option);
              }}
              style={inlineStyle}
              className={`w-full text-left px-4 py-3.5 rounded-2xl font-semibold text-base flex items-center gap-3 active:scale-[0.98] transition-all cursor-pointer disabled:cursor-default disabled:active:scale-100 ${cardClasses}`}
            >
              <span
                className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${
                  isSelected && !feedbackStatus
                    ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-text)]'
                    : 'border-[var(--border)] text-[var(--text-muted)]'
                }`}
              >
                {idx + 1}
              </span>
              <span className="flex-1">{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
