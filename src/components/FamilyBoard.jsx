import { useState } from 'react';
import Avatar from './Avatar.jsx';
import { hasPracticedToday } from '../utils/storage.js';
import { playTapSound } from '../utils/sounds.js';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function FamilyBoard({
  familyData,
  activeProfileId,
  onUpdateWeeklyGoal,
  onBack,
  onSelectProfile,
}) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(familyData.weeklyGoal));

  const totalWeeklyXp = familyData.profiles.reduce(
    (sum, p) => sum + (p.weeklyXp || 0),
    0
  );
  const goal = Math.max(10, familyData.weeklyGoal || 250);
  const goalPercent = Math.min(100, Math.round((totalWeeklyXp / goal) * 100));
  const goalReached = totalWeeklyXp >= goal;

  const sortedProfiles = [...familyData.profiles].sort((a, b) => {
    if (b.totalXp !== a.totalXp) return b.totalXp - a.totalXp;
    return b.streak - a.streak;
  });

  function handleSaveGoal(event) {
    event.preventDefault();
    playTapSound();
    onUpdateWeeklyGoal(goalInput);
    setEditingGoal(false);
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      {/* Barra superior del tablero */}
      <header className="sticky top-0 z-20 bg-[var(--surface)]/92 backdrop-blur border-b border-[var(--border)]">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--bg)] border border-[var(--border)] text-sm font-bold text-[var(--text)] active:scale-95 transition-all cursor-pointer"
          >
            <span aria-hidden="true">←</span>
            <span>Volver</span>
          </button>

          <h1 className="font-display text-lg font-bold text-[var(--text)] flex items-center gap-1.5">
            <span aria-hidden="true">🏆</span>
            <span>Tablero Familiar</span>
          </h1>

          <div className="w-16" aria-hidden="true" />
        </div>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto px-4 pt-6 pb-12 space-y-6">
        {/* Tarjeta Meta Familiar Semanal */}
        <section
          className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 animate-pop"
          style={{ boxShadow: 'var(--card-shadow)' }}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full mb-2">
                Meta Familiar Semanal
              </span>
              <div className="font-display text-2xl font-bold text-[var(--text)] tabular-nums">
                {totalWeeklyXp} / {goal} XP
              </div>
              <p className="text-xs font-medium text-[var(--text-muted)] mt-0.5">
                {goalReached
                  ? '🎉 ¡Meta semanal alcanzada en familia!'
                  : `Faltan ${goal - totalWeeklyXp} XP entre todos esta semana`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                playTapSound();
                setGoalInput(String(goal));
                setEditingGoal((prev) => !prev);
              }}
              className="px-3 py-1.5 rounded-full bg-[var(--bg)] border border-[var(--border)] text-xs font-bold text-[var(--text)] active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {editingGoal ? 'Cerrar' : '✏️ Meta'}
            </button>
          </div>

          {/* Barra de progreso */}
          <div
            className="w-full h-4 rounded-full bg-[var(--border)] overflow-hidden"
            role="progressbar"
            aria-valuenow={goalPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.max(goalPercent, totalWeeklyXp > 0 ? 6 : 0)}%`,
                backgroundColor: goalReached ? '#10B981' : 'var(--primary)',
              }}
            />
          </div>

          {/* Editor inline de meta semanal */}
          {editingGoal && (
            <form
              onSubmit={handleSaveGoal}
              className="mt-4 pt-4 border-t border-[var(--border)] space-y-2.5 animate-pop"
            >
              <label
                htmlFor="weekly-goal-input"
                className="block text-xs font-bold text-[var(--text-muted)]"
              >
                Ajustar meta semanal (XP):
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="weekly-goal-input"
                  type="number"
                  min={10}
                  max={5000}
                  step={10}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-sm font-bold text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-text)] text-xs font-bold uppercase tracking-wider active:scale-95 transition-all cursor-pointer"
                >
                  Guardar
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[150, 250, 400, 500].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setGoalInput(String(preset));
                      onUpdateWeeklyGoal(preset);
                      setEditingGoal(false);
                    }}
                    className="px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {preset} XP
                  </button>
                ))}
              </div>
            </form>
          )}
        </section>

        {/* Ranking familiar ordenado por XP total */}
        <section aria-label="Tabla familiar">
          <div className="flex items-center justify-between px-1 mb-3">
            <h2 className="font-display text-lg font-bold text-[var(--text)]">
              Tabla de posiciones
            </h2>
            <span className="text-xs font-semibold text-[var(--text-muted)]">
              Ordenado por XP total
            </span>
          </div>

          <div className="space-y-3">
            {sortedProfiles.map((profile, idx) => {
              const practicedToday = hasPracticedToday(profile);
              const isCurrent = profile.id === activeProfileId;
              const rankBadge = MEDALS[idx] || `#${idx + 1}`;

              return (
                <div
                  key={profile.id}
                  style={{ boxShadow: 'var(--card-shadow)' }}
                  className={`rounded-2xl bg-[var(--surface)] border p-3.5 flex items-center gap-3 transition-all ${
                    isCurrent
                      ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/50'
                      : 'border-[var(--border)]'
                  }`}
                >
                  <div className="w-8 text-center font-display font-bold text-lg shrink-0">
                    {rankBadge}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onSelectProfile) {
                        playTapSound();
                        onSelectProfile(profile.id);
                      }
                    }}
                    className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                    title={`Entrar como ${profile.name}`}
                  >
                    <Avatar
                      avatarId={profile.avatarId}
                      name={profile.name}
                      size="sm"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display font-bold text-base text-[var(--text)] truncate">
                          {profile.name}
                        </span>
                        {isCurrent && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)]">
                            Tú
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--text-muted)] mt-0.5">
                        <span>🔥 {profile.streak}d</span>
                        <span>⚡ {profile.totalXp} XP</span>
                        <span className="hidden sm:inline">
                          · Semana: {profile.weeklyXp} XP
                        </span>
                      </div>
                    </div>
                  </button>

                  <span
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      practicedToday
                        ? 'bg-[#10B981]/15 text-[#10B981]'
                        : 'bg-[var(--bg)] border border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                  >
                    {practicedToday ? '✅ Hoy listo' : '⏳ Pendiente'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
