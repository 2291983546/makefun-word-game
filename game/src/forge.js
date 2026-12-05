// forge.js — building one round of FORGE.
//
// One job: given a seed, deal a round the player can always solve.
// A round hides one answer word from the wordbook. Its weight is the
// target. The rack holds the answer's letters plus filler letters, so the
// answer is always forgeable from the rack.

import { WORDS, wordWeight } from './wordlist.js';
import { makeRng, pickOne, randomInt, shuffle } from './random.js';

/** Letters on the rack: 10 tiles. */
export const RACK_SIZE = 10;

/** Seconds on the clock for one round. */
export const ROUND_SECONDS = 60;

/** Filler letters a rack can be topped up with (common letters first). */
const FILLER_LETTERS = 'ETAOINSHRDLUCMFWYPVBGKQJXZ'.split('');

/**
 * Deal one round.
 * @param {number} seed - drives every random choice in this round.
 * @param {string[]} usedAnswers - answer words already used this game, to avoid repeats.
 * @returns {{ answer: string, targetWeight: number, targetLength: number, rack: string[], seed: number }}
 */
export function dealRound(seed, usedAnswers = []) {
  const rng = makeRng(seed);
  const fresh = WORDS.filter((word) => !usedAnswers.includes(word));
  const pool = fresh.length > 0 ? fresh : WORDS;
  const answer = pickOne(rng, pool);
  const rackLetters = answer.split('');
  while (rackLetters.length < RACK_SIZE) {
    rackLetters.push(FILLER_LETTERS[randomInt(rng, FILLER_LETTERS.length)]);
  }
  return {
    answer,
    targetWeight: wordWeight(answer),
    targetLength: answer.length,
    rack: shuffle(rng, rackLetters),
    seed,
  };
}

/**
 * Score for forging a word in a round.
 * @param {string} word - the forged word.
 * @param {number} secondsLeft - seconds left on the round clock.
 * @param {number} streak - consecutive rounds forged before this one.
 * @returns {number} points earned.
 */
export function scoreForForge(word, secondsLeft, streak) {
  const base = 100;
  const lengthBonus = Math.max(0, word.length - 3) * 10;
  const timeBonus = Math.max(0, secondsLeft);
  const streakBonus = streak * 15;
  return base + lengthBonus + timeBonus + streakBonus;
}
