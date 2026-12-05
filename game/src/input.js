// input.js — mouse and keyboard controls for FORGE.
//
// One job: turn clicks and key presses into game actions (start, pick a
// tile, forge, clear, skip, next round, play again), then ask render to
// redraw. It never owns the rules; state.js does.

import { SCREENS, advanceAfterRound, clearPick, startGame, startRound, skipRound, toggleTile, tryForge } from './state.js';

/**
 * Wire up the controls. `redraw` is called after every action.
 * @param {object} state - the game state.
 * @param {() => void} redraw - redraws the page from the state.
 */
export function bindInput(state, redraw) {
  document.getElementById('screen').addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (tile) {
      toggleTile(state, Number(tile.dataset.tile));
      redraw();
      return;
    }
    const action = event.target.closest('[data-action]');
    if (action) doAction(state, action.dataset.action, redraw);
  });

  document.addEventListener('keydown', (event) => {
    if (state.screen === SCREENS.PLAY) {
      const key = event.key.toUpperCase();
      if (key === 'ENTER') {
        tryForge(state);
        redraw();
        return;
      }
      if (key === 'BACKSPACE') {
        state.picked.pop();
        state.feedback = null;
        redraw();
        return;
      }
      if (key === 'C') {
        clearPick(state);
        redraw();
        return;
      }
      if (/^[A-Z]$/.test(key) && state.round) {
        // Pick the first unused rack tile holding this letter.
        const index = state.round.rack.findIndex((letter, i) => letter === key && !state.picked.includes(i));
        if (index >= 0) {
          toggleTile(state, index);
          redraw();
        }
      }
    } else if (event.key === 'Enter') {
      const button = document.querySelector('[data-action]');
      if (button) doAction(state, button.dataset.action, redraw);
    }
  });
}

/** Run one named button action. */
function doAction(state, action, redraw) {
  if (action === 'start') startGame(state);
  else if (action === 'forge') tryForge(state);
  else if (action === 'clear') clearPick(state);
  else if (action === 'skip') skipRound(state);
  else if (action === 'next') advanceAfterRound(state);
  else if (action === 'again') {
    state.screen = SCREENS.HOW_TO;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.forgedWords = [];
    state.usedAnswers = [];
    state.round = null;
    state.roundNumber = 0;
  }
  redraw();
}
