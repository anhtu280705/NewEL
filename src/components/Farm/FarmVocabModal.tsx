import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Volume2, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { QuizMiniGameMode, VocabWord } from '../../types';
import { speakText } from '../../utils/tts';
import { playFarmSfx } from '../../utils/farmAudio';
import { PestSprite, ProduceIcon, SlimeSprite } from './pixelSprites';

export interface FarmQuizSession {
  actionLabel: string;
  subtitle: string;
  words: VocabWord[];
  mode?: QuizMiniGameMode;
  onComplete: (correctCount: number, totalCount: number) => void;
}

interface QuestionItem {
  word: VocabWord;
  type: 'meaning' | 'word' | 'listen' | 'fill-sentence' | 'collocation' | 'pest-spell';
  prompt: string;
  subPrompt?: string;
  options: string[];
  correctIndex: number;
  // For pest-spell
  maskedChars?: { char: string; hidden: boolean; revealed?: string }[];
  letterTiles?: string[];
  missingIndices?: number[];
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildClozeText(sentence: string, word: string): string {
  const re = new RegExp(`\\b${escapeRegExp(word)}\\w*`, 'i');
  if (re.test(sentence)) return sentence.replace(re, '_____');
  return `${sentence} (Từ cần điền: _____)`;
}

function buildSpellPuzzle(word: string): {
  maskedChars: { char: string; hidden: boolean }[];
  missingIndices: number[];
  letterTiles: string[];
} {
  const clean = word.trim();
  const alphaIndices: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    if (/[a-zA-Z]/.test(clean[i])) alphaIndices.push(i);
  }
  const hideCount = alphaIndices.length <= 4 ? 2 : 3;
  // Pick indices excluding very first char when possible for friendliness
  const candidates = alphaIndices.length > 3 ? alphaIndices.slice(1) : alphaIndices;
  const shuffledIdx = [...candidates].sort(() => Math.random() - 0.5);
  const chosen = shuffledIdx.slice(0, Math.min(hideCount, candidates.length)).sort((a, b) => a - b);
  const chosenSet = new Set(chosen);

  const maskedChars = clean.split('').map((ch, idx) => ({
    char: ch,
    hidden: chosenSet.has(idx),
  }));

  const needed = chosen.map((idx) => clean[idx].toLowerCase());
  const extrasPool = 'abcdefghijklmnopqrstuvwxyz'.split('').filter((c) => !needed.includes(c));
  const extras = extrasPool.sort(() => Math.random() - 0.5).slice(0, Math.max(3, 6 - needed.length));
  const letterTiles = [...needed, ...extras].sort(() => Math.random() - 0.5);

  return { maskedChars, missingIndices: chosen, letterTiles };
}

function buildQuestions(
  words: VocabWord[],
  pool: VocabWord[],
  mode: QuizMiniGameMode
): QuestionItem[] {
  return words.map((target, idx) => {
    const distractors = pool
      .filter((w) => w.id !== target.id && w.meaning !== target.meaning)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    let type: QuestionItem['type'];
    if (mode === 'fishing') {
      type = 'listen';
    } else if (mode === 'pest-spell') {
      type = 'pest-spell';
    } else if (mode === 'fill-sentence') {
      type = 'fill-sentence';
    } else if (mode === 'collocation') {
      type = 'collocation';
    } else if (mode === 'mine-battle') {
      type = idx % 2 === 0 ? 'meaning' : 'word';
    } else {
      type = idx % 3 === 0 ? 'meaning' : idx % 3 === 1 ? 'word' : 'listen';
    }

    if (type === 'pest-spell') {
      const spell = buildSpellPuzzle(target.word);
      return {
        word: target,
        type,
        prompt: `Hoàn thành từ có nghĩa: "${target.meaning}"`,
        subPrompt: `${target.ipa} · Bấm hoặc gõ các chữ cái còn thiếu để diệt sâu!`,
        options: [],
        correctIndex: 0,
        ...spell,
      };
    }

    if (type === 'fill-sentence') {
      const rawOpts = [target.word, ...distractors.map((d) => d.word)];
      const shuffled = rawOpts
        .map((label, i) => ({ label, isCorrect: i === 0 }))
        .sort(() => Math.random() - 0.5);
      return {
        word: target,
        type,
        prompt: 'Điền từ đúng vào chỗ trống:',
        subPrompt: `${buildClozeText(target.example, target.word)} — (${target.exampleVi})`,
        options: shuffled.map((x) => x.label),
        correctIndex: shuffled.findIndex((x) => x.isCorrect),
      };
    }

    if (type === 'collocation') {
      const col = target.collocations?.[0];
      const rawOpts = [target.word, ...distractors.map((d) => d.word)];
      const shuffled = rawOpts
        .map((label, i) => ({ label, isCorrect: i === 0 }))
        .sort(() => Math.random() - 0.5);
      return {
        word: target,
        type,
        prompt: col
          ? `Từ nào ghép tự nhiên trong cụm: "${buildClozeText(col, target.word)}"?`
          : `Từ tiếng Anh nào có nghĩa "${target.meaning}"?`,
        subPrompt: `Nghĩa: ${target.meaning}`,
        options: shuffled.map((x) => x.label),
        correctIndex: shuffled.findIndex((x) => x.isCorrect),
      };
    }

    const rawOpts =
      type === 'meaning'
        ? [target.meaning, ...distractors.map((d) => d.meaning)]
        : [target.word, ...distractors.map((d) => d.word)];

    const shuffled = rawOpts
      .map((label, i) => ({ label, isCorrect: i === 0 }))
      .sort(() => Math.random() - 0.5);

    return {
      word: target,
      type,
      prompt:
        type === 'meaning'
          ? `Nghĩa của từ "${target.word}" là gì?`
          : type === 'word'
          ? `Từ tiếng Anh nào có nghĩa "${target.meaning}"?`
          : 'Nghe phát âm và chọn từ đúng:',
      options: shuffled.map((x) => x.label),
      correctIndex: shuffled.findIndex((x) => x.isCorrect),
    };
  });
}

export const FarmVocabModal: React.FC<{
  session: FarmQuizSession;
  onClose: () => void;
}> = ({ session, onClose }) => {
  const { allWords, state, rateVocabCard } = useApp();
  const mode: QuizMiniGameMode = session.mode ?? 'standard';

  const questions = useMemo(
    () => buildQuestions(session.words, allWords, mode),
    [session.words, allWords, mode]
  );

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [slimeHit, setSlimeHit] = useState(false);

  // State for pest-spell mini-game
  const [spellFilled, setSpellFilled] = useState<string[]>([]);
  const [spellMistakes, setSpellMistakes] = useState(0);
  const [spellDone, setSpellDone] = useState<null | 'correct' | 'wrong'>(null);

  const current = questions[index];
  const answered = current?.type === 'pest-spell' ? spellDone !== null : selected !== null;

  // Reset per-question mini-game state & auto-play audio for fishing listening mode
  useEffect(() => {
    setSpellFilled([]);
    setSpellMistakes(0);
    setSpellDone(null);
    if (current?.type === 'listen') {
      const t = window.setTimeout(() => {
        speakText(current.word.word, {
          accent: state.settings.ttsAccent,
          rate: state.settings.ttsRate,
        });
      }, 180);
      return () => window.clearTimeout(t);
    }
  }, [index, current, state.settings.ttsAccent, state.settings.ttsRate]);

  const handlePlayAudio = () => {
    if (!current) return;
    speakText(current.word.word, {
      accent: state.settings.ttsAccent,
      rate: state.settings.ttsRate,
    });
  };

  const handlePick = (optIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(optIdx);
    const isCorrect = optIdx === current.correctIndex;
    rateVocabCard(current.word.id, isCorrect ? 'good' : 'again');
    if (mode === 'mine-battle' && isCorrect) {
      playFarmSfx('slime-hit');
      setSlimeHit(true);
      window.setTimeout(() => setSlimeHit(false), 380);
    } else {
      playFarmSfx(isCorrect ? 'quiz-correct' : 'quiz-wrong');
    }
    if (isCorrect) setCorrectCount((c) => c + 1);
    if (state.settings.autoSpeak) {
      speakText(current.word.word, {
        accent: state.settings.ttsAccent,
        rate: state.settings.ttsRate,
      });
    }
  };

  const handleSpellChar = (rawCh: string) => {
    if (!current || current.type !== 'pest-spell' || spellDone !== null) return;
    const ch = rawCh.toLowerCase();
    const missing = current.missingIndices ?? [];
    const targetIdx = missing[spellFilled.length];
    if (targetIdx === undefined) return;
    const expected = current.word.word[targetIdx].toLowerCase();

    if (ch === expected) {
      playFarmSfx('ui-click');
      const nextFilled = [...spellFilled, ch];
      setSpellFilled(nextFilled);
      if (nextFilled.length >= missing.length) {
        const isPass = spellMistakes <= 1;
        setSpellDone(isPass ? 'correct' : 'wrong');
        rateVocabCard(current.word.id, isPass ? 'good' : 'again');
        playFarmSfx(isPass ? 'quiz-correct' : 'quiz-wrong');
        if (isPass) setCorrectCount((c) => c + 1);
        if (state.settings.autoSpeak) {
          speakText(current.word.word, {
            accent: state.settings.ttsAccent,
            rate: state.settings.ttsRate,
          });
        }
      }
    } else {
      playFarmSfx('error');
      const nextMistakes = spellMistakes + 1;
      setSpellMistakes(nextMistakes);
      if (nextMistakes >= 3) {
        setSpellDone('wrong');
        rateVocabCard(current.word.id, 'again');
        playFarmSfx('quiz-wrong');
      }
    }
  };

  // Physical keyboard support for pest-spell mini-game
  useEffect(() => {
    if (!current || current.type !== 'pest-spell' || spellDone !== null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') {
        setSpellFilled((prev) => prev.slice(0, -1));
        return;
      }
      if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        handleSpellChar(e.key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleNext = () => {
    if (index + 1 < questions.length) {
      playFarmSfx('ui-click');
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      session.onComplete(correctCount, questions.length);
    }
  };

  if (!current) return null;

  const slimeHp = Math.max(0, questions.length - correctCount);
  const slimeHpPct = Math.round((slimeHp / Math.max(1, questions.length)) * 100);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-2 sm:p-3 bg-black/65"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sdv-parchment w-full max-w-lg rounded-xl overflow-hidden max-h-[94dvh] flex flex-col"
      >
        {/* Pixel Wooden Header */}
        <div className="sdv-wood-panel rounded-none border-x-0 border-t-0 flex items-center justify-between px-3 py-2 text-[#fef3c7] shrink-0">
          <div>
            <div className="font-semibold text-xs sm:text-sm flex items-center gap-1.5">
              <span>{session.actionLabel}</span>
              {mode !== 'standard' && (
                <span className="px-1.5 py-0.5 rounded bg-[#facc15] text-[#451a03] text-[9px] font-mono uppercase font-bold">
                  {mode === 'fishing'
                    ? 'Nghe câu cá'
                    : mode === 'pest-spell'
                    ? 'Điền chữ'
                    : mode === 'fill-sentence'
                    ? 'Điền câu'
                    : mode === 'collocation'
                    ? 'Collocation'
                    : 'Boss Slime'}
                </span>
              )}
            </div>
            <div className="text-[10px] text-[#fde68a] opacity-90">
              {session.subtitle} · Câu {index + 1}/{questions.length}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-6 h-6 rounded bg-[#5c3618] hover:bg-[#4a2a11] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-2.5 sm:p-3.5 space-y-2 overflow-y-auto">
          {/* Specialized Mini-Game Visual Header */}
          {mode === 'fishing' && (
            <div className="relative h-8 rounded-lg bg-gradient-to-r from-[#0369a1] via-[#0284c7] to-[#0ea5e9] border border-[#082f49] overflow-hidden flex items-center px-2.5 justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#e0f2fe]">
                <ProduceIcon produceId="fish" className="w-5 h-5 farm-float" />
                <span>Cá đang cắn câu! Nghe &amp; chọn từ đúng</span>
              </div>
              <span className="text-[11px] font-mono text-[#bae6fd]">
                {correctCount}/{questions.length} 🎣
              </span>
            </div>
          )}

          {mode === 'pest-spell' && (
            <div className="relative h-8 rounded-lg bg-gradient-to-r from-[#14532d] to-[#15803d] border border-[#052e16] px-2.5 flex items-center justify-between text-[#dcfce7] text-[11px] font-bold">
              <div className="flex items-center gap-1.5">
                <PestSprite className="w-5 h-5 farm-float" />
                <span>Điền chữ cái thiếu để đuổi sâu!</span>
              </div>
              <span className="font-mono text-[#fde68a]">Sai: {spellMistakes}/3</span>
            </div>
          )}

          {mode === 'mine-battle' && (
            <div className="rounded-lg bg-gradient-to-r from-[#1e1b4b] to-[#312e81] border border-[#0f172a] p-1.5 flex items-center gap-2 text-white">
              <div
                className={`transition-transform ${
                  slimeHit ? 'scale-110 brightness-150 saturate-200' : 'farm-slime-bounce'
                }`}
              >
                <SlimeSprite className="w-9 h-9" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span>Slime Pha Lê</span>
                  <span className="font-mono text-[#7dd3fc]">
                    HP {slimeHp}/{questions.length}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/50 border border-white/25 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#ef4444] to-[#f97316] transition-all duration-300"
                    style={{ width: `${slimeHpPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Progress dots */}
          <div className="flex items-center gap-1">
            {questions.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-sm border border-[#4a2e19]/40 ${
                  i < index ? 'bg-[#22c55e]' : i === index ? 'bg-[#f59e0b]' : 'bg-[#e7d5a8]'
                }`}
              />
            ))}
          </div>

          <div className="rounded-lg bg-[#fff9ea] border border-[#c9a86a] p-2.5 space-y-1.5">
            <div className="text-xs sm:text-sm font-semibold text-[#3b2314] leading-snug">
              {current.prompt}
            </div>
            {current.subPrompt && (
              <div className="text-[11px] text-[#5c3e1f] leading-relaxed italic">
                {current.subPrompt}
              </div>
            )}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={handlePlayAudio}
                className={`h-7 px-2 rounded border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ${
                  current.type === 'listen'
                    ? 'bg-[#0284c7] hover:bg-[#0369a1] border-[#082f49] text-white'
                    : 'bg-[#e8d5a3] hover:bg-[#dcc282] border-[#a68346] text-[#3b2314]'
                }`}
              >
                <Volume2 className="w-3 h-3" />
                {current.type === 'listen' ? 'Nghe lại' : 'Nghe'}
              </button>
              {current.type === 'meaning' && (
                <span className="font-mono text-[11px] text-[#7c5c36]">{current.word.ipa}</span>
              )}
              <span className="px-1.5 py-0.5 rounded bg-[#fde68a] border border-[#b45309]/40 text-[9px] font-mono font-semibold text-[#78350f]">
                {current.word.level}
              </span>
            </div>
          </div>

          {/* Mini-Game Body: Pest Spelling Tiles vs Multiple Choice */}
          {current.type === 'pest-spell' && current.maskedChars ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-1 py-1">
                {(() => {
                  let hiddenCursor = 0;
                  return current.maskedChars.map((cell, i) => {
                    if (!cell.hidden) {
                      return (
                        <span
                          key={i}
                          className="w-7 h-8 rounded-md bg-[#f5ead0] border border-[#a68346] flex items-center justify-center font-mono font-bold text-sm text-[#3b2314]"
                        >
                          {cell.char}
                        </span>
                      );
                    }
                    const fillVal = spellFilled[hiddenCursor++];
                    const isEndReveal = spellDone !== null && !fillVal;
                    return (
                      <span
                        key={i}
                        className={`w-7 h-8 rounded-md border flex items-center justify-center font-mono font-bold text-sm ${
                          fillVal
                            ? 'bg-[#dcfce7] border-[#16a34a] text-[#14532d]'
                            : isEndReveal
                            ? 'bg-[#fee2e2] border-[#dc2626] text-[#7f1d1d]'
                            : 'bg-white border-[#d97706] text-[#92400e]'
                        }`}
                      >
                        {fillVal ?? (isEndReveal ? cell.char : '_')}
                      </span>
                    );
                  });
                })()}
              </div>

              {spellDone === null && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {(current.letterTiles ?? []).map((tile, i) => (
                    <button
                      key={`${tile}-${i}`}
                      type="button"
                      onClick={() => handleSpellChar(tile)}
                      className="w-8 h-8 rounded-lg border border-[#713f12] bg-[#fef08a] hover:bg-[#facc15] text-[#451a03] font-mono font-bold text-sm uppercase shadow-[0_2px_0_#713f12] active:translate-y-0.5 cursor-pointer"
                    >
                      {tile}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              {current.options.map((opt, i) => {
                const isChosen = selected === i;
                const isCorrect = i === current.correctIndex;
                let cls =
                  'bg-[#fffaf0] border-[#c9a86a] text-[#2b1d14] hover:bg-[#fef0c7] hover:border-[#8c5a2b]';

                if (selected !== null) {
                  if (isCorrect) {
                    cls = 'bg-[#dcfce7] border-[#16a34a] text-[#14532d] font-semibold';
                  } else if (isChosen) {
                    cls = 'bg-[#fee2e2] border-[#dc2626] text-[#7f1d1d]';
                  } else {
                    cls = 'bg-[#f5ead0] border-[#d6c298] text-[#7c6a52] opacity-75';
                  }
                }

                return (
                  <button
                    key={i}
                    type="button"
                    disabled={selected !== null}
                    onClick={() => handlePick(i)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs leading-snug flex items-center justify-between gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                  >
                    <span className="break-words">{opt}</span>
                    {selected !== null && isCorrect && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16a34a] shrink-0" />
                    )}
                    {selected !== null && isChosen && !isCorrect && (
                      <XCircle className="w-3.5 h-3.5 text-[#dc2626] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {answered && (
            <div className="rounded-lg bg-[#f3e4bc] border border-[#b89151] p-2 text-[11px] text-[#4a2e19] space-y-0.5">
              <div>
                <strong className="font-semibold">{current.word.word}</strong>{' '}
                <span className="font-mono text-[#7c5c36]">{current.word.ipa}</span> —{' '}
                {current.word.meaning}
              </div>
              <div className="italic opacity-85 leading-snug">{current.word.example}</div>
            </div>
          )}

          {answered && (
            <button
              type="button"
              onClick={handleNext}
              className="w-full h-8 rounded-lg border border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] text-white font-semibold text-xs shadow-[0_2px_0_#14532d] active:translate-y-0.5 cursor-pointer transition-all"
            >
              {index + 1 < questions.length ? 'Câu tiếp theo →' : 'Hoàn thành & Nhận thưởng!'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
