import { useEffect, useRef, useState } from 'react';
import Avatar from './Avatar.jsx';
import BrandLogo from './BrandLogo.jsx';
import ProfileSettingsModal from './ProfileSettingsModal.jsx';
import { LANGUAGES, getLanguageConfig } from '../utils/languages.js';
import {
  isSfxMuted,
  playLioVoice,
  playSfx,
  toggleSfxMute,
} from '../utils/soundEffects.js';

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
  const [sfxMuted, setSfxMuted] = useState(() => isSfxMuted());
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
      <header className="sticky top-0 z-30 bg-[var(--surface)]/95 backdrop-blur border-b-2 border-[var(--ink)]">
        <div className="max-w-lg mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playSfx('sfx_tap');
              setLangMenuOpen(false);
              onSwitchProfile();
            }}
            aria-label="Volver a selección de perfiles"
            title="Cambiar de perfil"
            className="cursor-pointer active:scale-95 transition-transform"
          >
            <BrandLogo size="sm" showIcon={false} />
          </button>

          <div className="flex items-center gap-2 shrink-0">
            {/* 1. Selector de idioma */}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => {
                  playSfx('sfx_tap');
                  setLangMenuOpen((open) => !open);
                }}
                aria-expanded={langMenuOpen}
                aria-haspopup="menu"
                aria-label={`Idioma actual: ${currentLang.fullLabel}. Cambiar idioma`}
                title="Cambiar idioma"
                className={`h-9 px-2.5 rounded-full flex items-center gap-1 pop-btn bg-[var(--surface)] text-xs sm:text-sm font-display font-bold text-[var(--text)] cursor-pointer ${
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
                  className="absolute left-1/2 -translate-x-1/2 mt-2 w-52 rounded-2xl bg-[var(--surface)] pop-card p-2 animate-pop z-40"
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
                            playSfx('sfx_tap');
                            if (lang.id !== currentLang.id) {
                              playLioVoice('greet', lang.id);
                            }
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

            {/* 2. Botón de silencio de SFX y Voz de Lio */}
            <button
              type="button"
              onClick={() => {
                const nextMuted = toggleSfxMute();
                setSfxMuted(nextMuted);
                if (!nextMuted) {
                  playSfx('sfx_tap');
                }
              }}
              aria-label={
                sfxMuted
                  ? 'Activar efectos de sonido y voz de Lio'
                  : 'Silenciar efectos de sonido y voz de Lio'
              }
              aria-pressed={sfxMuted}
              title={
                sfxMuted
                  ? 'Sonido de efectos y Lio silenciado'
                  : 'Silenciar efectos y voz de Lio'
              }
              className="h-9 w-9 rounded-full flex items-center justify-center pop-btn bg-[var(--surface)] text-sm cursor-pointer shrink-0"
            >
              <span aria-hidden="true">{sfxMuted ? '🔇' : '🔊'}</span>
            </button>

            {/* 3. Píldora combinada racha + XP (abre el Tablero Familiar) */}
            <button
              type="button"
              onClick={() => {
                playSfx('sfx_tap');
                setLangMenuOpen(false);
                onOpenFamilyBoard();
              }}
              aria-label="Abrir Tablero Familiar"
              title="Abrir Tablero Familiar"
              className="h-9 px-2.5 rounded-full flex items-center gap-1.5 pop-btn bg-[var(--primary-soft)] text-xs sm:text-sm font-display font-bold text-[var(--text)] tabular-nums cursor-pointer"
            >
              <span className="inline-flex items-center gap-0.5">
                <span aria-hidden="true">🔥</span>
                <span>{profile.streak}</span>
              </span>
              <span className="opacity-45" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-0.5">
                <span aria-hidden="true">⚡</span>
                <span>{profile.totalXp}</span>
              </span>
            </button>

            {/* 4. Avatar del perfil activo (abre modal de avatar, nombre, tema y cambio de perfil) */}
            <button
              type="button"
              onClick={() => {
                playSfx('sfx_tap');
                setLangMenuOpen(false);
                setSettingsOpen(true);
              }}
              aria-label={`Configurar perfil de ${profile.name}`}
              title={`Perfil de ${profile.name} — Personalizar o cambiar`}
              className="flex items-center gap-1.5 rounded-full sm:pr-2 py-0.5 hover:bg-[var(--bg)] active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Avatar
                avatarId={profile.avatarId}
                name={profile.name}
                size="xs"
                className="border-[var(--ink)]!"
              />
              <span className="hidden sm:inline font-display font-bold text-xs text-[var(--text)] truncate max-w-[72px]">
                {profile.name}
              </span>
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
