// shots.js — the four screenshots, set up as real game states: cover, market,
// rain, season. One job: put the state where the camera wants it.
// Each preset is a day in a real playthrough, not a mock — the boxes grow by
// the same rules, and every number on screen comes from the state.

import { CROPS, CROP_ORDER } from './config.js';
import { newGame, plantAt, endDay, say } from './state.js';

function fillBoxes(state, plan) {
  // Start from empty dirt: the new game already sprouts four boxes, and a
  // preset that lands on an occupied box would silently keep the old crop.
  state.boxes.forEach((b) => {
    b.crop = null; b.stage = 0; b.watered = false; b.dryDays = 0; b.aphids = false;
  });
  plan.forEach(([i, crop, stage]) => {
    plantAt(state, i, crop, true);
    state.boxes[i].stage = stage;
    state.boxes[i].watered = stage > 0 && stage < CROPS[crop].days;
  });
}

function stockUp(state, coins, seeds, basket) {
  state.coins = coins;
  Object.assign(state.seeds, seeds);
  Object.assign(state.basket, basket);
}

export function applyShot(state, shot) {
  if (shot === 'cover') {
    // Day 9: the deck is full of mixed stages, the can is in hand, the
    // basket already holds a little of everything.
    state.day = 9;
    fillBoxes(state, [
      [0, 'cress', 1], [1, 'radish', 2], [2, 'lettuce', 2], [3, 'beans', 2],
      [4, 'tomato', 3], [5, 'sunflower', 4], [6, 'pumpkin', 3], [7, 'radish', 1],
      [8, 'lettuce', 3], [9, 'beans', 4],
    ]);
    stockUp(state, 47,
      { cress: 4, radish: 3, lettuce: 2, beans: 3, tomato: 2, sunflower: 1, pumpkin: 1 },
      { cress: 2, radish: 3, lettuce: 1, beans: 0, tomato: 2, sunflower: 0, pumpkin: 0 });
    state.water = 9;
    state.weatherToday = 'sun';
    state.forecast = ['sun', 'rain', 'cloud'];
    state.ordersDone = 4;
    say(state, 'Hari 9. Labu di kotak 7 udah segede bola — minggu ini labu lagi mahal.');
  } else if (shot === 'market') {
    // Day 14, moored at Millbridge: three orders on the board, one fillable.
    state.day = 14;
    state.village = 2;
    fillBoxes(state, [
      [0, 'beans', 4], [1, 'beans', 3], [2, 'tomato', 5], [3, 'lettuce', 2],
      [4, 'sunflower', 5], [5, 'pumpkin', 4], [6, 'radish', 2], [8, 'cress', 1],
    ]);
    stockUp(state, 86,
      { cress: 2, radish: 2, lettuce: 1, beans: 2, tomato: 1, sunflower: 0, pumpkin: 1 },
      { cress: 1, radish: 2, lettuce: 3, beans: 4, tomato: 1, sunflower: 1, pumpkin: 0 });
    state.orders[2] = [
      { crop: 'beans', qty: 3, price: 18, daysLeft: 2, village: 2, id: 'shot-m1' },
      { crop: 'lettuce', qty: 2, price: 13, daysLeft: 4, village: 2, id: 'shot-m2' },
      { crop: 'pumpkin', qty: 1, price: 36, daysLeft: 5, village: 2, id: 'shot-m3' },
    ];
    state.reputation[2] = 3;
    state.water = 7;
    state.ordersDone = 8;
    say(state, 'Millbridge. Tiga pesanan di papan — buncisnya udah cukup, anterin sekarang.');
  } else if (shot === 'rain') {
    // Day 17, rain: the barrel fills itself, the deck is wet, ducks on the cut.
    state.day = 17;
    state.weatherToday = 'rain';
    state.forecast = ['rain', 'rain', 'cloud'];
    fillBoxes(state, [
      [0, 'lettuce', 3], [1, 'tomato', 4], [2, 'beans', 3], [3, 'pumpkin', 5],
      [4, 'sunflower', 6], [5, 'radish', 2], [6, 'cress', 1], [7, 'tomato', 2],
      [8, 'beans', 4], [9, 'lettuce', 1],
    ]);
    state.boxes.forEach((b) => { b.watered = true; });
    stockUp(state, 104,
      { cress: 3, radish: 2, lettuce: 2, beans: 1, tomato: 2, sunflower: 1, pumpkin: 0 },
      { cress: 0, radish: 1, lettuce: 2, beans: 2, tomato: 3, sunflower: 1, pumpkin: 1 });
    state.water = 12;
    state.ordersDone = 11;
    say(state, 'Hujan deras. Tong keisi penuh sendiri — hari ini gue nggak usah nimba.');
  } else if (shot === 'season') {
    // Day 26: the last week, pumpkins ready, the calendar nearly done.
    state.day = 26;
    state.village = 5;
    fillBoxes(state, [
      [0, 'pumpkin', 7], [1, 'pumpkin', 7], [2, 'tomato', 5], [3, 'beans', 4],
      [4, 'sunflower', 6], [5, 'pumpkin', 6], [6, 'lettuce', 3], [7, 'radish', 2],
      [8, 'tomato', 5], [9, 'beans', 4],
    ]);
    stockUp(state, 168,
      { cress: 1, radish: 1, lettuce: 0, beans: 1, tomato: 0, sunflower: 0, pumpkin: 0 },
      { cress: 0, radish: 2, lettuce: 1, beans: 3, tomato: 4, sunflower: 2, pumpkin: 3 });
    state.water = 5;
    state.weatherToday = 'sun';
    state.forecast = ['sun', 'cloud', 'sun'];
    state.ordersDone = 15;
    state.reputation = [2, 1, 3, 2, 1, 2];
    say(state, 'Hari 26 dari 28. Dua labu siap petik, kalender tinggal dua kotak lagi.');
  }
  return state;
}

export function shotFromURL() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot');
}

export { newGame };
