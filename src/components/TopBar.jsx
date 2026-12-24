import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar.jsx';
import ProfileSettingsModal from './ProfileSettingsModal.jsx';
import { LANGUAGES, getLanguageConfig } from '../utils/languages.js';
import { playTapSound } from '../utils/sounds.js';

export default function TopBar({
  profile,
  onSelectLanguage,
  onUpdateProfile,
  onResetProfileProgress,
  onSwitchProfile,
  onOpenFamilyBoard,
}) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const langMenuRef = useRef(null);

  const currentLang = getLanguageConfig(profile.language);

  useEffect(() => {
    if (!langMenuOpen) return;

    function handleClickOutside(event) {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target)) {
        setLangMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 bg-[var(--surface)]/92 backdrop-blur border-b border-[var(--border)]">
        <div className="max-w-lg mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
          {/* Botón del perfil activo (abre modal de avatar, nombre, tema y cambio de perfil) */}
          <button
            type="button"
            onClick={() => {
              playTapSound();
              setLangMenuOpen(false);
              setSettingsOpen(true);
            }}
            aria-label={`Configurar perfil de ${profile.name}`}
            title="Personalizar perfil o cambiar usuario"
            className="flex items-center gap-2 min-w-0 rounded-full pr-2.5 py-1 hover:bg-[var(--bg)] active:scale-95 transition-all cursor-pointer"
          >
            <Avatar
              avatarId={profile.avatarId}
              name={profile.name}
              size="xs"
            />
            <div className="min-w-0 text-left">
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-[var(--text)] block leading-none truncate max-w-[96px] sm:max-w-[130px]">
                {profile.name}
              </span>
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate block mt-0.5">
                {currentLang.subtitle}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--border)]"
              title="Racha diaria"
            >
              <span className="text-sm leading-none" aria-hidden="true">
                🔥
              </span>
              <span className="font-bold text-[var(--text)] text-xs sm:text-sm tabular-nums">
                {profile.streak}
              </span>
            </div>

            <div
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--primary-soft)] border border-[var(--border)]"
              title="XP acumulados"
            >
              <span className="text-sm leading-none" aria-hidden="true">
                ⚡
              </span>
              <span className="font-bold text-[var(--text)] text-xs sm:text-sm tabular-nums">
                {profile.totalXp}
                <span className="hidden sm:inline"> XP</span>
              </span>
            </div>

            {/* Selector de idioma */}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  setLangMenuOpen((open) => !open);
                }}
                aria-expanded={langMenuOpen}
                aria-haspopup="menu"
                aria-label={`Idioma actual: ${currentLang.fullLabel}. Cambiar idioma`}
                title="Cambiar idioma"
                className={`h-9 px-2.5 rounded-full flex items-center gap-1 border border-[var(--border)] bg-[var(--surface)] text-xs sm:text-sm font-bold text-[var(--text)] shadow-xs active:scale-95 transition-all cursor-pointer ${
                  langMenuOpen ? 'ring-2 ring-[var(--primary)]' : ''
                }`}
              >
                <span aria-hidden="true">{currentLang.flag}</span>
                <span>{currentLang.shortLabel}</span>
              </button>

              {langMenuOpen && (
                <div
                  role="menu"
                  aria-label="Seleccionar idioma"
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-2 shadow-xl animate-pop z-40"
                >
                  <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Idioma de práctica
                  </div>
                  <div className="flex flex-col gap-1">
                    {LANGUAGES.map((lang) => {
                      const isSelected = currentLang.id === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => {
                            playTapSound();
                            onSelectLanguage(lang.id);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-all active:scale-[0.98] cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--primary-soft)] ring-2 ring-[var(--primary)] text-[var(--text)]'
                              : 'hover:bg-[var(--bg)] text-[var(--text)]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-lg leading-none" aria-hidden="true">
                              {lang.flag}
                            </span>
                            <div className="min-w-0">
                              <span className="block text-sm font-semibold truncate">
                                {lang.label}
                              </span>
                              <span className="block text-[11px] text-[var(--text-muted)]">
                                {lang.bcp47}
                              </span>
                            </div>
                          </div>
                          {isSelected && (
                            <span className="text-xs font-bold text-[var(--primary)]">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Botón Tablero Familiar */}
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setLangMenuOpen(false);
                onOpenFamilyBoard();
              }}
              aria-label="Abrir Tablero Familiar"
              title="Tablero Familiar"
              className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-base shadow-xs hover:border-[var(--primary)] active:scale-95 transition-all cursor-pointer"
            >
              <span aria-hidden="true">🏆</span>
            </button>
          </div>
        </div>
      </header>

      {settingsOpen && (
        <ProfileSettingsModal
          profile={profile}
          onClose={() => setSettingsOpen(false)}
          onUpdateProfile={onUpdateProfile}
          onSwitchProfile={onSwitchProfile}
          onResetProfileProgress={onResetProfileProgress}
        />
      )}
    </>
  );
}
