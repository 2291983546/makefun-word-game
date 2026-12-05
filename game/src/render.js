// render.js — drawing FORGE on the page.
//
// One job: turn the game state into DOM. It never changes the state;
// input.js and state.js do that, then the game asks render to redraw.

import { ROUND_SECONDS } from './forge.js';
import { SCREENS, pickedWeight, pickedWord } from './state.js';
import { letterWeight } from './wordlist.js';

const screenEl = document.getElementById('screen');
const hudScore = document.getElementById('hudScore');
const hudStreak = document.getElementById('hudStreak');
const hudRound = document.getElementById('hudRound');
const statusEl = document.getElementById('status');

/** Redraw the HUD and the current screen from `state`. */
export function render(state) {
  hudScore.textContent = String(state.score);
  hudStreak.textContent = String(state.streak);
  hudRound.textContent = state.round ? `${state.roundNumber} / ${state.totalRounds}` : '–';
  if (state.screen === SCREENS.HOW_TO) renderHowTo(state);
  else if (state.screen === SCREENS.PLAY) renderPlay(state);
  else if (state.screen === SCREENS.ROUND_END) renderRoundEnd(state);
  else renderGameOver(state);
}

function announce(text) {
  statusEl.textContent = text;
}

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* ---------------- how-to screen ---------------- */

function renderHowTo(state) {
  screenEl.innerHTML = `
  <section class="panel" aria-label="How to play">
    <h2>How to play</h2>
    <p class="twist"><b>The twist:</b> every letter weighs its place in the
    alphabet — A is 1, B is 2, all the way to Z is 26. Forge a real word whose
    letters add up to <i>exactly</i> the target weight.</p>
    <h3>Letter weights</h3>
    <div class="weights" aria-label="Example letter weights">
      ${['A', 'E', 'J', 'M', 'R', 'T', 'Z'].map((l) => `<span><b>${l}</b> = ${letterWeight(l)}</span>`).join('')}
      <span>A = 1 … Z = 26</span>
    </div>
    <p class="dim">Example: C-A-T weighs 3 + 1 + 20 = <b>24</b>. D-O-G weighs 4 + 15 + 7 = <b>26</b>.</p>
    <h3>Rules</h3>
    <ol class="rules">
      <li>Each round shows a <b>target weight</b> and a word length. Your rack holds 10 letter tiles.</li>
      <li>Click tiles (or type letters) to build a word. The meter shows your word's weight live.</li>
      <li>Press <b>Forge it</b> when your weight hits the target <i>exactly</i> — and the word is real.</li>
      <li>Too light or too heavy costs 10 points. A word that is not in the wordbook costs 10 points.</li>
      <li>Each round lasts ${ROUND_SECONDS} seconds. ${state.totalRounds} rounds per game — streaks pay extra.</li>
    </ol>
    <h3>Controls</h3>
    <p>Mouse: click tiles to pick them, click again to put one back.
    Keyboard: type letters to pick them, <kbd>Backspace</kbd> to take the last one back,
    <kbd>Enter</kbd> to forge, <kbd>C</kbd> to clear.</p>
    <div class="actions"><button class="primary" data-action="start">Start forging</button></div>
  </section>`;
}

/* ---------------- play screen ---------------- */

function renderPlay(state) {
  const round = state.round;
  const word = pickedWord(state);
  const weight = pickedWeight(state);
  const target = round.targetWeight;
  const meterPct = Math.min(100, Math.round((weight / target) * 100));
  const meterClass = weight === 0 ? '' : weight === target ? 'exact' : weight > target ? 'over' : '';
  const clockPct = Math.round((state.secondsLeft / ROUND_SECONDS) * 100);
  const feedback = feedbackHtml(state.feedback);

  screenEl.innerHTML = `
  <section class="panel" aria-label="Round ${state.roundNumber}">
    <div id="target">
      <div class="label">FORGE A WORD WEIGHING EXACTLY</div>
      <div id="targetWeight">${target}</div>
      <div class="clue">${round.targetLength} letters &nbsp;·&nbsp; rack of ${round.rack.length} tiles &nbsp;·&nbsp; round ${state.roundNumber} of ${state.totalRounds}</div>
      <div id="clock"><div id="clockFill" class="${state.secondsLeft <= 10 ? 'low' : ''}" style="width:${clockPct}%"></div></div>
      <div id="clockLabel">${state.secondsLeft}s left</div>
    </div>
    <div id="pickedWord">${word ? esc(word) : '<span class="empty">pick letters from the rack</span>'}</div>
    <div id="meterWrap">
      <div id="meterFill" class="${meterClass}" style="width:${meterPct}%"></div>
      <div id="meterMark" style="left:calc(100% - 2px)"></div>
    </div>
    <div id="meterLabel"><span>your word: <b>${weight}</b></span><span>target: <b>${target}</b></span></div>
    <div id="rack">
      ${round.rack.map((letter, i) => `
        <button class="tile ${state.picked.includes(i) ? 'picked' : ''}" data-tile="${i}" aria-label="Tile ${letter}, weight ${letterWeight(letter)}">
          ${letter}<small>${letterWeight(letter)}</small>
        </button>`).join('')}
    </div>
    <div id="feedback" class="${state.feedback && state.feedback.kind === 'forged' ? 'good' : state.feedback ? 'bad' : ''}">${feedback}</div>
    <div class="actions" style="justify-content:center">
      <button class="primary" data-action="forge">Forge it</button>
      <button data-action="clear">Clear</button>
      <button data-action="skip">Give up this round</button>
    </div>
  </section>`;
  if (state.feedback) announce(feedback.replace(/<[^>]+>/g, ''));
}

function feedbackHtml(feedback) {
  if (!feedback) return '&nbsp;';
  switch (feedback.kind) {
    case 'too-short': return 'Too short — forge a word of at least 3 letters.';
    case 'light': return `Too light by ${feedback.diff} — add heavier letters. (−10)`;
    case 'heavy': return `Too heavy by ${feedback.diff} — swap in lighter letters. (−10)`;
    case 'not-word': return `“${esc(feedback.word)}” weighs exactly ${feedback.weight}, but it is not in the wordbook. (−10)`;
    case 'forged': return `Forged! +${feedback.points} points.`;
    default: return '&nbsp;';
  }
}

/* ---------------- round-end screen ---------------- */

function renderRoundEnd(state) {
  const fb = state.feedback;
  const forged = fb && fb.kind === 'forged';
  const last = state.roundNumber >= state.totalRounds;
  screenEl.innerHTML = `
  <section class="panel center" aria-label="Round ${state.roundNumber} result">
    <h2>${forged ? 'Word forged!' : 'Round over'}</h2>
    ${forged
      ? `<div class="big-word">${esc(fb.word)}</div>
         <p class="points">Weighs exactly <b>${fb.weight}</b> — <b>+${fb.points}</b> points</p>
         <p class="dim">Streak: ${state.streak} in a row</p>`
      : `<p>${fb && fb.kind === 'timeout' ? 'Time ran out.' : 'You gave up this round.'}</p>
         <div class="big-word">${esc(fb ? fb.word : '')}</div>
         <p class="dim">The answer weighed <b>${fb ? fb.weight : ''}</b>. Streak reset.</p>`}
    <p class="dim">Score: <b>${state.score}</b> &nbsp;·&nbsp; Round ${state.roundNumber} of ${state.totalRounds}</p>
    <div class="actions" style="justify-content:center">
      <button class="primary" data-action="next">${last ? 'See final score' : 'Next round'}</button>
    </div>
  </section>`;
  if (forged) announce(`Forged ${fb.word} for ${fb.points} points.`);
}

/* ---------------- game-over screen ---------------- */

function renderGameOver(state) {
  screenEl.innerHTML = `
  <section class="panel center" aria-label="Game over">
    <h2>Anvil cooled — game over</h2>
    <p class="points">Final score: <b>${state.score}</b></p>
    <p class="dim">Best streak: <b>${state.bestStreak}</b> &nbsp;·&nbsp; Words forged: <b>${state.forgedWords.length}</b> of ${state.totalRounds}</p>
    ${state.forgedWords.length > 0
      ? `<div class="word-list">${state.forgedWords.map((w) => `<span>${esc(w)}</span>`).join('')}</div>`
      : `<p class="dim">No words forged this time — the anvil is patient. Try again.</p>`}
    <div class="actions" style="justify-content:center">
      <button class="primary" data-action="again">Forge again</button>
    </div>
  </section>`;
  announce(`Game over. Final score ${state.score}.`);
}
