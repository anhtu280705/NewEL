import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  Check,
  Compass,
  Cpu,
  Dumbbell,
  Edit3,
  Feather,
  GitBranch,
  Globe,
  GraduationCap,
  Headset,
  Heart,
  HeartHandshake,
  HeartPulse,
  Home,
  Languages,
  Layers,
  Leaf,
  Mail,
  Newspaper,
  Palette,
  Plane,
  Play,
  Plus,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Smile,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Trees,
  TrendingUp,
  Tv,
  Upload,
  Users,
  Utensils,
  Volume2,
  Wallet,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { READING_PASSAGES } from '../../data/readingData';
import { TopicGroup, VocabWord } from '../../types';
import { speakText } from '../../utils/tts';
import { highlightTerm } from '../../utils/highlight';
import {
  SPEED_REVIEW_COUNT,
  pickBalancedRandomWords,
} from '../../utils/speedReview';
import { FlashcardSession } from './FlashcardSession';
import { PostStudyQuiz } from './PostStudyQuiz';
import { CustomWordModal } from './CustomWordModal';
import { BulkImportModal } from './BulkImportModal';

type VocabViewMode =
  | { type: 'home' }
  | { type: 'flashcard'; title: string; words: VocabWord[] }
  | { type: 'quiz'; title: string; words: VocabWord[] };

const TOPIC_ICONS: Record<string, React.ReactNode> = {
  HeartPulse: <HeartPulse className="w-4 h-4" />,
  Wallet: <Wallet className="w-4 h-4" />,
  Home: <Home className="w-4 h-4" />,
  ShoppingBag: <ShoppingBag className="w-4 h-4" />,
  Newspaper: <Newspaper className="w-4 h-4" />,
  Plane: <Plane className="w-4 h-4" />,
  ShieldCheck: <ShieldCheck className="w-4 h-4" />,
  Mail: <Mail className="w-4 h-4" />,
  CalendarCheck: <CalendarCheck className="w-4 h-4" />,
  Users: <Users className="w-4 h-4" />,
  TrendingUp: <TrendingUp className="w-4 h-4" />,
  BarChart3: <BarChart3 className="w-4 h-4" />,
  Headset: <Headset className="w-4 h-4" />,
  Scale: <Scale className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
  GraduationCap: <GraduationCap className="w-4 h-4" />,
  Leaf: <Leaf className="w-4 h-4" />,
  Cpu: <Cpu className="w-4 h-4" />,
  Briefcase: <Briefcase className="w-4 h-4" />,
  Building2: <Building2 className="w-4 h-4" />,
  Tv: <Tv className="w-4 h-4" />,
  HeartHandshake: <HeartHandshake className="w-4 h-4" />,
  Feather: <Feather className="w-4 h-4" />,
  Smile: <Smile className="w-4 h-4" />,
  ShieldAlert: <ShieldAlert className="w-4 h-4" />,
  GitBranch: <GitBranch className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  Trees: <Trees className="w-4 h-4" />,
  Globe: <Globe className="w-4 h-4" />,
  Utensils: <Utensils className="w-4 h-4" />,
  Palette: <Palette className="w-4 h-4" />,
  Sun: <Sun className="w-4 h-4" />,
  Languages: <Languages className="w-4 h-4" />,
  Dumbbell: <Dumbbell className="w-4 h-4" />,
  Compass: <Compass className="w-4 h-4" />,
};

const CHECKPOINT_SIZE = 10;

export const VocabView: React.FC = () => {
  const {
    state,
    allWords,
    allTopics,
    dueWordsToday,
    bookmarkedWords,
    deepLink,
    clearDeepLink,
    navigateTo,
    toggleBookmark,
    addCustomWord,
    addCustomWordsBulk,
    updateCustomWord,
    deleteCustomWord,
  } = useApp();

  const [mode, setMode] = useState<VocabViewMode>({ type: 'home' });
  const [filterTab, setFilterTab] = useState<'topics' | 'bookmarked' | 'all'>('topics');
  const [groupFilter, setGroupFilter] = useState<'all' | TopicGroup>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(60);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<VocabWord | null>(null);

  const getUnmasteredOrAll = (topicWords: VocabWord[]): VocabWord[] => {
    const unmastered = topicWords.filter(
      (w) => state.vocabProgress[w.id]?.status !== 'mastered'
    );
    return unmastered.length > 0 ? unmastered : topicWords;
  };

  useEffect(() => {
    if (deepLink && deepLink.tab === 'vocab') {
      if (deepLink.mode === 'srs') {
        const wordsToReview =
          dueWordsToday.length > 0 ? dueWordsToday : allWords.slice(0, 20);
        setMode({
          type: 'flashcard',
          title:
            dueWordsToday.length > 0
              ? `Ôn tập SRS hôm nay (${wordsToReview.length} từ)`
              : `Ôn tập nhanh ${wordsToReview.length} từ tiêu biểu`,
          words: wordsToReview,
        });
      } else if (deepLink.mode === 'speed') {
        const speedWords = pickBalancedRandomWords(allWords, SPEED_REVIEW_COUNT);
        setMode({
          type: 'quiz',
          title: `Ôn nhanh ngẫu nhiên (${speedWords.length} từ)`,
          words: speedWords,
        });
      } else if (deepLink.mode === 'bookmarked') {
        setFilterTab('bookmarked');
        setMode({ type: 'home' });
      } else if (deepLink.itemId) {
        const topic = allTopics.find((t) => t.id === deepLink.itemId);
        const topicWords = allWords.filter((w) => w.topicId === deepLink.itemId);
        if (topic && topicWords.length > 0) {
          const studyList = getUnmasteredOrAll(topicWords);
          setMode({
            type: 'flashcard',
            title: `${topic.title} (${studyList.length} từ)`,
            words: studyList,
          });
        }
      }
      clearDeepLink();
    }
  }, [deepLink, dueWordsToday, allWords, allTopics, clearDeepLink]);

  const filteredWordsList = useMemo(() => {
    const base = filterTab === 'bookmarked' ? bookmarkedWords : allWords;
    if (!searchQuery.trim()) return base;
    const q = searchQuery.toLowerCase();
    return base.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.collocations.some((c) => c.toLowerCase().includes(q))
    );
  }, [filterTab, bookmarkedWords, allWords, searchQuery]);

  if (mode.type === 'flashcard') {
    return (
      <FlashcardSession
        title={mode.title}
        words={mode.words}
        checkpointSize={CHECKPOINT_SIZE}
        onBack={() => setMode({ type: 'home' })}
      />
    );
  }

  if (mode.type === 'quiz') {
    return (
      <PostStudyQuiz
        title={mode.title}
        words={mode.words}
        onBack={() => setMode({ type: 'home' })}
      />
    );
  }

  const getStatusChip = (wordId: string) => {
    const p = state.vocabProgress[wordId];
    if (!p || p.status === 'new') {
      return <span className="ui-chip">Chưa học</span>;
    }
    if (p.status === 'mastered') {
      return <span className="ui-chip hue-green">Đã thuộc</span>;
    }
    return <span className="ui-chip hue-amber">Đang ôn</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="pb-5 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] leading-tight font-semibold text-[var(--text-primary)]">
            Kho từ vựng NewEL ({allWords.length} từ)
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {allTopics.filter((t) => !t.isCustom).length} chủ đề Cuộc sống &amp; Công việc · Tự động ôn tập sau mỗi chặng 10 từ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setBulkModalOpen(true)}
            className="ui-btn-secondary h-9 inline-flex items-center gap-2 px-3.5 rounded-lg text-sm font-medium cursor-pointer"
          >
            <Upload className="w-4 h-4 text-[var(--text-muted)]" />
            Nhập hàng loạt
          </button>
          <button
            onClick={() => {
              setEditingWord(null);
              setModalOpen(true);
            }}
            className="ui-btn-primary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-sm font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm từ mới
          </button>
        </div>
      </header>

      {/* SRS Due Hero Banner */}
      <div
        className={`ui-hero ${
          dueWordsToday.length > 0 ? 'hue-pink' : 'hue-green'
        } rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
      >
        <div className="flex items-start gap-3.5">
          <div className="ui-tile">
            <RotateCcw className="w-4 h-4" />
          </div>
          <div>
            {dueWordsToday.length > 0 ? (
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-3xl font-semibold font-mono tabular-nums hue-text leading-none">
                  {dueWordsToday.length}
                </span>
                <span className="font-semibold text-sm sm:text-base text-[var(--text-primary)]">
                  từ cần ôn hôm nay
                </span>
              </div>
            ) : (
              <h2 className="font-semibold text-sm sm:text-base text-[var(--text-primary)]">
                Sạch thẻ đến hạn hôm nay
              </h2>
            )}
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {dueWordsToday.length > 0
                ? 'Lịch lặp lại ngắt quãng chọn các từ sắp quên để ôn lại đúng thời điểm.'
                : 'Chọn một chủ đề bên dưới để học từng chặng 10 từ mới và làm Mini-Quiz.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => {
              const speedWords = pickBalancedRandomWords(
                allWords,
                SPEED_REVIEW_COUNT
              );
              setMode({
                type: 'quiz',
                title: `Ôn nhanh ngẫu nhiên (${speedWords.length} từ)`,
                words: speedWords,
              });
            }}
            className="ui-btn-primary h-9 inline-flex items-center gap-2 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            Ôn nhanh 30 từ ngẫu nhiên
          </button>
          {dueWordsToday.length > 0 && (
            <>
              <button
                onClick={() =>
                  setMode({
                    type: 'flashcard',
                    title: `Ôn tập SRS (${dueWordsToday.length} từ)`,
                    words: dueWordsToday,
                  })
                }
                className="ui-btn-secondary h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
              >
                Ôn Flashcard SRS
              </button>
              <button
                onClick={() =>
                  setMode({
                    type: 'quiz',
                    title: `Quiz ôn tập SRS (${dueWordsToday.length} từ)`,
                    words: dueWordsToday,
                  })
                }
                className="ui-btn-secondary h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
              >
                Kiểm tra SRS
              </button>
            </>
          )}
        </div>
      </div>

      {/* Sub-tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-[var(--bg-raised)] border border-[var(--border-hairline)] p-1 rounded-lg gap-1">
          {(
            [
              { id: 'topics', label: `Chủ đề (${allTopics.length})` },
              { id: 'bookmarked', label: `Hay quên (${bookmarkedWords.length})` },
              { id: 'all', label: `Tất cả từ (${allWords.length})` },
            ] as const
          ).map((t) => {
            const active = filterTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  setFilterTab(t.id);
                  setVisibleCount(60);
                }}
                className={`h-8 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {filterTab === 'topics' ? (
          <div className="inline-flex flex-wrap bg-[var(--bg-raised)] border border-[var(--border-hairline)] p-1 rounded-lg gap-1">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'life', label: 'Cuộc sống' },
                { id: 'work', label: 'Công việc' },
                { id: 'b1-core', label: 'B1 Trọng tâm' },
              ] as const
            ).map((g) => {
              const active = groupFilter === g.id;
              return (
                <button
                  key={g.id}
                  onClick={() => setGroupFilter(g.id)}
                  className={`h-8 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-transparent'
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(60);
              }}
              placeholder="Tìm từ hoặc nghĩa"
              className="ui-input w-full h-9 pl-9 pr-3 text-sm"
            />
          </div>
        )}
      </div>

      {/* Topic Grid OR Word Table */}
      {filterTab === 'topics' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allTopics
            .filter((t) => groupFilter === 'all' || t.group === groupFilter || t.isCustom)
            .map((topic) => {
            const topicWords = allWords.filter((w) => w.topicId === topic.id);
            const mastered = topicWords.filter(
              (w) => state.vocabProgress[w.id]?.status === 'mastered'
            ).length;
            const learning = topicWords.filter(
              (w) => state.vocabProgress[w.id]?.status === 'learning'
            ).length;
            const remaining = topicWords.length - mastered;
            const pct =
              topicWords.length > 0
                ? Math.round((mastered / topicWords.length) * 100)
                : 0;
            const isDone = topicWords.length > 0 && mastered === topicWords.length;
            const studyList = getUnmasteredOrAll(topicWords);
            const hasReading = READING_PASSAGES.some((p) => p.topicId === topic.id);
            const quizWords = studyList.length > 20 ? studyList.slice(0, 20) : studyList;

            return (
              <div
                key={topic.id}
                className={
                  isDone
                    ? 'bg-[var(--bg-page)] border border-[var(--border-hairline)] rounded-xl p-5 flex flex-col justify-between space-y-4 opacity-70 hover:opacity-100 hover:border-[var(--border-strong)] transition-all'
                    : 'hue-accent ui-hero rounded-xl p-5 flex flex-col justify-between space-y-4 hover:border-[var(--accent)] transition-colors'
                }
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={
                          isDone
                            ? 'w-9 h-9 rounded-[10px] inline-flex items-center justify-center shrink-0 bg-[var(--bg-raised)] text-[var(--text-muted)]'
                            : 'ui-tile'
                        }
                      >
                        {TOPIC_ICONS[topic.iconName] ?? <Layers className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <h3
                          className={`font-semibold text-base truncate ${
                            isDone
                              ? 'text-[var(--text-secondary)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {topic.title}
                        </h3>
                        <p
                          className={`text-xs font-medium ${
                            isDone ? 'text-[var(--text-muted)]' : 'hue-text'
                          }`}
                        >
                          {topic.titleVi}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
                      {topic.isCore && (
                        <span className="ui-chip hue-pink">Trọng tâm</span>
                      )}
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 h-6 px-2 rounded-md text-xs font-medium bg-[var(--positive-soft)] text-[var(--positive)]/80">
                          <Check className="w-3.5 h-3.5" />
                          Đã thuộc hết
                        </span>
                      ) : learning > 0 ? (
                        <span className="ui-chip hue-amber font-mono tabular-nums">
                          Đang ôn {learning}
                        </span>
                      ) : (
                        <span className="ui-chip hue-accent font-mono tabular-nums">
                          {mastered === 0 ? 'Chưa học' : `Còn ${remaining}`}
                        </span>
                      )}
                      <span className="ui-chip font-mono tabular-nums">
                        {topicWords.length} từ
                      </span>
                    </div>
                  </div>

                  <p
                    className={`text-xs leading-relaxed ${
                      isDone
                        ? 'text-[var(--text-muted)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {topic.description}
                  </p>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)] font-mono tabular-nums">
                        Đã thuộc {mastered}/{topicWords.length}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          isDone ? 'text-[var(--text-muted)]' : 'hue-text'
                        }`}
                      >
                        {pct}%
                      </span>
                    </div>
                    <div
                      className={`w-full rounded-full bg-[var(--bg-raised)] overflow-hidden ${
                        isDone ? 'h-1' : 'h-1.5'
                      }`}
                    >
                      <div
                        className={`h-full w-full transition-transform duration-300 ease-[var(--ease-out)] origin-left ${
                          isDone ? 'bg-[var(--positive)]/45' : 'hue-fill'
                        }`}
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    disabled={topicWords.length === 0}
                    onClick={() =>
                      setMode({
                        type: 'flashcard',
                        title: `${topic.title} (${studyList.length} từ)`,
                        words: studyList,
                      })
                    }
                    className={`${
                      isDone ? 'ui-btn-secondary' : 'ui-btn-primary'
                    } flex-1 h-9 inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50`}
                  >
                    <Play className="w-3.5 h-3.5" />
                    {remaining > 0
                      ? `Học ${studyList.length} từ (chặng 10)`
                      : `Ôn lại ${topicWords.length} từ`}
                  </button>
                  {remaining > 0 && remaining < topicWords.length && (
                    <button
                      onClick={() =>
                        setMode({
                          type: 'flashcard',
                          title: `${topic.title} (Cả ${topicWords.length} từ)`,
                          words: topicWords,
                        })
                      }
                      className="ui-btn-secondary h-9 px-3 rounded-lg text-xs font-medium cursor-pointer"
                    >
                      Học hết ({topicWords.length})
                    </button>
                  )}
                  <button
                    disabled={topicWords.length === 0}
                    onClick={() =>
                      setMode({
                        type: 'quiz',
                        title: `${topic.title} (${quizWords.length} câu)`,
                        words: quizWords,
                      })
                    }
                    className="ui-btn-secondary h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer disabled:opacity-50"
                  >
                    Quiz
                  </button>
                  {hasReading && (
                    <button
                      onClick={() => navigateTo({ tab: 'reading', itemId: topic.id })}
                      className="ui-btn-secondary h-9 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      title="Đọc bài thực tế chủ đề này"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
                      Đọc bài
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredWordsList.length > 0 && filterTab === 'bookmarked' && (
            <div className="flex justify-end">
              <button
                onClick={() =>
                  setMode({
                    type: 'flashcard',
                    title: `Từ hay quên (${filteredWordsList.length} từ)`,
                    words: filteredWordsList,
                  })
                }
                className="ui-btn-primary h-9 inline-flex items-center gap-1.5 px-4 rounded-lg text-xs font-medium cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                Ôn Flashcard nhóm từ hay quên
              </button>
            </div>
          )}

          {filteredWordsList.length === 0 ? (
            <div className="ui-card rounded-xl p-8 text-center text-sm text-[var(--text-muted)]">
              {filterTab === 'bookmarked'
                ? 'Bạn chưa đánh dấu ngôi sao từ nào. Khi học Flashcard, bấm biểu tượng ngôi sao để lưu từ khó nhớ vào đây.'
                : 'Không tìm thấy từ vựng phù hợp'}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2">
                {filteredWordsList.slice(0, visibleCount).map((w) => {
                const isMarked = Boolean(state.vocabProgress[w.id]?.bookmarked);
                return (
                  <div
                    key={w.id}
                    className="ui-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[var(--text-primary)] text-base">
                          {w.word}
                        </span>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {w.ipa}
                        </span>
                        <span
                          className={`ui-chip font-mono ${
                            w.level === 'B2' ? 'hue-blue' : 'hue-cyan'
                          }`}
                        >
                          {w.level}
                        </span>
                        <span className="ui-chip font-mono">{w.pos}</span>
                        {getStatusChip(w.id)}
                        {w.isCustom && (
                          <span className="ui-chip hue-orange">Cá nhân</span>
                        )}
                      </div>
                      <div className="text-sm text-[var(--text-primary)] font-medium">
                        {w.meaning}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        {highlightTerm(w.example, w.word)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      <button
                        onClick={() =>
                          speakText(w.word, {
                            accent: state.settings.ttsAccent,
                            rate: state.settings.ttsRate,
                          })
                        }
                        title="Nghe phát âm"
                        className="ui-btn-secondary w-8 h-8 rounded-lg inline-flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleBookmark(w.id)}
                        title="Đánh dấu hay quên"
                        className="w-8 h-8 rounded-lg hover:bg-[var(--bg-raised)] inline-flex items-center justify-center cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            isMarked
                              ? 'fill-[var(--warning)] text-[var(--warning)]'
                              : 'text-[var(--text-muted)]'
                          }`}
                        />
                      </button>
                      {w.isCustom && (
                        <>
                          <button
                            onClick={() => {
                              setEditingWord(w);
                              setModalOpen(true);
                            }}
                            title="Sửa từ"
                            className="w-8 h-8 rounded-lg hover:bg-[var(--bg-raised)] text-[var(--text-secondary)] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteCustomWord(w.id)}
                            title="Xóa từ"
                            className="w-8 h-8 rounded-lg hover:bg-[var(--negative-soft)] text-[var(--negative)] inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
              </div>
              {filteredWordsList.length > visibleCount && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 60)}
                    className="ui-btn-secondary h-9 px-4 rounded-lg text-xs sm:text-sm font-medium cursor-pointer"
                  >
                    Xem thêm {Math.min(60, filteredWordsList.length - visibleCount)} từ (đang hiện {visibleCount}/{filteredWordsList.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Custom Word Modal */}
      {modalOpen && (
        <CustomWordModal
          initialWord={editingWord}
          onClose={() => {
            setModalOpen(false);
            setEditingWord(null);
          }}
          onSave={(data, existingId) => {
            if (existingId) {
              updateCustomWord({ ...data, id: existingId, isCustom: true });
            } else {
              addCustomWord(data);
            }
            setModalOpen(false);
            setEditingWord(null);
          }}
        />
      )}

      {/* Bulk Import Modal */}
      {bulkModalOpen && (
        <BulkImportModal
          onClose={() => setBulkModalOpen(false)}
          onImport={(words) => {
            addCustomWordsBulk(words);
            setBulkModalOpen(false);
            setFilterTab('all');
          }}
        />
      )}
    </div>
  );
};
