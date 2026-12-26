import { useEffect, useState } from 'react';
import { speakText } from '../../utils/speech.js';
import {
  playCorrectSound,
  playTapSound,
  playWrongSound,
} from '../../utils/sounds.js';

function shuffleArray(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function MatchPairs({
  exercise,
  language,
  onMistake,
  onAllMatched,
  disabled,
}) {
  const [leftItems, setLeftItems] = useState([]);
  const [rightItems, setRightItems] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState(() => new Set());
  const [wrongFlash, setWrongFlash] = useState(null);

  useEffect(() => {
    const lefts = exercise.pairs.map((p, idx) => ({
      pairIndex: idx,
      label: p.left,
    }));
    const rights = exercise.pairs.map((p, idx) => ({
      pairIndex: idx,
      label: p.right,
    }));

    setLeftItems(shuffleArray(lefts));
    setRightItems(shuffleArray(rights));
    setSelectedLeft(null);
    setSelectedRight(null);
    setMatchedPairs(new Set());
    setWrongFlash(null);
  }, [exercise]);

  function evaluateSelection(nextLeft, nextRight) {
    if (nextLeft === null || nextRight === null) return;

    if (nextLeft === nextRight) {
      playCorrectSound();
      const updated = new Set(matchedPairs);
      updated.add(nextLeft);
      setMatchedPairs(updated);
      setSelectedLeft(null);
      setSelectedRight(null);

      if (updated.size === exercise.pairs.length) {
        onAllMatched();
      }
    } else {
      playWrongSound();
      setWrongFlash({ left: nextLeft, right: nextRight });
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 420);
      onMistake();
    }
  }

  function handleLeftClick(item) {
    if (disabled || wrongFlash || matchedPairs.has(item.pairIndex)) return;
    playTapSound();
    speakText(item.label, language, 1.0, `${exercise.id}_p${item.pairIndex}`);

    const nextLeft = selectedLeft === item.pairIndex ? null : item.pairIndex;
    setSelectedLeft(nextLeft);
    if (nextLeft !== null && selectedRight !== null) {
      evaluateSelection(nextLeft, selectedRight);
    }
  }

  function handleRightClick(item) {
    if (disabled || wrongFlash || matchedPairs.has(item.pairIndex)) return;
    playTapSound();

    const nextRight = selectedRight === item.pairIndex ? null : item.pairIndex;
    setSelectedRight(nextRight);
    if (selectedLeft !== null && nextRight !== null) {
      evaluateSelection(selectedLeft, nextRight);
    }
  }

  function getCardStyle({ isMatched, isSelected, isWrong }) {
    if (isMatched) {
      return 'bg-[#10B981]/12 border border-[#10B981] text-[#10B981] opacity-75 cursor-default';
    }
    if (isWrong) {
      return 'bg-[#F43F5E]/14 border border-[#F43F5E] ring-2 ring-[#F43F5E] text-[#F43F5E] animate-shake';
    }
    if (isSelected) {
      return 'bg-[var(--primary-soft)] border border-[var(--primary)] ring-2 ring-[var(--primary)] text-[var(--text)]';
    }
    return 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)] cursor-pointer';
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1 rounded-full mb-2.5">
          Une las parejas
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text)] leading-snug">
          {exercise.prompt}
        </h2>
        <p className="text-xs font-medium text-[var(--text-muted)] mt-1">
          Toca una palabra de cada columna para emparejarlas ({matchedPairs.size}/
          {exercise.pairs.length})
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">
          {leftItems.map((item) => {
            const isMatched = matchedPairs.has(item.pairIndex);
            const isSelected = selectedLeft === item.pairIndex;
            const isWrong = wrongFlash?.left === item.pairIndex;
            return (
              <button
                key={`L-${item.pairIndex}`}
                type="button"
                disabled={disabled || isMatched}
                onClick={() => handleLeftClick(item)}
                style={
                  isMatched ? undefined : { boxShadow: 'var(--card-shadow)' }
                }
                className={`px-3 py-3.5 rounded-2xl font-semibold text-sm sm:text-base text-center active:scale-95 transition-all disabled:active:scale-100 ${getCardStyle(
                  { isMatched, isSelected, isWrong }
                )}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3">
          {rightItems.map((item) => {
            const isMatched = matchedPairs.has(item.pairIndex);
            const isSelected = selectedRight === item.pairIndex;
            const isWrong = wrongFlash?.right === item.pairIndex;
            return (
              <button
                key={`R-${item.pairIndex}`}
                type="button"
                disabled={disabled || isMatched}
                onClick={() => handleRightClick(item)}
                style={
                  isMatched ? undefined : { boxShadow: 'var(--card-shadow)' }
                }
                className={`px-3 py-3.5 rounded-2xl font-semibold text-sm sm:text-base text-center active:scale-95 transition-all disabled:active:scale-100 ${getCardStyle(
                  { isMatched, isSelected, isWrong }
                )}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
