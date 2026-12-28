import Avatar from './Avatar.jsx';
import BrandLogo from './BrandLogo.jsx';
import { THEMES } from '../utils/themes.js';
import { hasPracticedToday } from '../utils/storage.js';
import { playSfx } from '../utils/soundEffects.js';

const THEME_COLOR_MAP = new Map(THEMES.map((t) => [t.id, t]));

export default function ProfileSelector({
  profiles,
  onSelectProfile,
  onOpenFamilyBoard,
}) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col justify-center max-w-lg mx-auto px-4 py-4">
      {/* Cabecera compacta de bienvenida */}
      <header className="text-center mb-5 animate-pop">
        <div className="flex justify-center mb-1.5">
          <BrandLogo size="lg" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[var(--text)] tracking-tight leading-tight">
          ¿Quién practica hoy?
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[var(--text-muted)] mt-0.5">
          Elige tu perfil familiar en DuoLío
        </p>
      </header>

      {/* Lista vertical compacta de perfiles (cero scroll en móvil) */}
      <main>
        <div className="flex flex-col gap-2.5 mb-6">
          {profiles.map((profile) => {
            const themeInfo = THEME_COLOR_MAP.get(profile.theme);
            const practicedToday = hasPracticedToday(profile);

            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => {
                  playSfx('sfx_tap');
                  onSelectProfile(profile.id);
                }}
                className="w-full rounded-2xl bg-[var(--surface)] pop-btn px-3 py-2 flex items-center justify-between gap-2 text-left hover:bg-[var(--primary-soft)] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <Avatar
                    avatarId={profile.avatarId}
                    name={profile.name}
                    size="sm"
                    className="w-12! h-12! border-[var(--ink)]!"
                  />

                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <span className="font-display text-base font-bold text-[var(--text)] leading-tight truncate">
                      {profile.name}
                    </span>
                    {themeInfo && (
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-[var(--ink)] shrink-0"
                        style={{ backgroundColor: themeInfo.primary }}
                        title={`Tema ${themeInfo.name}`}
                      />
                    )}
                    {practicedToday && (
                      <span
                        className="text-[10px] font-display font-bold px-1.5 py-0.5 rounded-full bg-[#10B981] text-white border border-[var(--ink)] leading-none shrink-0"
                        title="Ya practicó hoy"
                      >
                        ✓ Hoy
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-xs font-display font-bold text-[var(--text)] tabular-nums">
                    <span aria-hidden="true">🔥</span>
                    <span>{profile.streak}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--bg)] border border-[var(--border)] text-xs font-display font-bold text-[var(--text)] tabular-nums">
                    <span aria-hidden="true">⚡</span>
                    <span>{profile.totalXp}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </main>

      {/* Acceso directo al Tablero Familiar */}
      <footer className="pt-1">
        <button
          type="button"
          onClick={() => {
            playSfx('sfx_tap');
            onOpenFamilyBoard();
          }}
          className="btn-primary-pill pop-btn w-full py-3.5 font-display font-bold text-base uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <span aria-hidden="true">🏆</span>
          <span>Tablero Familiar</span>
        </button>
      </footer>
    </div>
  );
}
