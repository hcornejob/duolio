import { useEffect, useRef, useState } from 'react';
import Mascot from './Mascot.jsx';
import MultipleChoice, { AudioControls } from './exercises/MultipleChoice.jsx';
import WordOrder from './exercises/WordOrder.jsx';
import MatchPairs from './exercises/MatchPairs.jsx';
import SpeakExercise from './exercises/SpeakExercise.jsx';
import {
  isSfxMuted,
  playLioVoice,
  playSfx,
  stopLioVoice,
  toggleSfxMute,
} from '../utils/soundEffects.js';
import { stopSpeaking } from '../utils/speech.js';

const INITIAL_LIVES = 3;
const EXERCISE_TYPE_LABELS = {
  multiple_choice: 'Selección múltiple',
  word_order: 'Ordena la frase',
  match_pairs: 'Une las parejas',
  speak: 'Pronunciación',
};

export default function LessonSession({
  lesson,
  language,
  profileName,
  onExit,
  onComplete,
  onOutOfLives,
}) {
  const [queue, setQueue] = useState(() =>
    lesson.exercises.map((ex) => ({ ...ex, isReview: false }))
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [hadAnyMistake, setHadAnyMistake] = useState(false);

  // Estado de respuesta del ejercicio actual
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedWordIndices, setSelectedWordIndices] = useState([]);
  const [matchCompleted, setMatchCompleted] = useState(false);
  const [feedback, setFeedback] = useState(null); // { status: 'correct' | 'wrong', correctAnswer?: string }
  const [sfxMuted, setSfxMuted] = useState(() => isSfxMuted());

  const consecutiveCorrectRef = useRef(0);
  const lastCorrectHadLioRef = useRef(false);
  const mistakeCountRef = useRef(0);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopLioVoice();
    };
  }, []);

  function triggerCorrectAudio() {
    consecutiveCorrectRef.current += 1;
    if (consecutiveCorrectRef.current % 3 === 0) {
      playSfx('sfx_combo');
      playLioVoice('correct', language, 250);
      lastCorrectHadLioRef.current = true;
      return;
    }

    playSfx('sfx_correct');
    if (!lastCorrectHadLioRef.current && Math.random() < 0.4) {
      playLioVoice('correct', language, 250);
      lastCorrectHadLioRef.current = true;
    } else {
      lastCorrectHadLioRef.current = false;
    }
  }

  function triggerWrongAudio(nextLives) {
    consecutiveCorrectRef.current = 0;
    lastCorrectHadLioRef.current = false;
    mistakeCountRef.current += 1;
    playSfx('sfx_wrong');

    if (nextLives > 0 && (mistakeCountRef.current === 1 || nextLives === 1)) {
      playLioVoice('encourage', language, 250);
    }
  }

  const currentExercise = queue[currentIndex];
  const progressPercent =
    queue.length > 0
      ? Math.round(
          ((currentIndex + (feedback?.status === 'correct' ? 1 : 0)) /
            queue.length) *
            100
        )
      : 0;

  function resetExerciseInputs() {
    setSelectedOption(null);
    setSelectedWordIndices([]);
    setMatchCompleted(false);
    setFeedback(null);
    stopSpeaking();
  }

  function handleExit() {
    stopLioVoice();
    playSfx('sfx_tap');
    stopSpeaking();
    onExit();
  }

  function handleCheck() {
    if (!currentExercise || feedback) return;

    let isCorrect = false;
    if (currentExercise.type === 'multiple_choice') {
      isCorrect = selectedOption === currentExercise.correct_answer;
    } else if (currentExercise.type === 'word_order') {
      const builtAnswer = selectedWordIndices
        .map((idx) => currentExercise.words[idx])
        .join(' ')
        .trim();
      isCorrect = builtAnswer === currentExercise.correct_answer.trim();
    }

    if (isCorrect) {
      triggerCorrectAudio();
      setFeedback({ status: 'correct' });
      return;
    }

    // Respuesta incorrecta: resta 1 vida y agrega a la cola de repaso
    const nextLives = lives - 1;
    triggerWrongAudio(nextLives);
    setLives(nextLives);
    setHadAnyMistake(true);

    if (nextLives <= 0) {
      stopSpeaking();
      onOutOfLives();
      return;
    }

    setQueue((prev) => [...prev, { ...currentExercise, isReview: true }]);
    setFeedback({
      status: 'wrong',
      correctAnswer: currentExercise.correct_answer,
    });
  }

  function handleMatchMistake() {
    const nextLives = Math.max(0, lives - 1);
    triggerWrongAudio(nextLives);
    setLives(nextLives);
    setHadAnyMistake(true);

    if (nextLives <= 0) {
      setTimeout(() => {
        stopSpeaking();
        onOutOfLives();
      }, 380);
    }
  }

  function handleMatchAllDone() {
    triggerCorrectAudio();
    setMatchCompleted(true);
    setFeedback({ status: 'correct' });
  }

  function handleSpeakResult({ passed, score, heardText, feedback: aiFeedback }) {
    if (!currentExercise || feedback) return;

    if (passed) {
      triggerCorrectAudio();
      setFeedback({
        status: 'correct',
        message: aiFeedback,
        score,
        heardText,
      });
      return;
    }

    const nextLives = lives - 1;
    triggerWrongAudio(nextLives);
    setLives(nextLives);
    setHadAnyMistake(true);

    if (nextLives <= 0) {
      stopSpeaking();
      onOutOfLives();
      return;
    }

    setQueue((prev) => [...prev, { ...currentExercise, isReview: true }]);
    setFeedback({
      status: 'wrong',
      message: aiFeedback,
      score,
      heardText,
      correctAnswer: currentExercise.audio_text,
    });
  }

  function handleSkipSpeak() {
    stopLioVoice();
    stopSpeaking();

    const remainingNonSpeak = queue
      .slice(currentIndex + 1)
      .filter((ex) => ex.type !== 'speak');

    if (remainingNonSpeak.length === 0) {
      onComplete({ hadAnyMistake });
      return;
    }

    setQueue([...queue.slice(0, currentIndex), ...remainingNonSpeak]);
    resetExerciseInputs();
  }

  function handleContinue() {
    stopLioVoice();
    playSfx('sfx_tap');
    if (currentIndex + 1 >= queue.length) {
      stopSpeaking();
      onComplete({ hadAnyMistake });
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    resetExerciseInputs();
  }

  const canCheck =
    currentExercise?.type === 'multiple_choice'
      ? selectedOption !== null
      : currentExercise?.type === 'word_order'
        ? selectedWordIndices.length > 0
        : false;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col max-w-lg mx-auto">
      {/* Barra superior: salir, progreso y contador */}
      <header className="sticky top-0 z-20 bg-[var(--surface)] border-b-2 border-[var(--ink)]">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={handleExit}
            aria-label="Salir de la lección"
            className="w-10 h-10 rounded-full bg-[var(--surface)] pop-btn flex items-center justify-center text-[var(--text)] font-display font-bold text-base cursor-pointer shrink-0"
          >
            ✕
          </button>

          <div
            className="flex-1 h-4 bg-[var(--bg)] border-2 border-[var(--ink)] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-[var(--accent)] rounded-full transition-all duration-300 ease-out"
              style={{ width: `${Math.max(8, progressPercent)}%` }}
            />
          </div>

          <span className="font-display font-bold text-xs sm:text-sm text-[var(--text)] tabular-nums shrink-0">
            {Math.min(currentIndex + 1, queue.length)} / {queue.length}
          </span>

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
            className="w-9 h-9 rounded-full flex items-center justify-center pop-btn bg-[var(--surface)] text-sm cursor-pointer shrink-0"
          >
            <span aria-hidden="true">{sfxMuted ? '🔇' : '🔊'}</span>
          </button>
        </div>
      </header>

      {/* Área central del ejercicio */}
      <main className="flex-1 px-5 pt-5 pb-36 flex flex-col">
        {currentExercise?.isReview && (
          <div className="mb-3 inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--text)] pop-badge text-xs font-bold uppercase tracking-wider">
            🔁 Repaso de error anterior
          </div>
        )}

        {currentExercise && (
          <div className="flex items-start gap-3.5 mb-6">
            <div className="shrink-0 pt-1">
              <Mascot
                variant={
                  feedback?.status === 'correct'
                    ? 'happy'
                    : feedback?.status === 'wrong'
                      ? 'encourage'
                      : 'idle'
                }
                size="sm"
              />
            </div>

            <div className="flex-1 min-w-0 rounded-2xl bg-[var(--surface)] pop-card p-4">
              <span className="inline-block text-[11px] font-display font-bold uppercase tracking-wider text-[var(--text)] bg-[var(--accent-soft)] pop-badge px-2.5 py-0.5 rounded-full mb-2">
                {EXERCISE_TYPE_LABELS[currentExercise.type] || 'Ejercicio'}
              </span>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text)] leading-snug tracking-tight">
                {currentExercise.prompt}
              </h2>
              {currentExercise.type === 'speak' && (
                <>
                  <p className="font-display text-xl sm:text-2xl font-bold text-[var(--primary)] mt-2 leading-snug">
                    {currentExercise.audio_text}
                  </p>
                  {currentExercise.translation && (
                    <p className="text-xs font-medium text-[var(--text-muted)] mt-1">
                      {currentExercise.translation}
                    </p>
                  )}
                </>
              )}
              {currentExercise.audio_text && (
                <AudioControls
                  audioText={currentExercise.audio_text}
                  language={language}
                  exerciseId={currentExercise.id}
                />
              )}
            </div>
          </div>
        )}

        {currentExercise?.type === 'multiple_choice' && (
          <MultipleChoice
            key={`${currentIndex}-${currentExercise.id}`}
            exercise={currentExercise}
            language={language}
            selectedOption={selectedOption}
            onSelect={setSelectedOption}
            disabled={Boolean(feedback)}
            feedbackStatus={feedback?.status || null}
          />
        )}

        {currentExercise?.type === 'word_order' && (
          <WordOrder
            key={`${currentIndex}-${currentExercise.id}`}
            exercise={currentExercise}
            language={language}
            selectedIndices={selectedWordIndices}
            onToggleIndex={(idx) =>
              setSelectedWordIndices((prev) =>
                prev.includes(idx)
                  ? prev.filter((item) => item !== idx)
                  : [...prev, idx]
              )
            }
            disabled={Boolean(feedback)}
            feedbackStatus={feedback?.status || null}
          />
        )}

        {currentExercise?.type === 'match_pairs' && (
          <MatchPairs
            key={`${currentIndex}-${currentExercise.id}`}
            exercise={currentExercise}
            language={language}
            onMistake={handleMatchMistake}
            onAllMatched={handleMatchAllDone}
            disabled={matchCompleted || lives <= 0}
          />
        )}

        {currentExercise?.type === 'speak' && (
          <SpeakExercise
            key={`${currentIndex}-${currentExercise.id}`}
            exercise={currentExercise}
            language={language}
            profileName={profileName}
            disabled={Boolean(feedback) || lives <= 0}
            onResult={handleSpeakResult}
            onSkipSpeak={handleSkipSpeak}
          />
        )}
      </main>

      {/* Pie fijo: contador de vidas + botón Comprobar / panel de feedback */}
      <footer className="fixed bottom-0 inset-x-0 z-20">
        {feedback ? (
          <div
            className="animate-slide-up border-t-2"
            style={
              feedback.status === 'correct'
                ? {
                    backgroundColor: 'var(--success-bg)',
                    borderColor: 'var(--ink)',
                    color: 'var(--success-text)',
                  }
                : {
                    backgroundColor: 'var(--error-bg)',
                    borderColor: 'var(--error-border)',
                    color: 'var(--error-text)',
                  }
            }
          >
            <div className="max-w-lg mx-auto px-4 py-4 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 pop-badge"
                  style={
                    feedback.status === 'correct'
                      ? { backgroundColor: '#10B981' }
                      : { backgroundColor: '#F43F5E' }
                  }
                >
                  {feedback.status === 'correct' ? '✓' : '✕'}
                </span>
                <div>
                  <p className="font-display font-bold text-lg leading-tight flex flex-wrap items-center gap-2">
                    <span>
                      {feedback.status === 'correct'
                        ? '¡Excelente!'
                        : 'Respuesta incorrecta'}
                    </span>
                    {typeof feedback.score === 'number' && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-black/10 tabular-nums">
                        {feedback.score}%
                      </span>
                    )}
                  </p>
                  {feedback.message && (
                    <p className="text-sm font-semibold mt-1">
                      {feedback.message}
                    </p>
                  )}
                  {feedback.heardText && (
                    <p className="text-xs font-medium opacity-85 mt-1">
                      Escuché: “{feedback.heardText}”
                    </p>
                  )}
                  {feedback.status === 'wrong' && feedback.correctAnswer && (
                    <p className="text-sm font-semibold mt-1">
                      Respuesta correcta:{' '}
                      <span
                        className="font-bold underline decoration-2"
                        style={{ color: 'var(--error-highlight)' }}
                      >
                        {feedback.correctAnswer}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="pop-badge bg-[var(--surface)] text-[var(--text)] px-3.5 py-3 rounded-full flex items-center gap-1.5 font-display font-bold text-sm tabular-nums shrink-0"
                  aria-label={`${lives} de ${INITIAL_LIVES} vidas restantes`}
                >
                  <span aria-hidden="true">❤️</span>
                  <span>
                    {lives}/{INITIAL_LIVES}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleContinue}
                  style={
                    feedback.status === 'correct'
                      ? { backgroundColor: '#10B981' }
                      : { backgroundColor: '#F43F5E' }
                  }
                  className="flex-1 pop-btn py-3.5 rounded-full text-white font-display font-bold text-base uppercase tracking-wider cursor-pointer"
                >
                  Continuar →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[var(--surface)] border-t-2 border-[var(--ink)]">
            <div className="max-w-lg mx-auto px-4 py-3.5 flex items-center gap-3">
              <div
                className="pop-badge bg-[var(--surface)] text-[var(--text)] px-3.5 py-3 rounded-full flex items-center gap-1.5 font-display font-bold text-sm tabular-nums shrink-0"
                aria-label={`${lives} de ${INITIAL_LIVES} vidas restantes`}
              >
                <span aria-hidden="true">❤️</span>
                <span>
                  {lives}/{INITIAL_LIVES}
                </span>
              </div>

              {currentExercise?.type !== 'match_pairs' &&
              currentExercise?.type !== 'speak' ? (
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className={
                    canCheck
                      ? 'flex-1 btn-primary-pill pop-btn py-3.5 font-display font-bold text-base uppercase tracking-wider cursor-pointer'
                      : 'flex-1 py-3.5 rounded-full bg-[var(--bg)] border-2 border-[var(--border)] text-[var(--text-muted)] opacity-60 font-display font-bold text-base uppercase tracking-wider cursor-not-allowed'
                  }
                >
                  Comprobar →
                </button>
              ) : (
                <span className="flex-1 text-right text-xs font-display font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  {currentExercise?.type === 'match_pairs'
                    ? 'Empareja todas las fichas'
                    : 'Habla por el micrófono'}
                </span>
              )}
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
