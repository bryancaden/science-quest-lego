import React, { useState, useEffect, useCallback } from 'react';
import {
  PlayerProgress,
  INITIAL_PROGRESS,
  ScienceZone,
  QuizQuestion,
  BossStatement,
  applyZoneVictory,
  buildQuizBankItems,
  calculateComboBonusXp,
  calculateEarnedXp,
  filterQuizBankItems,
  isBossUnlocked,
  selectBattleQuestions,
  selectBossStatements,
  updateComboState,
  verifyMiniTaskAssignments,
} from './game/rules';
import { SCIENCE_ZONES, BOSS_STATEMENTS, KEY_SCIENCE_TERMS } from './game/scienceData';
import {
  BryanStickman,
  CadenStickman,
  NpcGuideStickman,
  MonsterSprite,
  QuestionDiagram,
} from './components/StickmanArt';
import { soundFX } from './utils/sound';
import { downloadStandaloneHtmlGame } from './utils/exportSingleHtml';

type GameScreen =
  | 'TITLE'
  | 'MAP'
  | 'STORY'
  | 'MINITASK'
  | 'BATTLE'
  | 'BOSS'
  | 'QUIZ_BANK'
  | 'VICTORY_MODAL'
  | 'GAMEOVER_MODAL'
  | 'GLOSSARY_MODAL';

const STORAGE_KEY = 'stickman_brothers_p4_science_rpg_v1';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_PROGRESS;
  });

  const [screen, setScreen] = useState<GameScreen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'MAP';
      }
    }
    return 'TITLE';
  });

  const [activeZoneId, setActiveZoneId] = useState<number>(1);
  const [storySceneIndex, setStorySceneIndex] = useState<number>(0);

  // Mini-task state
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [slotAssignments, setSlotAssignments] = useState<Record<string, string>>({});
  const [miniTaskFeedback, setMiniTaskFeedback] = useState<{
    checked: boolean;
    passed: boolean;
    message: string;
  } | null>(null);

  // Quiz Battle state (15 randomized questions drawn from 30-Q zone pool, 3 hearts + combo streak)
  const [battleQuestions, setBattleQuestions] = useState<QuizQuestion[]>(() =>
    selectBattleQuestions(SCIENCE_ZONES[0].questions, 15)
  );
  const [lastZoneQuestionIds, setLastZoneQuestionIds] = useState<Record<number, string[]>>({});
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [hearts, setHearts] = useState<number>(3);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [quizCombo, setQuizCombo] = useState<number>(0);
  const [quizMaxCombo, setQuizMaxCombo] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [hitFlash, setHitFlash] = useState<boolean>(false);
  const [playerRecoil, setPlayerRecoil] = useState<boolean>(false);

  // Boss Battle state (5 randomized wrong statements drawn from 12-statement pool, 3 hearts + combo streak)
  const [activeBossStatements, setActiveBossStatements] = useState<BossStatement[]>(() =>
    selectBossStatements(BOSS_STATEMENTS, 5)
  );
  const [lastBossStatementIds, setLastBossStatementIds] = useState<string[]>([]);
  const [bossIndex, setBossIndex] = useState<number>(0);
  const [bossHearts, setBossHearts] = useState<number>(3);
  const [bossCorrectCount, setBossCorrectCount] = useState<number>(0);
  const [bossCombo, setBossCombo] = useState<number>(0);
  const [bossMaxCombo, setBossMaxCombo] = useState<number>(0);
  const [bossChoice, setBossChoice] = useState<number | null>(null);

  // Modal & Quiz Bank states
  const [showGlossary, setShowGlossary] = useState<boolean>(false);
  const [glossaryFilter, setGlossaryFilter] = useState<string>('ALL');
  const allQuizBankItems = React.useMemo(
    () => buildQuizBankItems(SCIENCE_ZONES, BOSS_STATEMENTS),
    []
  );
  const [bankTopicFilter, setBankTopicFilter] = useState<string>('ALL');
  const [bankFormatFilter, setBankFormatFilter] = useState<string>('ALL');
  const [bankSearchQuery, setBankSearchQuery] = useState<string>('');
  const [bankPracticeAnswers, setBankPracticeAnswers] = useState<Record<string, number>>({});
  const [bankRevealAll, setBankRevealAll] = useState<boolean>(false);

  const openQuizBank = (topicKey: string = 'ALL') => {
    soundFX.playTap();
    setBankTopicFilter(topicKey);
    setScreen('QUIZ_BANK');
  };

  const [lastBattleSummary, setLastBattleSummary] = useState<{
    isBoss: boolean;
    zoneTitle: string;
    badgeName: string;
    correct: number;
    total: number;
    heartsLeft: number;
    maxCombo: number;
    comboBonusXp: number;
    xpEarned: number;
  } | null>(null);

  const activeZone: ScienceZone =
    SCIENCE_ZONES.find((z) => z.id === activeZoneId) || SCIENCE_ZONES[0];

  // Sync localStorage & soundFX & body data-state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
    soundFX.enabled = progress.soundEnabled;
  }, [progress]);

  useEffect(() => {
    if (screen === 'TITLE') {
      document.body.dataset.state = 'title';
    } else if (screen === 'VICTORY_MODAL' || screen === 'GAMEOVER_MODAL') {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screen]);

  const startGame = useCallback(() => {
    soundFX.playTap();
    document.body.dataset.state = 'playing';
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setScreen('MAP');
  }, []);

  // Keyboard shortcut Enter / Space on Title screen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen === 'TITLE' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        startGame();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, startGame]);

  const toggleSound = () => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      soundFX.enabled = next;
      if (next) soundFX.playTap();
      return { ...prev, soundEnabled: next };
    });
  };

  const toggleTermHelper = () => {
    soundFX.playTap();
    setProgress((prev) => ({
      ...prev,
      termHelperEnabled: !prev.termHelperEnabled,
    }));
  };

  const resetAllProgress = () => {
    soundFX.playTap();
    setProgress(INITIAL_PROGRESS);
    setScreen('MAP');
  };

  // Enter a zone
  const handleEnterZone = (zoneId: number) => {
    if (zoneId > progress.unlockedZone) return;
    soundFX.playTap();
    setActiveZoneId(zoneId);
    setStorySceneIndex(0);
    setScreen('STORY');
  };

  // Start Mini-Task for active zone
  const handleOpenMiniTask = (zoneId = activeZoneId) => {
    soundFX.playTap();
    setActiveZoneId(zoneId);
    setSelectedItemId(null);
    setSlotAssignments({});
    setMiniTaskFeedback(null);
    setScreen('MINITASK');
  };

  // Start Quiz Battle for active zone (draws 15 random questions from the 30-question zone database & shuffles choices)
  const handleStartQuizBattle = (zoneId = activeZoneId) => {
    soundFX.playTap();
    const targetZone = SCIENCE_ZONES.find((z) => z.id === zoneId) || SCIENCE_ZONES[0];
    const prevIds = lastZoneQuestionIds[targetZone.id] || [];
    const selected = selectBattleQuestions(targetZone.questions, 15, prevIds);
    setActiveZoneId(zoneId);
    setBattleQuestions(selected);
    setLastZoneQuestionIds((prev) => ({
      ...prev,
      [targetZone.id]: selected.map((q) => q.id),
    }));
    setQuestionIndex(0);
    setHearts(3);
    setCorrectCount(0);
    setQuizCombo(0);
    setQuizMaxCombo(0);
    setSelectedChoice(null);
    setScreen('BATTLE');
  };

  // Start Dr. Chaos Boss Battle (draws 5 random statements from the 12-statement boss pool & shuffles choices)
  const handleStartBossBattle = () => {
    soundFX.playTap();
    const selectedBoss = selectBossStatements(BOSS_STATEMENTS, 5, lastBossStatementIds);
    setActiveBossStatements(selectedBoss);
    setLastBossStatementIds(selectedBoss.map((s) => s.id));
    setBossIndex(0);
    setBossHearts(3);
    setBossCorrectCount(0);
    setBossCombo(0);
    setBossMaxCombo(0);
    setBossChoice(null);
    setScreen('BOSS');
  };

  // Mini-Task interactions (Tap or Drag-and-Drop friendly for mobile/tablet)
  const handleAssignItemToSlot = (slotId: string, itemIdToAssign?: string) => {
    const itemId = itemIdToAssign || selectedItemId;
    if (!itemId) return;
    soundFX.playTap();
    setSlotAssignments((prev) => {
      const cleaned: Record<string, string> = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (v !== itemId) cleaned[k] = v;
      });
      cleaned[slotId] = itemId;
      return cleaned;
    });
    setSelectedItemId(null);
    setMiniTaskFeedback(null);
  };

  const handleCheckMiniTask = () => {
    const items = activeZone.miniTask.items;
    const isComplete = Object.keys(slotAssignments).length === items.length;
    if (!isComplete) {
      soundFX.playWrong();
      setMiniTaskFeedback({
        checked: true,
        passed: false,
        message: 'Please place all 4 science items into the slots first!',
      });
      return;
    }

    const passed = verifyMiniTaskAssignments(items, slotAssignments);
    if (passed) {
      soundFX.playFanfare();
      setMiniTaskFeedback({
        checked: true,
        passed: true,
        message: activeZone.miniTask.successFact,
      });
      setProgress((prev) => {
        const alreadyDone = prev.completedMiniTasks.includes(activeZone.id);
        return {
          ...prev,
          xp: alreadyDone ? prev.xp : prev.xp + 50,
          completedMiniTasks: alreadyDone
            ? prev.completedMiniTasks
            : [...prev.completedMiniTasks, activeZone.id],
        };
      });
    } else {
      soundFX.playWrong();
      setMiniTaskFeedback({
        checked: true,
        passed: false,
        message:
          'Some items are in the wrong slot! Tap an item card and re-match it carefully using your science clues.',
      });
    }
  };

  const currentQuizPool =
    battleQuestions.length > 0 ? battleQuestions : activeZone.questions.slice(0, 15);
  const currentBossPool =
    activeBossStatements.length > 0 ? activeBossStatements : BOSS_STATEMENTS.slice(0, 5);

  // Handle Quiz Battle Choice Selection
  const handleSelectQuizChoice = (choiceIdx: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(choiceIdx);
    const currentQ = currentQuizPool[questionIndex];
    const isCorrect = choiceIdx === currentQ.correctIndex;
    const nextComboState = updateComboState(quizCombo, quizMaxCombo, isCorrect);
    setQuizCombo(nextComboState.combo);
    setQuizMaxCombo(nextComboState.maxCombo);

    if (isCorrect) {
      soundFX.playCorrect();
      setCorrectCount((c) => c + 1);
      setHitFlash(true);
      setTimeout(() => setHitFlash(false), 320);
    } else {
      soundFX.playWrong();
      setHearts((h) => Math.max(0, h - 1));
      setPlayerRecoil(true);
      setTimeout(() => setPlayerRecoil(false), 320);
    }
  };

  const handleNextQuizQuestion = () => {
    soundFX.playTap();
    if (hearts <= 0) {
      setLastBattleSummary({
        isBoss: false,
        zoneTitle: activeZone.title,
        badgeName: activeZone.badgeName,
        correct: correctCount,
        total: currentQuizPool.length,
        heartsLeft: 0,
        maxCombo: quizMaxCombo,
        comboBonusXp: 0,
        xpEarned: calculateEarnedXp(correctCount, 0, false, quizMaxCombo),
      });
      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + calculateEarnedXp(correctCount, 0, false, quizMaxCombo),
      }));
      setScreen('GAMEOVER_MODAL');
      return;
    }

    if (questionIndex + 1 < currentQuizPool.length) {
      setQuestionIndex((i) => i + 1);
      setSelectedChoice(null);
    } else {
      // Won the 15-question battle!
      soundFX.playFanfare();
      const comboBonusXp = calculateComboBonusXp(quizMaxCombo, hearts);
      const xpEarned = calculateEarnedXp(correctCount, hearts, false, quizMaxCombo);
      setProgress((prev) =>
        applyZoneVictory(prev, activeZone.id, hearts, correctCount, quizMaxCombo)
      );
      setLastBattleSummary({
        isBoss: false,
        zoneTitle: activeZone.title,
        badgeName: activeZone.badgeName,
        correct: correctCount,
        total: currentQuizPool.length,
        heartsLeft: hearts,
        maxCombo: quizMaxCombo,
        comboBonusXp,
        xpEarned,
      });
      setScreen('VICTORY_MODAL');
    }
  };

  // Handle Boss Choice Selection
  const handleSelectBossChoice = (choiceIdx: number) => {
    if (bossChoice !== null) return;
    setBossChoice(choiceIdx);
    const currentB = currentBossPool[bossIndex];
    const isCorrect = choiceIdx === currentB.correctIndex;
    const nextComboState = updateComboState(bossCombo, bossMaxCombo, isCorrect);
    setBossCombo(nextComboState.combo);
    setBossMaxCombo(nextComboState.maxCombo);

    if (isCorrect) {
      soundFX.playCorrect();
      setBossCorrectCount((c) => c + 1);
      setHitFlash(true);
      setTimeout(() => setHitFlash(false), 320);
    } else {
      soundFX.playWrong();
      setBossHearts((h) => Math.max(0, h - 1));
      setPlayerRecoil(true);
      setTimeout(() => setPlayerRecoil(false), 320);
    }
  };

  const handleNextBossQuestion = () => {
    soundFX.playTap();
    if (bossHearts <= 0) {
      setLastBattleSummary({
        isBoss: true,
        zoneTitle: 'Dr. Chaos’s Mixed-Up Science Fortress',
        badgeName: 'Grand Science Master Trophy',
        correct: bossCorrectCount,
        total: currentBossPool.length,
        heartsLeft: 0,
        maxCombo: bossMaxCombo,
        comboBonusXp: 0,
        xpEarned: bossCorrectCount * 10,
      });
      setScreen('GAMEOVER_MODAL');
      return;
    }

    if (bossIndex + 1 < currentBossPool.length) {
      setBossIndex((i) => i + 1);
      setBossChoice(null);
    } else {
      soundFX.playFanfare();
      const comboBonusXp = calculateComboBonusXp(bossMaxCombo, bossHearts);
      const xpEarned = calculateEarnedXp(bossCorrectCount, bossHearts, true, bossMaxCombo);
      setProgress((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        bossDefeated: true,
      }));
      setLastBattleSummary({
        isBoss: true,
        zoneTitle: 'Dr. Chaos’s Mixed-Up Science Fortress',
        badgeName: 'Grand Science Master Trophy',
        correct: bossCorrectCount,
        total: currentBossPool.length,
        heartsLeft: bossHearts,
        maxCombo: bossMaxCombo,
        comboBonusXp,
        xpEarned,
      });
      setScreen('VICTORY_MODAL');
    }
  };

  const totalStarsEarned = Object.values(progress.zoneStars).reduce((a, b) => a + b, 0);
  const bossUnlocked = isBossUnlocked(progress.badges, 4);

  return (
    <div className="min-h-screen w-full bg-[#FFFBEB] text-slate-900 flex flex-col justify-between select-none overflow-x-hidden">
      {/* World-Matched Game Shell Perimeter HUD (Shown on all active screens; compact & unobtrusive) */}
      <div className="w-full bg-amber-100 border-b-4 border-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 z-20">
        {/* Left Status Cluster: Heroes + XP + Stars + Badges */}
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => {
              soundFX.playTap();
              setScreen('MAP');
            }}
            className="flex items-center gap-2 text-left font-black text-base md:text-lg tracking-tight text-slate-900 hover:text-amber-700 transition-colors cursor-pointer"
            aria-label="Go to World Map"
          >
            <span className="inline-block w-3 h-3 rounded-sm bg-amber-500 border-2 border-slate-900" />
            <span>SCIENCE BROTHERS RPG QUEST</span>
          </button>

          <div className="flex items-center gap-3 text-xs md:text-sm font-extrabold tabular-nums text-slate-800">
            <span>XP: {progress.xp}</span>
            <span aria-hidden="true">·</span>
            <span>STARS: {totalStarsEarned}/12</span>
            <span aria-hidden="true">·</span>
            <span>BADGES: {progress.badges.length}/4</span>
          </div>
        </div>

        {/* Right Utility Controls: English Science Term Toggle, Glossary, Sound, Single-File HTML Export */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleTermHelper}
            className={`px-3 py-1.5 text-xs md:text-sm font-extrabold rounded-xl border-2 border-slate-900 transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
              progress.termHelperEnabled
                ? 'bg-sky-300 text-slate-950 shadow-[0_2px_0_#0f172a]'
                : 'bg-white text-slate-700'
            }`}
            aria-pressed={progress.termHelperEnabled}
          >
            Science Terms (EN/中文): {progress.termHelperEnabled ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            data-testid="open-quiz-bank-btn"
            onClick={() => openQuizBank('ALL')}
            className={`px-3 py-1.5 text-xs md:text-sm font-extrabold rounded-xl border-2 border-slate-900 transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
              screen === 'QUIZ_BANK'
                ? 'bg-purple-300 text-slate-950 shadow-[0_2px_0_#0f172a]'
                : 'bg-purple-100 hover:bg-purple-200 text-slate-900 shadow-[0_2px_0_#0f172a]'
            }`}
          >
            Quiz Bank ({allQuizBankItems.length} Qs)
          </button>

          <button
            type="button"
            onClick={() => {
              soundFX.playTap();
              setShowGlossary(true);
            }}
            className="px-3 py-1.5 text-xs md:text-sm font-extrabold rounded-xl border-2 border-slate-900 bg-white hover:bg-amber-50 shadow-[0_2px_0_#0f172a] transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            Key Terms Book
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className={`px-3 py-1.5 text-xs md:text-sm font-extrabold rounded-xl border-2 border-slate-900 transition-transform active:scale-95 cursor-pointer whitespace-nowrap ${
              progress.soundEnabled
                ? 'bg-emerald-300 text-slate-950 shadow-[0_2px_0_#0f172a]'
                : 'bg-slate-200 text-slate-700'
            }`}
            aria-label="Toggle Sound Effects"
          >
            Sound: {progress.soundEnabled ? 'ON' : 'OFF'}
          </button>

          {screen !== 'TITLE' && (
            <button
              type="button"
              onClick={() => {
                soundFX.playTap();
                setScreen('MAP');
              }}
              className="px-3 py-1.5 text-xs md:text-sm font-extrabold rounded-xl border-2 border-slate-900 bg-amber-300 hover:bg-amber-400 shadow-[0_2px_0_#0f172a] transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
            >
              World Map
            </button>
          )}
        </div>
      </div>

      {/* Main Playfield Viewport */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-5 flex flex-col justify-center">
        {/* ================= 1. TITLE SCREEN ================= */}
        {screen === 'TITLE' && (
          <div className="w-full bg-white border-4 border-slate-900 rounded-3xl p-6 md:p-10 shadow-[0_10px_0_#0f172a] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 Cols: Negative-space Title Emblem & Start CTA */}
            <div className="lg:col-span-7 flex flex-col items-start text-left space-y-5">
              {/* Custom Inline SVG Title Lockup */}
              <svg
                viewBox="0 0 500 115"
                className="w-full max-w-lg h-auto"
                role="img"
                aria-label="Stickman Brothers: Science Quest HK Primary 4"
              >
                <rect
                  x="4"
                  y="6"
                  width="492"
                  height="103"
                  rx="20"
                  fill="#FEF3C7"
                  stroke="#0F172A"
                  strokeWidth="5"
                />
                <circle cx="48" cy="57" r="28" fill="#38BDF8" stroke="#0F172A" strokeWidth="4" />
                <path
                  d="M36 57 L60 57 M48 45 L48 69"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <text
                  x="92"
                  y="48"
                  fill="#0F172A"
                  fontSize="27"
                  fontWeight="900"
                  fontFamily="system-ui, sans-serif"
                >
                  SCIENCE BROTHERS RPG
                </text>
                <text
                  x="92"
                  y="84"
                  fill="#D97706"
                  fontSize="24"
                  fontWeight="900"
                  fontFamily="system-ui, sans-serif"
                >
                  HK P4 SCIENCE QUEST
                </text>
              </svg>

              <p className="text-base md:text-lg text-slate-700 font-semibold leading-relaxed max-w-xl">
                Team up with the LEGO Science Brothers: <strong className="text-slate-950">Bryan</strong> (the older LEGO Mage Scholar with glasses & magnifier staff) and{' '}
                <strong className="text-slate-950">Caden</strong> (the younger LEGO Alchemist Explorer with his cap & elixir flasks)! Explore 4 Science Zones, complete hands-on lab tasks, battle monsters in 15-question quizzes, and defeat{' '}
                <strong className="text-purple-700">Dr. Chaos</strong>!
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  data-start="true"
                  onClick={startGame}
                  className="px-8 py-4 text-lg md:text-xl font-black bg-amber-400 hover:bg-amber-300 text-slate-950 border-4 border-slate-900 rounded-2xl shadow-[0_6px_0_#0f172a] transition-transform active:translate-y-1 cursor-pointer whitespace-nowrap"
                >
                  Start Adventure
                </button>

                <button
                  type="button"
                  onClick={() => openQuizBank('ALL')}
                  className="px-5 py-4 text-sm md:text-base font-extrabold bg-purple-200 hover:bg-purple-300 text-slate-950 border-3 border-slate-900 rounded-2xl shadow-[0_4px_0_#0f172a] transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  Practice Quiz Bank ({allQuizBankItems.length} Qs)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    downloadStandaloneHtmlGame();
                  }}
                  className="px-5 py-4 text-sm md:text-base font-extrabold bg-sky-100 hover:bg-sky-200 text-slate-900 border-3 border-slate-900 rounded-2xl shadow-[0_4px_0_#0f172a] transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  Download Single-File HTML
                </button>
              </div>

              <div className="text-xs md:text-sm font-bold text-slate-600 pt-1">
                Tap or Click Choices · Enter / Space to Start · Toggle Science Terms Anytime
              </div>
            </div>

            {/* Right 5 Cols: Interactive Hero Centerpiece showcasing LEGO Minifigure Brothers Bryan & Caden */}
            <div className="lg:col-span-5 bg-gradient-to-b from-sky-100 to-emerald-100 border-4 border-slate-900 rounded-3xl p-5 flex flex-col items-center justify-center relative">
              <div className="flex items-end justify-center gap-5">
                <div className="flex flex-col items-center">
                  <BryanStickman className="w-32 h-40" mood="attack" />
                  <span className="mt-1 font-black text-xs md:text-sm text-blue-950">
                    BRYAN (Older · LEGO Mage)
                  </span>
                </div>
                <div className="flex flex-col items-center">
                  <CadenStickman className="w-32 h-40" mood="attack" />
                  <span className="mt-1 font-black text-xs md:text-sm text-orange-950">
                    CADEN (Younger · LEGO Alchemist)
                  </span>
                </div>
              </div>
              <div className="mt-4 w-full bg-white/90 border-2 border-slate-900 rounded-xl p-3 text-center text-xs md:text-sm font-bold text-slate-800">
                4A Topics: Earth & Climate · Living Things & Food Chains · Reproduction & Heredity · Infectious & Chronic Diseases
              </div>
            </div>
          </div>
        )}

        {/* ================= 2. EXPLORABLE SCIENCE WORLD MAP ================= */}
        {screen === 'MAP' && (
          <div className="w-full space-y-5">
            {/* Map Top Banner with Stickman Brothers & Quest Progress */}
            <div className="bg-white border-4 border-slate-900 rounded-3xl p-5 shadow-[0_8px_0_#0f172a] flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <BryanStickman className="w-16 h-20 shrink-0" mood="normal" />
                <CadenStickman className="w-16 h-20 shrink-0" mood="normal" />
                <div>
                  <h1 className="text-xl md:text-2xl font-black text-slate-900">
                    Hong Kong P4 Science Adventure Map
                  </h1>
                  <p className="text-sm md:text-base font-semibold text-slate-600">
                    Clear each zone’s Story, Hands-On Lab Task, and 15-Question Quiz Battle to collect all 4 Badges and unlock Dr. Chaos!
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openQuizBank('ALL')}
                  className="px-3.5 py-2 text-xs md:text-sm font-extrabold bg-purple-200 hover:bg-purple-300 text-slate-950 border-2 border-slate-900 rounded-xl shadow-[0_2px_0_#0f172a] cursor-pointer whitespace-nowrap"
                >
                  Quiz Bank ({allQuizBankItems.length} Qs)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTap();
                    downloadStandaloneHtmlGame();
                  }}
                  className="px-3.5 py-2 text-xs md:text-sm font-extrabold bg-sky-100 hover:bg-sky-200 border-2 border-slate-900 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Save 1-File HTML
                </button>
                <button
                  type="button"
                  onClick={resetAllProgress}
                  className="px-3.5 py-2 text-xs md:text-sm font-extrabold bg-rose-100 hover:bg-rose-200 text-rose-950 border-2 border-slate-900 rounded-xl cursor-pointer whitespace-nowrap"
                >
                  Reset Save
                </button>
              </div>
            </div>

            {/* Colourful Explorable SVG Adventure Trail Map */}
            <div className="bg-gradient-to-r from-amber-100 via-emerald-100 to-sky-100 border-4 border-slate-900 rounded-3xl p-4 shadow-[0_6px_0_#0f172a]">
              <svg
                viewBox="0 0 920 155"
                className="w-full h-auto"
                role="img"
                aria-label="Science Quest World Map Trail"
              >
                {/* Winding Adventure Road */}
                <path
                  d="M 85 95 C 200 25, 230 130, 320 75 C 420 20, 470 130, 560 75 C 650 20, 690 120, 825 75"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <path
                  d="M 85 95 C 200 25, 230 130, 320 75 C 420 20, 470 130, 560 75 C 650 20, 690 120, 825 75"
                  fill="none"
                  stroke="#FDE047"
                  strokeWidth="6"
                  strokeDasharray="12 10"
                  strokeLinecap="round"
                />

                {/* Map Nodes for Zone 1..4 */}
                {[
                  { id: 1, x: 95, y: 82, title: 'Zone 1: Earth', sub: '認識地球', color: '#F59E0B' },
                  { id: 2, x: 315, y: 74, title: 'Zone 2: Nature', sub: '生物與環境', color: '#10B981' },
                  { id: 3, x: 545, y: 74, title: 'Zone 3: Life', sub: '生命的延續', color: '#A855F7' },
                  { id: 4, x: 715, y: 74, title: 'Zone 4: Health', sub: '預防勝於治療', color: '#38BDF8' },
                ].map((node) => {
                  const unlocked = node.id <= progress.unlockedZone;
                  const badged = progress.badges.includes(node.id);
                  return (
                    <g
                      key={node.id}
                      onClick={() => unlocked && handleEnterZone(node.id)}
                      className={unlocked ? 'cursor-pointer' : 'opacity-60'}
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="34"
                        fill={unlocked ? node.color : '#CBD5E1'}
                        stroke="#0F172A"
                        strokeWidth="4"
                      />
                      <text
                        x={node.x}
                        y={node.y + 6}
                        textAnchor="middle"
                        fill="#0F172A"
                        fontSize="18"
                        fontWeight="900"
                      >
                        {badged ? '★' : `Z${node.id}`}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 52}
                        textAnchor="middle"
                        fill="#0F172A"
                        fontSize="13"
                        fontWeight="900"
                      >
                        {node.title}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 68}
                        textAnchor="middle"
                        fill="#334155"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {node.sub}
                      </text>
                    </g>
                  );
                })}

                {/* Final Boss Fortress Node */}
                <g
                  onClick={() => bossUnlocked && handleStartBossBattle()}
                  className={bossUnlocked ? 'cursor-pointer' : 'opacity-65'}
                >
                  <rect
                    x="795"
                    y="38"
                    width="74"
                    height="72"
                    rx="16"
                    fill={bossUnlocked ? '#C084FC' : '#94A3B8'}
                    stroke="#0F172A"
                    strokeWidth="4"
                  />
                  <text
                    x="832"
                    y="80"
                    textAnchor="middle"
                    fill="#0F172A"
                    fontSize="16"
                    fontWeight="900"
                  >
                    BOSS
                  </text>
                  <text
                    x="832"
                    y="128"
                    textAnchor="middle"
                    fill="#581C87"
                    fontSize="13"
                    fontWeight="900"
                  >
                    Dr. Chaos
                  </text>
                  <text
                    x="832"
                    y="144"
                    textAnchor="middle"
                    fill="#475569"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {progress.badges.length}/4 Badges
                  </text>
                </g>
              </svg>
            </div>

            {/* Interactive SVG World Map Path + Zone Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {SCIENCE_ZONES.map((zone) => {
                const isUnlocked = zone.id <= progress.unlockedZone;
                const hasBadge = progress.badges.includes(zone.id);
                const miniDone = progress.completedMiniTasks.includes(zone.id);
                const stars = progress.zoneStars[zone.id] || 0;

                return (
                  <div
                    key={zone.id}
                    style={{ backgroundColor: isUnlocked ? zone.bgAccent : '#F1F5F9' }}
                    className={`border-4 border-slate-900 rounded-3xl p-5 shadow-[0_6px_0_#0f172a] flex flex-col justify-between transition-transform ${
                      isUnlocked ? 'opacity-100' : 'opacity-75'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className="text-xs md:text-sm font-black tracking-wide"
                          style={{ color: zone.themeColor }}
                        >
                          ZONE {zone.id} · {zone.chineseTitle}
                        </span>
                        <span className="text-sm font-black tabular-nums text-amber-600">
                          {'★'.repeat(stars)}
                          {'☆'.repeat(3 - stars)} ({stars}/3)
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-xl md:text-2xl font-black text-slate-900">
                            {zone.title}
                          </h2>
                          <p className="text-xs md:text-sm font-bold text-slate-700 mt-1">
                            {zone.subtitle}
                          </p>
                        </div>
                        <NpcGuideStickman zoneId={zone.id} className="w-16 h-20 shrink-0" />
                      </div>

                      <div className="mt-3 pt-3 border-t-2 border-slate-900/15 flex flex-wrap items-center gap-2 text-xs font-extrabold text-slate-800">
                        <span>Guide: {zone.npcName}</span>
                        <span>·</span>
                        <span>Boss: {zone.monsterName}</span>
                        <span>·</span>
                        <span>{miniDone ? 'Lab Task: Done ✓' : 'Lab Task: Ready'}</span>
                        <span>·</span>
                        <span>{hasBadge ? `${zone.badgeName} ✓` : 'Badge: Locked'}</span>
                      </div>
                    </div>

                    {/* Zone Action Buttons (Big Touch Targets >= 48px) */}
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        aria-label={`Zone ${zone.id} Story: ${zone.title}`}
                        onClick={() => handleEnterZone(zone.id)}
                        className="min-h-[48px] px-3 py-2.5 text-sm font-black bg-white hover:bg-amber-50 text-slate-900 border-3 border-slate-900 rounded-xl shadow-[0_3px_0_#0f172a] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        {isUnlocked ? '1. Story (3 Scenes)' : `Locked (Beat Z${zone.id - 1})`}
                      </button>

                      <button
                        type="button"
                        disabled={!isUnlocked}
                        aria-label={`Zone ${zone.id} Hands-On Lab: ${zone.title}`}
                        onClick={() => handleOpenMiniTask(zone.id)}
                        className="min-h-[48px] px-3 py-2.5 text-sm font-black bg-sky-200 hover:bg-sky-300 text-slate-950 border-3 border-slate-900 rounded-xl shadow-[0_3px_0_#0f172a] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        2. Hands-On Lab
                      </button>

                      <button
                        type="button"
                        disabled={!isUnlocked}
                        aria-label={`Zone ${zone.id} Quiz Battle: ${zone.title}`}
                        onClick={() => handleStartQuizBattle(zone.id)}
                        className="min-h-[48px] px-3 py-2.5 text-sm font-black bg-amber-400 hover:bg-amber-300 text-slate-950 border-3 border-slate-900 rounded-xl shadow-[0_3px_0_#0f172a] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        3. Quiz Battle (15Q)
                      </button>

                      <button
                        type="button"
                        aria-label={`Zone ${zone.id} Practice Bank: ${zone.title}`}
                        onClick={() => openQuizBank(`ZONE_${zone.id}`)}
                        className="min-h-[48px] px-3 py-2.5 text-sm font-black bg-purple-200 hover:bg-purple-300 text-slate-950 border-3 border-slate-900 rounded-xl shadow-[0_3px_0_#0f172a] cursor-pointer whitespace-nowrap"
                      >
                        4. Topic Bank ({zone.questions.length}Q)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Final Boss Banner: Dr. Chaos */}
            <div
              className={`border-4 border-slate-900 rounded-3xl p-6 shadow-[0_8px_0_#0f172a] flex flex-col md:flex-row items-center justify-between gap-6 ${
                bossUnlocked ? 'bg-purple-100' : 'bg-slate-200'
              }`}
            >
              <div className="flex items-center gap-4">
                <MonsterSprite zoneId={5} className="w-24 h-28 shrink-0" />
                <div>
                  <div className="text-xs md:text-sm font-black text-purple-800">
                    FINAL BOSS SHOWDOWN · {progress.badges.length}/4 ZONE BADGES COLLECTED
                  </div>
                  <h2 className="text-2xl font-black text-slate-900">
                    Dr. Chaos’s Mixed-Up Science Lab
                  </h2>
                  <p className="text-sm md:text-base font-semibold text-slate-700 mt-1">
                    {bossUnlocked
                      ? 'All 4 Zone Badges unlocked! Defeat Dr. Chaos by correcting 5 mixed-up science statements!'
                      : 'Collect all 4 Zone Badges (Earth, Nature, Life, and Health) to unlock the Final Boss battle!'}
                  </p>
                  {progress.bossDefeated && (
                    <p className="text-sm font-black text-emerald-700 mt-1">
                      ★ Champion Status: You defeated Dr. Chaos and saved Hong Kong P4 Science!
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
                <button
                  type="button"
                  disabled={!bossUnlocked}
                  onClick={handleStartBossBattle}
                  className="w-full md:w-auto min-h-[54px] px-7 py-3.5 text-base md:text-lg font-black bg-purple-400 hover:bg-purple-300 text-slate-950 border-4 border-slate-900 rounded-2xl shadow-[0_5px_0_#0f172a] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  {bossUnlocked ? 'Challenge Dr. Chaos (5 Facts)' : 'Locked (Need 4 Badges)'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= 3. ZONE STORY SCENES (3 SCENES PER ZONE) ================= */}
        {screen === 'STORY' && (
          <div
            style={{ backgroundColor: activeZone.bgAccent }}
            className="w-full border-4 border-slate-900 rounded-3xl p-6 md:p-8 shadow-[0_10px_0_#0f172a] space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900/15 pb-3">
              <div>
                <span
                  className="text-xs md:text-sm font-black"
                  style={{ color: activeZone.themeColor }}
                >
                  ZONE {activeZone.id} STORY · SCENE {storySceneIndex + 1} OF 3
                </span>
                <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                  {activeZone.title} ({activeZone.chineseTitle})
                </h2>
              </div>

              {/* Scene Step Dots */}
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      soundFX.playTap();
                      setStorySceneIndex(idx);
                    }}
                    className={`px-3 py-1.5 text-xs font-black rounded-xl border-2 border-slate-900 cursor-pointer ${
                      storySceneIndex === idx ? 'bg-amber-400 text-slate-950' : 'bg-white text-slate-700'
                    }`}
                  >
                    Scene {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Story Dialogue Stage */}
            {(() => {
              const scene = activeZone.storyScenes[storySceneIndex];
              const speakerName =
                scene.speaker === 'NPC'
                  ? `${activeZone.npcName} (${activeZone.npcRole})`
                  : scene.speaker === 'Bryan'
                  ? 'Bryan (Older Brother · Brainy)'
                  : 'Caden (Younger Brother · Hands-On Experimenter)';

              return (
                <div className="bg-white border-4 border-slate-900 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-center gap-6">
                  {/* Character Portrait */}
                  <div className="flex flex-col items-center shrink-0">
                    {scene.speaker === 'NPC' && (
                      <NpcGuideStickman zoneId={activeZone.id} className="w-28 h-36" />
                    )}
                    {scene.speaker === 'Bryan' && (
                      <BryanStickman className="w-28 h-36" mood="normal" />
                    )}
                    {scene.speaker === 'Caden' && (
                      <CadenStickman className="w-28 h-36" mood="cheer" />
                    )}
                    <span className="mt-1 text-xs font-black text-slate-700 text-center">
                      {speakerName}
                    </span>
                  </div>

                  {/* Speech Content */}
                  <div className="flex-1 space-y-3">
                    <h3 className="text-xl md:text-2xl font-black text-slate-900">
                      {scene.title}
                    </h3>
                    <p className="text-base md:text-lg font-semibold text-slate-800 leading-relaxed">
                      “{scene.text}”
                    </p>

                    {progress.termHelperEnabled && (
                      <div className="bg-sky-50 border-2 border-dashed border-sky-600 rounded-xl p-3 text-xs md:text-sm font-bold text-sky-950">
                        <span className="font-black">Key Science Terms (中英對照): </span>
                        {scene.termNotes}
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playTap();
                  setScreen('MAP');
                }}
                className="min-h-[48px] px-5 py-2.5 text-sm font-black bg-white hover:bg-slate-100 border-3 border-slate-900 rounded-xl cursor-pointer"
              >
                Back to World Map
              </button>

              <div className="flex flex-wrap items-center gap-3">
                {storySceneIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playTap();
                      setStorySceneIndex((i) => i - 1);
                    }}
                    className="min-h-[48px] px-5 py-2.5 text-sm font-black bg-white hover:bg-slate-100 border-3 border-slate-900 rounded-xl cursor-pointer"
                  >
                    Previous Scene
                  </button>
                )}

                {storySceneIndex < 2 ? (
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playTap();
                      setStorySceneIndex((i) => i + 1);
                    }}
                    className="min-h-[48px] px-6 py-2.5 text-base font-black bg-amber-400 hover:bg-amber-300 border-3 border-slate-900 rounded-xl shadow-[0_4px_0_#0f172a] cursor-pointer"
                  >
                    Next Story Scene
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleOpenMiniTask(activeZone.id)}
                      className="min-h-[48px] px-5 py-2.5 text-sm md:text-base font-black bg-sky-300 hover:bg-sky-200 border-3 border-slate-900 rounded-xl shadow-[0_4px_0_#0f172a] cursor-pointer"
                    >
                      Hands-On Mini-Task
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartQuizBattle(activeZone.id)}
                      className="min-h-[48px] px-6 py-2.5 text-sm md:text-base font-black bg-amber-400 hover:bg-amber-300 border-3 border-slate-900 rounded-xl shadow-[0_4px_0_#0f172a] cursor-pointer"
                    >
                      Start Quiz Battle (15Q)
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= 4. HANDS-ON MINI-TASK PER ZONE ================= */}
        {screen === 'MINITASK' && (
          <div
            style={{ backgroundColor: activeZone.bgAccent }}
            className="w-full border-4 border-slate-900 rounded-3xl p-6 md:p-8 shadow-[0_10px_0_#0f172a] space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-900/15 pb-3">
              <div className="flex items-center gap-3">
                <CadenStickman className="w-16 h-20 shrink-0" mood="cheer" />
                <div>
                  <span className="text-xs md:text-sm font-black" style={{ color: activeZone.themeColor }}>
                    ZONE {activeZone.id} HANDS-ON EXPERIMENT
                  </span>
                  <h2 className="text-xl md:text-2xl font-black text-slate-900">
                    {activeZone.miniTask.title}
                  </h2>
                  <p className="text-xs md:text-sm font-bold text-slate-700">
                    {activeZone.miniTask.instruction}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFX.playTap();
                  setSlotAssignments({});
                  setSelectedItemId(null);
                  setMiniTaskFeedback(null);
                }}
                className="px-3.5 py-2 text-xs font-black bg-white border-2 border-slate-900 rounded-xl cursor-pointer"
              >
                Clear All Slots
              </button>
            </div>

            {/* Step 1: Draggable / Tappable Item Cards Pool */}
            <div>
              <div className="text-xs font-black text-slate-700 mb-2">
                STEP 1: TAP OR DRAG A SCIENCE CARD BELOW
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {activeZone.miniTask.items.map((item) => {
                  const isSelected = selectedItemId === item.id;
                  const isPlaced = Object.values(slotAssignments).includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', item.id);
                        setSelectedItemId(item.id);
                      }}
                      onClick={() => {
                        soundFX.playTap();
                        setSelectedItemId(isSelected ? null : item.id);
                      }}
                      className={`min-h-[68px] p-3 text-left rounded-2xl border-3 border-slate-900 transition-transform cursor-pointer ${
                        isSelected
                          ? 'bg-amber-300 shadow-[0_4px_0_#0f172a] -translate-y-0.5'
                          : isPlaced
                          ? 'bg-emerald-100 opacity-85'
                          : 'bg-white hover:bg-sky-50 shadow-[0_3px_0_#0f172a]'
                      }`}
                    >
                      <div className="text-sm md:text-base font-black text-slate-900">
                        {item.label}
                      </div>
                      {progress.termHelperEnabled && (
                        <div className="text-xs font-bold text-sky-800 mt-1">
                          {item.termHint}
                        </div>
                      )}
                      <div className="text-[11px] font-extrabold text-slate-600 mt-1">
                        {isSelected ? 'Selected! Now tap a slot below' : isPlaced ? 'Placed in slot ✓' : 'Tap to select'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Target Slots */}
            <div>
              <div className="text-xs font-black text-slate-700 mb-2">
                STEP 2: TAP A TARGET SLOT TO PLACE THE SELECTED CARD
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeZone.miniTask.slots.map((slot) => {
                  const assignedItemId = slotAssignments[slot.id];
                  const assignedItem = activeZone.miniTask.items.find(
                    (i) => i.id === assignedItemId
                  );

                  return (
                    <div
                      key={slot.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedId = e.dataTransfer.getData('text/plain');
                        if (droppedId) handleAssignItemToSlot(slot.id, droppedId);
                      }}
                      onClick={() => handleAssignItemToSlot(slot.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleAssignItemToSlot(slot.id);
                        }
                      }}
                      aria-label={`Target slot: ${slot.title}`}
                      className={`p-4 rounded-2xl border-3 border-slate-900 transition-colors cursor-pointer flex flex-col justify-between min-h-[112px] ${
                        assignedItem
                          ? 'bg-white'
                          : selectedItemId
                          ? 'bg-amber-50 border-dashed hover:bg-amber-100'
                          : 'bg-white/80'
                      }`}
                    >
                      <div>
                        <div className="text-sm md:text-base font-black text-slate-900">
                          {slot.title}
                        </div>
                        <div className="text-xs font-semibold text-slate-600 mt-0.5">
                          {slot.subtitle}
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t-2 border-slate-900/10 flex items-center justify-between">
                        {assignedItem ? (
                          <span className="text-sm font-black text-emerald-800">
                            ✓ Matched: {assignedItem.label}
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-slate-500">
                            [ Empty Slot — Tap to place item here ]
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Feedback Banner */}
            {miniTaskFeedback && (
              <div
                className={`p-4 rounded-2xl border-3 border-slate-900 font-bold text-sm md:text-base ${
                  miniTaskFeedback.passed ? 'bg-emerald-200 text-emerald-950' : 'bg-rose-200 text-rose-950'
                }`}
              >
                {miniTaskFeedback.message}
              </div>
            )}

            {/* Mini-task Footer Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playTap();
                  setScreen('MAP');
                }}
                className="min-h-[48px] px-5 py-2.5 text-sm font-black bg-white border-3 border-slate-900 rounded-xl cursor-pointer"
              >
                Back to World Map
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCheckMiniTask}
                  className="min-h-[48px] px-6 py-2.5 text-base font-black bg-emerald-400 hover:bg-emerald-300 border-3 border-slate-900 rounded-xl shadow-[0_4px_0_#0f172a] cursor-pointer"
                >
                  Check Lab Experiment!
                </button>

                <button
                  type="button"
                  onClick={() => handleStartQuizBattle(activeZone.id)}
                  className="min-h-[48px] px-6 py-2.5 text-base font-black bg-amber-400 hover:bg-amber-300 border-3 border-slate-900 rounded-xl shadow-[0_4px_0_#0f172a] cursor-pointer"
                >
                  Go to 15-Question Quiz Battle
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= 5. 15-QUESTION QUIZ BATTLE ================= */}
        {screen === 'BATTLE' && (() => {
          const currentQ = currentQuizPool[questionIndex] || activeZone.questions[0];
          const monsterHpPercent = Math.max(
            0,
            Math.round(((currentQuizPool.length - correctCount) / currentQuizPool.length) * 100)
          );
          const quizComboBonusPreview = calculateComboBonusXp(quizMaxCombo, Math.max(1, hearts));

          return (
            <div className="w-full bg-white border-4 border-slate-900 rounded-3xl p-5 md:p-7 shadow-[0_10px_0_#0f172a] space-y-4">
              {/* Battle Arena Header: Heroes vs Zone Monster */}
              <div
                style={{ backgroundColor: activeZone.bgAccent }}
                className="border-3 border-slate-900 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                {/* Left: Bryan & Caden + 3 Hearts + Combo Counter */}
                <div
                  className={`flex items-center gap-3 transition-transform ${
                    playerRecoil ? '-translate-x-2' : ''
                  }`}
                >
                  <BryanStickman
                    className="w-16 h-20 shrink-0"
                    mood={selectedChoice === currentQ.correctIndex ? 'attack' : 'normal'}
                  />
                  <CadenStickman
                    className="w-16 h-20 shrink-0"
                    mood={selectedChoice === currentQ.correctIndex ? 'attack' : 'normal'}
                  />
                  <div>
                    <div className="text-xs font-black text-slate-700">HEROES HEARTS</div>
                    <div
                      className="text-2xl font-black tracking-wider text-rose-600 leading-none my-0.5"
                      aria-label={`${hearts} of 3 hearts remaining`}
                    >
                      {'♥'.repeat(hearts)}
                      {'♡'.repeat(3 - hearts)}
                    </div>
                    <div className="text-xs font-extrabold text-slate-800 tabular-nums">
                      Score: {correctCount}/{currentQuizPool.length} Correct
                    </div>
                    {/* Combo xN Counter & XP Boost Indicator */}
                    <div
                      data-testid="quiz-combo-indicator"
                      className={`mt-1.5 inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 border-slate-900 text-xs font-black tabular-nums transition-transform ${
                        quizCombo >= 2
                          ? 'bg-amber-300 text-slate-950 shadow-[0_2px_0_#0f172a] scale-105'
                          : quizCombo === 1
                          ? 'bg-sky-200 text-slate-950'
                          : 'bg-white/90 text-slate-700'
                      }`}
                    >
                      <span>Combo x{quizCombo}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[11px] font-extrabold text-emerald-900">
                        {quizMaxCombo >= 2
                          ? `+${quizComboBonusPreview} XP Win Boost (Best x${quizMaxCombo})`
                          : '2+ Streak = XP Boost'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Center Info: Question Progress, Randomized Pool Info & Reshuffle */}
                <div className="text-center space-y-0.5">
                  <div className="text-xs font-black text-slate-700 uppercase">
                    ZONE {activeZone.id} QUIZ BATTLE · RANDOM {currentQuizPool.length} OF {activeZone.questions.length} POOL
                  </div>
                  <div className="text-lg md:text-xl font-black text-slate-900 tabular-nums">
                    Question {questionIndex + 1} of {currentQuizPool.length}
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold text-slate-700">
                    <span>Paper Format: {currentQ.format}</span>
                    <button
                      type="button"
                      data-testid="reshuffle-quiz-btn"
                      onClick={() => handleStartQuizBattle(activeZone.id)}
                      className="px-2 py-0.5 rounded-lg border-2 border-slate-900 bg-white hover:bg-amber-100 text-[11px] font-black text-slate-900 cursor-pointer"
                    >
                      New Random 15Q Set
                    </button>
                  </div>
                </div>

                {/* Right: Zone Monster + HP Bar */}
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xs font-black text-slate-800">
                      {activeZone.monsterName}
                    </div>
                    <div className="w-28 h-4 bg-slate-200 border-2 border-slate-900 rounded-lg overflow-hidden mt-1">
                      <div
                        className="h-full bg-rose-500 transition-all duration-200"
                        style={{ width: `${monsterHpPercent}%` }}
                      />
                    </div>
                    <div className="text-xs font-extrabold text-slate-700 tabular-nums mt-0.5">
                      Monster HP: {monsterHpPercent}%
                    </div>
                  </div>
                  <MonsterSprite
                    zoneId={activeZone.id}
                    hitFlash={hitFlash}
                    className="w-20 h-22 shrink-0"
                  />
                </div>
              </div>

              {/* Question Prompt & Optional Science Diagram */}
              <div className="space-y-2">
                <h2
                  data-testid="quiz-question-prompt"
                  className="text-lg md:text-xl font-black text-slate-900 leading-snug"
                >
                  {currentQ.prompt}
                </h2>

                {progress.termHelperEnabled && currentQ.termHint && (
                  <div className="bg-sky-50 border-2 border-dashed border-sky-600 rounded-xl px-3 py-2 text-xs md:text-sm font-bold text-sky-900">
                    <span className="font-black">Science Term Helper: </span>
                    {currentQ.termHint}
                  </div>
                )}

                <QuestionDiagram type={currentQ.diagramType} />
              </div>

              {/* 4 Answer Choices (Big Touch Targets >= 56px) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentQ.choices.map((choiceText, idx) => {
                  const isAnswered = selectedChoice !== null;
                  const isCorrect = idx === currentQ.correctIndex;
                  const isPicked = idx === selectedChoice;

                  let btnStyle = 'bg-slate-50 hover:bg-sky-50 text-slate-900';
                  if (isAnswered) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-200 text-emerald-950 border-emerald-800';
                    } else if (isPicked) {
                      btnStyle = 'bg-rose-200 text-rose-950 border-rose-800';
                    } else {
                      btnStyle = 'bg-slate-100 text-slate-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectQuizChoice(idx)}
                      className={`min-h-[60px] p-4 rounded-2xl border-3 border-slate-900 text-left font-bold text-sm md:text-base leading-snug transition-transform active:scale-98 cursor-pointer flex items-start gap-2.5 ${btnStyle}`}
                    >
                      <span className="font-black shrink-0">
                        {['A.', 'B.', 'C.', 'D.'][idx]}
                      </span>
                      <span>{choiceText}</span>
                    </button>
                  );
                })}
              </div>

              {/* Immediate One-Sentence Kid-Friendly Science Fact Explanation */}
              {selectedChoice !== null && (
                <div
                  className={`p-4 rounded-2xl border-3 border-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    selectedChoice === currentQ.correctIndex
                      ? 'bg-amber-100'
                      : 'bg-rose-100'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm md:text-base font-black text-slate-900">
                      <span>
                        {selectedChoice === currentQ.correctIndex
                          ? '★ Direct Hit! You attacked the Zone Monster!'
                          : '✗ Oops! That cost 1 Heart & reset your Combo!'}
                      </span>
                      {selectedChoice === currentQ.correctIndex && (
                        <span className="px-2.5 py-0.5 rounded-lg border-2 border-slate-900 bg-amber-300 text-xs font-black tabular-nums">
                          Combo x{quizCombo}
                          {quizCombo >= 2 ? ` (+${quizCombo * 5} XP Bonus)` : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-sm md:text-base font-bold text-slate-800">
                      <span className="font-black">Science Fact: </span>
                      {currentQ.explanation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextQuizQuestion}
                    className="min-h-[48px] px-6 py-2.5 text-sm md:text-base font-black bg-amber-400 hover:bg-amber-300 text-slate-950 border-3 border-slate-900 rounded-xl shadow-[0_3px_0_#0f172a] shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    {hearts <= 0
                      ? 'See Battle Result'
                      : questionIndex + 1 < currentQuizPool.length
                      ? 'Next Question'
                      : 'Finish Quiz Battle!'}
                  </button>
                </div>
              )}
            </div>
          );
        })()}

        {/* ================= 6. FINAL BOSS: DR. CHAOS (5 WRONG STATEMENTS) ================= */}
        {screen === 'BOSS' && (() => {
          const currentB = currentBossPool[bossIndex] || BOSS_STATEMENTS[0];
          const bossHpPercent = Math.max(
            0,
            Math.round(((currentBossPool.length - bossCorrectCount) / currentBossPool.length) * 100)
          );
          const bossComboBonusPreview = calculateComboBonusXp(bossMaxCombo, Math.max(1, bossHearts));

          return (
            <div className="w-full bg-white border-4 border-slate-900 rounded-3xl p-5 md:p-7 shadow-[0_10px_0_#0f172a] space-y-5">
              {/* Boss Arena Header */}
              <div className="bg-purple-100 border-3 border-slate-900 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div
                  className={`flex items-center gap-3 transition-transform ${
                    playerRecoil ? '-translate-x-2' : ''
                  }`}
                >
                  <BryanStickman className="w-16 h-20 shrink-0" mood="attack" />
                  <CadenStickman className="w-16 h-20 shrink-0" mood="attack" />
                  <div>
                    <div className="text-xs font-black text-purple-900">HEROES HEARTS</div>
                    <div className="text-2xl font-black text-rose-600 leading-none my-0.5">
                      {'♥'.repeat(bossHearts)}
                      {'♡'.repeat(3 - bossHearts)}
                    </div>
                    {/* Boss Combo xN Counter & XP Boost Indicator */}
                    <div
                      data-testid="boss-combo-indicator"
                      className={`mt-1.5 inline-flex flex-wrap items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 border-slate-900 text-xs font-black tabular-nums transition-transform ${
                        bossCombo >= 2
                          ? 'bg-amber-300 text-slate-950 shadow-[0_2px_0_#0f172a] scale-105'
                          : bossCombo === 1
                          ? 'bg-purple-200 text-slate-950'
                          : 'bg-white/90 text-slate-700'
                      }`}
                    >
                      <span>Combo x{bossCombo}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[11px] font-extrabold text-emerald-900">
                        {bossMaxCombo >= 2
                          ? `+${bossComboBonusPreview} XP Win Boost (Best x${bossMaxCombo})`
                          : '2+ Streak = XP Boost'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-center space-y-0.5">
                  <div className="text-xs font-black text-purple-800">
                    FINAL BOSS · RANDOM {currentBossPool.length} OF {BOSS_STATEMENTS.length} FACTS POOL
                  </div>
                  <div className="text-xl font-black text-slate-900 tabular-nums">
                    Wrong Statement {bossIndex + 1} of {currentBossPool.length}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-black text-purple-950">Dr. Chaos</div>
                    <div className="w-28 h-4 bg-slate-200 border-2 border-slate-900 rounded-lg overflow-hidden mt-1">
                      <div
                        className="h-full bg-purple-600 transition-all duration-200"
                        style={{ width: `${bossHpPercent}%` }}
                      />
                    </div>
                    <div className="text-xs font-extrabold text-purple-900 tabular-nums mt-0.5">
                      Chaos Shield: {bossHpPercent}%
                    </div>
                  </div>
                  <MonsterSprite zoneId={5} hitFlash={hitFlash} className="w-20 h-24 shrink-0" />
                </div>
              </div>

              {/* Dr. Chaos's Mixed-Up Statement */}
              <div className="bg-rose-50 border-3 border-slate-900 rounded-2xl p-4 space-y-2">
                <div className="text-xs font-black text-rose-800 uppercase">
                  MIXED-UP STATEMENT TO FIX: {currentB.wrongHighlight}
                </div>
                <h2 className="text-lg md:text-xl font-black text-slate-900 leading-snug">
                  {currentB.wrongStatement}
                </h2>
                {progress.termHelperEnabled && (
                  <div className="bg-sky-50 border-2 border-dashed border-sky-600 rounded-xl px-3 py-2 text-xs md:text-sm font-bold text-sky-900">
                    <span className="font-black">Science Term Helper: </span>
                    {currentB.termHint}
                  </div>
                )}
              </div>

              {/* 4 Choices to Correct Dr. Chaos */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {currentB.choices.map((choiceText, idx) => {
                  const isAnswered = bossChoice !== null;
                  const isCorrect = idx === currentB.correctIndex;
                  const isPicked = idx === bossChoice;

                  let btnStyle = 'bg-slate-50 hover:bg-purple-50 text-slate-900';
                  if (isAnswered) {
                    if (isCorrect) {
                      btnStyle = 'bg-emerald-200 text-emerald-950';
                    } else if (isPicked) {
                      btnStyle = 'bg-rose-200 text-rose-950';
                    } else {
                      btnStyle = 'bg-slate-100 text-slate-500 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectBossChoice(idx)}
                      className={`min-h-[64px] p-4 rounded-2xl border-3 border-slate-900 text-left font-bold text-sm md:text-base leading-snug cursor-pointer flex items-start gap-2.5 ${btnStyle}`}
                    >
                      <span className="font-black shrink-0">
                        {['A.', 'B.', 'C.', 'D.'][idx]}
                      </span>
                      <span>{choiceText}</span>
                    </button>
                  );
                })}
              </div>

              {/* One-sentence kid-friendly explanation */}
              {bossChoice !== null && (
                <div className="p-4 rounded-2xl border-3 border-slate-900 bg-amber-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm md:text-base font-black text-slate-900">
                      <span>
                        {bossChoice === currentB.correctIndex
                          ? '★ Science Fact Corrected! Dr. Chaos’s shield cracked!'
                          : '✗ That didn’t fix the mixed-up fact! (-1 Heart & Combo reset)'}
                      </span>
                      {bossChoice === currentB.correctIndex && (
                        <span className="px-2.5 py-0.5 rounded-lg border-2 border-slate-900 bg-amber-300 text-xs font-black tabular-nums">
                          Combo x{bossCombo}
                          {bossCombo >= 2 ? ` (+${bossCombo * 5} XP Bonus)` : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-sm md:text-base font-bold text-slate-800">
                      <span className="font-black">Science Fact: </span>
                      {currentB.explanation}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextBossQuestion}
                    className="min-h-[48px] px-6 py-2.5 text-sm md:text-base font-black bg-purple-400 hover:bg-purple-300 text-slate-950 border-3 border-slate-900 rounded-xl shadow-[0_3px_0_#0f172a] shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    {bossHearts <= 0
                      ? 'See Battle Result'
                      : bossIndex + 1 < currentBossPool.length
                      ? 'Next Statement'
                      : 'Defeat Dr. Chaos!'}
                  </button>
                </div>
              )}
            </div>
          );
        })()}

        {/* ================= 7. VICTORY / STAGE CLEAR MODAL ================= */}
        {screen === 'VICTORY_MODAL' && lastBattleSummary && (
          <div className="w-full max-w-2xl mx-auto bg-white border-4 border-slate-900 rounded-3xl p-6 md:p-8 shadow-[0_10px_0_#0f172a] text-center space-y-5">
            <div className="flex justify-center items-center gap-4">
              <BryanStickman className="w-24 h-32" mood="cheer" />
              <CadenStickman className="w-24 h-32" mood="cheer" />
            </div>

            <div className="text-xs md:text-sm font-black text-emerald-700 uppercase">
              {lastBattleSummary.isBoss ? 'GRAND FINALE VICTORY!' : 'ZONE QUIZ BATTLE CLEARED!'}
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-slate-900">
              {lastBattleSummary.isBoss
                ? 'You Defeated Dr. Chaos!'
                : `You Earned the ${lastBattleSummary.badgeName}!`}
            </h2>

            <p className="text-base font-semibold text-slate-700">
              Awesome science teamwork in <strong className="text-slate-900">{lastBattleSummary.zoneTitle}</strong>!
            </p>

            {/* 4 Tabular-Nums Mastery Stat Tiles (Including Combo xN XP Boost) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-amber-50 border-3 border-slate-900 rounded-2xl p-3">
                <div className="text-xs font-black text-slate-600">CORRECT</div>
                <div className="text-xl md:text-2xl font-black text-slate-900 tabular-nums">
                  {lastBattleSummary.correct}/{lastBattleSummary.total}
                </div>
              </div>
              <div className="bg-rose-50 border-3 border-slate-900 rounded-2xl p-3">
                <div className="text-xs font-black text-slate-600">HEARTS LEFT</div>
                <div className="text-xl md:text-2xl font-black text-rose-600 tabular-nums">
                  {lastBattleSummary.heartsLeft}/3
                </div>
              </div>
              <div className="bg-sky-50 border-3 border-slate-900 rounded-2xl p-3">
                <div className="text-xs font-black text-slate-600">BEST COMBO</div>
                <div className="text-xl md:text-2xl font-black text-sky-900 tabular-nums">
                  Combo x{lastBattleSummary.maxCombo}
                </div>
                <div className="text-[11px] font-extrabold text-emerald-700 tabular-nums">
                  +{lastBattleSummary.comboBonusXp} Combo XP
                </div>
              </div>
              <div className="bg-emerald-50 border-3 border-slate-900 rounded-2xl p-3">
                <div className="text-xs font-black text-slate-600">TOTAL XP</div>
                <div className="text-xl md:text-2xl font-black text-emerald-700 tabular-nums">
                  +{lastBattleSummary.xpEarned}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                data-start="true"
                onClick={() => {
                  soundFX.playTap();
                  setScreen('MAP');
                }}
                className="min-h-[52px] px-7 py-3 text-base md:text-lg font-black bg-amber-400 hover:bg-amber-300 text-slate-950 border-3 border-slate-900 rounded-2xl shadow-[0_5px_0_#0f172a] cursor-pointer"
              >
                Continue to World Map
              </button>

              {!lastBattleSummary.isBoss && (
                <button
                  type="button"
                  onClick={() => handleStartQuizBattle(activeZone.id)}
                  className="min-h-[52px] px-6 py-3 text-base font-black bg-white hover:bg-slate-100 text-slate-900 border-3 border-slate-900 rounded-2xl cursor-pointer"
                >
                  Replay Quiz
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================= 8. GAME OVER (OUT OF HEARTS) MODAL ================= */}
        {screen === 'GAMEOVER_MODAL' && lastBattleSummary && (
          <div className="w-full max-w-2xl mx-auto bg-white border-4 border-slate-900 rounded-3xl p-6 md:p-8 shadow-[0_10px_0_#0f172a] text-center space-y-5">
            <div className="flex justify-center items-center gap-4">
              <BryanStickman className="w-24 h-32" mood="think" />
              <CadenStickman className="w-24 h-32" mood="normal" />
            </div>

            <div className="text-xs md:text-sm font-black text-rose-700 uppercase">
              OUT OF HEARTS — SCIENCE NEVER GIVES UP!
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-slate-900">
              Let’s Review & Try Again!
            </h2>

            <p className="text-base font-semibold text-slate-700">
              You answered <strong className="text-slate-900 tabular-nums">{lastBattleSummary.correct}</strong> questions correctly in{' '}
              <strong className="text-slate-900">{lastBattleSummary.zoneTitle}</strong>! Review the Story Scenes or Key Terms Book and challenge the monster again!
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                data-start="true"
                onClick={() =>
                  lastBattleSummary.isBoss
                    ? handleStartBossBattle()
                    : handleStartQuizBattle(activeZone.id)
                }
                className="min-h-[52px] px-7 py-3 text-base md:text-lg font-black bg-amber-400 hover:bg-amber-300 text-slate-950 border-3 border-slate-900 rounded-2xl shadow-[0_5px_0_#0f172a] cursor-pointer"
              >
                Try Battle Again
              </button>

              <button
                type="button"
                onClick={() => {
                  soundFX.playTap();
                  setScreen('MAP');
                }}
                className="min-h-[52px] px-6 py-3 text-base font-black bg-white hover:bg-slate-100 text-slate-900 border-3 border-slate-900 rounded-2xl cursor-pointer"
              >
                Back to World Map
              </button>
            </div>
          </div>
        )}

        {/* ================= 9. QUIZ BANK SESSION (ALL 132 QUESTIONS BY TOPIC) ================= */}
        {screen === 'QUIZ_BANK' &&
          (() => {
            const filteredItems = filterQuizBankItems(
              allQuizBankItems,
              bankTopicFilter,
              bankFormatFilter,
              bankSearchQuery
            );
            const practicedCount = Object.keys(bankPracticeAnswers).length;
            const correctPracticedCount = allQuizBankItems.filter(
              (it) =>
                bankPracticeAnswers[it.id] !== undefined &&
                bankPracticeAnswers[it.id] === it.correctIndex
            ).length;

            const topicTabs = [
              {
                key: 'ALL',
                label: `All Topics (${allQuizBankItems.length})`,
                sub: '全部題庫',
              },
              {
                key: 'ZONE_1',
                label: `Unit 1: Earth (${SCIENCE_ZONES[0].questions.length})`,
                sub: SCIENCE_ZONES[0].chineseTitle,
              },
              {
                key: 'ZONE_2',
                label: `Unit 2: Nature (${SCIENCE_ZONES[1].questions.length})`,
                sub: SCIENCE_ZONES[1].chineseTitle,
              },
              {
                key: 'ZONE_3',
                label: `Unit 3: Life (${SCIENCE_ZONES[2].questions.length})`,
                sub: SCIENCE_ZONES[2].chineseTitle,
              },
              {
                key: 'ZONE_4',
                label: `Unit 4: Health (${SCIENCE_ZONES[3].questions.length})`,
                sub: SCIENCE_ZONES[3].chineseTitle,
              },
              {
                key: 'BOSS',
                label: `Dr. Chaos Facts (${BOSS_STATEMENTS.length})`,
                sub: '綜合迷思糾正',
              },
            ];

            const formatTabs = [
              'ALL',
              'Multiple Choice',
              'Fill in the Blanks',
              'True or False',
              'Matching',
              'Ordering',
              'Experiment',
              'Data Analysis',
              'Picture / Diagram',
              'Correction',
            ];

            return (
              <div
                data-testid="quiz-bank-screen"
                className="w-full space-y-4"
              >
                {/* Quiz Bank Top Banner */}
                <div className="bg-white border-4 border-slate-900 rounded-3xl p-4 md:p-5 shadow-[0_6px_0_#0f172a] flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1">
                    <BryanStickman className="w-14 h-18 shrink-0" mood="normal" />
                    <CadenStickman className="w-14 h-18 shrink-0" mood="cheer" />
                    <div>
                      <div className="text-xs font-black text-purple-800 uppercase">
                        SELF-PACED PRACTICE & REVISION · FULL P4 SCIENCE QUESTION BANK
                      </div>
                      <h1 className="text-lg md:text-2xl font-black text-slate-900">
                        Bryan & Caden’s P4 Science Quiz Bank ({allQuizBankItems.length} Questions)
                      </h1>
                      <p className="text-xs md:text-sm font-semibold text-slate-600 mt-0.5">
                        Browse all questions by topic & exam format. Tap any choice to practice, or turn on Show All Answers for instant revision!
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <div className="px-3.5 py-2 rounded-xl border-2 border-slate-900 bg-amber-100 text-xs md:text-sm font-black text-slate-900 tabular-nums">
                      Practiced: {practicedCount}/{allQuizBankItems.length} · Correct: {correctPracticedCount}
                    </div>

                    <button
                      type="button"
                      data-testid="quiz-bank-reveal-toggle"
                      onClick={() => {
                        soundFX.playTap();
                        setBankRevealAll((v) => !v);
                      }}
                      className={`px-3.5 py-2 text-xs md:text-sm font-black rounded-xl border-2 border-slate-900 cursor-pointer whitespace-nowrap ${
                        bankRevealAll
                          ? 'bg-emerald-300 text-slate-950 shadow-[0_2px_0_#0f172a]'
                          : 'bg-white hover:bg-slate-100 text-slate-800 shadow-[0_2px_0_#0f172a]'
                      }`}
                    >
                      Show All Answers: {bankRevealAll ? 'ON' : 'OFF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playTap();
                        setBankPracticeAnswers({});
                      }}
                      className="px-3.5 py-2 text-xs md:text-sm font-black rounded-xl border-2 border-slate-900 bg-rose-100 hover:bg-rose-200 text-rose-950 cursor-pointer whitespace-nowrap"
                    >
                      Reset Practice
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playTap();
                        setScreen('MAP');
                      }}
                      className="px-4 py-2 text-xs md:text-sm font-black rounded-xl border-2 border-slate-900 bg-amber-300 hover:bg-amber-400 text-slate-950 shadow-[0_2px_0_#0f172a] cursor-pointer whitespace-nowrap"
                    >
                      Back to World Map
                    </button>
                  </div>
                </div>

                {/* Filters Bar: Topic Tabs, Format Pills, and Search Input */}
                <div className="bg-white border-4 border-slate-900 rounded-3xl p-4 md:p-5 shadow-[0_6px_0_#0f172a] space-y-4">
                  {/* Topic Filter Tabs */}
                  <div>
                    <div className="text-xs font-black text-slate-600 uppercase mb-2">
                      1. Filter by Science Topic (按課題單元分類):
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                      {topicTabs.map((tab) => {
                        const active = bankTopicFilter === tab.key;
                        return (
                          <button
                            key={tab.key}
                            type="button"
                            data-testid={`bank-topic-${tab.key}`}
                            onClick={() => {
                              soundFX.playTap();
                              setBankTopicFilter(tab.key);
                            }}
                            className={`p-2.5 rounded-2xl border-2 border-slate-900 text-left transition-transform active:scale-95 cursor-pointer ${
                              active
                                ? 'bg-purple-300 text-slate-950 shadow-[0_3px_0_#0f172a]'
                                : 'bg-slate-50 hover:bg-purple-50 text-slate-800'
                            }`}
                          >
                            <div className="text-xs md:text-sm font-black leading-tight">
                              {tab.label}
                            </div>
                            <div className="text-[11px] font-bold text-slate-600 mt-0.5">
                              {tab.sub}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Format Filter & Keyword Search */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t-2 border-slate-900/10">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-black text-slate-600 mr-1">
                        2. Format:
                      </span>
                      {formatTabs.map((fmt) => {
                        const active = bankFormatFilter === fmt;
                        return (
                          <button
                            key={fmt}
                            type="button"
                            onClick={() => {
                              soundFX.playTap();
                              setBankFormatFilter(fmt);
                            }}
                            className={`px-2.5 py-1 text-xs font-black rounded-xl border-2 border-slate-900 cursor-pointer ${
                              active
                                ? 'bg-amber-300 text-slate-950'
                                : 'bg-white hover:bg-amber-50 text-slate-700'
                            }`}
                          >
                            {fmt === 'ALL' ? 'All Formats' : fmt}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="search"
                        value={bankSearchQuery}
                        onChange={(e) => setBankSearchQuery(e.target.value)}
                        placeholder="Search keyword (e.g. Crust, Vaccine, Food Chain)..."
                        aria-label="Search Quiz Bank questions"
                        className="w-full sm:w-72 px-3.5 py-2 text-xs md:text-sm font-bold bg-slate-50 border-2 border-slate-900 rounded-xl focus:outline-none focus:bg-white"
                      />
                      {(bankSearchQuery || bankTopicFilter !== 'ALL' || bankFormatFilter !== 'ALL') && (
                        <button
                          type="button"
                          onClick={() => {
                            soundFX.playTap();
                            setBankTopicFilter('ALL');
                            setBankFormatFilter('ALL');
                            setBankSearchQuery('');
                          }}
                          className="px-3 py-2 text-xs font-black bg-slate-200 hover:bg-slate-300 border-2 border-slate-900 rounded-xl cursor-pointer whitespace-nowrap"
                        >
                          Clear Filters
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Count Summary Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="text-sm md:text-base font-black text-slate-900">
                    Showing <span className="text-purple-800 tabular-nums">{filteredItems.length}</span> of{' '}
                    <span className="tabular-nums">{allQuizBankItems.length}</span> Questions
                  </div>
                  <div className="text-xs font-bold text-slate-600">
                    Tip: Tap any choice A / B / C / D on a question card below to test yourself!
                  </div>
                </div>

                {/* Full List of Filtered Question Cards */}
                {filteredItems.length === 0 ? (
                  <div className="bg-white border-4 border-slate-900 rounded-3xl p-8 text-center space-y-3">
                    <div className="text-lg font-black text-slate-900">
                      No questions match your current filter.
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setBankTopicFilter('ALL');
                        setBankFormatFilter('ALL');
                        setBankSearchQuery('');
                      }}
                      className="px-5 py-2.5 text-sm font-black bg-amber-300 border-2 border-slate-900 rounded-xl cursor-pointer"
                    >
                      Show All {allQuizBankItems.length} Questions
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredItems.map((item) => {
                      const pickedIdx = bankPracticeAnswers[item.id];
                      const isAnswered = pickedIdx !== undefined;
                      const showSolution = isAnswered || bankRevealAll;
                      const isCorrectPick =
                        isAnswered && pickedIdx === item.correctIndex;

                      return (
                        <div
                          key={item.id}
                          style={{ backgroundColor: item.bgAccent }}
                          className="border-4 border-slate-900 rounded-3xl p-5 shadow-[0_6px_0_#0f172a] space-y-4"
                        >
                          {/* Top Row: Question Number, Topic Badge, Paper Format Badge, Status */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-900/10 pb-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                style={{ backgroundColor: item.themeColor }}
                                className="px-2.5 py-1 rounded-lg border-2 border-slate-900 text-xs font-black text-white"
                              >
                                {item.topicId === 'BOSS' ? 'BOSS' : `UNIT ${item.topicNumber}`} · Q#{item.questionNumberInTopic}
                              </span>
                              <span className="text-xs md:text-sm font-black text-slate-900">
                                {item.topicTitle} ({item.topicChineseTitle})
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-1 rounded-lg border-2 border-slate-900 bg-white text-xs font-black text-slate-800">
                                Format: {item.format}
                              </span>
                              {isAnswered && (
                                <span
                                  className={`px-2.5 py-1 rounded-lg border-2 border-slate-900 text-xs font-black ${
                                    isCorrectPick
                                      ? 'bg-emerald-300 text-slate-950'
                                      : 'bg-rose-300 text-slate-950'
                                  }`}
                                >
                                  {isCorrectPick ? '✓ Correct' : '✗ Try Again'}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Question Prompt & Optional Term Hint / Diagram */}
                          <div className="bg-white border-3 border-slate-900 rounded-2xl p-4 space-y-2.5">
                            <h3 className="text-base md:text-lg font-black text-slate-900 leading-snug">
                              {item.prompt}
                            </h3>

                            {progress.termHelperEnabled && item.termHint && (
                              <div className="text-xs md:text-sm font-bold text-sky-900 bg-sky-50 border-2 border-sky-300 rounded-xl px-3 py-1.5">
                                {item.termHint}
                              </div>
                            )}

                            {item.diagramType && (
                              <QuestionDiagram type={item.diagramType} />
                            )}
                          </div>

                          {/* 4 Interactive Practice Choices */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {item.choices.map((choiceText, idx) => {
                              const isThisPicked = pickedIdx === idx;
                              const isCorrectOption = idx === item.correctIndex;

                              let btnStyle =
                                'bg-white hover:bg-amber-50 text-slate-900';
                              if (showSolution) {
                                if (isCorrectOption) {
                                  btnStyle = 'bg-emerald-300 text-slate-950';
                                } else if (isThisPicked) {
                                  btnStyle = 'bg-rose-300 text-slate-950';
                                } else {
                                  btnStyle = 'bg-white/75 text-slate-600';
                                }
                              }

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => {
                                    if (idx === item.correctIndex) {
                                      soundFX.playCorrect();
                                    } else {
                                      soundFX.playWrong();
                                    }
                                    setBankPracticeAnswers((prev) => ({
                                      ...prev,
                                      [item.id]: idx,
                                    }));
                                  }}
                                  className={`min-h-[50px] p-3 text-left rounded-2xl border-3 border-slate-900 shadow-[0_3px_0_#0f172a] font-black text-xs md:text-sm transition-transform active:translate-y-0.5 cursor-pointer flex items-center gap-2.5 ${btnStyle}`}
                                >
                                  <span className="w-7 h-7 rounded-lg border-2 border-slate-900 bg-amber-200 flex items-center justify-center shrink-0 text-xs font-black">
                                    {String.fromCharCode(65 + idx)}
                                  </span>
                                  <span className="flex-1">{choiceText}</span>
                                  {showSolution && isCorrectOption && (
                                    <span className="text-xs font-black text-emerald-950 shrink-0">
                                      ✓ Answer
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {/* Kid-Friendly 1-Sentence Explanation (Shown when answered or when Show All Answers is ON) */}
                          {showSolution && (
                            <div className="bg-white border-3 border-slate-900 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                              <div className="text-xs md:text-sm font-bold text-slate-800">
                                <span className="font-black text-emerald-800">
                                  Science Fact ({String.fromCharCode(65 + item.correctIndex)}):{' '}
                                </span>
                                {item.explanation}
                              </div>
                              {isAnswered && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundFX.playTap();
                                    setBankPracticeAnswers((prev) => {
                                      const next = { ...prev };
                                      delete next[item.id];
                                      return next;
                                    });
                                  }}
                                  className="px-2.5 py-1 text-xs font-black bg-slate-100 hover:bg-slate-200 border-2 border-slate-900 rounded-lg shrink-0 cursor-pointer"
                                >
                                  Retry Question
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
      </main>

      {/* ================= KEY SCIENCE TERMS GLOSSARY MODAL ================= */}
      {showGlossary && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Primary 4 Key Science Terms Glossary"
        >
          <div className="w-full max-w-3xl max-h-[85vh] bg-white border-4 border-slate-900 rounded-3xl p-6 shadow-[0_10px_0_#0f172a] flex flex-col">
            <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900/15 pb-3">
              <div>
                <h2 className="text-xl md:text-2xl font-black text-slate-900">
                  Bryan & Caden’s P4 Science Key Terms Book
                </h2>
                <p className="text-xs md:text-sm font-bold text-slate-600">
                  English & Chinese Science Vocabulary from the HK Primary 4A Workbook & Exam Paper
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFX.playTap();
                  setShowGlossary(false);
                }}
                className="px-4 py-2 text-sm font-black bg-rose-200 hover:bg-rose-300 border-2 border-slate-900 rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Unit Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2 my-3">
              {['ALL', 'Unit 1: Earth', 'Unit 2: Nature', 'Unit 3: Life', 'Unit 4: Health'].map(
                (unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => {
                      soundFX.playTap();
                      setGlossaryFilter(unit);
                    }}
                    className={`px-3 py-1.5 text-xs font-black rounded-xl border-2 border-slate-900 cursor-pointer ${
                      glossaryFilter === unit ? 'bg-amber-300 text-slate-950' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {unit}
                  </button>
                )
              )}
            </div>

            {/* Terms List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {KEY_SCIENCE_TERMS.filter(
                (t) => glossaryFilter === 'ALL' || t.unit === glossaryFilter
              ).map((term, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border-2 border-slate-900 bg-amber-50/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm md:text-base font-black text-slate-900">
                      {term.en}
                    </span>
                    <span className="text-xs md:text-sm font-black text-sky-900">
                      {term.zh} · {term.unit}
                    </span>
                  </div>
                  <p className="text-xs md:text-sm font-semibold text-slate-700 mt-1">
                    {term.definition}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
