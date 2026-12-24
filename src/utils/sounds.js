/**
 * Efectos de sonido cortos sintetizados con Web Audio API (sin archivos MP3 externos).
 */

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone({
  frequency,
  duration = 0.14,
  delay = 0,
  type = 'sine',
  gainPeak = 0.18,
  endFrequency = null,
}) {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const startTime = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(
        endFrequency,
        startTime + duration
      );
    }

    gainNode.gain.setValueAtTime(0.001, startTime);
    gainNode.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  } catch {
    // Ignorar si el navegador bloquea el audio
  }
}

/** Sonido sutil de toque de ficha o botón */
export function playTapSound() {
  playTone({ frequency: 520, duration: 0.055, type: 'sine', gainPeak: 0.08 });
}

/** Acorde corto ascendente para respuesta correcta */
export function playCorrectSound() {
  playTone({ frequency: 523.25, duration: 0.11, delay: 0, type: 'triangle', gainPeak: 0.18 });
  playTone({ frequency: 659.25, duration: 0.18, delay: 0.08, type: 'triangle', gainPeak: 0.2 });
}

/** Tono descendente suave para error */
export function playWrongSound() {
  playTone({
    frequency: 260,
    endFrequency: 185,
    duration: 0.16,
    delay: 0,
    type: 'sawtooth',
    gainPeak: 0.11,
  });
  playTone({
    frequency: 195,
    endFrequency: 145,
    duration: 0.2,
    delay: 0.12,
    type: 'sawtooth',
    gainPeak: 0.1,
  });
}

/** Fanfarria alegre al completar la lección */
export function playVictorySound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone({
      frequency: freq,
      duration: idx === notes.length - 1 ? 0.34 : 0.13,
      delay: idx * 0.09,
      type: 'triangle',
      gainPeak: 0.2,
    });
  });
}

/** Tono empático al quedarse sin vidas */
export function playGameOverSound() {
  const notes = [392.0, 349.23, 293.66];
  notes.forEach((freq, idx) => {
    playTone({
      frequency: freq,
      duration: 0.22,
      delay: idx * 0.15,
      type: 'sine',
      gainPeak: 0.14,
    });
  });
}
