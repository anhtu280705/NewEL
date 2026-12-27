export type TabId = 'dashboard' | 'vocab' | 'reading' | 'farm' | 'settings';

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

export type CropId = 'turnip' | 'carrot' | 'strawberry' | 'corn' | 'pumpkin' | 'starfruit';
export type AnimalId = 'chicken' | 'cow' | 'sheep' | 'dog';
export type DecorId =
  | 'windmill'
  | 'pond'
  | 'fence'
  | 'sunflower'
  | 'scarecrow'
  | 'gazebo'
  | 'lantern'
  | 'apple_tree';
export type FarmZoneId = 'farm' | 'town' | 'woods' | 'mines';
export type SeasonType = 'spring' | 'summer' | 'autumn' | 'winter';
export type QuizMiniGameMode =
  | 'standard'
  | 'fishing'
  | 'pest-spell'
  | 'fill-sentence'
  | 'collocation'
  | 'mine-battle';
export type FarmBuffType = 'double_yield' | 'lucky_star';
export type ProduceId =
  | CropId
  | 'egg'
  | 'milk'
  | 'wool'
  | 'fish'
  | 'mushroom'
  | 'berry'
  | 'koi_gold'
  | 'rain_catfish'
  | 'copper_ore'
  | 'gold_ore'
  | 'crystal_gem'
  | 'ancient_relic'
  | 'cheese'
  | 'strawberry_cake'
  | 'herb_fish_soup'
  | 'star_jam'
  | 'flower_tea';
export type WeatherType = 'sunny' | 'rainy' | 'sunset';

export interface FarmPlot {
  index: number;
  unlocked: boolean;
  cropId: CropId | null;
  topicId: string | null;
  stage: number; // 0..maxStage
  maxStage: number;
  watered: boolean;
  hasPest: boolean;
  fertilized: boolean;
  plantedAt?: string;
  lastCareAt?: string;
}

export interface FarmAnimal {
  id: string;
  type: AnimalId;
  name: string;
  readyAt: number; // unix ms when produce is ready
  hungry: boolean;
  lastFedAt?: string;
}

export interface FarmOrderItem {
  produceId: ProduceId;
  count: number;
}

export interface FarmOrder {
  id: string;
  title: string;
  customer: string;
  items: FarmOrderItem[];
  rewardGold: number;
  rewardXp: number;
  rewardFertilizer?: number;
  completed: boolean;
}

export interface FarmState {
  gold: number;
  xp: number;
  level: number;
  water: number;
  maxWater: number;
  fertilizer: number;
  seeds: Partial<Record<CropId, number>>;
  produce: Partial<Record<ProduceId, number>>;
  ownedDecors: Partial<Record<DecorId, number>>;
  placedDecors: Record<string, DecorId>;
  plots: FarmPlot[];
  animals: FarmAnimal[];
  weather: WeatherType;
  weatherDate: string;
  dailyOrdersDate: string;
  dailyOrders: FarmOrder[];
  totalHarvested: number;
  season: SeasonType;
  wateringCanTier: 1 | 2 | 3;
  sprinklerCount: number;
  junimoActive: boolean;
  petFollowing: boolean;
  donatedItems: ProduceId[];
  claimedBundles: string[];
  greenhouseUnlocked: boolean;
  fineRodUnlocked: boolean;
  activeBuff: { type: FarmBuffType; expiresAt: number } | null;
  mineFloor: number;
  updatedAt: string;
}

export interface AppState {
  version: number;
  settings: AppSettings;
  vocabProgress: Record<string, VocabCardProgress>;
  customWords: VocabWord[];
  readingProgress: Record<string, ReadingProgress>;
  activityLog: Record<string, ActivityDayLog>;
  farm: FarmState;
}
