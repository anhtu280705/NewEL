import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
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
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPassageId, setSelectedPassageId] = useState<string | null>(null);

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
      if (topicFilter !== 'all' && p.topicId !== topicFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.genre} ${topic?.title ?? ''} ${topic?.titleVi ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [groupFilter, topicFilter, searchQuery, topicMap]);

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

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Passage Text */}
          <article className="xl:col-span-7 ui-card rounded-2xl p-5 sm:p-7 space-y-5">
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

            {/* Active Keyword Inspector Card */}
            {activeKeyword && (
              <div className="ui-hero hue-accent rounded-xl p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-lg font-semibold text-[var(--text-primary)]">
                        {activeKeyword.word}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        {activeKeyword.ipa}
                      </span>
                      <span className="ui-chip hue-blue">{activeKeyword.pos}</span>
                      <span className="ui-chip hue-amber font-mono">{activeKeyword.level}</span>
                    </div>
                    <p className="text-sm font-medium text-[var(--accent)] mt-1">
                      {activeKeyword.meaning}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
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
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeKeyword.collocations.map((col, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-[var(--bg-card)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] font-mono"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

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
                      Học Flashcard chủ đề này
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
          </article>

          {/* Right: Comprehension Questions */}
          <section className="xl:col-span-5 ui-card rounded-2xl p-5 sm:p-6 space-y-5">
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
      </div>
    );
  }

  // Passage Directory View
  const availableTopics = allTopics.filter(
    (t) => !t.isCustom && READING_PASSAGES.some((p) => p.topicId === t.id)
  );

  return (
    <div className="space-y-6">
      <header className="pb-5 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[28px] leading-tight font-medium text-[var(--text-primary)]">
            Luyện Đọc hiểu theo chủ đề
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {READING_PASSAGES.length} bài đọc thực tế (Email, Thông báo, Tin tức, Hợp đồng, Báo cáo) gắn trực tiếp với kho từ vựng
          </p>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="ui-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="inline-flex p-1 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-hairline)] self-start">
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
              className={`h-8 px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                groupFilter === tab.id
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="ui-input h-9 px-3 text-xs sm:text-sm min-w-[200px]"
        >
          <option value="all">Tất cả chủ đề</option>
          {availableTopics
            .filter((t) => groupFilter === 'all' || t.group === groupFilter)
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.titleVi}
              </option>
            ))}
        </select>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tiêu đề, thể loại (Email, Notice, News...)..."
            className="ui-input w-full h-9 pl-9 pr-3 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Passage Grid */}
      {filteredPassages.length === 0 ? (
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPassages.map((p) => {
            const topic = topicMap.get(p.topicId);
            const prog = state.readingProgress[p.id];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => openPassage(p.id)}
                className="ui-card rounded-2xl p-5 text-left hover:border-[var(--accent)] transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {topic && (
                      <span className="ui-chip hue-accent">{topic.titleVi}</span>
                    )}
                    <span className="ui-chip hue-cyan">{p.genre}</span>
                    <span className="ui-chip hue-amber font-mono">{p.level}</span>
                  </div>

                  <h3 className="font-medium text-base text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                    {p.title}
                  </h3>

                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                    {p.paragraphs[0]}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-hairline)] text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)] font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    {p.minutes} phút · {p.keywordIds.length} từ khóa
                  </span>

                  {prog?.completed ? (
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--positive)]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {prog.bestScore}%
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-[var(--accent)]">
                      Đọc bài
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
