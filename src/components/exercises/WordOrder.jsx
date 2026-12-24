import { AudioControls } from './MultipleChoice.jsx';
import { playTapSound } from '../../utils/sounds.js';

export default function WordOrder({
  exercise,
  language,
  selectedIndices,
  onToggleIndex,
  disabled,
  feedbackStatus,
}) {
  const selectedSet = new Set(selectedIndices);

  return (
    <div className="w-full">
      <div className="mb-5">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full mb-2.5">
          Ordena la frase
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

      {/* Zona de frase armada */}
      <div
        className={`min-h-[92px] rounded-2xl border-2 p-3.5 mb-6 flex flex-wrap items-start gap-2.5 transition-colors ${
          feedbackStatus === 'correct'
            ? 'bg-[#10B981]/10 border-[#10B981]'
            : feedbackStatus === 'wrong'
              ? 'bg-[#F43F5E]/10 border-[#F43F5E] animate-shake'
              : 'bg-[var(--surface)] border-dashed border-[var(--border)]'
        }`}
        style={{ boxShadow: 'var(--card-shadow)' }}
      >
        {selectedIndices.length === 0 ? (
          <span className="text-sm font-medium text-[var(--text-muted)] m-auto select-none text-center">
            Toca las palabras en orden para formar la frase
          </span>
        ) : (
          selectedIndices.map((wordIndex) => (
            <button
              key={`selected-${wordIndex}`}
              type="button"
              disabled={disabled}
              onClick={() => {
                playTapSound();
                onToggleIndex(wordIndex);
              }}
              style={{ boxShadow: '0 4px 12px -2px rgba(15, 23, 42, 0.14)' }}
              className="px-3.5 py-2 rounded-xl bg-[var(--primary-soft)] border border-[var(--primary)]/40 text-[var(--text)] font-semibold text-base active:scale-95 transition-all cursor-pointer disabled:cursor-default disabled:active:scale-100 animate-pop"
            >
              {exercise.words[wordIndex]}
            </button>
          ))
        )}
      </div>

      {/* Banco de fichas táctiles */}
      <div className="flex flex-wrap justify-center gap-2.5">
        {exercise.words.map((word, idx) => {
          const isUsed = selectedSet.has(idx);
          return (
            <button
              key={`bank-${idx}`}
              type="button"
              disabled={disabled || isUsed}
              onClick={() => {
                playTapSound();
                onToggleIndex(idx);
              }}
              style={
                isUsed
                  ? undefined
                  : { boxShadow: '0 6px 14px -4px rgba(15, 23, 42, 0.14)' }
              }
              className={`px-4 py-2.5 rounded-xl border font-semibold text-base transition-all ${
                isUsed
                  ? 'bg-[var(--border)]/45 border-[var(--border)] text-transparent select-none cursor-default'
                  : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)] hover:bg-[var(--primary-soft)] active:scale-95 cursor-pointer'
              }`}
            >
              {word}
            </button>
          );
        })}
      </div>
    </div>
  );
}
