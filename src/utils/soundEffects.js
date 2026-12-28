/**
 * Sistema centralizado de SFX y Voz de Lio (S6-A / S6.1).
 * El estado de silencio (localStorage: duolio_sfx_muted) apaga únicamente
 * SFX y Voz de Lio, sin afectar nunca la pronunciación de las lecciones (speech.js).
 */

const SFX_MUTE_STORAGE_KEY = 'duolio_sfx_muted';

const SFX_VOLUMES = {
  sfx_tap: 0.35,
  sfx_correct: 0.65,
  sfx_wrong: 0.65,
  sfx_combo: 0.65,
  sfx_complete: 0.65,
  sfx_fail: 0.65,
};

const CORRECT_CLIPS = ['correct_1', 'correct_2', 'correct_3'];
const ENCOURAGE_CLIPS = ['encourage_1', 'encourage_2'];

let activeLioAudio = null;
let pendingLioTimer = null;
let victoryUseCelebrate = true;

function getBaseUrl() {
  const baseUrl = import.meta.env.BASE_URL || '/';
  return baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
}

function normalizeLioLang(lang) {
  if (!lang || typeof lang !== 'string') return 'en';
  const lower = lang.toLowerCase();
  if (lower === 'es' || lower.startsWith('es-')) return 'es';
  if (lower === 'pt' || lower.startsWith('pt-')) return 'pt';
  if (lower === 'fr' || lower.startsWith('fr-')) return 'fr';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return 'en';
}

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

/** Devuelve true si los SFX y la Voz de Lio están silenciados. */
export function isSfxMuted() {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(SFX_MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

/** Alterna el silencio de SFX + Voz de Lio, persiste en localStorage y retorna el nuevo estado. */
export function toggleSfxMute() {
  const nextMuted = !isSfxMuted();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SFX_MUTE_STORAGE_KEY, String(nextMuted));
    }
  } catch {
    // Ignorar errores de almacenamiento
  }

  if (nextMuted) {
    stopLioVoice();
  }

  return nextMuted;
}

/** Reproduce un efecto de sonido corto desde /assets/audio/sfx/. */
export function playSfx(name) {
  if (!name || isSfxMuted() || typeof Audio === 'undefined') return;

  const key = name.startsWith('sfx_') ? name : `sfx_${name}`;
  const volume = SFX_VOLUMES[key];
  if (volume === undefined) return;

  try {
    const audio = new Audio(`${getBaseUrl()}assets/audio/sfx/${key}.mp3`);
    audio.volume = volume;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  } catch {
    // Ignorar si el navegador bloquea el audio
  }
}

/** Detiene inmediatamente cualquier clip activo o programado de Lio. */
export function stopLioVoice() {
  if (pendingLioTimer !== null) {
    clearTimeout(pendingLioTimer);
    pendingLioTimer = null;
  }

  if (activeLioAudio) {
    try {
      activeLioAudio.onended = null;
      activeLioAudio.onerror = null;
      activeLioAudio.pause();
      activeLioAudio.currentTime = 0;
    } catch {
      // Ignorar errores al detener audio previo
    }
    activeLioAudio = null;
  }
}

/**
 * Reproduce un clip de voz de Lio desde /assets/audio/lio/.
 * Garantiza cero solapamiento deteniendo cualquier clip previo o pendiente.
 * @param {'greet'|'correct'|'encourage'|'victory'} moment
 * @param {string} courseLang Idioma explícito para 'greet', o idioma del curso (70% curso / 30% 'es')
 * @param {number} delayMs Pausa opcional en ms antes de reproducir el clip
 */
export function playLioVoice(moment, courseLang = 'en', delayMs = 0) {
  stopLioVoice();
  if (isSfxMuted() || typeof Audio === 'undefined') return;

  const startClip = () => {
    let lang;
    if (moment === 'greet') {
      lang = normalizeLioLang(courseLang);
    } else {
      const targetLang = normalizeLioLang(courseLang);
      lang = targetLang === 'es' ? 'es' : Math.random() < 0.7 ? targetLang : 'es';
    }

    let clip;
    if (moment === 'greet') {
      clip = 'greet';
    } else if (moment === 'correct') {
      clip = pickRandom(CORRECT_CLIPS);
    } else if (moment === 'encourage') {
      clip = pickRandom(ENCOURAGE_CLIPS);
    } else if (moment === 'victory') {
      clip = victoryUseCelebrate ? 'celebrate' : 'correct_2';
      victoryUseCelebrate = !victoryUseCelebrate;
    } else {
      return;
    }

    const audio = new Audio(`${getBaseUrl()}assets/audio/lio/${lang}_${clip}.mp3`);
    audio.volume = 0.85;

    const clearIfCurrent = () => {
      if (activeLioAudio === audio) {
        activeLioAudio = null;
      }
    };

    audio.onended = clearIfCurrent;
    audio.onerror = clearIfCurrent;

    activeLioAudio = audio;

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(clearIfCurrent);
      }
    } catch {
      clearIfCurrent();
    }
  };

  if (delayMs > 0) {
    pendingLioTimer = setTimeout(() => {
      pendingLioTimer = null;
      if (!isSfxMuted()) {
        startClip();
      }
    }, delayMs);
  } else {
    startClip();
  }
}

/**
 * Reproduce el saludo de Lio al seleccionar un perfil:
 * - Primer ingreso (totalXp === 0 y sin lecciones completadas): siempre 'es'.
 * - Con progreso (totalXp > 0 o lecciones completadas): 50/50 entre 'es' y el idioma del curso activo.
 */
export function playProfileGreet(profile) {
  const totalXp = typeof profile?.totalXp === 'number' ? profile.totalXp : 0;
  const completedMap = profile?.completedByLanguage;
  const hasCompletedLessons =
    Boolean(completedMap && typeof completedMap === 'object') &&
    Object.values(completedMap).some(
      (list) => Array.isArray(list) && list.length > 0
    );

  const isFirstVisit = totalXp === 0 && !hasCompletedLessons;
  if (isFirstVisit) {
    playLioVoice('greet', 'es');
    return;
  }

  const courseLang = profile?.language ? normalizeLioLang(profile.language) : 'es';
  const chosenLang =
    courseLang === 'es' ? 'es' : Math.random() < 0.5 ? 'es' : courseLang;
  playLioVoice('greet', chosenLang);
}
