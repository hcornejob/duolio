import { useEffect, useRef, useState } from 'react';
import { AudioControls } from './MultipleChoice.jsx';
import { stopSpeaking } from '../../utils/speech.js';
import { playTapSound } from '../../utils/sounds.js';
import { evaluatePronunciation } from '../../utils/pronunciation.js';

const MAX_RECORDING_MS = 8000;
const MIME_CANDIDATES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];

function getSupportedMimeType() {
  if (
    typeof window === 'undefined' ||
    typeof window.MediaRecorder === 'undefined'
  ) {
    return '';
  }

  if (typeof window.MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }

  for (const mime of MIME_CANDIDATES) {
    if (window.MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

function isRecordingSupported() {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined'
  );
}

export default function SpeakExercise({
  exercise,
  language,
  profileName,
  disabled,
  onResult,
  onSkipSpeak,
}) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'recording' | 'evaluating'
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const maxTimerRef = useRef(null);
  const tickTimerRef = useRef(null);
  const discardOnStopRef = useRef(false);
  const isMountedRef = useRef(true);

  function clearTimers() {
    if (maxTimerRef.current) {
      clearTimeout(maxTimerRef.current);
      maxTimerRef.current = null;
    }
    if (tickTimerRef.current) {
      clearInterval(tickTimerRef.current);
      tickTimerRef.current = null;
    }
  }

  function releaseStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignorar errores al liberar pistas
        }
      });
      streamRef.current = null;
    }
  }

  function stopAndCleanup(discard = true) {
    discardOnStopRef.current = discard;
    clearTimers();

    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        releaseStream();
      }
    } else {
      releaseStream();
    }
    mediaRecorderRef.current = null;
  }

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopAndCleanup(true);
    };
  }, []);

  async function handleStartRecording() {
    if (disabled || status !== 'idle') return;
    setErrorMessage('');
    stopSpeaking();

    if (!isRecordingSupported()) {
      setErrorMessage(
        'Tu navegador no permite grabar audio. Puedes tocar "No puedo hablar ahora" para continuar sin perder vidas.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!isMountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      chunksRef.current = [];
      discardOnStopRef.current = false;

      const mimeType = getSupportedMimeType();
      const recorder = mimeType
        ? new window.MediaRecorder(stream, { mimeType })
        : new window.MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        clearTimers();
        releaseStream();
        mediaRecorderRef.current = null;
        if (isMountedRef.current) {
          setStatus('idle');
          setElapsedSeconds(0);
          setErrorMessage(
            'Ocurrió un problema con el micrófono. Inténtalo de nuevo o usa "No puedo hablar ahora".'
          );
        }
      };

      recorder.onstop = async () => {
        clearTimers();
        releaseStream();
        mediaRecorderRef.current = null;

        const shouldDiscard = discardOnStopRef.current;
        const resolvedMime =
          recorder.mimeType || mimeType || 'audio/webm';
        const audioBlob = new Blob(chunksRef.current, { type: resolvedMime });
        chunksRef.current = [];

        if (shouldDiscard || !isMountedRef.current) {
          return;
        }

        if (audioBlob.size === 0) {
          setStatus('idle');
          setElapsedSeconds(0);
          setErrorMessage(
            'No se grabó audio. Toca el micrófono, habla claro y vuelve a tocar para detener.'
          );
          return;
        }

        setStatus('evaluating');
        setElapsedSeconds(0);

        const response = await evaluatePronunciation({
          audioBlob,
          targetText: exercise.audio_text,
          language,
          profileName,
        });

        if (!isMountedRef.current) return;

        if (!response.ok) {
          setStatus('idle');
          setErrorMessage(response.error);
          return;
        }

        setStatus('idle');
        onResult(response.result);
      };

      recorder.start();
      setStatus('recording');
      setElapsedSeconds(0);

      tickTimerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => Math.min(8, prev + 1));
      }, 1000);

      maxTimerRef.current = setTimeout(() => {
        stopAndCleanup(false);
      }, MAX_RECORDING_MS);
    } catch (err) {
      clearTimers();
      releaseStream();
      mediaRecorderRef.current = null;

      if (!isMountedRef.current) return;

      const errName = err?.name || '';
      if (
        errName === 'NotAllowedError' ||
        errName === 'PermissionDeniedError'
      ) {
        setErrorMessage(
          'Necesitamos permiso para usar el micrófono. Si prefieres, toca "No puedo hablar ahora" para seguir sin perder vidas.'
        );
      } else if (errName === 'NotFoundError') {
        setErrorMessage(
          'No encontramos un micrófono conectado. Puedes usar "No puedo hablar ahora" para continuar sin perder vidas.'
        );
      } else {
        setErrorMessage(
          'No pudimos activar el micrófono en este dispositivo. Puedes usar "No puedo hablar ahora" para continuar.'
        );
      }
      setStatus('idle');
      setElapsedSeconds(0);
    }
  }

  function handleMicToggle() {
    if (disabled || status === 'evaluating') return;
    playTapSound();

    if (status === 'recording') {
      stopAndCleanup(false);
    } else {
      handleStartRecording();
    }
  }

  function handleSkip() {
    stopAndCleanup(true);
    onSkipSpeak();
  }

  const isRecording = status === 'recording';
  const isEvaluating = status === 'evaluating';

  return (
    <div className="w-full flex flex-col">
      <div className="mb-5">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full mb-2.5">
          Pronunciación
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)] leading-snug">
          {exercise.prompt}
        </h2>
      </div>

      {/* Tarjeta de frase objetivo */}
      <div
        className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-5 mb-6"
        style={{ boxShadow: 'var(--card-shadow)' }}
      >
        <p className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)] leading-snug">
          {exercise.audio_text}
        </p>
        {exercise.translation && (
          <p className="text-sm font-medium text-[var(--text-muted)] mt-2">
            {exercise.translation}
          </p>
        )}
        <AudioControls
          audioText={exercise.audio_text}
          language={language}
          exerciseId={exercise.id}
        />
      </div>

      {/* Botón táctil de micrófono */}
      <div className="flex flex-col items-center justify-center py-4 gap-3">
        <div className="relative flex items-center justify-center">
          {isRecording && (
            <span
              className="absolute inset-0 rounded-full bg-[var(--primary)] opacity-30 animate-ping"
              aria-hidden="true"
            />
          )}
          <button
            type="button"
            disabled={disabled || isEvaluating}
            onClick={handleMicToggle}
            aria-label={
              isRecording ? 'Detener grabación' : 'Empezar a grabar voz'
            }
            style={{
              boxShadow: isRecording
                ? '0 14px 32px -6px rgba(244, 63, 94, 0.45)'
                : '0 14px 28px -8px var(--primary-shadow)',
              backgroundColor: isRecording ? '#F43F5E' : 'var(--primary)',
              color: isRecording ? '#FFFFFF' : 'var(--primary-text)',
            }}
            className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center text-4xl active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
              isEvaluating ? 'animate-pulse' : ''
            }`}
          >
            <span aria-hidden="true">
              {isRecording ? '⏹️' : isEvaluating ? '⏳' : '🎙️'}
            </span>
          </button>
        </div>

        <p className="text-sm font-bold text-[var(--text)] text-center">
          {isEvaluating
            ? 'Evaluando pronunciación...'
            : isRecording
              ? `Grabando... ${elapsedSeconds}s / 8s (toca para enviar)`
              : 'Toca el micrófono para hablar'}
        </p>

        {!disabled && !isRecording && !isEvaluating && (
          <p className="text-xs font-medium text-[var(--text-muted)] text-center max-w-xs">
            Escucha la frase si lo necesitas y repítela con voz clara.
          </p>
        )}
      </div>

      {/* Mensaje amable de error / permisos */}
      {errorMessage && (
        <div
          role="alert"
          className="mt-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] px-4 py-3 text-sm font-medium text-[var(--text)] text-center animate-pop"
          style={{ boxShadow: 'var(--card-shadow)' }}
        >
          {errorMessage}
        </div>
      )}

      {/* Botón para omitir ejercicios de voz sin perder vidas */}
      {!disabled && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            disabled={isEvaluating}
            onClick={handleSkip}
            className="px-5 py-2.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-sm font-bold text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--primary)] active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            No puedo hablar ahora
          </button>
        </div>
      )}
    </div>
  );
}
