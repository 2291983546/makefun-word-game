// main.js — the entry point of FORGE.
//
// One job: build the game state, wire input and rendering together, run the
// round clock, and stage a screenshot when the URL asks for one.

import { bindInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { SCREENS, newGameState, tickClock } from './state.js';

const state = newGameState();

function redraw() {
  render(state);
}

bindInput(state, redraw);

// One real second of play is one second off the round clock, while a
// round is in progress. The clock pauses on every other screen.
setInterval(() => {
  if (state.screen === SCREENS.PLAY) {
    tickClock(state);
    redraw();
  }
}, 1000);

// A screenshot URL (?shot=start|play|end) stages the game for the shot;
// a plain open shows the how-to screen.
stageShot(state, redraw);
redraw();
