/**
 * Utilidad de pronunciación híbrida:
 * 1) Intenta reproducir `${BASE_URL}assets/audio/lessons/${exerciseId}.mp3` con Audio() nativo.
 * 2) Si falla o no existe el .mp3, usa Web Speech API como respaldo automático.
 */

import { stopLioVoice } from './soundEffects.js';

let activeAudio = null;
let playbackToken = 0;

export function isSpeechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function isAudioSupported() {
  return typeof Audio !== 'undefined' || isSpeechSupported();
}

function pickVoiceForLang(lang) {
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const normalized = lang.toLowerCase();
  const baseLang = normalized.split('-')[0];

  return (
    voices.find((v) => v.lang.toLowerCase() === normalized) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(baseLang)) ||
    null
  );
}

function speakWithWebSpeech(text, lang = 'en-US', rate = 1.0) {
  if (!text || !isSpeechSupported()) return false;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    const voice = pickVoiceForLang(lang);
    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  playbackToken += 1;

  if (activeAudio) {
    try {
      activeAudio.onerror = null;
      activeAudio.onended = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignorar errores al detener audio previo
    }
    activeAudio = null;
  }

  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignorar errores si la síntesis no está activa
    }
  }
}

/**
 * Reproduce la pronunciación del ejercicio usando .mp3 natural si existe,
 * con respaldo automático en Web Speech API.
 * @param {string} text Texto de respaldo para Web Speech API
 * @param {string} lang Código BCP-47 (ej. "en-US" o "pt-BR")
 * @param {number} rate Velocidad (1.0 normal, 0.72 lento)
 * @param {string|null} exerciseId Identificador del ejercicio (ej. "e1", "pt_e1")
 * @returns {boolean} true si se inició algún intento de reproducción
 */
export function speakText(
  text,
  lang = 'en-US',
  rate = 1.0,
  exerciseId = null
) {
  stopLioVoice();
  stopSpeaking();
  const currentToken = playbackToken;

  if (exerciseId && typeof Audio !== 'undefined') {
    const baseUrl = import.meta.env.BASE_URL || '/';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const audioUrl = `${normalizedBase}assets/audio/lessons/${exerciseId}.mp3`;

    let fellBack = false;
    const audio = new Audio(audioUrl);
    audio.playbackRate = rate;

    if ('preservesPitch' in audio) audio.preservesPitch = true;
    if ('webkitPreservesPitch' in audio) audio.webkitPreservesPitch = true;
    if ('mozPreservesPitch' in audio) audio.mozPreservesPitch = true;

    const triggerFallback = () => {
      if (fellBack || currentToken !== playbackToken) return;
      fellBack = true;
      if (activeAudio === audio) {
        activeAudio = null;
      }
      speakWithWebSpeech(text, lang, rate);
    };

    audio.onerror = triggerFallback;
    audio.onended = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
    };

    activeAudio = audio;

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(triggerFallback);
      }
      return true;
    } catch {
      triggerFallback();
      return true;
    }
  }

  return speakWithWebSpeech(text, lang, rate);
}
