import { useCallback, useEffect, useRef, useState } from 'react';
import Avatar from './Avatar.jsx';
import { AVATARS } from '../utils/avatars.js';
import { INITIAL_PROFILES } from '../utils/storage.js';
import { applyTheme, THEMES } from '../utils/themes.js';
import { playSfx } from '../utils/soundEffects.js';

export default function ProfileSettingsModal({
  profile,
  onClose,
  onUpdateProfile,
  onSwitchProfile,
  onResetProfileProgress,
}) {
  const [draftName, setDraftName] = useState(profile.name);
  const [draftAvatarId, setDraftAvatarId] = useState(profile.avatarId);
  const [draftTheme, setDraftTheme] = useState(profile.theme);
  const [confirmReset, setConfirmReset] = useState(false);

  const savedThemeRef = useRef(profile.theme);
  const didSaveRef = useRef(false);

  // Previsualizar tema en borrador mientras el modal está abierto
  useEffect(() => {
    applyTheme(draftTheme);
  }, [draftTheme]);

  // Al desmontar sin guardar, revertir data-theme al tema guardado
  useEffect(() => {
    const originalTheme = savedThemeRef.current;
    return () => {
      if (!didSaveRef.current) {
        applyTheme(originalTheme);
      }
    };
  }, []);

  const handleCancel = useCallback(() => {
    applyTheme(savedThemeRef.current);
    onClose();
  }, [onClose]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        handleCancel();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleCancel]);

  function handleSave(event) {
    event.preventDefault();
    const trimmedName = draftName.trim() || profile.name;
    didSaveRef.current = true;
    playSfx('sfx_tap');

    const patch = {};
    if (trimmedName !== profile.name) patch.name = trimmedName;
    if (draftAvatarId !== profile.avatarId) patch.avatarId = draftAvatarId;
    if (draftTheme !== profile.theme) patch.theme = draftTheme;

    if (Object.keys(patch).length > 0) {
      onUpdateProfile(patch);
    }
    onClose();
  }

  const ownHumanAvatarId =
    INITIAL_PROFILES.find((p) => p.id === profile.id)?.avatarId ||
    `avatar_${profile.id}_base`;
  const ownHumanAvatar = AVATARS.find((a) => a.id === ownHumanAvatarId);
  const mascotAvatars = AVATARS.filter((a) => a.group === 'mascotas');
  const availableAvatars = ownHumanAvatar
    ? [ownHumanAvatar, ...mascotAvatars]
    : mascotAvatars;
  const previewName = draftName.trim() || profile.name;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-settings-title"
      onClick={handleCancel}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] flex flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[var(--surface)] pop-card animate-slide-up text-[var(--text)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera fija del modal */}
        <div className="shrink-0 px-5 pt-4 pb-3.5 sm:px-6 sm:pt-5 sm:pb-4 border-b-2 border-[var(--ink)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar avatarId={draftAvatarId} name={previewName} size="md" />
            <div className="min-w-0">
              <h2
                id="profile-settings-title"
                className="font-display text-xl font-bold text-[var(--text)] truncate"
              >
                Perfil de {previewName}
              </h2>
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Personaliza tu avatar, nombre y tema
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playSfx('sfx_tap');
              handleCancel();
            }}
            aria-label="Cerrar configuración"
            className="w-9 h-9 rounded-full bg-[var(--bg)] pop-btn text-[var(--text-muted)] hover:text-[var(--text)] flex items-center justify-center font-bold cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={handleSave}
          className="flex flex-col flex-1 min-h-0 overflow-hidden"
        >
          {/* Body con scroll interno */}
          <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
            {/* Nombre visible */}
            <div>
              <label
                htmlFor="profile-name-input"
                className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5"
              >
                Nombre visible
              </label>
              <input
                id="profile-name-input"
                type="text"
                maxLength={18}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-4 py-2 rounded-2xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                placeholder="Tu nombre"
              />
            </div>

            {/* Avatares exclusivos: humano propio + 5 mascotas */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Elige tu avatar ({availableAvatars.length} disponibles)
              </div>

              <div className="grid grid-cols-3 gap-2">
                {availableAvatars.map((item) => {
                  const isSelected = draftAvatarId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playSfx('sfx_tap');
                        setDraftAvatarId(item.id);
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
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Tema de color
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {THEMES.map((theme) => {
                  const isSelected = draftTheme === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        playSfx('sfx_tap');
                        setDraftTheme(theme.id);
                      }}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl text-left pop-btn cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--primary-soft)] ring-2 ring-[var(--primary)]'
                          : 'bg-[var(--bg)]'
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

            {/* Acción de peligro: reiniciar progreso */}
            <div className="pt-3 border-t border-[var(--border)]">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => {
                    playSfx('sfx_tap');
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
                        playSfx('sfx_tap');
                        setConfirmReset(false);
                      }}
                      className="flex-1 py-2 rounded-full bg-[var(--surface)] pop-btn text-xs font-bold text-[var(--text)] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('sfx_tap');
                        didSaveRef.current = true;
                        onResetProfileProgress();
                        setConfirmReset(false);
                        onClose();
                      }}
                      className="flex-1 py-2 rounded-full bg-[#F43F5E] text-white pop-btn text-xs font-bold cursor-pointer"
                    >
                      Sí, reiniciar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer fijo: siempre visible sin scrollear */}
          <div className="shrink-0 px-4 py-3.5 sm:px-6 border-t-2 border-[var(--ink)] bg-[var(--surface)] flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playSfx('sfx_tap');
                handleCancel();
                onSwitchProfile();
              }}
              className="pop-btn px-3.5 py-3 rounded-full bg-[var(--bg)] text-[var(--text)] font-bold text-xs sm:text-sm uppercase tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
            >
              Cambiar perfil
            </button>

            <button
              type="submit"
              className="btn-primary-pill pop-btn flex-1 min-w-0 px-4 py-3 font-bold text-xs sm:text-sm uppercase tracking-wide whitespace-nowrap cursor-pointer"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
