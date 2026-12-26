import React, { useMemo, useState } from 'react';
import { CheckCircle2, Volume2, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VocabWord } from '../../types';
import { speakText } from '../../utils/tts';
import { playFarmSfx } from '../../utils/farmAudio';

export interface FarmQuizSession {
  actionLabel: string;
  subtitle: string;
  words: VocabWord[];
  onComplete: (correctCount: number, totalCount: number) => void;
}

interface QuestionItem {
  word: VocabWord;
  type: 'meaning' | 'word' | 'listen';
  prompt: string;
  options: string[];
  correctIndex: number;
}

function buildQuestions(words: VocabWord[], pool: VocabWord[]): QuestionItem[] {
  return words.map((target, idx) => {
    const distractors = pool
      .filter((w) => w.id !== target.id && w.meaning !== target.meaning)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const type: QuestionItem['type'] =
      idx % 3 === 0 ? 'meaning' : idx % 3 === 1 ? 'word' : 'listen';

    const rawOpts =
      type === 'meaning'
        ? [target.meaning, ...distractors.map((d) => d.meaning)]
        : [target.word, ...distractors.map((d) => d.word)];

    const shuffled = rawOpts
      .map((label, i) => ({ label, isCorrect: i === 0 }))
      .sort(() => Math.random() - 0.5);

    const correctIndex = shuffled.findIndex((x) => x.isCorrect);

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
      correctIndex,
    };
  });
}

export const FarmVocabModal: React.FC<{
  session: FarmQuizSession;
  onClose: () => void;
}> = ({ session, onClose }) => {
  const { allWords, state, rateVocabCard } = useApp();

  const questions = useMemo(
    () => buildQuestions(session.words, allWords),
    [session.words, allWords]
  );

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const current = questions[index];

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
    playFarmSfx(isCorrect ? 'quiz-correct' : 'quiz-wrong');
    if (isCorrect) setCorrectCount((c) => c + 1);
    if (state.settings.autoSpeak) {
      speakText(current.word.word, {
        accent: state.settings.ttsAccent,
        rate: state.settings.ttsRate,
      });
    }
  };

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

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/65"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="sdv-parchment w-full max-w-md rounded-xl overflow-hidden"
      >
        {/* Pixel Wooden Header */}
        <div className="sdv-wood-panel rounded-none border-x-0 border-t-0 flex items-center justify-between px-4 py-3 text-[#fef3c7]">
          <div>
            <div className="font-semibold text-sm">{session.actionLabel}</div>
            <div className="text-[11px] text-[#fde68a] opacity-90">
              {session.subtitle} · Câu {index + 1}/{questions.length}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-7 h-7 rounded bg-[#5c3618] hover:bg-[#4a2a11] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {questions.map((_, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-sm border border-[#4a2e19]/40 ${
                  i < index
                    ? 'bg-[#22c55e]'
                    : i === index
                    ? 'bg-[#f59e0b]'
                    : 'bg-[#e7d5a8]'
                }`}
              />
            ))}
          </div>

          <div className="rounded-lg bg-[#fff9ea] border-2 border-[#c9a86a] p-3.5 space-y-2">
            <div className="text-sm font-semibold text-[#3b2314]">{current.prompt}</div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePlayAudio}
                className="h-8 px-2.5 rounded bg-[#e8d5a3] hover:bg-[#dcc282] border border-[#a68346] text-xs font-medium text-[#3b2314] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Nghe phát âm
              </button>
              {current.type === 'meaning' && (
                <span className="font-mono text-xs text-[#7c5c36]">{current.word.ipa}</span>
              )}
              <span className="px-1.5 py-0.5 rounded bg-[#fde68a] border border-[#b45309]/40 text-[10px] font-mono font-semibold text-[#78350f]">
                {current.word.level}
              </span>
            </div>
          </div>

          <div className="space-y-2">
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
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg border-2 text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${cls}`}
                >
                  <span>{opt}</span>
                  {selected !== null && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-[#16a34a] shrink-0" />
                  )}
                  {selected !== null && isChosen && !isCorrect && (
                    <XCircle className="w-4 h-4 text-[#dc2626] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="rounded-lg bg-[#f3e4bc] border border-[#b89151] p-2.5 text-xs text-[#4a2e19] space-y-1">
              <div>
                <strong className="font-semibold">{current.word.word}</strong>{' '}
                <span className="font-mono text-[#7c5c36]">{current.word.ipa}</span> —{' '}
                {current.word.meaning}
              </div>
              <div className="italic opacity-85">{current.word.example}</div>
            </div>
          )}

          {selected !== null && (
            <button
              type="button"
              onClick={handleNext}
              className="w-full h-10 rounded-lg border-2 border-[#14532d] bg-[#22c55e] hover:bg-[#16a34a] text-white font-semibold text-sm shadow-[0_3px_0_#14532d] active:translate-y-0.5 cursor-pointer transition-all"
            >
              {index + 1 < questions.length ? 'Câu tiếp theo →' : 'Hoàn thành & Nhận thưởng!'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
