export type TabId = 'dashboard' | 'vocab' | 'reading' | 'settings';

export type VocabLevel = 'A2' | 'B1' | 'B2';
export type VocabStatus = 'new' | 'learning' | 'mastered';
export type VocabEase = 'again' | 'hard' | 'good';
export type TopicGroup = 'life' | 'work' | 'b1-core' | 'custom';

export interface VocabTopic {
  id: string;
  title: string;
  titleVi: string;
  description: string;
  iconName: string;
  color: string;
  group: TopicGroup;
  isCore?: boolean;
  isCustom?: boolean;
}

export interface VocabWord {
  id: string;
  topicId: string;
  word: string;
  ipa: string;
  pos: string;
  level: VocabLevel;
  meaning: string;
  example: string;
  exampleVi: string;
  collocations: string[];
  isCustom?: boolean;
}

export interface VocabCardProgress {
  status: VocabStatus;
  ease: VocabEase;
  intervalDays: number;
  nextReviewDate: string; // YYYY-MM-DD
  reviewCount: number;
  correctCount: number;
  wrongCount: number;
  bookmarked: boolean;
  lastReviewedAt?: string;
}

export interface ReadingQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string; // Vietnamese
}

export interface ReadingPassage {
  id: string;
  topicId: string;
  title: string;
  genre: string; // e.g. 'Email', 'Notice', 'News article'
  level: VocabLevel;
  minutes: number;
  paragraphs: string[];
  translationVi: string[];
  keywordIds: string[];
  questions: ReadingQuestion[];
}

export interface ReadingProgress {
  completed: boolean;
  bestScore: number; // 0-100
  lastScore?: number;
  attempts: number;
  lastReadAt?: string;
}

export interface DeepLinkTarget {
  tab: TabId;
  itemId?: string;
  mode?: string;
}

export type TtsAccent = 'en-GB' | 'en-US';
export type TtsRate = 0.75 | 1 | 1.15;
export type CompanionId = 'shin' | 'doraemon';

export interface AppSettings {
  theme: 'light' | 'dark';
  autoSpeak: boolean;
  ttsAccent: TtsAccent;
  ttsRate: TtsRate;
  startDate: string; // YYYY-MM-DD
  dailyVocabGoal: number;
  showDragon: boolean;
  companionCharacter: CompanionId;
}

export interface ActivityDayLog {
  cardsReviewed: number;
  quizzesCompleted: number;
  tasksCompleted: number;
}

export interface AppState {
  version: number;
  settings: AppSettings;
  vocabProgress: Record<string, VocabCardProgress>;
  customWords: VocabWord[];
  readingProgress: Record<string, ReadingProgress>;
  activityLog: Record<string, ActivityDayLog>;
}
