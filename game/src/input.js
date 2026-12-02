// input.js — mouse and keyboard: tools, seeds, boxes, sailing, end of day.
// One job: translate a click or a key into one state call, then re-render.

import { CROPS, CROP_ORDER, VILLAGES } from './config.js';
import * as S from './state.js';

export function createUI(state, rerender, sfx) {
  const ui = {
    tool: 'plant',
    seed: 'radish',
    selectedBox: -1,
  };

  function after(fnName, ok) {
    if (ok) sfx(fnName);
    rerender();
  }

  ui.onBox = (i) => {
    const box = state.boxes[i];
    ui.selectedBox = i;
    if (ui.tool === 'plant') {
      if (!box.crop) after('plant', S.plantAt(state, i, ui.seed));
      else S.say(state, `Kotak ${i + 1} udah ada ${CROPS[box.crop].name}. Siram atau tunggu panen.`);
    } else if (ui.tool === 'water') {
      after('water', S.waterAt(state, i));
    } else if (ui.tool === 'harvest') {
      after('harvest', S.harvestAt(state, i));
    } else if (ui.tool === 'compost') {
      after('compost', S.applyCompost(state, i));
    } else if (ui.tool === 'spray') {
      after('spray', S.sprayAphids(state, i));
    }
    rerender();
  };

  ui.onSeed = (id) => {
    ui.seed = id; ui.tool = 'plant';
    if (state.seeds[id] <= 0) S.say(state, `Benih ${CROPS[id].name} habis. Beli di pasar desa — klik nama tanamannya di kantong benih.`);
    rerender();
  };

  ui.onSell = (id) => { after('coins', S.sellCrop(state, id, 1)); };
  ui.onOrder = (id) => { after('coins', S.fillOrder(state, id)); };
  ui.onSail = (i) => { after('sail', S.sailTo(state, i)); };

  ui.onTool = (tool) => { ui.tool = tool; rerender(); };
  ui.onDip = () => { after('water', S.dipCanal(state)); };
  ui.onCompost = () => { after('compost', S.makeCompost(state)); };
  ui.onBuySeed = (id) => { after('coins', S.buySeed(state, id)); };
  ui.onEndDay = () => {
    if (state.over) return;
    S.endDay(state);
    sfx('night');
    rerender();
  };

  document.addEventListener('keydown', (e) => {
    if (state.over) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '7') ui.onSeed(CROP_ORDER[Number(k) - 1]);
    else if (k === 'w') ui.onTool('water');
    else if (k === 'h') ui.onTool('harvest');
    else if (k === 'c') ui.onTool('compost');
    else if (k === ' ') { e.preventDefault(); ui.onEndDay(); }
  });

  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', () => ui.onTool(btn.dataset.tool));
  });
  document.getElementById('dip-btn').addEventListener('click', ui.onDip);
  document.getElementById('compost-btn').addEventListener('click', ui.onCompost);
  document.getElementById('end-day-btn').addEventListener('click', ui.onEndDay);
  document.getElementById('buy-seed-btn').addEventListener('click', () => ui.onBuySeed(ui.seed));
  document.querySelectorAll('[data-sail]').forEach(() => {});
  return ui;
}
