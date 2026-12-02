// state.js — the game state and every rule that moves it: planting, watering,
// growth overnight, orders, sailing, compost, ducks, aphids, rain.
// One job: rules. Rendering lives in render.js, input in input.js.

import {
  SEASON_DAYS, BOXES, ACTIONS_PER_DAY, BARREL_MAX, START_COINS,
  CROPS, CROP_ORDER, FEATURED_BY_WEEK, VILLAGES, SOIL_MAX, COMPOST_NEEDS,
  LOCK_TOLL_CROP, LOCK_TOLL_QTY,
} from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 20261202) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    actions: ACTIONS_PER_DAY,
    water: 8,
    village: 0,
    reputation: [0, 0, 0, 0, 0, 0],
    ordersDone: 0,
    harvestedTotal: 0,
    compost: 0,
    compostBin: 0,
    seeds: { cress: 6, radish: 4, lettuce: 3, beans: 2, tomato: 2, sunflower: 1, pumpkin: 1 },
    basket: { cress: 0, radish: 0, lettuce: 0, beans: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    boxes: Array.from({ length: BOXES }, () => ({
      crop: null, stage: 0, watered: false, soil: SOIL_MAX, dryDays: 0, aphids: false,
    })),
    orders: VILLAGES.map(() => []),
    forecast: [],
    weatherToday: 'sun',
    log: [],
    over: false,
    lockPaid: false,
  };
  // Three days of honest forecast, then the sky guesses.
  for (let i = 0; i < 3; i++) state.forecast.push(rng() < 0.3 ? 'rain' : (rng() < 0.5 ? 'cloud' : 'sun'));
  state.weatherToday = state.forecast[0];
  for (let v = 0; v < VILLAGES.length; v++) {
    for (let k = 0; k < 3; k++) state.orders[v].push(makeOrder(state, v, rng));
  }
  // Rosie starts with something already growing — day one shouldn't be empty dirt.
  plantAt(state, 0, 'cress', true); state.boxes[0].stage = 1;
  plantAt(state, 1, 'radish', true); state.boxes[1].stage = 1;
  plantAt(state, 2, 'lettuce', true);
  plantAt(state, 4, 'sunflower', true); state.boxes[4].stage = 2;
  say(state, 'Hari pertama di Willowford. Sepuluh kotak, satu kaleng air, dan kanal yang nungguin.');
  return state;
}

function makeOrder(state, villageIdx, rng) {
  const crop = CROP_ORDER[Math.floor(rng() * CROP_ORDER.length)];
  const qty = 2 + Math.floor(rng() * 3);
  const village = VILLAGES[villageIdx];
  const featured = FEATURED_BY_WEEK[Math.floor((state.day - 1) / 7)] === crop;
  let price = CROPS[crop].sell + (village.fav === crop ? 1 : 0) + (featured ? CROPS[crop].sell : 0);
  return {
    crop, qty, price,
    daysLeft: 3 + Math.floor(rng() * 4),
    village: villageIdx,
    id: `${villageIdx}-${crop}-${Math.floor(rng() * 1e6)}`,
  };
}

export function say(state, text) {
  state.log.unshift(text);
  if (state.log.length > 4) state.log.length = 4;
}

export function featuredCrop(state) {
  return FEATURED_BY_WEEK[Math.floor((state.day - 1) / 7)];
}

export function weekOf(state) {
  return Math.floor((state.day - 1) / 7) + 1;
}

export function canAffordAction(state, cost = 1) {
  return !state.over && state.actions >= cost;
}

export function spendAction(state, cost = 1) {
  state.actions -= cost;
}

export function plantAt(state, boxIdx, crop, free = false) {
  const box = state.boxes[boxIdx];
  if (!box || box.crop || box.soil <= 0) return false;
  if (!free) {
    if (state.seeds[crop] <= 0) return false;
    if (!canAffordAction(state)) return false;
    state.seeds[crop] -= 1;
    spendAction(state);
  }
  box.crop = crop; box.stage = 0; box.watered = false; box.dryDays = 0; box.aphids = false;
  if (!free) say(state, `${CROPS[crop].name} masuk kotak ${boxIdx + 1}. Tanahnya masih gembur, bagus.`);
  return true;
}

export function waterAt(state, boxIdx) {
  const box = state.boxes[boxIdx];
  if (!box || !box.crop || box.watered) return false;
  if (state.water <= 0) { say(state, 'Tongnya kosong. Gue harus nimba dari kanal atau nunggu hujan.'); return false; }
  if (!canAffordAction(state)) return false;
  state.water -= 1; box.watered = true; spendAction(state);
  say(state, `Kotak ${boxIdx + 1} disiram. ${CROPS[box.crop].name}-nya langsung tegak lagi.`);
  return true;
}

export function harvestAt(state, boxIdx) {
  const box = state.boxes[boxIdx];
  if (!box || !box.crop) return false;
  const crop = CROPS[box.crop];
  if (box.stage < crop.days) return false;
  if (!canAffordAction(state)) return false;
  state.basket[box.crop] += 1;
  state.harvestedTotal += 1;
  box.soil -= 1;
  box.crop = null; box.stage = 0; box.watered = false; box.dryDays = 0; box.aphids = false;
  spendAction(state);
  say(state, `Panen ${crop.name} dari kotak ${boxIdx + 1}. Tanahnya turun satu tingkat — nanti dikompos.`);
  return true;
}

export function dipCanal(state) {
  if (!canAffordAction(state)) return false;
  if (state.water >= BARREL_MAX) { say(state, 'Tong udah penuh. Nimbo lagi cuma buang-buang waktu.'); return false; }
  const gained = Math.min(4, BARREL_MAX - state.water);
  state.water += gained; spendAction(state);
  say(state, `Nimba dari kanal, tong nambah ${gained}. Air kanal dingin, tapi gratis.`);
  return true;
}

export function buySeed(state, crop) {
  if (state.coins < CROPS[crop].seedCost) { say(state, `Koin gue kurang buat benih ${CROPS[crop].name}.`); return false; }
  state.coins -= CROPS[crop].seedCost;
  state.seeds[crop] += 1;
  say(state, `Beli benih ${CROPS[crop].name} di pasar ${VILLAGES[state.village].name}.`);
  return true;
}

export function sellCrop(state, crop, qty = 1) {
  if (state.basket[crop] < qty) return false;
  const featured = featuredCrop(state) === crop;
  const village = VILLAGES[state.village];
  let price = CROPS[crop].sell + (village.fav === crop ? 1 : 0) + (featured ? CROPS[crop].sell : 0);
  state.basket[crop] -= qty;
  state.coins += price * qty;
  say(state, `Jual ${qty} ${CROPS[crop].name} di ${village.name}: +${price * qty} koin${featured ? ' — minggu ini lagi mahal-mahalnya' : ''}.`);
  return true;
}

export function fillOrder(state, orderId) {
  const list = state.orders[state.village];
  const order = list.find((o) => o.id === orderId);
  if (!order) return false;
  if (state.basket[order.crop] < order.qty) {
    say(state, `Kurang ${order.crop === 'cress' ? 'selada air' : CROPS[order.crop].name} buat pesanan itu. Panen dulu.`);
    return false;
  }
  state.basket[order.crop] -= order.qty;
  state.coins += order.price * order.qty;
  state.ordersDone += 1;
  state.reputation[state.village] += 1;
  const idx = list.indexOf(order);
  list.splice(idx, 1);
  list.push(makeOrder(state, state.village, mulberry32(state.seed + state.day * 31 + state.ordersDone * 7)));
  say(state, `Pesanan ${order.qty} ${CROPS[order.crop].name} beres — ${order.price * order.qty} koin, plus nama gue naik di ${VILLAGES[state.village].name}.`);
  return true;
}

export function makeCompost(state) {
  if (!canAffordAction(state)) return false;
  // Count first, take second: a half batch must not eat the one crop we have.
  const have = CROP_ORDER.reduce((n, c) => n + state.basket[c], 0);
  if (have < COMPOST_NEEDS) {
    say(state, have === 0
      ? 'Keranjang panen kosong — nggak ada yang bisa dikompos.'
      : 'Kompos butuh dua hasil panen. Gue baru punya satu.');
    return false;
  }
  const cheapest = CROP_ORDER.filter((c) => state.basket[c] > 0)
    .sort((a, b) => CROPS[a].sell - CROPS[b].sell);
  let used = 0;
  for (const crop of cheapest) {
    while (state.basket[crop] > 0 && used < COMPOST_NEEDS) { state.basket[crop] -= 1; used += 1; }
    if (used >= COMPOST_NEEDS) break;
  }
  state.compost += 1; spendAction(state);
  say(state, 'Kompos jadi satu karung. Bau, tapi tanah suka banget.');
  return true;
}

export function applyCompost(state, boxIdx) {
  const box = state.boxes[boxIdx];
  if (!box || state.compost <= 0) return false;
  if (box.soil >= SOIL_MAX) { say(state, `Kotak ${boxIdx + 1} tanahnya masih subur. Sayang komposnya.`); return false; }
  if (!canAffordAction(state)) return false;
  state.compost -= 1; box.soil += 1; spendAction(state);
  say(state, `Kompos masuk kotak ${boxIdx + 1}. Tanahnya naik ke ${box.soil}.`);
  return true;
}

export function sprayAphids(state, boxIdx) {
  const box = state.boxes[boxIdx];
  if (!box || !box.aphids) return false;
  if (state.water <= 0 || !canAffordAction(state)) return false;
  state.water -= 1; box.aphids = false; spendAction(state);
  say(state, `Semprot air sabun ke kotak ${boxIdx + 1}. Kutu daunnya kabur ke kanal.`);
  return true;
}

export function sailTo(state, villageIdx) {
  if (villageIdx === state.village) return false;
  if (!canAffordAction(state, 2)) { say(state, 'Berlayar butuh dua aksi. Hari ini udah kesorean.'); return false; }
  spendAction(state, 2);
  const from = VILLAGES[state.village].name;
  state.village = villageIdx;
  // The lock between villages sometimes wants paying in tomatoes.
  if (villageIdx > 0 && !state.lockPaid && state.basket[LOCK_TOLL_CROP] >= LOCK_TOLL_QTY && state.day > 3) {
    state.basket[LOCK_TOLL_CROP] -= LOCK_TOLL_QTY;
    state.lockPaid = true;
    say(state, `Penjaga pintu air minta ${LOCK_TOLL_QTY} tomat buat buka pintu. Mahal, tapi pintunya kebuka.`);
  }
  say(state, `Berlayar dari ${from} ke ${VILLAGES[villageIdx].name}. Perahu jalan pelan, kebun ikut jalan.`);
  return true;
}

export function endDay(state, rng = mulberry32(state.seed + state.day * 97)) {
  if (state.over) return;
  const tonight = [];
  // Bees: a sunflower hurries every box beside it by one extra stage.
  const beeBoost = new Set();
  state.boxes.forEach((box, i) => {
    if (box.crop === 'sunflower' && box.stage >= 2) {
      if (i > 0) beeBoost.add(i - 1);
      if (i < BOXES - 1) beeBoost.add(i + 1);
    }
  });
  state.boxes.forEach((box, i) => {
    if (!box.crop) return;
    const crop = CROPS[box.crop];
    if (box.aphids) {
      box.stage = Math.max(0, box.stage - 1);
      tonight.push(`Kutu daun makan ${crop.name} di kotak ${i + 1}.`);
      return;
    }
    if (box.watered || state.weatherToday === 'rain') {
      box.stage = Math.min(crop.days, box.stage + 1 + (beeBoost.has(i) ? 1 : 0));
      box.dryDays = 0;
    } else {
      box.dryDays += 1;
      if (box.dryDays >= 2) {
        box.stage = Math.max(0, box.stage - 1);
        box.dryDays = 0;
        tonight.push(`${crop.name} di kotak ${i + 1} layu — dua hari nggak disiram.`);
      }
    }
    box.watered = false;
  });
  // Ducks: a seedling near the reeds sometimes disappears overnight.
  if (rng() < 0.22) {
    const seedlings = state.boxes.map((b, i) => (b.crop && b.stage <= 1 ? i : -1)).filter((i) => i >= 0);
    if (seedlings.length) {
      const i = seedlings[Math.floor(rng() * seedlings.length)];
      const name = CROPS[state.boxes[i].crop].name;
      state.boxes[i].crop = null; state.boxes[i].stage = 0;
      tonight.push(`Bebek nyomot ${name} muda di kotak ${i + 1} semalam. Besok gue pasang jaring.`);
    }
  }
  // Aphids find the tomatoes.
  if (rng() < 0.25) {
    const tomatoes = state.boxes.map((b, i) => (b.crop === 'tomato' && !b.aphids ? i : -1)).filter((i) => i >= 0);
    if (tomatoes.length) {
      const i = tomatoes[Math.floor(rng() * tomatoes.length)];
      state.boxes[i].aphids = true;
      tonight.push(`Kutu daun nempel di tomat kotak ${i + 1}. Semprot air sabun sebelum makin parah.`);
    }
  }
  // Orders age; a missed one is replaced by a fresh ask.
  state.orders.forEach((list, v) => {
    for (let k = list.length - 1; k >= 0; k--) {
      list[k].daysLeft -= 1;
      if (list[k].daysLeft <= 0) {
        tonight.push(`Pesanan ${CROPS[list[k].crop].name} di ${VILLAGES[v].name} kedaluwarsa.`);
        list.splice(k, 1);
        list.push(makeOrder(state, v, mulberry32(state.seed + state.day * 13 + v * 5 + k)));
      }
    }
  });
  state.day += 1;
  state.actions = ACTIONS_PER_DAY;
  state.forecast.shift();
  const r = rng();
  state.forecast.push(r < 0.3 ? 'rain' : (r < 0.5 ? 'cloud' : 'sun'));
  state.weatherToday = state.forecast[0];
  if (state.weatherToday === 'rain') {
    state.water = Math.min(BARREL_MAX, state.water + 6);
    tonight.push('Hujan semalam — tong di atap keisi 6 unit sendiri.');
  }
  tonight.forEach((t) => say(state, t));
  if (state.day > SEASON_DAYS) {
    state.over = true;
    say(state, `Musim selesai. ${state.ordersDone} pesanan beres, ${state.harvestedTotal} panen, ${state.coins} koin di kantong.`);
  } else {
    say(state, `Hari ${state.day} dari ${SEASON_DAYS}. ${state.weatherToday === 'rain' ? 'Hujan — tong keisi sendiri.' : state.weatherToday === 'cloud' ? 'Mendung. Adem buat nanam.' : 'Cerah. Jangan lupa nyiram.'}`);
  }
}

export function score(state) {
  return state.coins + state.ordersDone * 10 + state.reputation.reduce((a, b) => a + b, 0) * 5;
}

export function gradeText(state) {
  const s = score(state);
  if (s >= 220) return 'Legenda Kanal — perahu gue, kebun gue, enam desa kenal nama gue.';
  if (s >= 160) return 'Tukang Kebun Kanal — pasar tiap desa nungguin panen gue.';
  if (s >= 110) return 'Penanam yang Bisa Diandalkan — musim depan gue tanam lebih berani.';
  return 'Pemula di Atas Air — musim depan, siramnya jangan bolong-bolong.';
}
