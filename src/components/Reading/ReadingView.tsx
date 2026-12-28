import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Home,
  Languages,
  RotateCcw,
  Search,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { READING_PASSAGES } from '../../data/readingData';
import { ReadingPassage, TopicGroup, VocabWord } from '../../types';
import { speakText } from '../../utils/tts';

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const ReadingView: React.FC = () => {
  const {
    state,
    allWords,
    allTopics,
    deepLink,
    clearDeepLink,
    saveReadingAttempt,
    toggleBookmark,
    navigateTo,
  } = useApp();

  const [groupFilter, setGroupFilter] = useState<'all' | TopicGroup>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | 'A2' | 'B1'>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPassageId, setSelectedPassageId] = useState<string | null>(null);
  const [expandedCollections, setExpandedCollections] = useState<Record<'life' | 'work', boolean>>(
    () => {
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;
      return isDesktop ? { life: true, work: true } : { life: true, work: false };
    }
  );
  const [mobileReaderTab, setMobileReaderTab] = useState<'read' | 'quiz'>('read');

  // Active reader states
  const [showTranslation, setShowTranslation] = useState(false);
  const [activeKeyword, setActiveKeyword] = useState<VocabWord | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Handle deepLink (passageId or topicId)
  useEffect(() => {
    if (!deepLink || deepLink.tab !== 'reading') return;
    if (deepLink.itemId) {
      const asPassage = READING_PASSAGES.find((p) => p.id === deepLink.itemId);
      if (asPassage) {
        setSelectedPassageId(asPassage.id);
        setAnswers({});
        setSubmitted(false);
        setShowTranslation(false);
        setActiveKeyword(null);
        setMobileReaderTab('read');
      } else {
        // Maybe it's a topicId
        const topicMatch = allTopics.find((t) => t.id === deepLink.itemId);
        if (topicMatch) {
          setTopicFilter(topicMatch.id);
          setGroupFilter(topicMatch.group === 'custom' ? 'all' : topicMatch.group);
          setSelectedPassageId(null);
        }
      }
    }
    clearDeepLink();
  }, [deepLink, allTopics, clearDeepLink]);

  const topicMap = useMemo(() => {
    const m = new Map<string, (typeof allTopics)[number]>();
    for (const t of allTopics) m.set(t.id, t);
    return m;
  }, [allTopics]);

  const wordMap = useMemo(() => {
    const m = new Map<string, VocabWord>();
    for (const w of allWords) m.set(w.id, w);
    return m;
  }, [allWords]);

  const filteredPassages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return READING_PASSAGES.filter((p) => {
      const topic = topicMap.get(p.topicId);
      if (groupFilter !== 'all' && topic?.group !== groupFilter) return false;
      if (levelFilter !== 'all' && p.level !== levelFilter) return false;
      if (topicFilter !== 'all' && p.topicId !== topicFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.genre} ${topic?.title ?? ''} ${topic?.titleVi ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [groupFilter, levelFilter, topicFilter, searchQuery, topicMap]);

  const activePassage: ReadingPassage | undefined = useMemo(
    () => READING_PASSAGES.find((p) => p.id === selectedPassageId),
    [selectedPassageId]
  );

  const openPassage = (passageId: string) => {
    setSelectedPassageId(passageId);
    setAnswers({});
    setSubmitted(false);
    setShowTranslation(false);
    setActiveKeyword(null);
    setMobileReaderTab('read');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Build keyword lookup for active passage
  const passageKeywords = useMemo(() => {
    if (!activePassage) return [];
    const list: VocabWord[] = [];
    for (const id of activePassage.keywordIds) {
      const w = wordMap.get(id);
      if (w) list.push(w);
    }
    return list;
  }, [activePassage, wordMap]);

  const renderParagraphWithHighlights = (text: string) => {
    if (passageKeywords.length === 0) return text;
    // Sort longer phrases first
    const sorted = [...passageKeywords].sort((a, b) => b.word.length - a.word.length);
    const pattern = sorted.map((w) => escapeRegExp(w.word)).join('|');
    if (!pattern) return text;

    const regex = new RegExp(`\\b(${pattern}[a-z]*)\\b`, 'gi');
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      const matchedStr = match[0];
      const matchedLower = matchedStr.toLowerCase();
      const kw = sorted.find(
        (w) =>
          matchedLower === w.word.toLowerCase() ||
          matchedLower.startsWith(w.word.toLowerCase())
      );

      if (kw) {
        const isSelected = activeKeyword?.id === kw.id;
        parts.push(
          <button
            key={`${match.index}-${kw.id}`}
            type="button"
            onClick={() => {
              setActiveKeyword(kw);
              if (state.settings.autoSpeak) {
                speakText(kw.word, {
                  accent: state.settings.ttsAccent,
                  rate: state.settings.ttsRate,
                });
              }
            }}
            className={`inline font-medium rounded px-1 -mx-0.5 transition-colors cursor-pointer underline decoration-dotted underline-offset-4 ${
              isSelected
                ? 'bg-[var(--accent)] text-[var(--accent-text)] no-underline'
                : 'bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-text)]'
            }`}
            title={`${kw.word}: ${kw.meaning}`}
          >
            {matchedStr}
          </button>
        );
      } else {
        parts.push(matchedStr);
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    return parts;
  };

  if (activePassage) {
    const topic = topicMap.get(activePassage.topicId);
    const progress = state.readingProgress[activePassage.id];
    const totalQ = activePassage.questions.length;
    const answeredCount = activePassage.questions.filter((q) => answers[q.id] !== undefined).length;
    const correctCount = activePassage.questions.filter(
      (q) => answers[q.id] === q.answerIndex
    ).length;
    const scorePercent = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;

    const handleSubmitQuiz = () => {
      if (answeredCount < totalQ) return;
      setSubmitted(true);
      saveReadingAttempt(activePassage.id, scorePercent);
    };

    const handleResetQuiz = () => {
      setAnswers({});
      setSubmitted(false);
    };

    return (
      <div className="space-y-6">
        {/* Top Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setSelectedPassageId(null)}
            className="ui-btn-secondary h-9 px-3 rounded-lg inline-flex items-center gap-1.5 text-sm font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Danh sách bài đọc
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakText(activePassage.paragraphs.join(' '), {
                  accent: state.settings.ttsAccent,
                  rate: state.settings.ttsRate,
                })
              }
              className="ui-btn-secondary h-9 px-3 rounded-lg inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[var(--accent)]" />
              Nghe cả bài
            </button>

            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className={`h-9 px-3 rounded-lg inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium cursor-pointer border transition-colors ${
                showTranslation
                  ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)]'
                  : 'ui-btn-secondary'
              }`}
            >
              {showTranslation ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showTranslation ? 'Ẩn bản dịch' : 'Hiện bản dịch'}
            </button>
          </div>
        </div>

        <div className="xl:hidden sticky top-14 z-20 p-1 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)] grid grid-cols-2 gap-1 shadow-xs">
          <button
            type="button"
            onClick={() => {
              setMobileReaderTab('read');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mobileReaderTab === 'read'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            📖 Bài đọc
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileReaderTab('quiz');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`h-9 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              mobileReaderTab === 'quiz'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            ✍️ Câu hỏi ({answeredCount}/{totalQ})
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Passage Text */}
          <article
            className={`${
              mobileReaderTab === 'read' ? 'block' : 'hidden xl:block'
            } xl:col-span-7 ui-card rounded-2xl p-4 sm:p-7 space-y-5`}
          >
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {topic && (
                  <span className="ui-chip hue-accent">{topic.titleVi}</span>
                )}
                <span className="ui-chip hue-cyan">{activePassage.genre}</span>
                <span className="ui-chip hue-amber font-mono">{activePassage.level}</span>
                <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  {activePassage.minutes} phút đọc
                </span>
                {progress?.completed && (
                  <span className="ui-chip hue-green">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Cao nhất {progress.bestScore}%
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] leading-snug">
                {activePassage.title}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                Bấm vào các từ được tô sáng trong bài để xem nhanh IPA, nghĩa tiếng Việt và lưu vào thẻ ôn tập.
              </p>
            </div>

            <div className="space-y-4 text-[15px] sm:text-base leading-relaxed text-[var(--text-primary)]">
              {activePassage.paragraphs.map((para, idx) => (
                <div key={idx} className="space-y-2">
                  <p>{renderParagraphWithHighlights(para)}</p>
                  {showTranslation && activePassage.translationVi[idx] && (
                    <div className="ui-raised rounded-xl p-3 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed flex items-start gap-2">
                      <Languages className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>{activePassage.translationVi[idx]}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Topic Vocabulary Pill List */}
            {passageKeywords.length > 0 && (
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Từ vựng trọng tâm trong bài ({passageKeywords.length})
                  </span>
                  {topic && (
                    <button
                      type="button"
                      onClick={() => navigateTo({ tab: 'vocab', itemId: topic.id })}
                      className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      Học Flashcard
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {passageKeywords.map((kw) => (
                    <button
                      key={kw.id}
                      type="button"
                      onClick={() => {
                        setActiveKeyword(kw);
                        if (state.settings.autoSpeak) {
                          speakText(kw.word, {
                            accent: state.settings.ttsAccent,
                            rate: state.settings.ttsRate,
                          });
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                        activeKeyword?.id === kw.id
                          ? 'bg-[var(--accent)] text-[var(--accent-text)] border-transparent'
                          : 'bg-[var(--bg-raised)] text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {kw.word}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mobile CTA to jump straight to comprehension quiz */}
            <div className="xl:hidden pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileReaderTab('quiz');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="ui-btn-primary w-full h-10 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Làm {totalQ} câu hỏi đọc hiểu
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Right: Comprehension Questions */}
          <section
            className={`${
              mobileReaderTab === 'quiz' ? 'block' : 'hidden xl:block'
            } xl:col-span-5 ui-card rounded-2xl p-4 sm:p-6 space-y-4`}
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
              <div>
                <h2 className="font-medium text-base text-[var(--text-primary)]">
                  Câu hỏi đọc hiểu
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Trả lời {totalQ} câu hỏi dựa trên nội dung bài đọc
                </p>
              </div>
              {submitted && (
                <span
                  className={`ui-chip font-mono ${
                    scorePercent >= 75 ? 'hue-green' : scorePercent >= 50 ? 'hue-amber' : 'hue-pink'
                  }`}
                >
                  {correctCount}/{totalQ} ({scorePercent}%)
                </span>
              )}
            </div>

            <div className="space-y-5">
              {activePassage.questions.map((q, qIdx) => {
                const chosen = answers[q.id];
                return (
                  <div key={q.id} className="space-y-2.5">
                    <div className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                      <span className="font-mono text-[var(--accent)] mr-1.5">
                        Q{qIdx + 1}.
                      </span>
                      {q.question}
                    </div>

                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = chosen === optIdx;
                        const isRight = q.answerIndex === optIdx;
                        let cls =
                          'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';

                        if (submitted) {
                          if (isRight) {
                            cls =
                              'bg-[var(--positive-soft)] border-[var(--positive)] text-[var(--positive)] font-medium';
                          } else if (isChosen && !isRight) {
                            cls =
                              'bg-[var(--negative-soft)] border-[var(--negative)] text-[var(--negative)]';
                          } else {
                            cls =
                              'bg-[var(--bg-raised)] border-[var(--border-hairline)] text-[var(--text-muted)] opacity-75';
                          }
                        } else if (isChosen) {
                          cls =
                            'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={submitted}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                            }
                            className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-colors flex items-start gap-2 cursor-pointer disabled:cursor-default ${cls}`}
                          >
                            <span className="font-mono text-xs mt-0.5 shrink-0">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {submitted && isRight && (
                              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                            )}
                            {submitted && isChosen && !isRight && (
                              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="ui-raised rounded-xl p-3 text-xs text-[var(--text-secondary)] leading-relaxed">
                        <strong className="text-[var(--text-primary)]">Giải thích: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex items-center gap-2">
              {!submitted ? (
                <button
                  type="button"
                  disabled={answeredCount < totalQ}
                  onClick={handleSubmitQuiz}
                  className="ui-btn-primary w-full h-10 rounded-xl text-sm font-medium disabled:opacity-45 cursor-pointer"
                >
                  Nộp bài ({answeredCount}/{totalQ})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="ui-btn-secondary w-full h-10 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Làm lại bài đọc này
                </button>
              )}
            </div>
          </section>
        </div>

        {/* Floating 4English-Style Bottom-Sheet Keyword Inspector */}
        {activeKeyword && (
          <div
            className="fixed bottom-[72px] lg:bottom-5 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 z-40 rounded-2xl bg-[var(--bg-card)] border border-[var(--accent)]/60 p-3.5 space-y-2 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-base font-semibold text-[var(--text-primary)]">
                    {activeKeyword.word}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                    {activeKeyword.ipa}
                  </span>
                  <span className="ui-chip hue-blue">{activeKeyword.pos}</span>
                  <span className="ui-chip hue-amber font-mono">{activeKeyword.level}</span>
                </div>
                <p className="text-xs sm:text-sm font-medium text-[var(--accent)] mt-0.5">
                  {activeKeyword.meaning}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    speakText(activeKeyword.word, {
                      accent: state.settings.ttsAccent,
                      rate: state.settings.ttsRate,
                    })
                  }
                  aria-label="Phát âm"
                  className="w-8 h-8 rounded-lg ui-btn-secondary inline-flex items-center justify-center cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeKeyword.id)}
                  aria-label="Đánh dấu từ"
                  className={`w-8 h-8 rounded-lg border inline-flex items-center justify-center cursor-pointer transition-colors ${
                    state.vocabProgress[activeKeyword.id]?.bookmarked
                      ? 'bg-[var(--warning-soft)] border-[var(--warning)] text-[var(--warning)]'
                      : 'ui-btn-secondary text-[var(--text-muted)]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveKeyword(null)}
                  aria-label="Đóng"
                  className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-raised)] inline-flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {activeKeyword.collocations.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {activeKeyword.collocations.slice(0, 3).map((col, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-[11px] text-[var(--text-secondary)] font-mono"
                  >
                    {col}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Grouped Passage Directory View
  const totalPassages = READING_PASSAGES.length;
  const totalCompleted = READING_PASSAGES.filter((p) => state.readingProgress[p.id]?.completed).length;
  const totalPct = totalPassages > 0 ? Math.round((totalCompleted / totalPassages) * 100) : 0;
  const autoExpand =
    groupFilter !== 'all' || topicFilter !== 'all' || searchQuery.trim() !== '' || levelFilter !== 'all';

  const collections = (
    [
      {
        id: 'life' as const,
        title: 'Cuộc sống hằng ngày',
        subtitle: 'Thông báo nhà ở, tin nhắn, blog, review & hướng dẫn đi lại',
        hue: 'hue-blue',
        icon: <Home className="w-4 h-4" />,
      },
      {
        id: 'work' as const,
        title: 'Công việc & Đời sống số',
        subtitle: 'Email công sở, hướng dẫn an toàn số & chi tiêu cá nhân',
        hue: 'hue-cyan',
        icon: <Briefcase className="w-4 h-4" />,
      },
    ] as const
  )
    .map((col) => {
      const passages = filteredPassages.filter((p) => topicMap.get(p.topicId)?.group === col.id);
      const topicOrder: string[] = [];
      for (const p of passages) {
        if (!topicOrder.includes(p.topicId)) topicOrder.push(p.topicId);
      }
      const packs = topicOrder.map((tId) => {
        const items = passages
          .filter((p) => p.topicId === tId)
          .sort((a, b) => a.level.localeCompare(b.level));
        const done = items.filter((p) => state.readingProgress[p.id]?.completed).length;
        return {
          topicId: tId,
          topic: topicMap.get(tId),
          items,
          done,
        };
      });
      const doneCount = passages.filter((p) => state.readingProgress[p.id]?.completed).length;
      return {
        ...col,
        passages,
        packs,
        doneCount,
        pct: passages.length > 0 ? Math.round((doneCount / passages.length) * 100) : 0,
      };
    })
    .filter((col) => col.passages.length > 0);

  const selectedTopicObj = topicFilter !== 'all' ? topicMap.get(topicFilter) : undefined;

  return (
    <div className="space-y-4 sm:space-y-5">
      <header className="pb-4 border-b border-[var(--border-hairline)] space-y-2.5">
        <div>
          <h1 className="text-xl sm:text-2xl leading-tight font-semibold text-[var(--text-primary)]">
            Luyện Đọc hiểu theo nhóm
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
            {totalPassages} bài đọc thực tế gom theo chủ đề (A2 → B1), chạm từ sáng để tra ngay
          </p>
        </div>

        {/* Overall completion strip */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">
              Tiến độ: <strong className="text-[var(--text-primary)] font-mono">{totalCompleted}/{totalPassages}</strong> bài đọc
            </span>
            <span className="font-mono font-semibold text-[var(--accent)] tabular-nums">
              {totalPct}%
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
            <div
              className="h-full w-full bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-out)] origin-left"
              style={{ transform: `scaleX(${totalPct / 100})` }}
            />
          </div>
        </div>
      </header>

      {/* Compact Mobile-Friendly Filter Bar */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap pb-0.5">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'life', label: 'Cuộc sống' },
              { id: 'work', label: 'Công việc' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setGroupFilter(tab.id);
                setTopicFilter('all');
              }}
              className={`h-7 px-3 rounded-full text-xs font-medium border cursor-pointer transition-colors shrink-0 ${
                groupFilter === tab.id
                  ? 'bg-[var(--accent)] text-[var(--accent-text)] border-transparent'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <span className="h-4 w-px bg-[var(--border-strong)] mx-0.5 shrink-0" />

          {(['all', 'A2', 'B1'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevelFilter(lv)}
              className={`h-7 px-2.5 rounded-full text-xs font-mono font-medium border cursor-pointer transition-colors shrink-0 ${
                levelFilter === lv
                  ? 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/60'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              {lv === 'all' ? 'Mọi cấp' : lv}
            </button>
          ))}

          {selectedTopicObj && (
            <button
              type="button"
              onClick={() => setTopicFilter('all')}
              className="h-7 px-2.5 rounded-full text-xs font-medium bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40 inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>{selectedTopicObj.titleVi}</span>
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm bài đọc, chủ đề hoặc thể loại (Email, Notice...)"
            className="ui-input w-full h-9 pl-9 pr-3 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Grouped Collapsible Reading Collections */}
      {collections.length === 0 ? (
        <div className="ui-card rounded-2xl p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Không tìm thấy bài đọc phù hợp
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Hãy thử xóa bộ lọc hoặc đổi từ khóa tìm kiếm.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {collections.map((col) => {
            const isOpen = autoExpand || expandedCollections[col.id];
            return (
              <section key={col.id} className={`${col.hue} ui-card rounded-2xl overflow-hidden`}>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedCollections((prev) => ({ ...prev, [col.id]: !prev[col.id] }))
                  }
                  className="w-full px-3.5 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-raised)]/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`ui-tile ${col.hue} !w-9 !h-9 shrink-0`}>{col.icon}</div>
                    <div className="min-w-0">
                      <h2 className="font-semibold text-sm sm:text-base text-[var(--text-primary)] truncate">
                        {col.title}
                      </h2>
                      <p className="text-[11px] sm:text-xs text-[var(--text-muted)] truncate mt-0.5">
                        {col.packs.length} chủ đề · {col.passages.length} bài đọc
                        <span className="hidden md:inline"> · {col.subtitle}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-mono font-semibold tabular-nums hue-text">
                        {col.doneCount}/{col.passages.length}
                      </div>
                      <div className="text-[10px] font-mono text-[var(--text-muted)] tabular-nums">
                        {col.pct}%
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                <div className="w-full h-1 bg-[var(--bg-raised)] overflow-hidden">
                  <div
                    className="h-full w-full hue-fill transition-transform duration-300 ease-[var(--ease-out)] origin-left"
                    style={{ transform: `scaleX(${col.pct / 100})` }}
                  />
                </div>

                {isOpen && (
                  <div className="p-2.5 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3 bg-[var(--bg-page)]/40">
                    {col.packs.map((pack) => (
                      <div
                        key={pack.topicId}
                        className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden"
                      >
                        <div className="px-3 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-raised)]/40 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                            {pack.topic?.titleVi ?? pack.topicId}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                            {pack.done}/{pack.items.length} bài
                          </span>
                        </div>

                        <div className="divide-y divide-[var(--border-hairline)]">
                          {pack.items.map((p) => {
                            const prog = state.readingProgress[p.id];
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => openPassage(p.id)}
                                className="w-full px-3 py-2.5 text-left hover:bg-[var(--accent-soft)]/50 transition-colors flex items-center justify-between gap-2.5 cursor-pointer group"
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <span
                                    className={`mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold shrink-0 ${
                                      p.level === 'A2'
                                        ? 'bg-[var(--positive-soft)] text-[var(--positive)]'
                                        : 'bg-[var(--warning-soft)] text-[var(--warning)]'
                                    }`}
                                  >
                                    {p.level}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-xs sm:text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
                                      {p.title}
                                    </div>
                                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                                      {p.genre} · {p.minutes} phút · {p.keywordIds.length} từ
                                    </div>
                                  </div>
                                </div>

                                {prog?.completed ? (
                                  <span className="inline-flex items-center gap-0.5 text-[11px] font-mono font-semibold text-[var(--positive)] shrink-0">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    {prog.bestScore}%
                                  </span>
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
