// render.js — everything the player sees: the boat, the boxes, the panels.
// One job: turn state into DOM. It never changes the rules.

import { CROPS, CROP_ORDER, VILLAGES, SEASON_DAYS, FEATURED_BY_WEEK, SOIL_MAX } from './config.js';
import { featuredCrop, weekOf, score, gradeText } from './state.js';

// Four looks per plant: seed, sprout, growing, ready. The shape is the same
// stem-and-leaves; only the fruit changes, so a crop stays recognisable
// from a sprout to the day you pick it.
function plantSVG(cropId, stage, maxStage) {
  const crop = CROPS[cropId];
  const ratio = maxStage === 0 ? 1 : stage / maxStage;
  const leaf = crop.color;
  if (ratio <= 0) {
    return `<svg viewBox="0 0 60 60" class="plant"><ellipse cx="30" cy="48" rx="7" ry="3" fill="#5b4632"/><circle cx="27" cy="45" r="2.4" fill="#d9c39a"/><circle cx="33" cy="46" r="2.4" fill="#cbb287"/></svg>`;
  }
  const h = ratio < 0.5 ? 16 : ratio < 1 ? 30 : 40;
  const y = 52 - h;
  let fruit = '';
  if (ratio >= 1) {
    if (crop.fruit === 'root') fruit = `<circle cx="30" cy="46" r="7" fill="${leaf}"/><path d="M30 52 q-2 6 1 8" stroke="#fff" stroke-width="1.4" fill="none"/>`;
    else if (crop.fruit === 'head') fruit = `<circle cx="30" cy="${y + 8}" r="10" fill="${leaf}"/><circle cx="24" cy="${y + 6}" r="5" fill="${leaf}"/><circle cx="36" cy="${y + 6}" r="5" fill="${leaf}"/>`;
    else if (crop.fruit === 'pods') fruit = `<rect x="22" y="${y + 4}" width="5" height="14" rx="2.5" fill="#3f7d33" transform="rotate(-14 24 ${y + 10})"/><rect x="33" y="${y + 4}" width="5" height="14" rx="2.5" fill="#3f7d33" transform="rotate(14 35 ${y + 10})"/>`;
    else if (crop.fruit === 'rounds') fruit = `<circle cx="24" cy="${y + 10}" r="5.5" fill="${leaf}"/><circle cx="36" cy="${y + 8}" r="5.5" fill="${leaf}"/><circle cx="30" cy="${y + 18}" r="5.5" fill="${leaf}"/>`;
    else if (crop.fruit === 'head-flower') fruit = `<circle cx="30" cy="${y + 4}" r="11" fill="#f2b705"/><circle cx="30" cy="${y + 4}" r="5.5" fill="#7a4a12"/><circle cx="30" cy="${y + 4}" r="2" fill="#3d2408"/>`;
    else if (crop.fruit === 'big') fruit = `<ellipse cx="30" cy="44" rx="12" ry="9" fill="${leaf}"/><path d="M30 36 q-3 -5 0 -8" stroke="#3f7d33" stroke-width="2" fill="none"/>`;
    else fruit = `<circle cx="26" cy="${y + 6}" r="3" fill="#a8e6a1"/><circle cx="34" cy="${y + 4}" r="3" fill="#a8e6a1"/><circle cx="30" cy="${y + 10}" r="3" fill="#c9f2c4"/>`;
  }
  const leaves = ratio < 0.5
    ? `<path d="M30 ${y + 8} q-8 -2 -9 -9 q8 -1 9 9z" fill="${leaf}"/><path d="M30 ${y + 8} q8 -2 9 -9 q-8 -1 -9 9z" fill="${leaf}"/>`
    : `<path d="M30 ${y + 12} q-11 -3 -12 -13 q11 -1 12 13z" fill="${leaf}"/><path d="M30 ${y + 12} q11 -3 12 -13 q-11 -1 -12 13z" fill="${leaf}"/>`;
  return `<svg viewBox="0 0 60 60" class="plant"><path d="M30 52 L30 ${y + 10}" stroke="#4a7c3a" stroke-width="2.6" stroke-linecap="round"/>${leaves}${fruit}</svg>`;
}

function soilDots(soil) {
  let s = '';
  for (let i = 0; i < SOIL_MAX; i++) s += `<span class="soil-dot ${i < soil ? 'full' : ''}" title="Kesuburan tanah"></span>`;
  return s;
}

export function renderAll(state, ui) {
  const $ = (id) => document.getElementById(id);

  // Top bar: the numbers that decide the day.
  $('day-label').textContent = `Hari ${Math.min(state.day, SEASON_DAYS)} / ${SEASON_DAYS}`;
  $('week-label').textContent = `Minggu ${weekOf(state)} — ${CROPS[featuredCrop(state)].name} lagi mahal (2×)`;
  $('coins-label').textContent = `${state.coins} koin`;
  $('actions-label').textContent = '☀'.repeat(state.actions) + '·'.repeat(Math.max(0, 6 - state.actions));
  $('actions-label').title = `${state.actions} aksi tersisa hari ini`;
  $('water-label').textContent = `💧 ${state.water} / 12`;
  $('weather-label').textContent = state.weatherToday === 'rain' ? '🌧 Hujan — tong keisi sendiri'
    : state.weatherToday === 'cloud' ? '☁ Mendung' : '☀ Cerah';
  $('village-label').textContent = `⚓ ${VILLAGES[state.village].name}`;
  $('score-label').textContent = `Skor ${score(state)}`;

  // The deck: ten boxes, each one showing its crop, its stage, its soil.
  const deck = $('deck');
  deck.innerHTML = '';
  state.boxes.forEach((box, i) => {
    const div = document.createElement('div');
    div.className = 'box' + (box.crop ? ' planted' : '') + (box.watered ? ' watered' : '')
      + (box.aphids ? ' aphids' : '') + (ui.selectedBox === i ? ' selected' : '');
    const crop = box.crop ? CROPS[box.crop] : null;
    const ready = crop && box.stage >= crop.days;
    div.innerHTML = `
      <div class="box-num">${i + 1}</div>
      <div class="box-plant">${box.crop ? plantSVG(box.crop, box.stage, crop.days) : '<span class="empty-soil">···</span>'}</div>
      <div class="box-info">${box.crop
        ? `${crop.short} ${ready ? '✓ SIAP' : `${box.stage}/${crop.days} hari`}${box.aphids ? ' 🐛 kutu!' : ''}`
        : box.soil <= 0 ? 'tanah capek — kompos dulu' : 'kosong'}</div>
      <div class="box-soil">${soilDots(box.soil)}</div>`;
    div.onclick = () => ui.onBox(i);
    deck.appendChild(div);
  });

  // Seed pouch: what Rosie carries, with grow time and price on each.
  const pouch = $('seed-pouch');
  pouch.innerHTML = '';
  CROP_ORDER.forEach((id) => {
    const c = CROPS[id];
    const b = document.createElement('button');
    b.className = 'seed' + (ui.tool === 'plant' && ui.seed === id ? ' active' : '');
    b.innerHTML = `<span class="seed-dot" style="background:${c.color}"></span>
      <span class="seed-name">${c.name}</span>
      <span class="seed-meta">${c.days} hari · benih ${c.seedCost} · jual ${c.sell}</span>
      <span class="seed-count">×${state.seeds[id]}</span>`;
    b.onclick = () => ui.onSeed(id);
    pouch.appendChild(b);
  });

  // Harvest basket: what is picked and waiting for a buyer.
  const basket = $('basket');
  basket.innerHTML = '';
  CROP_ORDER.forEach((id) => {
    if (state.basket[id] <= 0 && state.seeds[id] <= 0) return;
    const row = document.createElement('div');
    row.className = 'basket-row';
    row.innerHTML = `<span class="seed-dot" style="background:${CROPS[id].color}"></span>
      <span>${CROPS[id].name}</span><span class="basket-count">panen ×${state.basket[id]}</span>
      <button class="mini-btn" ${state.basket[id] <= 0 ? 'disabled' : ''} data-sell="${id}">Jual 1 · ${CROPS[id].sell}${featuredCrop(state) === id ? '×2' : ''}</button>`;
    basket.appendChild(row);
  });
  basket.querySelectorAll('[data-sell]').forEach((btn) => {
    btn.onclick = () => ui.onSell(btn.dataset.sell);
  });
  $('compost-label').textContent = `Kompos: ${state.compost} karung (bin: ${state.compostBin}/${2})`;

  // Village panel: this mooring's three orders and its reputation.
  const village = VILLAGES[state.village];
  $('village-name').textContent = village.name;
  $('village-blurb').textContent = village.blurb;
  $('village-rep').textContent = '★'.repeat(Math.min(5, state.reputation[state.village])) || 'belum kenal';
  const ordersEl = $('orders');
  ordersEl.innerHTML = '';
  state.orders[state.village].forEach((o) => {
    const have = state.basket[o.crop];
    const row = document.createElement('div');
    row.className = 'order' + (have >= o.qty ? ' fillable' : '');
    row.innerHTML = `<span class="seed-dot" style="background:${CROPS[o.crop].color}"></span>
      <span>${o.qty}× ${CROPS[o.crop].name}</span>
      <span class="order-price">${o.price * o.qty} koin</span>
      <span class="order-days">${o.daysLeft} hari lagi</span>
      <button class="mini-btn" ${have >= o.qty ? '' : 'disabled'} data-order="${o.id}">Antar</button>`;
    ordersEl.appendChild(row);
  });
  ordersEl.querySelectorAll('[data-order]').forEach((btn) => {
    btn.onclick = () => ui.onOrder(btn.dataset.order);
  });

  // Season calendar: 28 days, today marked, rain coming, featured crop named.
  const cal = $('calendar');
  cal.innerHTML = '';
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cell = document.createElement('div');
    const w = Math.floor((d - 1) / 7);
    cell.className = 'cal-day' + (d === state.day ? ' today' : '') + (d < state.day ? ' past' : '');
    let mark = '';
    if (d === state.day) mark = '◀';
    else if (d - state.day >= 0 && d - state.day < 3) mark = state.forecast[d - state.day] === 'rain' ? '🌧' : '';
    cell.innerHTML = `<span>${d}</span><span class="cal-mark">${mark}</span>`;
    cell.title = `Minggu ${w + 1}: ${CROPS[FEATURED_BY_WEEK[w]].name} 2×`;
    cal.appendChild(cell);
  }
  $('cal-note').textContent = `Minggu ${weekOf(state)}: ${CROPS[featuredCrop(state)].name} bayar 2× di semua pasar.`;

  // The log: what happened, in Rosie's words.
  $('log').innerHTML = state.log.map((t) => `<div class="log-line">${t}</div>`).join('');

  // Tool buttons and the end-day button.
  document.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.classList.toggle('active', ui.tool === btn.dataset.tool);
  });
  $('tool-hint').textContent = ui.tool === 'plant' ? `Tanam: ${CROPS[ui.seed].name} — klik kotak kosong.`
    : ui.tool === 'water' ? 'Siram: klik tanaman yang haus. Satu kotak, satu air.'
    : ui.tool === 'harvest' ? 'Panen: klik tanaman yang udah siap (✓ SIAP).'
    : ui.tool === 'compost' ? 'Kompos: klik kotak yang tanahnya capek.'
    : 'Semprot: klik tomat yang kena kutu daun.';
  $('end-day-btn').disabled = state.over;
  $('sail-row').innerHTML = '';
  VILLAGES.forEach((v, i) => {
    const b = document.createElement('button');
    b.className = 'sail-btn' + (i === state.village ? ' here' : '');
    b.textContent = i === state.village ? `⚓ ${v.name}` : v.name;
    b.disabled = i === state.village || state.over;
    b.onclick = () => ui.onSail(i);
    $('sail-row').appendChild(b);
  });

  // Rosie's can: full when the barrel has water, tipped when she just watered.
  const can = $('rosie-can');
  if (can) can.classList.toggle('empty', state.water <= 0);

  // End screen.
  const end = $('end-screen');
  if (state.over) {
    end.classList.remove('hidden');
    $('end-grade').textContent = gradeText(state);
    $('end-stats').textContent = `${state.ordersDone} pesanan diantar · ${state.harvestedTotal} panen dipetik · ${state.coins} koin · skor ${score(state)}`;
  } else {
    end.classList.add('hidden');
  }
}
