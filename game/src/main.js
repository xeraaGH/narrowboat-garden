// main.js — boot: build the state, wire the UI, render once.
// One job: start the game. Everything else lives in its own file.

import { newGame } from './state.js';
import { renderAll } from './render.js';
import { createUI } from './input.js';
import { sfx, toggleMute } from './audio.js';
import { applyShot, shotFromURL } from './shots.js';

const seedParam = new URLSearchParams(window.location.search).get('seed');
const seed = seedParam ? Number(seedParam) : 20261202;

let state = newGame(seed);
const shot = shotFromURL();
if (shot) applyShot(state, shot);

let ui;
function rerender() {
  renderAll(state, ui);
  document.body.classList.toggle('raining', state.weatherToday === 'rain');
}
ui = createUI(state, rerender, sfx);
rerender();

document.getElementById('mute-btn').addEventListener('click', (e) => {
  const muted = toggleMute();
  e.target.textContent = muted ? '🔇 Suara mati' : '🔊 Suara hidup';
});

// The game is fully playable from this state: nothing here fetches anything,
// and every file the page loads sits under game/.
