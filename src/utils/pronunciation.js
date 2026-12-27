import { supabase } from './supabase.js';

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex !== -1 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => {
      reject(new Error('No se pudo leer el audio grabado.'));
    };
    reader.readAsDataURL(blob);
  });
}

/**
 * Envía una grabación de audio a la Edge Function `evaluate-pronunciation`
 * para evaluar la pronunciación con Gemini.
 */
export async function evaluatePronunciation({
  audioBlob,
  targetText,
  language,
  profileName,
}) {
  if (!supabase) {
    return {
      ok: false,
      error:
        'La evaluación de pronunciación requiere conexión con Supabase. Puedes usar "No puedo hablar ahora" para continuar.',
    };
  }

  if (!audioBlob || audioBlob.size === 0) {
    return {
      ok: false,
      error:
        'No se capturó audio. Intenta hablar un poco más cerca del micrófono.',
    };
  }

  try {
    const audioBase64 = await blobToBase64(audioBlob);
    const mimeType = audioBlob.type || 'audio/webm';

    const { data, error } = await supabase.functions.invoke(
      'evaluate-pronunciation',
      {
        body: {
          audioBase64,
          mimeType,
          targetText,
          language,
          profileName,
        },
      }
    );

    if (error) {
      console.warn('Error al invocar evaluate-pronunciation:', error);
      return {
        ok: false,
        error:
          'No pudimos evaluar tu audio en este momento. Inténtalo de nuevo o usa "No puedo hablar ahora".',
      };
    }

    if (data?.error) {
      return {
        ok: false,
        error: String(data.error),
      };
    }

    if (typeof data?.passed !== 'boolean') {
      return {
        ok: false,
        error:
          'Recibimos una respuesta inesperada del evaluador. Intenta nuevamente o usa "No puedo hablar ahora".',
      };
    }

    return {
      ok: true,
      result: {
        passed: Boolean(data.passed),
        score: Number(data.score) || 0,
        heardText: typeof data.heardText === 'string' ? data.heardText : '',
        feedback: typeof data.feedback === 'string' ? data.feedback : '',
      },
    };
  } catch (err) {
    console.warn('Error de red al evaluar pronunciación:', err);
    return {
      ok: false,
      error:
        'Hubo un problema de conexión al evaluar tu pronunciación. Revisa tu internet o usa "No puedo hablar ahora".',
    };
  }
}
