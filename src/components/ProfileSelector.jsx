import Avatar from './Avatar.jsx';
import { THEMES } from '../utils/themes.js';
import { hasPracticedToday } from '../utils/storage.js';
import { playTapSound } from '../utils/sounds.js';

const THEME_COLOR_MAP = new Map(THEMES.map((t) => [t.id, t]));

export default function ProfileSelector({
  profiles,
  onSelectProfile,
  onOpenFamilyBoard,
}) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col max-w-lg mx-auto px-5 py-8">
      {/* Cabecera de bienvenida */}
      <header className="text-center mb-8 animate-pop">
        <div
          className="w-14 h-14 mx-auto rounded-full bg-[var(--primary)] text-[var(--primary-text)] flex items-center justify-center font-display font-bold text-2xl shadow-lg mb-3"
          style={{ boxShadow: '0 10px 24px -6px var(--primary-shadow)' }}
          aria-hidden="true"
        >
          D
        </div>
        <h1 className="font-display text-3xl font-bold text-[var(--text)] tracking-tight">
          ¿Quién practica hoy?
        </h1>
        <p className="text-sm font-medium text-[var(--text-muted)] mt-1.5">
          Elige tu perfil familiar en DuoLio para continuar
        </p>
      </header>

      {/* Grid de perfiles */}
      <main className="flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-2 gap-3.5 mb-8">
          {profiles.map((profile, idx) => {
            const themeInfo = THEME_COLOR_MAP.get(profile.theme);
            const practicedToday = hasPracticedToday(profile);
            const isLastOdd =
              profiles.length % 2 === 1 && idx === profiles.length - 1;

            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => {
                  playTapSound();
                  onSelectProfile(profile.id);
                }}
                style={{ boxShadow: 'var(--card-shadow)' }}
                className={`relative rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-4 flex flex-col items-center text-center hover:border-[var(--primary)] active:scale-95 transition-all cursor-pointer ${
                  isLastOdd ? 'col-span-2 max-w-[220px] w-full mx-auto' : ''
                }`}
              >
                {/* Indicador sutil del tema del perfil */}
                {themeInfo && (
                  <span
                    className="absolute top-3 right-3 w-3.5 h-3.5 rounded-full border border-black/15"
                    style={{ backgroundColor: themeInfo.primary }}
                    title={`Tema ${themeInfo.name}`}
                  />
                )}

                {practicedToday && (
                  <span
                    className="absolute top-2.5 left-2.5 text-xs font-bold px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981]"
                    title="Ya practicó hoy"
                  >
                    ✓ Hoy
                  </span>
                )}

                <div className="mt-1 mb-3">
                  <Avatar
                    avatarId={profile.avatarId}
                    name={profile.name}
                    size="lg"
                  />
                </div>

                <span className="font-display text-lg font-bold text-[var(--text)] leading-tight">
                  {profile.name}
                </span>

                <div className="mt-2 flex items-center gap-2 text-xs font-bold text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)]">
                    <span aria-hidden="true">🔥</span>
                    <span className="tabular-nums">{profile.streak}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)]">
                    <span aria-hidden="true">⚡</span>
                    <span className="tabular-nums">{profile.totalXp}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      {/* Acceso directo al Tablero Familiar */}
      <footer className="pt-2">
        <button
          type="button"
          onClick={() => {
            playTapSound();
            onOpenFamilyBoard();
          }}
          className="btn-primary-pill w-full py-4 font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
        >
          <span aria-hidden="true">🏆</span>
          <span>Tablero Familiar</span>
        </button>
      </footer>
    </div>
  );
}
