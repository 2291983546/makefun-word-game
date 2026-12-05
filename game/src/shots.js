// shots.js — staging the game for its screenshots.
//
// One job: read `?shot=start|play|end` (and an optional `&seed=N`) from the
// page URL and drive the game into that exact state, so a screenshot shows
// the how-to screen, a round in progress, or the end of a round.
// With no `shot` parameter the game starts normally on the how-to screen.

import { SCREENS, startRound, toggleTile, tryForge } from './state.js';

/**
 * Stage the game for a screenshot, if the URL asks for one.
 * @param {object} state - the game state.
 * @param {() => void} redraw - redraws the page from the state.
 * @returns {boolean} true when a shot was staged.
 */
export function stageShot(state, redraw) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') ?? '1');
  if (shot === 'start') {
    state.screen = SCREENS.HOW_TO;
  } else if (shot === 'play') {
    stagePlayShot(state, seed);
  } else if (shot === 'end') {
    stageEndShot(state, seed);
  } else {
    return false;
  }
  redraw();
  return true;
}

/** Mid-round: the answer word half-picked, the meter partway to the target. */
function stagePlayShot(state, seed) {
  state.gameSeed = seed;
  startRound(state, 1);
  state.secondsLeft = 41;
  const answer = state.round.answer;
  // Pick the first three letters of the answer, so the picked word and the
  // meter show real progress toward the target.
  const letters = answer.slice(0, 3).split('');
  for (const letter of letters) {
    const index = state.round.rack.findIndex((tile, i) => tile === letter && !state.picked.includes(i));
    if (index >= 0) toggleTile(state, index);
  }
  state.feedback = null;
}

/** End of a round: the answer forged, points awarded, result on screen. */
function stageEndShot(state, seed) {
  state.gameSeed = seed;
  startRound(state, 1);
  state.secondsLeft = 37;
  const answer = state.round.answer;
  // Pick every letter of the answer, in order, then forge it for real.
  for (const letter of answer.split('')) {
    const index = state.round.rack.findIndex((tile, i) => tile === letter && !state.picked.includes(i));
    if (index >= 0) toggleTile(state, index);
  }
  tryForge(state);
}
