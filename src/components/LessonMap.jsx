import Mascot from './Mascot.jsx';
import TopBar from './TopBar.jsx';
import { getLanguageConfig } from '../utils/languages.js';
import { playTapSound } from '../utils/sounds.js';
import { getCompletedLessonsForProfile } from '../utils/storage.js';

const ZIGZAG_OFFSETS = [
  'translate-x-0',
  '-translate-x-7',
  'translate-x-0',
  'translate-x-7',
];

export default function LessonMap({
  unit,
  courseUnits = [],
  selectedUnitId = null,
  onSelectUnit,
  profile,
  onSelectLanguage,
  onUpdateProfile,
  onResetProfileProgress,
  onSwitchProfile,
  onOpenFamilyBoard,
  onStartLesson,
}) {
  const currentLang = getLanguageConfig(profile.language);

  if (courseUnits.length === 0 || !unit) {
    return (
      <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
        <TopBar
          profile={profile}
          onSelectLanguage={onSelectLanguage}
          onUpdateProfile={onUpdateProfile}
          onResetProfileProgress={onResetProfileProgress}
          onSwitchProfile={onSwitchProfile}
          onOpenFamilyBoard={onOpenFamilyBoard}
        />

        <main className="flex-1 max-w-lg w-full mx-auto px-4 py-12 flex flex-col items-center justify-center text-center">
          <div className="w-full rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-8 shadow-sm">
            <div className="flex justify-center mb-3 animate-float">
              <Mascot variant="idle" size="md" />
            </div>
            <div className="text-4xl mb-2" aria-hidden="true">
              {currentLang.flag}
            </div>
            <h1 className="font-display text-2xl font-bold text-[var(--text)]">
              {currentLang.label} — Próximamente
            </h1>
            <p className="text-sm font-medium text-[var(--text-muted)] mt-2 mb-6">
              Estamos preparando las unidades de {currentLang.label}. Mientras
              tanto puedes seguir practicando Inglés o Portugués.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  onSelectLanguage('en');
                }}
                className="btn-primary-pill px-5 py-2.5 text-sm font-bold cursor-pointer"
              >
                🇺🇸 Ir a Inglés
              </button>
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  onSelectLanguage('pt');
                }}
                className="px-5 py-2.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] text-sm font-bold hover:border-[var(--primary)] active:scale-95 transition-all cursor-pointer"
              >
                🇧🇷 Ir a Portugués
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const completedForLanguage = getCompletedLessonsForProfile(
    profile,
    unit.language
  );
  const completedSet = new Set(completedForLanguage);

  let firstPendingIndex = unit.lessons.findIndex(
    (lesson) => !completedSet.has(lesson.lesson_id)
  );
  if (firstPendingIndex === -1) {
    firstPendingIndex = unit.lessons.length;
  }

  const completedCount = unit.lessons.filter((l) =>
    completedSet.has(l.lesson_id)
  ).length;
  const activeUnitIndex = courseUnits.findIndex(
    (u) => u.unit_id === (selectedUnitId || unit.unit_id)
  );
  const activeUnitNumber = activeUnitIndex >= 0 ? activeUnitIndex + 1 : 1;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <TopBar
        profile={profile}
        onSelectLanguage={onSelectLanguage}
        onUpdateProfile={onUpdateProfile}
        onResetProfileProgress={onResetProfileProgress}
        onSwitchProfile={onSwitchProfile}
        onOpenFamilyBoard={onOpenFamilyBoard}
      />

      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-6 pb-14">
        {courseUnits.length > 1 && (
          <nav
            aria-label="Unidades del curso"
            className="grid grid-cols-3 gap-2 mb-5"
          >
            {courseUnits.map((unitMeta, idx) => {
              const isSelected = unitMeta.unit_id === (selectedUnitId || unit.unit_id);
              return (
                <button
                  key={unitMeta.unit_id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (!isSelected && onSelectUnit) {
                      playTapSound();
                      onSelectUnit(unitMeta.unit_id);
                    }
                  }}
                  className={`min-w-0 px-3 py-2.5 rounded-2xl text-left transition-all active:scale-95 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--primary-soft)] border border-[var(--primary)] ring-2 ring-[var(--primary)] text-[var(--text)]'
                      : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--primary)] hover:text-[var(--text)]'
                  }`}
                >
                  <span className="block text-xs font-bold uppercase tracking-wider leading-tight">
                    Unidad {idx + 1}
                  </span>
                  <span className="block text-[11px] font-medium truncate mt-0.5 opacity-85">
                    {unitMeta.title}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Tarjeta cálida de cabecera de unidad */}
        <section
          className="rounded-3xl bg-[var(--primary)] text-[var(--primary-text)] p-5 shadow-lg mb-10 flex items-center justify-between gap-4"
          style={{ boxShadow: '0 14px 30px -10px var(--primary-shadow)' }}
        >
          <div className="min-w-0">
            <span className="inline-block text-xs font-bold uppercase tracking-wider bg-black/10 px-3 py-1 rounded-full mb-2">
              {courseUnits.length > 1
                ? `Unidad ${activeUnitNumber} · ${completedCount} de ${unit.lessons.length} lecciones`
                : `${completedCount} de ${unit.lessons.length} lecciones`}
            </span>
            <h1 className="font-display text-2xl font-bold leading-tight">
              {unit.title}
            </h1>
            <p className="text-sm font-medium opacity-90 mt-1">
              ¡Vamos, {profile.name}! Practica con 3 vidas y gana XP
            </p>
          </div>
          <div className="shrink-0 animate-float">
            <Mascot variant="idle" size="md" />
          </div>
        </section>

        {/* Camino vertical de medallones circulares */}
        <section
          aria-label="Camino de lecciones"
          className="relative flex flex-col items-center gap-9 py-2"
        >
          {unit.lessons.map((lesson, idx) => {
            const isCompleted = completedSet.has(lesson.lesson_id);
            const isActive = idx === firstPendingIndex;
            const isLocked = !isCompleted && !isActive;
            const offsetClass = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length];

            return (
              <div
                key={lesson.lesson_id}
                className={`relative flex flex-col items-center ${offsetClass}`}
              >
                {isActive && (
                  <div className="mb-2.5 px-3.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-sm text-xs font-bold uppercase tracking-wider text-[var(--primary)] animate-bounce">
                    Empezar
                  </div>
                )}

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => {
                    playTapSound();
                    onStartLesson(lesson);
                  }}
                  aria-label={`${lesson.title} — ${
                    isCompleted
                      ? 'Completada, volver a practicar'
                      : isActive
                        ? 'Disponible para empezar'
                        : 'Bloqueada'
                  }`}
                  style={
                    isActive
                      ? { boxShadow: '0 12px 26px -6px var(--primary-shadow)' }
                      : undefined
                  }
                  className={`relative w-20 h-20 rounded-full flex items-center justify-center text-2xl font-display font-bold transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent)] ${
                    isCompleted
                      ? 'bg-[#10B981] text-white ring-4 ring-[#10B981]/25 shadow-md hover:brightness-105 active:scale-95 cursor-pointer'
                      : isActive
                        ? 'bg-[var(--primary)] text-[var(--primary-text)] ring-8 ring-[var(--primary-soft)] shadow-lg hover:brightness-105 active:scale-95 cursor-pointer'
                        : 'bg-[var(--surface)] border-2 border-[var(--border)] text-[var(--text-muted)] opacity-60 cursor-not-allowed'
                  }`}
                >
                  {isCompleted ? '✓' : isActive ? '★' : '🔒'}
                </button>

                <div className="mt-3 text-center max-w-[190px]">
                  <p
                    className={`font-bold text-sm leading-snug ${
                      isLocked
                        ? 'text-[var(--text-muted)]'
                        : 'text-[var(--text)]'
                    }`}
                  >
                    {lesson.title}
                  </p>
                  <p className="text-xs font-medium text-[var(--text-muted)] mt-0.5">
                    {lesson.exercises.length} ejercicios
                    {isCompleted ? ' · Completada' : ''}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
