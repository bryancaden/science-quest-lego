export type QuestionFormat =
  | 'Multiple Choice'
  | 'Fill in the Blanks'
  | 'True or False'
  | 'Matching'
  | 'Picture / Diagram'
  | 'Experiment'
  | 'Data Analysis'
  | 'Correction';

export interface QuizQuestion {
  id: string;
  format: QuestionFormat;
  prompt: string;
  termHint?: string; // English + Chinese key terms shown when Term Helper is ON
  diagramType?: string; // Optional inline SVG diagram identifier
  choices: [string, string, string, string];
  correctIndex: number;
  explanation: string; // One-sentence kid-friendly explanation
}

export interface StoryScene {
  speaker: 'NPC' | 'Bryan' | 'Caden';
  title: string;
  text: string;
  termNotes: string; // Shown when Science Term Helper toggle is ON
}

export interface MiniTaskItem {
  id: string;
  label: string;
  termHint: string;
  correctSlotId: string;
}

export interface MiniTaskSlot {
  id: string;
  title: string;
  subtitle: string;
}

export interface MiniTaskConfig {
  title: string;
  instruction: string;
  type: 'categorize' | 'sequence';
  slots: MiniTaskSlot[];
  items: MiniTaskItem[];
  successFact: string;
}

export interface ScienceZone {
  id: number;
  unitNumber: number;
  title: string;
  chineseTitle: string;
  subtitle: string;
  themeColor: string;
  bgAccent: string;
  mapPosition: { x: number; y: number };
  npcName: string;
  npcRole: string;
  monsterName: string;
  monsterTitle: string;
  badgeName: string;
  badgeIcon: string;
  storyScenes: [StoryScene, StoryScene, StoryScene];
  miniTask: MiniTaskConfig;
  questions: QuizQuestion[]; // 15 questions per zone
}

export interface BossStatement {
  id: string;
  wrongStatement: string;
  wrongHighlight: string;
  termHint: string;
  choices: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface PlayerProgress {
  xp: number;
  unlockedZone: number; // 1 to 4
  completedMiniTasks: number[]; // Zone IDs
  zoneStars: Record<number, number>; // Zone ID -> 0..3 stars
  badges: number[]; // Zone IDs (1..4)
  bossDefeated: boolean;
  soundEnabled: boolean;
  termHelperEnabled: boolean;
}

export const INITIAL_PROGRESS: PlayerProgress = {
  xp: 0,
  unlockedZone: 1,
  completedMiniTasks: [],
  zoneStars: {},
  badges: [],
  bossDefeated: false,
  soundEnabled: true,
  termHelperEnabled: true,
};

export function calculateBattleStars(heartsRemaining: number, correctCount: number): number {
  if (heartsRemaining <= 0) return 0;
  if (heartsRemaining === 3 && correctCount >= 13) return 3;
  if (heartsRemaining >= 2 && correctCount >= 10) return 2;
  return 1;
}

export function updateComboState(
  currentCombo: number,
  maxCombo: number,
  isCorrect: boolean
): { combo: number; maxCombo: number } {
  if (!isCorrect) {
    return { combo: 0, maxCombo };
  }
  const nextCombo = currentCombo + 1;
  return {
    combo: nextCombo,
    maxCombo: Math.max(maxCombo, nextCombo),
  };
}

export function calculateComboBonusXp(maxCombo: number, heartsRemaining: number): number {
  if (heartsRemaining <= 0 || maxCombo < 2) return 0;
  return maxCombo * 5;
}

export function calculateEarnedXp(
  correctCount: number,
  heartsRemaining: number,
  isBoss = false,
  maxCombo = 0
): number {
  if (heartsRemaining <= 0) return correctCount * 5;
  const base = correctCount * 15;
  const heartBonus = heartsRemaining * 25;
  const comboBonus = calculateComboBonusXp(maxCombo, heartsRemaining);
  return isBoss ? base + heartBonus + comboBonus + 150 : base + heartBonus + comboBonus;
}

export function isBossUnlocked(badges: number[], totalZones = 4): boolean {
  for (let i = 1; i <= totalZones; i++) {
    if (!badges.includes(i)) return false;
  }
  return true;
}

export function applyZoneVictory(
  progress: PlayerProgress,
  zoneId: number,
  heartsRemaining: number,
  correctCount: number,
  maxCombo = 0
): PlayerProgress {
  const stars = calculateBattleStars(heartsRemaining, correctCount);
  if (stars === 0) return progress;

  const xpGain = calculateEarnedXp(correctCount, heartsRemaining, false, maxCombo);
  const prevStars = progress.zoneStars[zoneId] || 0;
  const newBadges = progress.badges.includes(zoneId)
    ? progress.badges
    : [...progress.badges, zoneId].sort((a, b) => a - b);

  const nextUnlocked = Math.min(4, Math.max(progress.unlockedZone, zoneId + 1));

  return {
    ...progress,
    xp: progress.xp + xpGain,
    unlockedZone: nextUnlocked,
    zoneStars: {
      ...progress.zoneStars,
      [zoneId]: Math.max(prevStars, stars),
    },
    badges: newBadges,
  };
}

export function verifyMiniTaskAssignments(
  items: MiniTaskItem[],
  assignments: Record<string, string> // slotId -> itemId
): boolean {
  if (items.length === 0) return false;
  for (const item of items) {
    if (assignments[item.correctSlotId] !== item.id) {
      return false;
    }
  }
  return true;
}

export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export function shuffleQuestionChoices(
  question: QuizQuestion,
  rng: () => number = Math.random
): QuizQuestion {
  const indexed = question.choices.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed, rng);
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);
  return {
    ...question,
    choices: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
  };
}

export function selectBattleQuestions(
  pool: readonly QuizQuestion[],
  count = 15,
  previousIds: readonly string[] = [],
  rng: () => number = Math.random
): QuizQuestion[] {
  if (pool.length === 0) return [];
  const prevSet = new Set(previousIds);
  const fresh = shuffleArray(
    pool.filter((q) => !prevSet.has(q.id)),
    rng
  );
  const seen = shuffleArray(
    pool.filter((q) => prevSet.has(q.id)),
    rng
  );
  const combined = [...fresh, ...seen].slice(0, Math.min(count, pool.length));
  return shuffleArray(combined, rng).map((q) => shuffleQuestionChoices(q, rng));
}

export function selectBossStatements(
  pool: readonly BossStatement[],
  count = 5,
  previousIds: readonly string[] = [],
  rng: () => number = Math.random
): BossStatement[] {
  if (pool.length === 0) return [];
  const prevSet = new Set(previousIds);
  const fresh = shuffleArray(
    pool.filter((b) => !prevSet.has(b.id)),
    rng
  );
  const seen = shuffleArray(
    pool.filter((b) => prevSet.has(b.id)),
    rng
  );
  const combined = [...fresh, ...seen].slice(0, Math.min(count, pool.length));
  return shuffleArray(combined, rng).map((statement) => {
    const indexed = statement.choices.map((text, idx) => ({
      text,
      isCorrect: idx === statement.correctIndex,
    }));
    const shuffled = shuffleArray(indexed, rng);
    const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);
    return {
      ...statement,
      choices: [
        shuffled[0].text,
        shuffled[1].text,
        shuffled[2].text,
        shuffled[3].text,
      ],
      correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    };
  });
}

export interface QuizBankItem {
  id: string;
  topicId: 'ZONE_1' | 'ZONE_2' | 'ZONE_3' | 'ZONE_4' | 'BOSS';
  topicNumber: number; // 1..4 for Zones, 5 for Dr. Chaos Boss
  topicTitle: string;
  topicChineseTitle: string;
  themeColor: string;
  bgAccent: string;
  questionNumberInTopic: number;
  format: string;
  prompt: string;
  termHint?: string;
  diagramType?: string;
  choices: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export function buildQuizBankItems(
  zones: readonly ScienceZone[],
  bossStatements: readonly BossStatement[]
): QuizBankItem[] {
  const items: QuizBankItem[] = [];

  for (const zone of zones) {
    const topicId = `ZONE_${zone.id}` as 'ZONE_1' | 'ZONE_2' | 'ZONE_3' | 'ZONE_4';
    zone.questions.forEach((q, idx) => {
      items.push({
        id: q.id,
        topicId,
        topicNumber: zone.id,
        topicTitle: `Unit ${zone.unitNumber}: ${zone.title}`,
        topicChineseTitle: zone.chineseTitle,
        themeColor: zone.themeColor,
        bgAccent: zone.bgAccent,
        questionNumberInTopic: idx + 1,
        format: q.format,
        prompt: q.prompt,
        termHint: q.termHint,
        diagramType: q.diagramType,
        choices: q.choices,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      });
    });
  }

  bossStatements.forEach((b, idx) => {
    items.push({
      id: b.id,
      topicId: 'BOSS',
      topicNumber: 5,
      topicTitle: 'Final Boss: Dr. Chaos Fact Corrections',
      topicChineseTitle: '綜合迷思糾正：混沌博士題庫',
      themeColor: '#7E22CE',
      bgAccent: '#F3E8FF',
      questionNumberInTopic: idx + 1,
      format: 'Correction',
      prompt: b.wrongStatement,
      termHint: b.termHint,
      choices: b.choices,
      correctIndex: b.correctIndex,
      explanation: b.explanation,
    });
  });

  return items;
}

export function filterQuizBankItems(
  items: readonly QuizBankItem[],
  topicFilter = 'ALL',
  formatFilter = 'ALL',
  searchQuery = ''
): QuizBankItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return items.filter((item) => {
    if (topicFilter !== 'ALL' && item.topicId !== topicFilter) {
      return false;
    }
    if (formatFilter !== 'ALL' && item.format !== formatFilter) {
      return false;
    }
    if (normalizedQuery) {
      const haystack = [
        item.prompt,
        item.termHint || '',
        item.explanation,
        ...item.choices,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

