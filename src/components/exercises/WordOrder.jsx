import { playSfx } from '../../utils/soundEffects.js';

export default function WordOrder({
  exercise,
  selectedIndices,
  onToggleIndex,
  disabled,
  feedbackStatus,
}) {
  const selectedSet = new Set(selectedIndices);

  return (
    <div className="w-full">
      {/* Zona de frase armada */}
      <div
        className={`min-h-[92px] rounded-2xl pop-card p-3.5 mb-6 flex flex-wrap items-start gap-2.5 transition-colors ${
          feedbackStatus === 'correct'
            ? 'bg-[#10B981]/20'
            : feedbackStatus === 'wrong'
              ? 'bg-[#F43F5E]/20 animate-shake'
              : 'bg-[var(--surface)]'
        }`}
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
                playSfx('sfx_tap');
                onToggleIndex(wordIndex);
              }}
              className="px-3.5 py-2 rounded-xl pop-selected text-[var(--text)] font-display font-bold text-base cursor-pointer disabled:cursor-default animate-pop"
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
                playSfx('sfx_tap');
                onToggleIndex(idx);
              }}
              className={`px-4 py-2.5 rounded-xl font-semibold text-base ${
                isUsed
                  ? 'bg-[var(--border)]/45 border-2 border-dashed border-[var(--border)] text-transparent select-none cursor-default'
                  : 'bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--accent-soft)] pop-btn cursor-pointer'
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
