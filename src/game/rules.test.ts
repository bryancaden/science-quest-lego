import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_PROGRESS,
  calculateBattleStars,
  calculateEarnedXp,
  calculateComboBonusXp,
  updateComboState,
  isBossUnlocked,
  applyZoneVictory,
  verifyMiniTaskAssignments,
  selectBattleQuestions,
  selectBossStatements,
  buildQuizBankItems,
  filterQuizBankItems,
  MiniTaskItem,
} from './rules';
import { SCIENCE_ZONES, BOSS_STATEMENTS } from './scienceData';

test('calculateBattleStars awards 3 stars for full hearts and high accuracy', () => {
  assert.equal(calculateBattleStars(3, 15), 3);
  assert.equal(calculateBattleStars(2, 14), 2);
  assert.equal(calculateBattleStars(1, 13), 1);
  assert.equal(calculateBattleStars(0, 10), 0);
});

test('calculateEarnedXp computes base, heart bonus, and combo XP boost accurately', () => {
  assert.equal(calculateEarnedXp(15, 3, false, 0), 15 * 15 + 3 * 25);
  assert.equal(calculateEarnedXp(15, 3, false, 6), 15 * 15 + 3 * 25 + 6 * 5);
  assert.equal(calculateEarnedXp(5, 3, true, 5), 5 * 15 + 3 * 25 + 5 * 5 + 150);
  // No combo bonus if battle lost (0 hearts)
  assert.equal(calculateEarnedXp(8, 0, false, 5), 8 * 5);
});

test('updateComboState increments on consecutive correct answers and resets on wrong answer', () => {
  let state = updateComboState(0, 0, true);
  assert.deepEqual(state, { combo: 1, maxCombo: 1 });
  state = updateComboState(state.combo, state.maxCombo, true);
  assert.deepEqual(state, { combo: 2, maxCombo: 2 });
  state = updateComboState(state.combo, state.maxCombo, true);
  assert.deepEqual(state, { combo: 3, maxCombo: 3 });
  state = updateComboState(state.combo, state.maxCombo, false);
  assert.deepEqual(state, { combo: 0, maxCombo: 3 });
  state = updateComboState(state.combo, state.maxCombo, true);
  assert.deepEqual(state, { combo: 1, maxCombo: 3 });
  assert.equal(calculateComboBonusXp(state.maxCombo, 2), 15);
  assert.equal(calculateComboBonusXp(1, 3), 0);
});

test('isBossUnlocked returns true only when all 4 zone badges are earned', () => {
  assert.equal(isBossUnlocked([1, 2, 3]), false);
  assert.equal(isBossUnlocked([1, 2, 3, 4]), true);
});

test('applyZoneVictory unlocks next zone, adds badge and updates stars', () => {
  const afterZ1 = applyZoneVictory(INITIAL_PROGRESS, 1, 3, 15);
  assert.equal(afterZ1.unlockedZone, 2);
  assert.deepEqual(afterZ1.badges, [1]);
  assert.equal(afterZ1.zoneStars[1], 3);
  assert.ok(afterZ1.xp > 0);
});

test('verifyMiniTaskAssignments checks every item slot match', () => {
  const items: MiniTaskItem[] = [
    { id: 'item_a', label: 'Sandy Soil', termHint: '沙土', correctSlotId: 'slot_1' },
    { id: 'item_b', label: 'Loam', termHint: '壤土', correctSlotId: 'slot_2' },
    { id: 'item_c', label: 'Clay Soil', termHint: '黏土', correctSlotId: 'slot_3' },
  ];
  assert.equal(
    verifyMiniTaskAssignments(items, {
      slot_1: 'item_a',
      slot_2: 'item_b',
      slot_3: 'item_c',
    }),
    true
  );
  assert.equal(
    verifyMiniTaskAssignments(items, {
      slot_1: 'item_b',
      slot_2: 'item_a',
      slot_3: 'item_c',
    }),
    false
  );
});

test('SCIENCE_ZONES has 30 questions per zone and selectBattleQuestions draws 15 unique randomized questions with accurate correctIndex', () => {
  for (const zone of SCIENCE_ZONES) {
    assert.equal(zone.questions.length, 30, `Zone ${zone.id} should have 30 questions`);
    const originalById = new Map(zone.questions.map((q) => [q.id, q]));

    const firstRun = selectBattleQuestions(zone.questions, 15, []);
    assert.equal(firstRun.length, 15);
    const firstIds = firstRun.map((q) => q.id);
    assert.equal(new Set(firstIds).size, 15);

    // Every shuffled question must still point to the original correct choice text
    for (const q of firstRun) {
      const orig = originalById.get(q.id)!;
      assert.equal(q.choices[q.correctIndex], orig.choices[orig.correctIndex]);
    }

    // Second run passing firstIds as previousIds should draw the remaining 15 unseen questions from the 30-question pool
    const secondRun = selectBattleQuestions(zone.questions, 15, firstIds);
    assert.equal(secondRun.length, 15);
    const secondIds = secondRun.map((q) => q.id);
    const overlap = secondIds.filter((id) => firstIds.includes(id));
    assert.equal(overlap.length, 0, 'Second run should prioritize the 15 unseen questions');
  }
});

test('BOSS_STATEMENTS has 12 statements and selectBossStatements draws 5 unique randomized statements', () => {
  assert.equal(BOSS_STATEMENTS.length, 12);
  const originalById = new Map(BOSS_STATEMENTS.map((s) => [s.id, s]));
  const firstRun = selectBossStatements(BOSS_STATEMENTS, 5, []);
  assert.equal(firstRun.length, 5);
  const firstIds = firstRun.map((s) => s.id);
  for (const s of firstRun) {
    const orig = originalById.get(s.id)!;
    assert.equal(s.choices[s.correctIndex], orig.choices[orig.correctIndex]);
  }
  const secondRun = selectBossStatements(BOSS_STATEMENTS, 5, firstIds);
  const overlap = secondRun.map((s) => s.id).filter((id) => firstIds.includes(id));
  assert.equal(overlap.length, 0, 'Second boss run should draw 5 unseen statements from the remaining 7');
});

test('buildQuizBankItems and filterQuizBankItems organize all 132 questions by topic, format, and keyword', () => {
  const bank = buildQuizBankItems(SCIENCE_ZONES, BOSS_STATEMENTS);
  assert.equal(bank.length, 132);
  assert.equal(filterQuizBankItems(bank, 'ZONE_1').length, 30);
  assert.equal(filterQuizBankItems(bank, 'ZONE_2').length, 30);
  assert.equal(filterQuizBankItems(bank, 'ZONE_3').length, 30);
  assert.equal(filterQuizBankItems(bank, 'ZONE_4').length, 30);
  assert.equal(filterQuizBankItems(bank, 'BOSS').length, 12);
  const experimentQs = filterQuizBankItems(bank, 'ALL', 'Experiment');
  assert.ok(experimentQs.length >= 6);
  const searchResult = filterQuizBankItems(bank, 'ALL', 'ALL', 'Ginkgo');
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 'z3_q24');
});

