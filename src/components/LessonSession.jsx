import { useEffect, useState } from 'react';
import MultipleChoice from './exercises/MultipleChoice.jsx';
import WordOrder from './exercises/WordOrder.jsx';
import MatchPairs from './exercises/MatchPairs.jsx';
import SpeakExercise from './exercises/SpeakExercise.jsx';
import {
  playCorrectSound,
  playTapSound,
  playWrongSound,
} from '../utils/sounds.js';
import { stopSpeaking } from '../utils/speech.js';

const INITIAL_LIVES = 3;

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

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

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
    playTapSound();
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
      playCorrectSound();
      setFeedback({ status: 'correct' });
      return;
    }

    // Respuesta incorrecta: resta 1 vida y agrega a la cola de repaso
    playWrongSound();
    const nextLives = lives - 1;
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
    setMatchCompleted(true);
    setFeedback({ status: 'correct' });
  }

  function handleSpeakResult({ passed, score, heardText, feedback: aiFeedback }) {
    if (!currentExercise || feedback) return;

    if (passed) {
      playCorrectSound();
      setFeedback({
        status: 'correct',
        message: aiFeedback,
        score,
        heardText,
      });
      return;
    }

    playWrongSound();
    const nextLives = lives - 1;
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
    playTapSound();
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
    playTapSound();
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
      {/* Barra superior: salir, progreso y 3 vidas */}
      <header className="px-4 pt-4 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={handleExit}
          aria-label="Salir de la lección"
          className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text)] font-bold text-lg active:scale-95 transition-all cursor-pointer"
        >
          ✕
        </button>

        <div
          className="flex-1 h-3.5 bg-[var(--border)] rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-[var(--primary)] rounded-full transition-all duration-300 ease-out"
            style={{ width: `${Math.max(8, progressPercent)}%` }}
          />
        </div>

        <div
          className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-xs"
          aria-label={`${lives} vidas restantes`}
        >
          {Array.from({ length: INITIAL_LIVES }).map((_, idx) => (
            <span
              key={`heart-${idx}`}
              className={`text-base leading-none transition-transform duration-200 ${
                idx < lives ? 'scale-100' : 'opacity-25 grayscale scale-90'
              }`}
            >
              ❤️
            </span>
          ))}
        </div>
      </header>

      {/* Área central del ejercicio */}
      <main className="flex-1 px-5 pt-3 pb-40 flex flex-col">
        {currentExercise?.isReview && (
          <div className="mb-3 inline-flex self-start items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] border border-[var(--border)] text-[var(--text)] text-xs font-bold uppercase tracking-wider">
            🔁 Repaso de error anterior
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

      {/* Pie fijo: botón Comprobar o panel de feedback semántico */}
      <footer className="fixed bottom-0 inset-x-0 z-20">
        {feedback ? (
          <div
            className="animate-slide-up border-t-2 shadow-2xl"
            style={
              feedback.status === 'correct'
                ? {
                    backgroundColor: 'var(--success-bg)',
                    borderColor: 'var(--success-border)',
                    color: 'var(--success-text)',
                  }
                : {
                    backgroundColor: 'var(--error-bg)',
                    borderColor: 'var(--error-border)',
                    color: 'var(--error-text)',
                  }
            }
          >
            <div className="max-w-lg mx-auto px-5 py-4 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-sm"
                  style={
                    feedback.status === 'correct'
                      ? { backgroundColor: '#10B981' }
                      : {
                          backgroundColor: '#F43F5E',
                          boxShadow: '0 0 0 2px var(--error-btn-border)',
                        }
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

              <button
                type="button"
                onClick={handleContinue}
                style={
                  feedback.status === 'correct'
                    ? {
                        backgroundColor: '#10B981',
                        boxShadow: '0 10px 24px -6px rgba(16, 185, 129, 0.45)',
                      }
                    : {
                        backgroundColor: '#F43F5E',
                        borderColor: 'var(--error-btn-border)',
                        boxShadow: '0 10px 24px -6px rgba(244, 63, 94, 0.42)',
                      }
                }
                className={`w-full py-3.5 rounded-full text-white font-bold text-base uppercase tracking-wider shadow-lg active:scale-95 transition-all cursor-pointer ${
                  feedback.status === 'wrong' ? 'border-2' : ''
                }`}
              >
                Continuar
              </button>
            </div>
          </div>
        ) : (
          currentExercise?.type !== 'match_pairs' &&
          currentExercise?.type !== 'speak' && (
            <div className="bg-[var(--bg)]/92 backdrop-blur border-t border-[var(--border)]">
              <div className="max-w-lg mx-auto px-5 py-4">
                <button
                  type="button"
                  disabled={!canCheck}
                  onClick={handleCheck}
                  className={
                    canCheck
                      ? 'btn-primary-pill w-full py-4 font-bold text-base uppercase tracking-wider shadow-lg cursor-pointer'
                      : 'w-full py-4 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] opacity-60 font-bold text-base uppercase tracking-wider cursor-not-allowed'
                  }
                >
                  Comprobar
                </button>
              </div>
            </div>
          )
        )}
      </footer>
    </div>
  );
}
