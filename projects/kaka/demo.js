const $ = id => document.getElementById(id);

const CROP_TH = [1, 3, 6];
const ANI_TH = [2, 5, 9];
const STAGE_CROP = ['种子', '发芽', '长大', '成熟'];
const STAGE_ANI = ['幼崽', '少年', '成年', '会产出'];

const PLOTS = {
  leaf:  { name: '绿叶菜地', x: 8,   y: 26,  sprite: 'leaf' },
  root:  { name: '根茎地',   x: 8,   y: 160, sprite: 'car' },
  melon: { name: '瓜茄地',   x: 8,   y: 294, sprite: 'tom' },
  grain: { name: '主食杂粮地', x: 186, y: 26, sprite: 'corn' },
};
const PENS = {
  fruit:   { name: '果园', unit: '果树' },
  chicken: { name: '鸡舍', unit: '小鸡' },
  cow:     { name: '牧场', unit: '小牛' },
  pig:     { name: '牧场', unit: '小猪' },
};

const MEALS = [
  { name: '番茄炒蛋', icon: 'i_tom',   dishes: [{ d: '番茄', c: 'melon' }, { d: '鸡蛋', c: 'chicken' }], kcal: 280 },
  { name: '清炒菠菜', icon: 'i_leaf',  dishes: [{ d: '菠菜', c: 'leaf' }], kcal: 120 },
  { name: '胡萝卜炖牛肉', icon: 'i_car', dishes: [{ d: '胡萝卜', c: 'root' }, { d: '牛肉', c: 'cow' }], kcal: 450 },
  { name: '生菜鸡腿饭', icon: 'i_drum', dishes: [{ d: '生菜', c: 'leaf' }, { d: '鸡腿', c: 'chicken' }, { d: '米饭', c: 'grain' }], kcal: 620 },
  { name: '玉米 + 牛奶', icon: 'i_corn', dishes: [{ d: '玉米', c: 'grain' }, { d: '牛奶', c: 'cow' }], kcal: 260 },
  { name: '水果拼盘', icon: 'i_fruit', dishes: [{ d: '葡萄', c: 'fruit' }, { d: '樱桃', c: 'fruit' }], kcal: 150 },
  { name: '红烧肉饭', icon: 'i_meat',  dishes: [{ d: '五花肉', c: 'pig' }, { d: '米饭', c: 'grain' }], kcal: 780 },
  { name: '油麦菜 + 土豆丝', icon: 'i_leaf', dishes: [{ d: '油麦菜', c: 'leaf' }, { d: '土豆', c: 'root' }], kcal: 300 },
  { name: '炸鸡 + 奶茶', icon: 'i_bread', dishes: [{ d: '炸鸡', c: 'other' }, { d: '奶茶', c: 'other' }], kcal: 1300, binge: true },
];

const SLOTS = ['早餐', '午餐', '晚餐', '加餐'];
const GEARS = {
  slow:  { name: '慢慢来', ticketDays: 3, ticketMax: 2 },
  steady:{ name: '稳步走', ticketDays: 5, ticketMax: 1 },
  rush:  { name: '冲一冲', ticketDays: 7, ticketMax: 1 },
};

const fresh = () => ({
  plots: { leaf: [], root: [], melon: [], grain: [] },
  seeds: [],
  pens: { fruit: 0, chicken: 0, cow: 0, pig: 0 },
  opened: {},
  used: {},
  slot: '午餐', gear: 'steady', streak: 0, tickets: 0, weekTickets: 0,
  kcal: 0, sleeping: false, barn: 0,
});
let S = JSON.parse(localStorage.getItem('kaka_demo') || 'null') || fresh();
const save = () => localStorage.setItem('kaka_demo', JSON.stringify(S));

function log(msg) { const p = document.createElement('p'); p.innerHTML = msg; $('log').prepend(p); }
function say(t) { $('say').textContent = t; }

function stageOf(v, th) { let s = 0; th.forEach((t, i) => { if (v >= t) s = i + 1; }); return s; }
function cropImg(sprite, st) { return `img/${sprite}${Math.min(st, 3)}.png`; }

function render() {
  const f = $('farm'); f.innerHTML = '';
  f.classList.toggle('sleep', S.sleeping);

  for (const [k, p] of Object.entries(PLOTS)) {
    if (!S.opened[k]) continue;
    const el = document.createElement('div'); el.className = 'plot';
    Object.assign(el.style, { left: p.x + 'px', top: p.y + 'px', width: '168px', height: '112px' });
    el.innerHTML = `<span class="lab">${p.name} · ${S.plots[k].length}/6</span>`;
    S.plots[k].forEach((c, i) => {
      const st = stageOf(c.g, CROP_TH);
      const cell = document.createElement('div'); cell.className = 'cell'; cell.id = `cell-${k}-${i}`;
      cell.style.left = (4 + (i % 3) * 54) + 'px'; cell.style.top = (2 + Math.floor(i / 3) * 52) + 'px';
      const sc = st === 0 ? 2 : 2.4;
      cell.innerHTML = `<img src="${cropImg(p.sprite, st)}" style="height:${[18, 28, 36, 44][st]}px" title="${c.d} · ${STAGE_CROP[st]}"><span class="bar"><i style="width:${Math.min(100, c.g / 6 * 100)}%"></i></span>`;
      el.appendChild(cell);
    });
    for (let i = S.plots[k].length; i < 6; i++) {
      const cell = document.createElement('div'); cell.className = 'cell';
      cell.style.left = (4 + (i % 3) * 54) + 'px'; cell.style.top = (2 + Math.floor(i / 3) * 52) + 'px';
      cell.innerHTML = '<span style="width:30px;height:4px;background:#6e3a43;margin-bottom:18px"></span>';
      el.appendChild(cell);
    }
    f.appendChild(el);
  }

  if (S.opened.fruit) {
    const st = stageOf(S.pens.fruit, CROP_TH);
    const lab = document.createElement('div'); lab.className = 'plot';
    Object.assign(lab.style, { left: '186px', top: '160px', width: '168px', height: '112px', background: '#4d8f45', boxShadow: 'inset 0 0 0 3px #63ab3f' });
    lab.innerHTML = `<span class="lab">果园 · ${STAGE_CROP[st]}</span>`;
    for (let i = 0; i < 3; i++) {
      const img = document.createElement('img'); img.className = 'ani'; img.id = 'tree-' + i;
      img.src = `img/fruit${Math.min(3, st)}.png`; img.style.height = [28, 40, 46, 50][st] + 'px';
      img.style.left = (6 + i * 54) + 'px'; img.style.top = (100 - [28, 40, 46, 50][st]) + 'px';
      lab.appendChild(img);
    }
    f.appendChild(lab);
  }

  const pond = document.createElement('div'); pond.className = 'pond';
  Object.assign(pond.style, { left: '196px', top: '312px', width: '150px', height: '74px' });
  f.appendChild(pond);

  if (S.opened.chicken) {
    const coop = document.createElement('img'); coop.className = 'ani'; coop.src = 'img/coop.png';
    Object.assign(coop.style, { left: '-6px', top: '418px', height: '112px' }); f.appendChild(coop);
    const st = stageOf(S.pens.chicken, ANI_TH);
    const ch = document.createElement('img'); ch.className = 'ani'; ch.id = 'ani-chicken';
    ch.src = 'img/chick1.png'; ch.title = '小鸡 · ' + STAGE_ANI[st];
    Object.assign(ch.style, { left: '104px', top: (512 - (30 + st * 9)) + 'px', height: (30 + st * 9) + 'px' });
    f.appendChild(ch);
    tag(f, 100, 520, '小鸡 · ' + STAGE_ANI[st]);
    if (st === 3) { const egg = document.createElement('img'); egg.className = 'ani'; egg.src = 'img/i_egg.png'; Object.assign(egg.style, { left: '150px', top: '494px', height: '18px' }); f.appendChild(egg); }
  }
  let px = 176;
  for (const a of ['cow', 'pig']) {
    if (!S.opened[a]) continue;
    const st = stageOf(S.pens[a], ANI_TH);
    const img = document.createElement('img'); img.className = 'ani'; img.id = 'ani-' + a;
    img.src = `img/${a}1.png`;
    const h = 34 + st * 8;
    Object.assign(img.style, { left: px + 'px', top: (512 - h) + 'px', height: h + 'px' });
    f.appendChild(img);
    tag(f, px, 520, PENS[a].unit + ' · ' + STAGE_ANI[st]);
    px += 88;
  }
  if (!Object.keys(S.opened).length) {
    const t = document.createElement('div');
    Object.assign(t.style, { position: 'absolute', inset: '0', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, textShadow: '2px 2px 0 #28353f', fontSize: '15px' });
    t.textContent = '一片空地，等你的第一顿饭'; f.appendChild(t);
  }

  $('streak').textContent = `连续 ${S.streak} 天 · 券 ${S.tickets}`;
  $('gearTag').textContent = GEARS[S.gear].name;
  $('kcal').style.display = S.gear === 'rush' ? 'block' : 'none';
  $('farm').style.transform = S.gear === 'rush' ? 'translateY(42px) scale(0.92)' : 'none';
  $('kcalNum').textContent = S.kcal;
  $('kcalBar').style.width = Math.min(100, S.kcal / 1600 * 100) + '%';

  $('slots').innerHTML = SLOTS.map(s => `<button class="chip ${s === S.slot ? 'on' : ''}" data-s="${s}">${s}</button>`).join('');
  $('gears').innerHTML = Object.entries(GEARS).map(([k, g]) => `<button class="chip ${k === S.gear ? 'on' : ''}" data-g="${k}">${g.name}</button>`).join('');
  save();
}
function tag(f, x, y, t) {
  const s = document.createElement('span'); s.textContent = t;
  Object.assign(s.style, { position: 'absolute', left: x + 'px', top: y + 'px', fontSize: '10px', color: '#fff', background: 'rgba(40,53,64,.75)', padding: '0 4px', whiteSpace: 'nowrap' });
  f.appendChild(s);
}
function spark(id, text) {
  const el = $(id); if (!el) return;
  el.querySelector('img')?.classList.add('grow'); el.classList.add('grow');
  const r = el.getBoundingClientRect(), fr = $('farm').getBoundingClientRect();
  const s = document.createElement('div'); s.className = 'spark'; s.textContent = text;
  s.style.left = (r.left - fr.left + 4) + 'px'; s.style.top = (r.top - fr.top - 6) + 'px';
  $('farm').appendChild(s); setTimeout(() => s.remove(), 1300);
}

function modal(html, buttons) {
  $('box').innerHTML = html + `<div class="row" style="justify-content:center;margin:0">${buttons.map((b, i) => `<button class="btn sm ${i ? 'ghost' : ''}" data-i="${i}">${b.t}</button>`).join('')}</div>`;
  $('modal').classList.add('show');
  return new Promise(res => {
    $('box').querySelectorAll('button[data-i]').forEach(btn => btn.onclick = () => { $('modal').classList.remove('show'); res(buttons[+btn.dataset.i].v); });
  });
}
const wait = ms => new Promise(r => setTimeout(r, ms));

let busy = false;
async function record(meal) {
  if (busy) return; busy = true;

  $('box').innerHTML = `<div class="loading"><img class="av" src="img/cat.png" alt=""><b>正在认这顿饭…</b><div class="dots"><i></i><i></i><i></i></div></div>`;
  $('modal').classList.add('show');
  await wait(1100);
  $('modal').classList.remove('show');

  const catName = { leaf: '绿叶菜', root: '根茎类', melon: '瓜茄类', grain: '主食杂粮', fruit: '水果', chicken: '蛋类 / 禽肉', cow: '奶类 / 畜肉', pig: '畜肉', other: '其他' };
  let html = `<h3>识别结果 · ${meal.name}</h3><ul>${meal.dishes.map(x => `<li>${x.d} <span style="float:right;color:#7a6250">${catName[x.c]}</span></li>`).join('')}</ul>`;
  if (S.gear === 'rush') html += `<p>分量：1 份 · 约 <b>${meal.kcal}</b> 千卡（粗略估计）</p>`;
  const ok = await modal(html, [{ t: '确认，去农场看看', v: true }, { t: '取消', v: false }]);
  if (!ok) { busy = false; return; }

  const wasAsleep = S.sleeping;
  if (S.sleeping) { S.sleeping = false; log('农场从休眠中醒来了，进度一点没少。'); }

  const changes = []; const sparks = [];
  for (const { d, c } of meal.dishes) {
    if (c === 'other') continue;
    const key = S.slot + ':' + c;
    if (S.used[key]) { changes.push(`${catName[c]}：这顿已经长过啦`); continue; }
    S.used[key] = true;
    if (PLOTS[c]) {
      if (!S.opened[c]) { S.opened[c] = true; changes.push(`开出了新地块：${PLOTS[c].name}`); }
      const arr = S.plots[c];
      if (!arr.find(x => x.d === d)) {
        if (arr.length < 6) { arr.push({ d, g: 0 }); changes.push(`新种下：${d}`); }
        else { S.seeds.push(d); changes.push(`${PLOTS[c].name}满了，${d} 放进种子袋`); }
      }
      arr.forEach((x, i) => { const before = stageOf(x.g, CROP_TH); x.g++; const after = stageOf(x.g, CROP_TH); sparks.push([`cell-${c}-${i}`, '+1']); if (after > before) changes.push(`${x.d}：${STAGE_CROP[before]} → ${STAGE_CROP[after]}`); });
      changes.push(`${PLOTS[c].name}长高了一点`);
    } else {
      if (!S.opened[c]) { S.opened[c] = true; changes.push(c === 'fruit' ? '种下了第一棵果树' : `${PENS[c].name}来了一只${PENS[c].unit}`); }
      const th = c === 'fruit' ? CROP_TH : ANI_TH; const names = c === 'fruit' ? STAGE_CROP : STAGE_ANI;
      const before = stageOf(S.pens[c], th); S.pens[c]++; const after = stageOf(S.pens[c], th);
      changes.push(`${PENS[c].unit}长大了一点` + (after > before ? `（${names[before]} → ${names[after]}）` : ''));
      sparks.push([c === 'fruit' ? 'tree-1' : 'ani-' + c, '+1']);
    }
  }
  S.kcal += meal.kcal;

  const firstToday = !S.todayDone; S.todayDone = true;
  render();
  sparks.forEach(([id, t], i) => setTimeout(() => spark(id, t), 120 + i * 60));

  if (meal.binge) {
    let ticketLine;
    if (S.tickets > 0) { S.tickets--; ticketLine = '已自动用掉 1 张放纵券'; }
    else ticketLine = '没有放纵券也没关系，照样算放纵日';
    log(`🍗 今天就当放假：${ticketLine}。`);
    await wait(500);
    await modal(`<img class="av" src="img/cat.png" alt=""><h3>今天就当放假吧！</h3><p>没关系，明天重新出发。<br>农场不休眠，连续天数不中断。</p><ul><li>${ticketLine}</li></ul>`, [{ t: '好，明天继续', v: 1 }]);
    render();
  } else if (changes.length) {
    log(`<b>${S.slot} · ${meal.name}</b>：${changes.join('；')}`);
  } else {
    log(`<b>${S.slot} · ${meal.name}</b>：这顿已经长过啦，换一餐试试。`);
  }

  await wait(meal.binge ? 100 : 700);
  const line = reply(meal, changes, wasAsleep);
  say(line);
  if (!meal.binge) await modal(`<img class="av" src="img/cat.png" alt=""><h3>躺平猫</h3><p>${line}</p>`, [{ t: '谢谢你', v: 1 }]);

  busy = false;
}

function reply(meal, changes, wasAsleep) {
  if (wasAsleep) return '你回来啦！菜园我帮你看着呢，一点都没坏喵～';
  if (meal.binge) return '炸鸡好香！今天放假，明天咱们再吃点青菜喵～';
  if (changes.some(c => c.includes('→'))) return '看！有东西长大了一截，你今天吃得真不错喵～';
  if (changes.some(c => c.startsWith('开出') || c.includes('来了'))) return '农场里多了新成员，热闹起来了喵！';
  if (changes.every(c => c.includes('已经长过'))) return '这一顿我记下啦，换一餐再来看看喵。';
  const tips = ['有菜有肉，吃得很均衡喵～', '慢慢来，每一顿都算数喵。', '今天也有好好吃饭，真棒喵！'];
  return tips[Math.floor(Math.random() * tips.length)];
}

$('meals').innerHTML = MEALS.map((m, i) => `<button class="meal" data-m="${i}"><img src="img/${m.icon}.png" alt="">${m.name}<small>${m.binge ? '吃多了的一顿' : m.dishes.map(d => d.d).join(' · ')}</small></button>`).join('');
$('meals').onclick = e => { const b = e.target.closest('[data-m]'); if (b) record(MEALS[+b.dataset.m]); };
$('shot').onclick = () => record(MEALS[Math.floor(Math.random() * (MEALS.length - 1))]);

$('slots').onclick = e => {
  const b = e.target.closest('[data-s]'); if (!b) return;
  const idx = SLOTS.indexOf(b.dataset.s), cur = SLOTS.indexOf(S.slot);
  if (idx < cur) {
    S.used = {}; S.kcal = 0; if (S.todayDone) { S.streak++; S.todayDone = false;
      const g = GEARS[S.gear];
      if (S.streak % g.ticketDays === 0 && S.weekTickets < g.ticketMax) { S.tickets++; S.weekTickets++; log(`🎟 坚持了 ${S.streak} 天，得到 1 张放纵券。`); }
    }
    log('—— 新的一天 ——');
  }
  S.slot = b.dataset.s; render();
};
$('gears').onclick = e => {
  const b = e.target.closest('[data-g]'); if (!b || b.dataset.g === S.gear) return;
  S.gear = b.dataset.g; render();
  const words = { slow: '那咱们放慢点，不着急喵～', steady: '好，按日常节奏来喵。', rush: '冲一冲！我会多提醒你，热量也会显示喵。' };
  say(words[S.gear]); log(`换到「${GEARS[S.gear].name}」。`);
};
$('sleepBtn').onclick = () => { S.sleeping = true; S.streak = 0; S.todayDone = false; render(); say('Zzz…（农场睡着了，选一顿饭叫醒它）'); log('😴 好几天没来：农场睡着了，进度都还在。'); };
$('harvestBtn').onclick = () => {
  let n = 0;
  for (const k of Object.keys(S.plots)) {
    S.plots[k] = S.plots[k].filter(x => { if (stageOf(x.g, CROP_TH) === 3) { n++; return false; } return true; });
    while (S.plots[k].length < 6 && S.seeds.length) { const d = S.seeds.shift(); S.plots[k].push({ d, g: 0 }); log(`从种子袋种下：${d}`); }
  }
  S.barn += n; render();
  if (n) { say(`收获了 ${n} 样，放进仓库啦，周末可以带去聚会喵！`); log(`🧺 收获 ${n} 样成熟作物，格子空出来了（仓库共 ${S.barn} 样）。`); }
  else { say('还没有成熟的作物，再吃几顿绿叶菜试试喵～'); }
};
$('resetBtn').onclick = () => { S = fresh(); $('log').innerHTML = '<p>重新开始了。</p>'; say('拍第一顿饭，种下第一颗种子吧喵～'); render(); };

render();
