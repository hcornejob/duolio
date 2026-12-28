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
      return 'bg-[#10B981] text-white opacity-80 pop-card cursor-default';
    }
    if (isWrong) {
      return 'bg-[#F43F5E] text-white pop-card animate-shake';
    }
    if (isSelected) {
      return 'pop-selected text-[var(--text)] font-display font-bold cursor-pointer';
    }
    return 'bg-[var(--surface)] text-[var(--text)] pop-btn cursor-pointer';
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-xs font-display font-bold text-[var(--text-muted)] mb-3 px-0.5">
        <span>Toca una palabra de cada columna</span>
        <span className="tabular-nums text-[var(--text)]">
          {matchedPairs.size}/{exercise.pairs.length}
        </span>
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
                className={`px-3 py-3.5 rounded-2xl font-semibold text-sm sm:text-base text-center ${getCardStyle(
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
                className={`px-3 py-3.5 rounded-2xl font-semibold text-sm sm:text-base text-center ${getCardStyle(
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
