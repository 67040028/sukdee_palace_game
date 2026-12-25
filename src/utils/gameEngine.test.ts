import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS, ENDINGS, SCENES } from '../data/storyData';
import {
  advanceAfterOutcome,
  applyStatDelta,
  chooseOption,
  createInitialRun,
  getRankForStats,
  isChoiceAvailable,
  resolveEnding,
} from './gameEngine';

test('every character opening scene exists and all choice links resolve cleanly', () => {
  for (const ch of CHARACTERS) {
    assert.ok(SCENES[ch.openingSceneId], `Missing opening scene for ${ch.id}`);
  }

  for (const scene of Object.values(SCENES)) {
    assert.ok(scene.choices.length >= 2, `Scene ${scene.id} needs at least 2 choices`);
    for (const choice of scene.choices) {
      if (choice.nextSceneId !== 'RESOLVE_ENDING') {
        assert.ok(
          SCENES[choice.nextSceneId],
          `Broken link in ${scene.id} -> ${choice.nextSceneId}`
        );
      }
    }
  }
});

test('applyStatDelta clamps values between 0 and 100', () => {
  const { nextStats, appliedDelta } = applyStatDelta(
    { favor: 95, wit: 10, virtue: 50, power: 40 },
    { favor: 20, wit: -25, virtue: 12 }
  );
  assert.equal(nextStats.favor, 100);
  assert.equal(appliedDelta.favor, 5);
  assert.equal(nextStats.wit, 0);
  assert.equal(appliedDelta.wit, -10);
  assert.equal(nextStats.virtue, 62);
  assert.equal(nextStats.power, 40);
});

test('isChoiceAvailable enforces stat requirements cleanly', () => {
  const lockedChoice = SCENES.act3_trial.choices[0];
  assert.equal(
    isChoiceAvailable(lockedChoice, { favor: 50, wit: 60, virtue: 50, power: 50 }, []),
    false
  );
  assert.equal(
    isChoiceAvailable(lockedChoice, { favor: 50, wit: 75, virtue: 50, power: 50 }, []),
    true
  );
});

test('full playthrough from character select reaches a valid ending', () => {
  const char = CHARACTERS[0];
  let run = createInitialRun(char);

  for (let step = 0; step < 12; step++) {
    if (run.endingId) break;
    const scene = SCENES[run.currentSceneId];
    assert.ok(scene, `Scene missing: ${run.currentSceneId}`);
    const playable = scene.choices.find((c) =>
      isChoiceAvailable(c, run.stats, run.flags)
    );
    assert.ok(playable, `No playable choice in ${scene.id}`);
    run = chooseOption(run, playable);
    assert.ok(run.pendingOutcome);
    assert.equal(run.history.length, step + 1);
    run = advanceAfterOutcome(run);
  }

  assert.ok(run.endingId, 'Run should terminate in an ending');
  assert.ok(ENDINGS[run.endingId], 'Ending must exist in ENDINGS');
});

test('resolveEnding produces distinct endings based on choices and stats', () => {
  const base = createInitialRun(CHARACTERS[0]);

  const empress = resolveEnding({
    ...base,
    stats: { favor: 85, wit: 80, virtue: 75, power: 88 },
    flags: ['chose_crown'],
  });
  assert.equal(empress.id, 'empress_supreme');

  const romance = resolveEnding({
    ...base,
    stats: { favor: 90, wit: 60, virtue: 70, power: 40 },
    flags: ['chose_love'],
  });
  assert.equal(romance.id, 'beloved_consort');

  const tragedy = resolveEnding({
    ...base,
    stats: { favor: 30, wit: 45, virtue: 40, power: 20 },
    flags: ['trial_shaken'],
  });
  assert.equal(tragedy.id, 'cold_palace');

  const physician = resolveEnding({
    ...createInitialRun(CHARACTERS[2]),
    stats: { favor: 60, wit: 80, virtue: 85, power: 50 },
    flags: ['chose_freedom'],
  });
  assert.equal(physician.id, 'grand_physician');
});

test('getRankForStats promotes rank upward cleanly and never demotes', () => {
  const promoted = getRankForStats(
    { favor: 85, wit: 60, virtue: 60, power: 85 },
    1
  );
  assert.ok(promoted.index > 1);

  const stays = getRankForStats(
    { favor: 20, wit: 20, virtue: 20, power: 20 },
    3
  );
  assert.equal(stays.index, 3);
});
