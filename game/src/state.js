// state.js — the state of one FORGE game.
//
// One job: hold the game's screens, rounds, score and streak, and answer
// what happens when the player forges, skips, or runs out of time.
// This file knows nothing about the DOM; render.js draws what it holds.

import { ROUND_SECONDS, dealRound, scoreForForge } from './forge.js';
import { isRealWord, wordWeight } from './wordlist.js';

/** Rounds in one game. */
export const TOTAL_ROUNDS = 6;

/** Points lost for one failed forge. */
export const MISS_PENALTY = 10;

/** Screens the game can show. */
export const SCREENS = {
  HOW_TO: 'howto',
  PLAY: 'play',
  ROUND_END: 'round-end',
  GAME_OVER: 'game-over',
};

/** A fresh game state, waiting on the how-to screen. */
export function newGameState() {
  return {
    screen: SCREENS.HOW_TO,
    roundNumber: 0,
    totalRounds: TOTAL_ROUNDS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    forgedWords: [],
    round: null, // the dealt round (see forge.js), or null before round 1
    picked: [], // rack indexes picked so far, in order
    secondsLeft: ROUND_SECONDS,
    feedback: null, // { kind: 'light'|'heavy'|'not-word'|'forged'|'timeout'|'skipped', ... }
    lastForge: null, // { word, weight, points } of the last successful forge
    usedAnswers: [],
    gameSeed: Math.floor(Math.random() * 1000000),
  };
}

/** The word the player has picked so far, from the rack. */
export function pickedWord(state) {
  if (!state.round) return '';
  return state.picked.map((index) => state.round.rack[index]).join('');
}

/** The weight of the word picked so far. */
export function pickedWeight(state) {
  return wordWeight(pickedWord(state));
}

/** Start round `roundNumber` (1-based) with a fresh deal. */
export function startRound(state, roundNumber) {
  const seed = state.gameSeed + roundNumber * 7919;
  state.roundNumber = roundNumber;
  state.round = dealRound(seed, state.usedAnswers);
  state.picked = [];
  state.secondsLeft = ROUND_SECONDS;
  state.feedback = null;
  state.lastForge = null;
  state.screen = SCREENS.PLAY;
}

/** Begin a new game from the how-to screen. */
export function startGame(state) {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.forgedWords = [];
  state.usedAnswers = [];
  state.gameSeed = Math.floor(Math.random() * 1000000);
  startRound(state, 1);
}

/** Pick (or unpick) one rack tile by its index. */
export function toggleTile(state, index) {
  if (state.screen !== SCREENS.PLAY || !state.round) return;
  const at = state.picked.indexOf(index);
  if (at >= 0) state.picked.splice(at, 1);
  else if (state.picked.length < state.round.targetLength + 2) state.picked.push(index);
  state.feedback = null;
}

/** Clear the current pick. */
export function clearPick(state) {
  state.picked = [];
  state.feedback = null;
}

/**
 * Try to forge the picked word.
 * @returns {'forged'|'light'|'heavy'|'not-word'|'too-short'} what happened.
 */
export function tryForge(state) {
  if (state.screen !== SCREENS.PLAY || !state.round) return 'too-short';
  const word = pickedWord(state);
  const weight = wordWeight(word);
  const target = state.round.targetWeight;
  if (word.length < 3) {
    state.feedback = { kind: 'too-short', word, weight };
    return 'too-short';
  }
  if (weight < target) {
    state.feedback = { kind: 'light', word, weight, diff: target - weight };
    state.score = Math.max(0, state.score - MISS_PENALTY);
    return 'light';
  }
  if (weight > target) {
    state.feedback = { kind: 'heavy', word, weight, diff: weight - target };
    state.score = Math.max(0, state.score - MISS_PENALTY);
    return 'heavy';
  }
  if (!isRealWord(word)) {
    state.feedback = { kind: 'not-word', word, weight };
    state.score = Math.max(0, state.score - MISS_PENALTY);
    return 'not-word';
  }
  const points = scoreForForge(word, state.secondsLeft, state.streak);
  state.score += points;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.forgedWords.push(word);
  state.usedAnswers.push(state.round.answer);
  state.lastForge = { word, weight, points };
  state.feedback = { kind: 'forged', word, weight, points };
  state.screen = SCREENS.ROUND_END;
  return 'forged';
}

/** Give up on this round: no points, streak resets. */
export function skipRound(state) {
  if (state.screen !== SCREENS.PLAY || !state.round) return;
  state.usedAnswers.push(state.round.answer);
  state.streak = 0;
  state.lastForge = null;
  state.feedback = { kind: 'skipped', word: state.round.answer, weight: state.round.targetWeight };
  state.screen = SCREENS.ROUND_END;
}

/** One second of the round clock has passed. */
export function tickClock(state) {
  if (state.screen !== SCREENS.PLAY || !state.round) return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.usedAnswers.push(state.round.answer);
    state.streak = 0;
    state.lastForge = null;
    state.feedback = { kind: 'timeout', word: state.round.answer, weight: state.round.targetWeight };
    state.screen = SCREENS.ROUND_END;
  }
}

/** Move on after a round ends: next round, or the game-over screen. */
export function advanceAfterRound(state) {
  if (state.screen !== SCREENS.ROUND_END) return;
  if (state.roundNumber >= state.totalRounds) {
    state.screen = SCREENS.GAME_OVER;
    state.round = null;
    return;
  }
  startRound(state, state.roundNumber + 1);
}
