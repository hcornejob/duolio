import { useEffect, useState } from 'react';
import Avatar from './Avatar.jsx';
import { AVATARS } from '../utils/avatars.js';
import { THEMES } from '../utils/themes.js';
import { playTapSound } from '../utils/sounds.js';

export default function ProfileSettingsModal({
  profile,
  onClose,
  onUpdateProfile,
  onSwitchProfile,
  onResetProfileProgress,
}) {
  const [nameInput, setNameInput] = useState(profile.name);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setNameInput(profile.name);
  }, [profile.name]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleSaveName(event) {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameInput(profile.name);
      return;
    }
    if (trimmed !== profile.name) {
      playTapSound();
      onUpdateProfile({ name: trimmed });
    }
  }

  const familyAvatars = AVATARS.filter((a) => a.group === 'familia');
  const mascotAvatars = AVATARS.filter((a) => a.group === 'mascotas');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-settings-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 sm:p-6 shadow-2xl animate-slide-up text-[var(--text)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del modal */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar avatarId={profile.avatarId} name={profile.name} size="md" />
            <div className="min-w-0">
              <h2
                id="profile-settings-title"
                className="font-display text-xl font-bold text-[var(--text)] truncate"
              >
                Perfil de {profile.name}
              </h2>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Personaliza tu avatar, nombre y tema
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playTapSound();
              onClose();
            }}
            aria-label="Cerrar configuración"
            className="w-9 h-9 rounded-full bg-[var(--bg)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] flex items-center justify-center font-bold active:scale-95 transition-all cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Nombre visible */}
        <form onSubmit={handleSaveName} className="mb-6">
          <label
            htmlFor="profile-name-input"
            className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2"
          >
            Nombre visible
          </label>
          <div className="flex items-center gap-2">
            <input
              id="profile-name-input"
              type="text"
              maxLength={18}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={handleSaveName}
              className="flex-1 min-w-0 px-4 py-2.5 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              placeholder="Tu nombre"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-full bg-[var(--primary)] text-[var(--primary-text)] font-bold text-xs uppercase tracking-wider active:scale-95 transition-all cursor-pointer shrink-0"
            >
              Guardar
            </button>
          </div>
        </form>

        {/* Galería de 10 avatares */}
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
            Elige tu avatar (10 disponibles)
          </div>

          <p className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
            Familia
          </p>
          <div className="grid grid-cols-5 gap-2 mb-3">
            {familyAvatars.map((item) => {
              const isSelected = profile.avatarId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onUpdateProfile({ avatarId: item.id });
                  }}
                  title={item.label}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-2xl transition-all active:scale-95 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--primary-soft)] ring-2 ring-[var(--primary)]'
                      : 'hover:bg-[var(--bg)]'
                  }`}
                >
                  <Avatar avatarId={item.id} name={item.label} size="sm" />
                  <span className="text-[11px] font-semibold text-[var(--text)] truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] font-semibold text-[var(--text-muted)] mb-2">
            Mascotas
          </p>
          <div className="grid grid-cols-5 gap-2">
            {mascotAvatars.map((item) => {
              const isSelected = profile.avatarId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onUpdateProfile({ avatarId: item.id });
                  }}
                  title={item.label}
                  className={`flex flex-col items-center gap-1 p-1.5 rounded-2xl transition-all active:scale-95 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--primary-soft)] ring-2 ring-[var(--primary)]'
                      : 'hover:bg-[var(--bg)]'
                  }`}
                >
                  <Avatar avatarId={item.id} name={item.label} size="sm" />
                  <span className="text-[11px] font-semibold text-[var(--text)] truncate max-w-full">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Los 7 temas de DESIGN_SYSTEM.md */}
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
            Tema de color
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {THEMES.map((theme) => {
              const isSelected = profile.theme === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onUpdateProfile({ theme: theme.id });
                  }}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl border text-left transition-all active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--primary-soft)] border-[var(--primary)] ring-2 ring-[var(--primary)]'
                      : 'bg-[var(--bg)] border-[var(--border)] hover:border-[var(--primary)]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-[var(--text)] truncate">
                      {theme.name}
                    </span>
                    <span className="block text-[10px] text-[var(--text-muted)]">
                      {theme.mode}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: theme.bg }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: theme.primary }}
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: theme.accent }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Acciones de perfil y reinicio */}
        <div className="pt-4 border-t border-[var(--border)] space-y-2.5">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              onClose();
              onSwitchProfile();
            }}
            className="btn-primary-pill w-full py-3.5 font-bold text-sm uppercase tracking-wider cursor-pointer"
          >
            Cambiar de perfil
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setConfirmReset(true);
              }}
              className="w-full py-2.5 rounded-full text-xs font-bold text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-all cursor-pointer"
            >
              🗑️ Reiniciar progreso de {profile.name}
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-[#F43F5E]/10 border border-[#F43F5E]/40 space-y-2.5 animate-pop">
              <p className="text-xs font-semibold text-[var(--text)] text-center">
                ¿Seguro que deseas borrar las lecciones, XP y racha de{' '}
                <span className="font-bold">{profile.name}</span>?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setConfirmReset(false);
                  }}
                  className="flex-1 py-2 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text)] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onResetProfileProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="flex-1 py-2 rounded-full bg-[#F43F5E] text-white text-xs font-bold cursor-pointer"
                >
                  Sí, reiniciar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
