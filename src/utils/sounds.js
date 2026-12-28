/**
 * Capa de compatibilidad: delega los sonidos existentes al módulo centralizado soundEffects.js
 * para que todos los componentes usen los .mp3 reales y respeten el botón de silencio.
 */

import { playSfx } from './soundEffects.js';

/** Sonido sutil de toque de ficha o botón */
export function playTapSound() {
  playSfx('sfx_tap');
}

/** Acorde corto ascendente para respuesta correcta */
export function playCorrectSound() {
  playSfx('sfx_correct');
}

/** Tono descendente suave para error */
export function playWrongSound() {
  playSfx('sfx_wrong');
}

/** Fanfarria alegre al completar la lección */
export function playVictorySound() {
  playSfx('sfx_complete');
}

/** Tono empático al quedarse sin vidas */
export function playGameOverSound() {
  playSfx('sfx_fail');
}
