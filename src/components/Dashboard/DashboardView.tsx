import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Flame,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { READING_PASSAGES } from '../../data/readingData';
import { StudyFocusBar } from './StudyFocusBar';
import { ProgressRing } from './ProgressRing';
import { useCountUp } from '../../utils/useCountUp';

export const DashboardView: React.FC = () => {
  const {
    state,
    allWords,
    allTopics,
    dueWordsToday,
    masteredWordsCount,
    streak,
    daysSinceStart,
    todayCardsReviewed,
    readingCompletedCount,
    navigateTo,
  } = useApp();

  const goal = Math.max(1, state.settings.dailyVocabGoal || 15);
  const goalPct = Math.min(100, Math.round((todayCardsReviewed / goal) * 100));
  const remainingGoal = Math.max(0, goal - todayCardsReviewed);

  const animatedGoalPct = useCountUp(goalPct, 540, 80);
  const animatedMastered = useCountUp(masteredWordsCount, 540, 140);
  const animatedReading = useCountUp(readingCompletedCount, 480, 180);
  const animatedStreak = useCountUp(streak, 460, 120);

  const lifeTopics = allTopics.filter((t) => t.group === 'life');
  const workTopics = allTopics.filter((t) => t.group === 'work');
  const b1CoreTopics = allTopics.filter((t) => t.group === 'b1-core');

  const renderTopicList = (topics: typeof allTopics) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {topics.map((topic) => {
        const words = allWords.filter((w) => w.topicId === topic.id);
        const mastered = words.filter(
          (w) => state.vocabProgress[w.id]?.status === 'mastered'
        ).length;
        const pct = words.length > 0 ? Math.round((mastered / words.length) * 100) : 0;
        const hasReading = READING_PASSAGES.some((p) => p.topicId === topic.id);

        return (
          <div
            key={topic.id}
            className="ui-card rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-[var(--accent)] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-medium text-sm text-[var(--text-primary)] truncate">
                  {topic.titleVi}
                </span>
                {topic.isCore && (
                  <span className="ui-chip hue-pink shrink-0">Trọng tâm</span>
                )}
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)] shrink-0">
                {mastered}/{words.length}
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-raised)] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => navigateTo({ tab: 'vocab', itemId: topic.id })}
                  className="font-medium text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Học từ vựng →
                </button>
                {hasReading && (
                  <button
                    type="button"
                    onClick={() => navigateTo({ tab: 'reading', itemId: topic.id })}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Đọc bài mẫu
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <header
        className="ui-stagger pb-5 border-b border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-end justify-between gap-3"
        style={{ '--stagger-delay': '0ms' } as React.CSSProperties}
      >
        <div>
          <h1 className="text-2xl sm:text-[28px] leading-tight font-medium text-[var(--text-primary)]">
            Từ vựng &amp; Đọc hiểu thực tế
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Học từ mới theo chủ đề cuộc sống và công việc — áp dụng ngay vào bài đọc hiểu
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
          <span>Ngày học thứ {daysSinceStart}</span>
          {streak > 0 && (
            <span className="ui-chip hue-orange">
              <Flame className="w-3.5 h-3.5" />
              {animatedStreak} ngày
            </span>
          )}
        </div>
      </header>

      {/* Hero Card: Mục tiêu hôm nay */}
      <section
        className="ui-stagger ui-hero hue-accent rounded-2xl p-5 sm:p-6"
        style={{ '--stagger-delay': '60ms' } as React.CSSProperties}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 sm:gap-5">
            <ProgressRing value={goalPct} size={74} stroke={6}>
              <span className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)]">
                {animatedGoalPct}%
              </span>
            </ProgressRing>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="ui-chip hue-accent">Mục tiêu hôm nay</span>
                {dueWordsToday.length > 0 && (
                  <span className="ui-chip hue-pink font-mono tabular-nums">
                    {dueWordsToday.length} từ đến hạn ôn
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                {remainingGoal === 0
                  ? `Tuyệt vời! Bạn đã đạt mục tiêu ${goal} từ hôm nay`
                  : `Còn ${remainingGoal} từ nữa để hoàn thành mục tiêu ${goal} từ`}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                Đã ôn <span className="font-mono font-medium">{todayCardsReviewed}</span> lượt thẻ hôm nay ·{' '}
                <span className="font-mono font-medium">{masteredWordsCount}/{allWords.length}</span> từ đã thuộc
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigateTo({ tab: 'vocab', mode: 'srs' })}
              className="ui-btn-primary h-10 px-4 rounded-xl inline-flex items-center gap-2 text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {dueWordsToday.length > 0 ? `Ôn ${dueWordsToday.length} từ đến hạn` : 'Ôn tập Flashcard'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => navigateTo({ tab: 'reading' })}
              className="ui-btn-secondary h-10 px-4 rounded-xl inline-flex items-center gap-2 text-sm font-medium cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[var(--accent)]" />
              Luyện đọc hiểu
            </button>
          </div>
        </div>
      </section>

      {/* Study Focus Timer Bar */}
      <div
        className="ui-stagger"
        style={{ '--stagger-delay': '120ms' } as React.CSSProperties}
      >
        <StudyFocusBar
          dayNumber={daysSinceStart}
          doneItems={todayCardsReviewed}
          totalItems={goal}
        />
      </div>

      {/* 3-Column Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className="ui-stagger ui-card rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3"
          style={{ '--stagger-delay': '175ms' } as React.CSSProperties}
        >
          <div>
            <div className="text-xs text-[var(--text-muted)]">Từ đã thuộc</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
              {animatedMastered}
              <span className="text-sm font-normal text-[var(--text-muted)]">
                /{allWords.length}
              </span>
            </div>
          </div>
          <div className="ui-tile hue-green">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div
          className="ui-stagger ui-card rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3"
          style={{ '--stagger-delay': '220ms' } as React.CSSProperties}
        >
          <div>
            <div className="text-xs text-[var(--text-muted)]">Bài đọc đã hoàn thành</div>
            <div className="text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)] mt-0.5">
              {animatedReading}
              <span className="text-sm font-normal text-[var(--text-muted)]">
                /{READING_PASSAGES.length}
              </span>
            </div>
          </div>
          <div className="ui-tile hue-blue">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        <div
          onClick={() => navigateTo({ tab: 'vocab', mode: 'speed' })}
          style={{ '--stagger-delay': '265ms' } as React.CSSProperties}
          className="ui-stagger ui-card rounded-xl p-4 sm:p-5 flex items-center justify-between gap-3 cursor-pointer hover:border-[var(--accent)] transition-colors"
        >
          <div>
            <div className="text-xs text-[var(--text-muted)]">Kiểm tra nhanh</div>
            <div className="text-base font-semibold text-[var(--text-primary)] mt-1">
              Speed Review 20 từ
            </div>
            <div className="text-xs text-[var(--accent)] mt-1 inline-flex items-center gap-1 font-medium">
              Bắt đầu ngay <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="ui-tile hue-amber">
            <Target className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* Vocab Farm Shortcut Banner */}
      <section
        onClick={() => navigateTo({ tab: 'farm' })}
        className="rounded-2xl border-2 border-[#4a2e19] bg-gradient-to-r from-[#5c3618] via-[#7c4d25] to-[#4d7c0f] p-4 sm:p-5 text-[#fef3c7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer hover:brightness-105 transition-all shadow-[0_4px_0_#3b2314]"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="px-2 py-0.5 rounded bg-[#facc15] text-[#451a03] font-bold">
              🌾 Nông trại từ vựng (Pixel 16-bit)
            </span>
            <span className="px-2 py-0.5 rounded bg-black/30 text-[#fde047]">
              Lv.{state.farm.level} · 🪙 {state.farm.gold}g · 💧 {state.farm.water}/{state.farm.maxWater}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#fef3c7]/95">
            Trồng cây, tưới nước, bắt sâu, nuôi thú và giao đơn hàng hằng ngày bằng cách ôn từ vựng trực tiếp!
          </p>
        </div>
        <button
          type="button"
          className="h-9 px-4 rounded-lg bg-[#22c55e] hover:bg-[#16a34a] text-white border-2 border-[#14532d] text-xs sm:text-sm font-bold shrink-0 cursor-pointer"
        >
          Vào nông trại →
        </button>
      </section>

      {/* Topics: Cuộc sống */}
      <section
        className="ui-stagger space-y-3"
        style={{ '--stagger-delay': '310ms' } as React.CSSProperties}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--accent)]" />
            Chủ đề Cuộc sống hằng ngày ({lifeTopics.length})
          </h2>
          <button
            type="button"
            onClick={() => navigateTo({ tab: 'vocab' })}
            className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer inline-flex items-center gap-1"
          >
            <Layers className="w-3.5 h-3.5" />
            Mở kho từ vựng
          </button>
        </div>
        {renderTopicList(lifeTopics)}
      </section>

      {/* Topics: Công việc */}
      <section
        className="ui-stagger space-y-3"
        style={{ '--stagger-delay': '355ms' } as React.CSSProperties}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[var(--accent)]" />
            Chủ đề Công việc &amp; Sự nghiệp ({workTopics.length})
          </h2>
        </div>
        {renderTopicList(workTopics)}
      </section>

      {/* Topics: B1 Trọng tâm */}
      {b1CoreTopics.length > 0 && (
        <section
          className="ui-stagger space-y-3"
          style={{ '--stagger-delay': '390ms' } as React.CSSProperties}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[var(--accent)]" />
              Bộ từ B1 Trọng tâm ({b1CoreTopics.length} chủ đề)
            </h2>
          </div>
          {renderTopicList(b1CoreTopics)}
        </section>
      )}
    </div>
  );
};
