/* Star Atlas — 灯火书房里的二十四本星图（Three.js 0.160） */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ---------- 常量与工具 ---------- */
const S = 69.5, CZ = 27, CY = 4.33, BD = 1.42, BH = 2.1, GAP = 0.016;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]calm\b/.test(location.search);
const LITE = matchMedia('(pointer: coarse)').matches || innerWidth < 760 || /[?&]lite\b/.test(location.search);
const HOVER = matchMedia('(hover: hover)').matches && !matchMedia('(pointer: coarse)').matches;
if (LITE) document.documentElement.classList.add('lite');

const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const out3 = t => 1 - Math.pow(1 - t, 3);
const inOut3 = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const win = (a, b, x) => inOut3(clamp((x - a) / (b - a)));
const vt = (a, n) => 1 - Math.pow(1 - a, n);
const ex = (dt, tc) => 1 - Math.exp(-dt / tc);
const fract = v => v - Math.floor(v);
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = t => ((ax * t + bx) * t + cx) * t;
  const sy = t => ((ay * t + by) * t + cy) * t;
  const dx = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) { const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= (sx(t) - x) / d; t = clamp(t); }
    return sy(t);
  };
}
const cssInOut = bezier(.65, 0, .35, 1), spinEase = bezier(.3, 0, .2, 1);

/* mockup → world */
const kAt = z => (CZ - z) / CZ;
const P = (px, py, z, out = new THREE.Vector3()) => {
  const k = kAt(z);
  return out.set((px - 720) / S * k, (450 - py) / S * k + CY, z);
};
const L = (px, z) => px / S * (CZ - z) / CZ;

/* ---------- 24 本星图 ---------- */
const ATLAS = [
  { name: 'Orion', title: "The Hunter's Nebula", sum: 'Rose-gold gas clouds, gathered over four winter nights.', note: 'Forty-two hours of light from a single patch of sky, stacked until the dust began to glow.', how: ['Look just below the belt', 'Let your eyes rest for a minute', 'Count the four young stars'], at: 'Best seen in January, after ten.', with: 'Shot with a 106 mm refractor.', stars: [[.18, .30], [.32, .22], [.44, .47], [.50, .50], [.56, .53], [.66, .75], [.38, .78]] },
  { name: 'Lyra', title: 'Crescent Light', sum: 'A two-day moon, crisp from rim to shadow.', note: 'The thinnest crescents hide in the glow of dusk; this one held still for eleven minutes.', how: ['Find the moon low in the west', 'Wait for the sky to deepen', 'Trace the craters on the rim'], at: 'Best seen two days after new moon.', with: 'Shot with a 150 mm reflector.', stars: [[.40, .20], [.46, .34], [.40, .52], [.55, .56], [.58, .36]] },
  { name: 'Vega', title: 'Summer Arch', sum: 'The galactic core rising over a cold ridge.', note: 'A single frame for the sky and a single frame for the peaks, joined at the line of snow.', how: ['Face south after midnight', 'Find the dark lane of dust', 'Follow it up to the zenith'], at: 'Best seen in July, moonless.', with: 'Shot with a 14 mm wide lens.', stars: [[.30, .70], [.42, .48], [.52, .36], [.62, .28], [.74, .20]] },
  { name: 'Draco', title: 'Pole Circles', sum: 'Three hours of turning sky around one fixed star.', note: 'Two hundred exposures, each thirty seconds, layered into one slow spiral of light.', how: ['Point the camera due north', 'Keep the horizon in frame', 'Leave it running until dawn'], at: 'Best seen on long winter nights.', with: 'Shot with a 24 mm lens.', stars: [[.22, .24], [.34, .30], [.44, .22], [.56, .30], [.62, .46], [.74, .52], [.80, .40]] },
  { name: 'Cygnus', title: 'Spiral Drift', sum: 'A face-on galaxy, its arms unwinding in blue.', note: 'Light that left these arms before the first flowers, caught in one cold, still week.', how: ["Start from the swan's tail", 'Sweep slowly to the east', 'Look for a faint smudge'], at: 'Best seen in late spring.', with: 'Shot with a 200 mm astrograph.', stars: [[.50, .18], [.50, .40], [.50, .62], [.30, .40], [.70, .40]] },
  { name: 'Polaris', title: 'Comet Tide', sum: 'A bright visitor dragging its tail over the sea.', note: 'It rose for nine nights; on the seventh the clouds parted for exactly twenty minutes.', how: ['Look low above the water', 'Wait for the glow to fade', 'Find the tail before the head'], at: 'Best seen at the end of dusk.', with: 'Shot with an 85 mm lens.', stars: [[.26, .30], [.38, .40], [.48, .36], [.58, .48], [.70, .44]] },
  { name: 'Carina', title: 'Open Cluster', sum: 'Young blue stars, still wrapped in their birth light.', note: 'A family of stars born together, slowly drifting apart over the next million years.', how: ['Find the seven bright points', 'Use the corner of your eye', 'Count the fainter ones around'], at: 'Best seen in winter evenings.', with: 'Shot with a 80 mm refractor.', stars: [[.40, .30], [.52, .26], [.60, .38], [.52, .50], [.42, .46], [.64, .58]] },
  { name: 'Perseus', title: 'Corona Ring', sum: 'Two minutes of total shadow and a ring of fire.', note: 'The birds went quiet, the air turned cold and the sun showed its silver crown.', how: ['Never look without a filter', 'Wait for the last bead of light', 'Remove the filter only in totality'], at: 'Best seen once in a lifetime.', with: 'Shot with a 400 mm lens.', stars: [[.30, .24], [.42, .36], [.50, .50], [.60, .62], [.70, .74], [.40, .60]] },
  { name: 'Auriga', title: 'Ringed Giant', sum: 'The rings tilted open, sharp in a steady sky.', note: 'Ten thousand video frames, the sharpest few hundred kept and gently stacked.', how: ['Find the steady yellow point', 'Use a small telescope', 'Wait for a calm night'], at: 'Best seen in late summer.', with: 'Shot with a 235 mm telescope.', stars: [[.36, .22], [.56, .20], [.66, .40], [.52, .56], [.34, .44]] },
  { name: 'Lynx', title: 'Dome Night', sum: 'An old observatory under a sky full of stars.', note: 'The dome stayed open all night; we only borrowed its light for a single frame.', how: ['Climb above the town lights', 'Let the dome glow softly', 'Keep the path in the foreground'], at: 'Best seen on a mountain top.', with: 'Shot with a 20 mm lens.', stars: [[.20, .62], [.32, .50], [.44, .44], [.58, .38], [.72, .30], [.84, .24]] },
  { name: 'Hydra', title: 'Desert Arch', sum: 'The galaxy standing tall over a warm horizon.', note: 'The sand still held the heat of the day as the core climbed straight up from the dunes.', how: ['Face the darkest horizon', 'Wait for the core to rise', 'Keep one tree in the frame'], at: 'Best seen in the desert in June.', with: 'Shot with a 16 mm lens.', stars: [[.18, .40], [.30, .46], [.42, .42], [.54, .50], [.66, .46], [.78, .54], [.88, .48]] },
  { gname: 'Leonids', word: 'THE SKY', kind: 'meteors', title: 'Meteor Night', sum: 'Forty streaks in an hour, all from one point in the sky.', note: 'We lay on the cold grass from two until dawn and let the camera count for us.', how: ["Find the lion's mane in the east", 'Lie back and look wide', 'Give your eyes twenty minutes'], at: 'Best seen in mid-November', with: 'Shot with a 14 mm lens', stars: [[.14, .18], [.24, .12], [.34, .20], [.30, .32], [.20, .30]] },
  { gname: 'Betelgeuse', word: 'STARS', kind: 'giant', title: 'Red Giant', sum: 'An old star swollen to the size of our orbit.', note: 'Its colour changes night to night; we kept the warmest frame from a quiet week.', how: ["Find the hunter's left shoulder", 'Compare it with the blue star below', 'Watch its colour, not its size'], at: 'Best seen on winter evenings', with: 'Shot with a 300 mm lens', stars: [[.14, .74], [.24, .84], [.36, .78], [.80, .18], [.88, .30]] },
  { gname: 'Deep Field', word: 'THE UNIVERSE', kind: 'deep', title: 'A Thousand Galaxies', sum: 'An empty patch of sky that turned out to be full.', note: 'Every smudge here is a galaxy; the oldest light left them before the Earth was born.', how: ['Pick the darkest patch you can find', 'Stack as many hours as you can', 'Count the smudges, not the stars'], at: 'Best seen from a very dark site', with: 'Shot over thirty-one nights', stars: [[.16, .16], [.30, .22], [.42, .14], [.52, .24]] },
  { gname: 'Andromeda', word: 'GALAXIES', kind: 'galaxy', title: 'Our Neighbour', sum: 'The nearest great spiral, tilted almost edge-on.', note: 'It is coming toward us; in a few billion years these two skies will become one.', how: ['Find the great square in autumn', 'Hop two stars to the north-east', 'Look for a long, soft oval'], at: 'Best seen in October', with: 'Shot with a 135 mm lens', stars: [[.12, .80], [.24, .86], [.36, .82], [.78, .14], [.88, .20]] },
  { gname: 'Jupiter', word: 'PLANETS', kind: 'jupiter', title: 'Banded Giant', sum: 'Cloud belts, a red storm and four small moons.', note: 'The great storm turned into view just after midnight and stayed for ninety minutes.', how: ['Find the brightest point after Venus', 'Hold the telescope very still', 'Wait for the red spot to turn in'], at: 'Best seen at opposition', with: 'Shot with a 235 mm telescope', stars: [[.12, .16], [.22, .24], [.86, .80], [.76, .88]] },
  { gname: 'Europa', word: 'MOONS', kind: 'ice', title: 'Ice Moon', sum: 'A frozen shell cracked into long, rusty lines.', note: 'Under that ice is an ocean bigger than all of ours, kept warm by Jupiter\'s pull.', how: ['Find the four dots beside Jupiter', 'Europa is the smallest and brightest', 'Note how it moves night to night'], at: "Best seen near Jupiter's opposition", with: 'Painted from probe images', stars: [[.12, .14], [.20, .24], [.84, .82], [.90, .70]] },
  { gname: 'Hale-Bopp', word: 'COMETS', kind: 'comet', title: 'Twin Tails', sum: 'A white dust tail and a thin blue tail of gas.', note: 'One tail follows its path, the other points straight away from the sun.', how: ['Look after dusk in the north-west', 'Find the head first', 'Follow both tails apart'], at: 'Best seen on its next return', with: 'Shot with a 50 mm lens', stars: [[.70, .70], [.80, .78], [.90, .70], [.84, .60]] },
  { gname: 'Vesta', word: 'ASTEROIDS', kind: 'rock', title: 'Belt Stone', sum: 'A cratered world between Mars and Jupiter.', note: 'Pieces knocked from its south pole still fall on Earth as small grey meteorites.', how: ['Use a star chart for the week', 'Photograph the field twice', 'Find the dot that moved'], at: 'Best seen at opposition', with: 'Painted from probe images', stars: [[.12, .16], [.24, .12], [.82, .84], [.90, .74]] },
  { gname: 'Ring Nebula', word: 'NEBULAE', kind: 'ring', title: 'A Dying Star', sum: 'A small smoke ring blown off by an old sun.', note: 'Our sun will make one like this in five billion years, glowing for a few thousand more.', how: ['Find the summer triangle', 'Look between the two lower stars of Lyra', 'Use high power and patience'], at: 'Best seen on summer nights', with: 'Shot with a 200 mm astrograph', stars: [[.14, .14], [.26, .20], [.80, .84], [.88, .76]] },
  { gname: 'Event Horizon', word: 'BLACK HOLES', kind: 'hole', title: 'Bent Light', sum: 'A glowing ring around a shadow that swallows light.', note: 'The ring is light from behind the hole, bent all the way around it toward us.', how: ['You cannot see it directly', 'Look for the bright disc around it', 'Watch the stars that orbit nothing'], at: 'Best seen with radio telescopes', with: 'Painted from radio images', stars: [[.12, .84], [.22, .90], [.84, .14], [.90, .24]] },
  { gname: 'First Light', word: 'COSMOLOGY', kind: 'cmb', title: 'The Oldest Glow', sum: 'The faint warmth left over from the first light.', note: 'Every speck is a tiny difference in heat from the very young universe.', how: ['Tune an old radio between stations', 'Part of the hiss is this glow', "Think of it as the sky's first photo"], at: 'Visible in every direction', with: 'Painted from satellite maps', stars: [[.12, .12], [.22, .18], [.82, .88], [.90, .80]] },
  { gname: 'Aurora', word: 'SPACE', kind: 'aurora', title: 'Polar Curtains', sum: 'Violet curtains moving over a frozen lake.', note: 'They brightened for six minutes and then faded into a soft glow until morning.', how: ['Go north, far from the towns', 'Watch the forecast for storms', 'Look north after midnight'], at: 'Best seen in the polar winter', with: 'Shot with a 20 mm lens', stars: [[.70, .14], [.80, .20], [.90, .14], [.84, .28]] },
  { gname: 'Pulsar', word: 'TIME', kind: 'pulsar', title: 'Cosmic Clock', sum: 'A spinning dead star sweeping its beams like a lighthouse.', note: 'It turns thirty times a second, keeping time better than our best clocks.', how: ["Find the bull's two horns", 'Look just above the lower horn', 'Listen to its radio ticks'], at: 'Best seen in winter', with: 'Painted from telescope images', stars: [[.12, .84], [.22, .78], [.84, .16], [.90, .26]] }
];
const SPINE = ['#cfb777', '#f4eee4', '#c0cbd6', '#e9ddc6', '#ab8955', '#f4eee4', '#c0cbd6', '#e6dccb', '#ab8955', '#f4eee4', '#d8c2a7',
  '#1c2338', '#3a2a22', '#141a2c', '#2a2030', '#33261e', '#1e2a3a', '#2c1f1c', '#171d30', '#3b2b25', '#1d2436', '#2b2023', '#2a2a3a', '#1a1f2e'];
const UPPER = 11;
ATLAS.forEach((b, i) => { b.spine = SPINE[i]; b.row = i < UPPER ? 0 : 1; b.i = i; });

/* 联络表：4 × 3 夜空照片，book i 用 cell i */
const COLS = [[0, 812], [834, 1645], [1666, 2477], [2498, 3311]];
const ROWS = [[0, 808], [829, 1637], [1658, 2479]];
const SHEET_W = 3312, SHEET_H = 2480;
function cellRect(i) {
  const c = COLS[i % 4], r = ROWS[Math.floor(i / 4)];
  return { x: c[0], y: r[0], w: c[1] - c[0] + 1, h: r[1] - r[0] + 1 };
}

/* ---------- DOM ---------- */
const $ = s => document.querySelector(s);
const body = document.body;
const canvas = $('#room');
const lineFill = $('#lineFill');
const labelEl = $('#label'), labelH2 = labelEl.querySelector('h2'), labelP = labelEl.querySelector('p'), labelLine = labelEl.querySelector('.line');
const tilesEl = $('#tiles'), tetherEl = $('#tether'), tagEl = $('#cursorTag'), closeEl = $('#close');
const inHint = $('#inHint'), vignetteEl = $('.vignette'), grainEl = $('.grain');
const longEl = $('#long'), sheetEl = $('.sheet');

/* ---------- 画布工具 ---------- */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return { c, x: c.getContext('2d', { willReadFrequently: false }), w, h }; }
const TEXES = [];
function tex(c, repeat) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  TEXES.push(t);
  return t;
}
function specks(x, n, colors, a0, a1, size = 1.6, w = x.canvas.width, h = x.canvas.height, r = Math.random) {
  for (let i = 0; i < n; i++) {
    x.globalAlpha = a0 + (a1 - a0) * r();
    x.fillStyle = colors[(r() * colors.length) | 0];
    x.fillRect(r() * w, r() * h, size, size);
  }
  x.globalAlpha = 1;
}
function radial(x, cx, cy, r0, r1, stops) {
  const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1);
  stops.forEach(([p, c]) => g.addColorStop(p, c));
  return g;
}

/* ---------- 墙面 / 护墙板 / 地板 ---------- */
function wallTex() {
  const { c, x } = cv(512, 512), r = rng(7);
  x.fillStyle = '#152039'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) {
    const cx = r() * 512, cy = r() * 512, rad = 60 + r() * 140;
    x.fillStyle = radial(x, cx, cy, 0, rad, [[0, r() > .5 ? 'rgba(8,12,28,.22)' : 'rgba(40,56,92,.16)'], [1, 'rgba(0,0,0,0)']]);
    x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.fill();
  }
  specks(x, 9000, ['#0c1226', '#22305a'], .05, .16, 1.6, 512, 512, r);
  return tex(c, [8, 4]);
}
function wainscotTex() {
  const { c, x } = cv(512, 256);
  x.fillStyle = '#0e1428'; x.fillRect(0, 0, 512, 256);
  const sw = 512 / 16;
  for (let i = 0; i < 16; i++) {
    const g = x.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    g.addColorStop(0, '#070a17'); g.addColorStop(.12, '#18213d'); g.addColorStop(.55, '#121a33'); g.addColorStop(.88, '#0b1022'); g.addColorStop(1, '#04060e');
    x.fillStyle = g; x.fillRect(i * sw, 0, sw, 256);
  }
  specks(x, 3000, ['#000', '#26304d'], .05, .15, 1.4);
  return tex(c, [40, 1]);
}
function wainscotBump() {
  const { c, x } = cv(512, 64);
  x.fillStyle = '#000'; x.fillRect(0, 0, 512, 64);
  const sw = 512 / 16;
  for (let i = 0; i < 16; i++) {
    const g = x.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    g.addColorStop(0, '#000'); g.addColorStop(.15, '#fff'); g.addColorStop(.85, '#fff'); g.addColorStop(1, '#000');
    x.fillStyle = g; x.fillRect(i * sw, 0, sw, 64);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 1); return t;
}
function floorTex() {
  const { c, x } = cv(1024, 512), r = rng(13);
  x.fillStyle = '#120d0b'; x.fillRect(0, 0, 1024, 512);
  for (let y = 0; y < 512; y += 64) {
    let px = -r() * 200;
    while (px < 1024) {
      const pw = 260 + r() * 160;
      x.fillStyle = `hsl(${18 + r() * 8} ${24 + r() * 10}% ${6 + r() * 4}%)`;
      x.fillRect(px, y + 1, pw - 2, 62);
      x.fillStyle = '#050302'; x.fillRect(px + pw - 2, y, 2, 64);
      px += pw;
    }
    x.fillStyle = '#050302'; x.fillRect(0, y, 1024, 2);
  }
  specks(x, 14000, ['#000', '#2a1d16'], .06, .22, 1.5, 1024, 512, r);
  return tex(c, [10, 8]);
}
function ebonyTex() {
  const { c, x } = cv(1024, 256), r = rng(17);
  x.fillStyle = '#1b2031'; x.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 520; i++) {
    x.strokeStyle = r() > .5 ? `rgba(0,0,0,${.06 + r() * .10})` : `rgba(60,70,100,${.06 + r() * .10})`;
    x.lineWidth = .6 + r() * 1.2;
    const y = r() * 256;
    x.beginPath();
    for (let px = 0; px <= 1024; px += 32) x.lineTo(px, y + Math.sin(px * .01 + i) * 3);
    x.stroke();
  }
  specks(x, 1500, ['#000', '#2c3350'], .05, .16, 1.5);
  return tex(c);
}

/* ---------- 渲染器 / 场景 / 相机 ---------- */
const DPR_BASE = Math.min(devicePixelRatio || 1, 1.5), DPR_HI = Math.min(devicePixelRatio || 1, 2);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(DPR_BASE);
renderer.setSize(innerWidth, innerHeight, false);
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#05070f');
const camera = new THREE.PerspectiveCamera(27, innerWidth / innerHeight, .2, 200);

function mat(color, roughness = .85, opts = {}) { return new THREE.MeshStandardMaterial(Object.assign({ color, roughness, metalness: 0 }, opts)); }
function matM(color, roughness, map) { return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, map }); }
const brass = new THREE.MeshStandardMaterial({ color: '#b08a4c', metalness: .85, roughness: .32 });
const brassDark = new THREE.MeshStandardMaterial({ color: '#6e5530', metalness: .8, roughness: .4 });

function rbox(w, h, d, radius = .02, seg = 3) { return new RoundedBoxGeometry(w, h, d, seg, radius); }
function mesh(geo, material, cast = true, receive = true) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = cast; m.receiveShadow = receive;
  scene.add(m); return m;
}

/* ---------- 房间：墙 / 护墙板 / 地板 ---------- */
const wall = mesh(new THREE.PlaneGeometry(160, 70), mat(new THREE.Color('#ffffff'), .96), false, true);
wall.material.map = wallTex(); wall.position.set(0, 30, -1);

const moonPatch = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({
  map: (() => { const { c, x } = cv(128, 128); x.fillStyle = radial(x, 64, 64, 0, 64, [[0, 'rgba(134,164,234,1)'], [1, 'rgba(134,164,234,0)']]); x.fillRect(0, 0, 128, 128); return tex(c); })(),
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .075
}));
moonPatch.position.copy(P(380, 470, -.99)); moonPatch.scale.set(1.3, .8, 1); scene.add(moonPatch);

const WAIN_Y = P(0, 487, -1).y;
const wains = mesh(new THREE.PlaneGeometry(160, WAIN_Y), mat(new THREE.Color('#ffffff'), .7), false, true);
wains.material.map = wainscotTex(); wains.material.bumpMap = wainscotBump(); wains.material.bumpScale = 2.2;
wains.position.set(0, WAIN_Y / 2, -.97);
const rail = mesh(new THREE.BoxGeometry(160, .09, .12), mat('#0a0f20', .6));
rail.position.set(0, WAIN_Y + .02, -.92);

const floor = mesh(new THREE.PlaneGeometry(160, 80), mat(new THREE.Color('#ffffff'), .42), false, true);
floor.material.map = floorTex(); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 39);

/* ---------- 舷窗与夜空 ---------- */
const PH = P(232, 262, -.9), PH_R = L(190, -.9), PH_G = L(165, -.9);
const skyCv = cv(1024, 1024);
const skyTex = new THREE.CanvasTexture(skyCv.c); skyTex.colorSpace = THREE.SRGBColorSpace;
const skyStars = (() => { const r = rng(11), a = []; for (let i = 0; i < 260; i++) a.push([r(), r(), r(), r()]); return a; })();
const moonDisc = (() => {
  const { c, x } = cv(120, 120);
  x.fillStyle = '#fff1d2'; x.beginPath(); x.arc(60, 60, 36, 0, 7); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(47, 50, 34.9, 0, 7); x.fill();
  return c;
})();
let skyAbout = 0, skyAboutT = 0, aboutPoints = [];
function paintSky(t) {
  const { x, w, h } = skyCv;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#050a18'); g.addColorStop(.35, '#0a1330'); g.addColorStop(.62, '#111d42'); g.addColorStop(.82, '#1a2950'); g.addColorStop(1, '#2a3760');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (const [s0, s1, s2, s3] of skyStars) {
    const tw = .55 + .45 * Math.sin(t * .9 * (1 + 3 * s3) + 20 * s2);
    x.globalAlpha = (.25 + .75 * s2) * tw * (1 - .85 * skyAbout);
    x.fillStyle = '#e9eeff';
    const s = s2 > .93 ? 2.2 : 1.1;
    x.fillRect(s0 * w, s1 * h * .86, s, s);
  }
  x.globalAlpha = 1;
  x.fillStyle = radial(x, w * .336, h * .327, 0, 36 * 4, [[0, 'rgba(255,240,210,.22)'], [1, 'rgba(255,240,210,0)']]);
  x.beginPath(); x.arc(w * .336, h * .327, 144, 0, 7); x.fill();
  x.drawImage(moonDisc, w * .336 - 36, h * .327 - 36, 72, 72);
  x.fillStyle = 'rgba(40,48,80,.55)';
  for (let i = 0; i < 5; i++) {
    x.beginPath(); x.ellipse(w * (.2 + .17 * i), h * (.87 + .02 * (i % 2)), w * .16, h * .025, 0, 0, 7); x.fill();
  }
  x.fillStyle = '#070a17'; x.beginPath(); x.moveTo(0, h);
  for (let px = 0; px <= w; px += 8) x.lineTo(px, h * .9 - Math.sin(px * .006) * h * .02 - Math.sin(px * .017 + 1) * h * .008);
  x.lineTo(w, h); x.closePath(); x.fill();
  if (skyAbout > 0) {
    for (const p of aboutPoints) {
      const e = inOut3(clamp((skyAboutT - p.d) / .5));
      if (e <= 0) continue;
      const a = e * (.55 + .45 * Math.sin(2 * t + 9 * p.s));
      x.globalAlpha = a; x.fillStyle = p.c;
      const s = 1.8 + p.s;
      x.fillRect(p.x * w, p.y * h, s, s);
    }
    x.globalAlpha = 1;
  }
  skyTex.needsUpdate = true;
}
function buildAboutPoints() {
  const { c, x } = cv(1024, 1024);
  x.fillStyle = '#fff'; x.textAlign = 'center';
  x.font = '600 64px Inter'; x.fillText('Star Atlas', 512, 330);
  x.font = '400 34px Inter';
  const lines = ['Twenty-four atlases of the night sky,', 'photographed over twelve winters,', 'from dark places far from town.', '', 'Prints, talks and slow walks', 'under the stars.'];
  lines.forEach((l, k) => { if (l) x.fillText(l, 512, 420 + 50 * k); });
  const d = x.getImageData(0, 0, 1024, 1024).data, r = rng(4), cols = ['#ffe7c2', '#e9eeff', '#c8d6ff'];
  for (let y = 0; y < 1024; y += 3) for (let px = 0; px < 1024; px += 3) {
    if (d[(y * 1024 + px) * 4] > 140 && r() < .62) {
      aboutPoints.push({ x: px / 1024 + (r() - .5) * .002, y: y / 1024 + (r() - .5) * .002, c: cols[(r() * 3) | 0], d: [.1, .3, .5][(r() * 3) | 0], s: r() });
    }
  }
}
const phGlass = new THREE.Mesh(new THREE.CircleGeometry(PH_G, 96), new THREE.MeshBasicMaterial({ map: skyTex, toneMapped: false }));
phGlass.position.set(PH.x, PH.y, -.96); scene.add(phGlass);
const phShine = new THREE.Mesh(new THREE.CircleGeometry(PH_G, 96), new THREE.MeshStandardMaterial({ color: 0, roughness: .12, transparent: true, opacity: .08, blending: THREE.AdditiveBlending, depthWrite: false }));
phShine.position.set(PH.x, PH.y, -.84); scene.add(phShine);
const phRing = mesh(new THREE.TorusGeometry((PH_R + PH_G) / 2, (PH_R - PH_G) / 2, 24, 128), brassDark);
phRing.position.set(PH.x, PH.y, -.86); phRing.scale.z = .55;
const phBead = mesh(new THREE.TorusGeometry(PH_G + .02, .06, 16, 128), brass);
phBead.position.set(PH.x, PH.y, -.8);
for (let i = 0; i < 24; i++) {
  const a = i / 24 * Math.PI * 2;
  const rv = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 8), brass);
  rv.position.set(PH.x + Math.cos(a) * (PH_R - .1), PH.y + Math.sin(a) * (PH_R - .1), -.74);
  scene.add(rv);
}

/* ---------- 书架 ---------- */
const SHELF = {
  x0: P(607, 0, .6).x, x1: P(1278, 0, .6).x,
  zf: .6, zb: -1,
  hi: P(0, 0, .6).y, lo: 0, top: 0, t: .1
};
SHELF.hi = 6.93; SHELF.lo = 4.57; SHELF.top = 9.67;
const SW = SHELF.x1 - SHELF.x0, SD = SHELF.zf - SHELF.zb, SX = (SHELF.x0 + SHELF.x1) / 2, SZ = (SHELF.zf + SHELF.zb) / 2;
const ebony = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .55, map: ebonyTex() });
for (const y of [SHELF.hi, SHELF.lo]) {
  const b = mesh(rbox(SW, SHELF.t, SD, .02), ebony);
  b.position.set(SX, y - SHELF.t / 2, SZ);
  const strip = mesh(new THREE.BoxGeometry(SW, .035, .03), brass);
  strip.position.set(SX, y - .02, SHELF.zf + .01);
}
const topBoard = mesh(rbox(SW, .09, SD * .4, .02), ebony);
topBoard.position.set(SX, SHELF.top, SHELF.zb + SD * .2);
const topStrip = mesh(new THREE.BoxGeometry(SW, .03, .03), brass);
topStrip.position.set(SX, SHELF.top + .03, SHELF.zb + SD * .4);
function rod(px, y0, y1) {
  const h = y1 - y0;
  const r = mesh(new THREE.CylinderGeometry(.04, .04, h, 12), brass);
  r.position.set(P(px, 0, .6).x, y0 + h / 2, SHELF.zf - .05);
  return r;
}
rod(1092, SHELF.lo, SHELF.top);
rod(1273, SHELF.lo - .25, SHELF.top);
rod(632, SHELF.lo, SHELF.hi - .1);
for (const y of [SHELF.hi, SHELF.lo, SHELF.top]) {
  const x = P(1248, 0, -.9).x;
  const v = mesh(new THREE.BoxGeometry(.05, .5, .05), brassDark); v.position.set(x, y - .32, -.93);
  const hh = mesh(new THREE.BoxGeometry(.05, .05, .6), brassDark); hh.position.set(x, y - .12, -.68);
}
for (const [y0, y1] of [[SHELF.hi, SHELF.top - .05], [SHELF.lo, SHELF.hi - .1]]) {
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(SW, y1 - y0), new THREE.MeshBasicMaterial({
    map: (() => { const { c, x } = cv(4, 128); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128); return tex(c); })(),
    transparent: true, depthWrite: false
  }));
  shade.position.set(SX, (y0 + y1) / 2, SHELF.zb + .03); scene.add(shade);
}

/* ---------- 星图挂画（右上格） ---------- */
const fw = L(104, -.5), fh = L(150, -.5);
const printGrp = new THREE.Group();
printGrp.position.set(P(1170, 187, -.5).x, SHELF.hi + fh / 2, -.55);
printGrp.rotation.x = -.14; scene.add(printGrp);
const printFrame = new THREE.Mesh(rbox(fw, fh, .06, .01), mat('#0d0f18', .6)); printFrame.castShadow = printFrame.receiveShadow = true; printGrp.add(printFrame);
const printArt = (() => {
  const { c, x, w, h } = cv(360, 520), r = rng(5);
  x.fillStyle = '#e9e3d5'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#0d1632'; x.fillRect(34, 34, w - 68, h - 110);
  for (let i = 0; i < 160; i++) { x.globalAlpha = .2 + r() * .7; x.fillStyle = 'rgb(230,225,210)'; const s = .4 + r() * 1.6; x.fillRect(34 + r() * (w - 68), 34 + r() * (h - 110), s, s); }
  x.globalAlpha = 1;
  const pts = [[.30, .18], [.62, .22], [.47, .42], [.40, .47], [.54, .50], [.28, .78], [.70, .80], [.47, .30]];
  const links = [[0, 7], [7, 1], [7, 2], [2, 3], [3, 4], [2, 4], [3, 5], [4, 6]];
  const pw = w - 68, ph = h - 110;
  x.strokeStyle = 'rgba(214,190,130,.85)'; x.lineWidth = 1.4;
  links.forEach(([a, b]) => { x.beginPath(); x.moveTo(34 + pts[a][0] * pw, 34 + pts[a][1] * ph); x.lineTo(34 + pts[b][0] * pw, 34 + pts[b][1] * ph); x.stroke(); });
  x.fillStyle = '#f6e7bf';
  pts.forEach(p => { x.beginPath(); x.arc(34 + p[0] * pw, 34 + p[1] * ph, 3.2, 0, 7); x.fill(); });
  x.fillStyle = '#8a7a5a'; x.font = '600 13px Inter'; x.textAlign = 'center';
  try { x.letterSpacing = '5px'; } catch (e) {}
  x.fillText('ORION', w / 2, h - 38);
  return tex(c);
})();
const printPlane = new THREE.Mesh(new THREE.PlaneGeometry(fw * .86, fh * .9), mat('#ffffff', .9));
printPlane.material.map = printArt; printPlane.position.z = .031; printPlane.receiveShadow = true; printGrp.add(printPlane);

/* ---------- 右下格：小黄铜地球仪 ---------- */
const gx = P(1165, 0, -.2).x;
for (const [w2, col, y] of [[1.85, '#2a2030', SHELF.lo], [1.7, '#1e2a3a', SHELF.lo + .22]]) {
  const bk = mesh(rbox(w2, .22, 1.1, .03), mat(col, .8));
  bk.position.set(gx + .15, y + .11, -.25);
}
const smallGlobe = new THREE.Group();
smallGlobe.position.set(gx, SHELF.lo + .44 + .71, -.25); scene.add(smallGlobe);
const sgSphere = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 24), new THREE.MeshStandardMaterial({ color: '#8a6a38', metalness: .8, roughness: .35 }));
sgSphere.castShadow = true; smallGlobe.add(sgSphere);
const sgM = new THREE.Mesh(new THREE.TorusGeometry(.5, .025, 10, 40, Math.PI * 1.2), brass);
sgM.rotation.z = -.6; smallGlobe.add(sgM);
const sgStem = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .3, 8), brass); sgStem.position.y = -.55; smallGlobe.add(sgStem);
const sgBase = new THREE.Mesh(new THREE.CylinderGeometry(.18, .22, .06, 20), brass); sgBase.position.y = -.68; smallGlobe.add(sgBase);

/* ---------- 边柜 ---------- */
const CR = { x0: P(515, 0, 1).x, x1: P(1435, 0, 1).x, top: 3.57, bot: .8, zf: 1.0, zb: -.95 };
const CRW = CR.x1 - CR.x0, CRD = CR.zf - CR.zb, CRCX = (CR.x0 + CR.x1) / 2, CRCZ = (CR.zf + CR.zb) / 2;
const crTop = mesh(rbox(CRW + .12, .12, CRD + .08, .03), ebony); crTop.position.set(CRCX, CR.top - .06, CRCZ);
const crBody = mesh(rbox(CRW, CR.top - .12 - CR.bot, CRD, .03), mat('#0f1322', .6)); crBody.position.set(CRCX, (CR.top - .12 + CR.bot) / 2, CRCZ);
const dh = CR.top - .12 - CR.bot - .16;
const doorCv = (() => {
  const { c, x } = cv(1024, 256); x.fillStyle = '#0b0f1d'; x.fillRect(0, 0, 1024, 256);
  const n = 64, sw = 1024 / n;
  for (let i = 0; i < n; i++) {
    const g = x.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    g.addColorStop(0, '#04060c'); g.addColorStop(.2, '#161c30'); g.addColorStop(.7, '#10152a'); g.addColorStop(1, '#03050b');
    x.fillStyle = g; x.fillRect(i * sw, 0, sw, 256);
  }
  specks(x, 2000, ['#000', '#2a3048'], .05, .14, 1.4);
  return tex(c, [3, 1]);
})();
const doorBump = (() => {
  const { c, x } = cv(256, 32); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 32);
  const n = 16, sw = 256 / n;
  for (let i = 0; i < n; i++) {
    const g = x.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
    g.addColorStop(0, '#000'); g.addColorStop(.2, '#fff'); g.addColorStop(.8, '#fff'); g.addColorStop(1, '#000');
    x.fillStyle = g; x.fillRect(i * sw, 0, sw, 32);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 1); return t;
})();
const door = new THREE.Mesh(new THREE.PlaneGeometry(CRW - .3, dh), mat('#ffffff', .55));
door.material.map = doorCv; door.material.bumpMap = doorBump; door.material.bumpScale = 2;
door.position.set(CRCX, CR.bot + .08 + dh / 2, CR.zf + .002); door.receiveShadow = true; scene.add(door);
for (const px of [815, 1148]) {
  const seam = mesh(new THREE.BoxGeometry(.03, dh, .02), mat('#03050a', .8));
  seam.position.set(P(px, 0, 1).x, CR.bot + .08 + dh / 2, CR.zf + .01);
}
for (const px of [812, 1152]) {
  const hnd = mesh(new THREE.CylinderGeometry(.022, .022, .72, 10), brass);
  hnd.position.set(P(px, 0, 1).x, P(0, 615, 1).y, CR.zf + .06);
}
for (const px of [575, 1420]) for (const z of [CR.zf - .2, CR.zb + .2]) {
  const leg = mesh(new THREE.CylinderGeometry(.045, .025, CR.bot, 10), brass);
  leg.position.set(P(px, 0, 1).x, CR.bot / 2, z);
}

/* ---------- 望远镜 ---------- */
const telGrp = new THREE.Group();
telGrp.position.copy(P(1226, 468, .2)); scene.add(telGrp);
for (const a of [0, 2.1, 4.2]) {
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1, 6), brass);
  leg.position.set(Math.cos(a) * .18, -.46, Math.sin(a) * .18);
  leg.rotation.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35);
  leg.castShadow = true; telGrp.add(leg);
}
const tube = new THREE.Mesh(new THREE.CylinderGeometry(.075, .1, 1.95, 20), brass);
tube.rotation.z = Math.PI / 2 + .36; tube.position.y = .12; tube.castShadow = true; telGrp.add(tube);
const eye = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .18, 12), brassDark);
eye.rotation.z = Math.PI / 2 + .36; eye.position.set(-.95, -.2, 0); telGrp.add(eye);

/* ---------- 天球仪（Contact 用的那件） ---------- */
const GLOBE_HOME = P(1320, 445, .3);
const globeTex = (() => {
  const { c, x, w, h } = cv(1024, 512), r = rng(9);
  x.fillStyle = '#14203f'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 500; i++) { x.globalAlpha = .25 + r() * .6; x.fillStyle = 'rgb(230,205,140)'; const s = .6 + r() * 2; x.fillRect(r() * w, r() * h, s, s); }
  x.globalAlpha = 1;
  x.strokeStyle = 'rgba(212,180,110,.35)'; x.lineWidth = 1.2;
  x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke();
  x.strokeStyle = 'rgba(212,180,110,.5)'; x.lineWidth = 1.2;
  for (let k = 0; k < 9; k++) {
    let px = r() * w * .42, py = r() * h * .8 + h * .1;
    x.beginPath(); x.moveTo(px, py);
    for (let j = 0; j < 4; j++) { px += (r() - .4) * 40; py += (r() - .5) * 40; x.lineTo(px, py); }
    x.stroke();
  }
  x.fillStyle = '#d9bc7a'; x.textAlign = 'center';
  x.font = '600 30px Inter'; x.fillText('Say hello', w * .75, h * .42);
  x.font = '500 22px Inter'; x.fillText('hello@star-atlas.studio', w * .75, h * .51);
  x.fillStyle = 'rgba(217,188,122,.7)'; x.font = '400 17px Inter'; x.fillText('Prints · Talks · Night walks', w * .75, h * .61);
  return tex(c);
})();
const globe = new THREE.Group();
globe.position.copy(GLOBE_HOME); globe.rotation.z = .18; scene.add(globe);
const globeSpin = new THREE.Group(); globe.add(globeSpin);
const cSphere = new THREE.Mesh(new THREE.SphereGeometry(L(45, .3), 48, 32), new THREE.MeshStandardMaterial({ map: globeTex, roughness: .45, metalness: .15 }));
cSphere.castShadow = true; globeSpin.add(cSphere);
const cMerid = new THREE.Mesh(new THREE.TorusGeometry(L(45, .3) + .06, .03, 10, 48, Math.PI * 1.3), brass);
cMerid.rotation.z = -1.1; globe.add(cMerid);
const cStem = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .42, 10), brass); cStem.position.y = -.82; globe.add(cStem);
const cBase = new THREE.Mesh(new THREE.CylinderGeometry(.26, .32, .07, 24), brass);
cBase.position.set(GLOBE_HOME.x, CR.top + .035, .3); cBase.castShadow = true; scene.add(cBase);

/* ---------- 落地灯/建筑灯 ---------- */
const LB = P(586, 492, .45); LB.y = CR.top;
const LJ = P(566, 322, .7), LE = P(516, 186, .95), LH = P(636, 110, 1.15);
function tubeBetween(a, b, r, material, seg = 12) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dir.length(), seg), material);
  m.position.copy(a).addScaledVector(dir, .5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  m.castShadow = true;
  return m;
}
const lampGrp = new THREE.Group();
lampGrp.position.copy(LB); scene.add(lampGrp);
const ljR = LJ.clone().sub(LB), leR = LE.clone().sub(LB), lhR = LH.clone().sub(LB);
const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(.5, .58, .14, 40), brass); lampBase.position.y = .07; lampBase.castShadow = true; lampGrp.add(lampBase);
const lampDome = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 12, 0, 7, 0, Math.PI / 2), brass); lampDome.position.y = .14; lampGrp.add(lampDome);
lampGrp.add(tubeBetween(new THREE.Vector3(0, .2, 0), ljR, .05, brass));
const jointA = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), brass); jointA.position.copy(ljR); lampGrp.add(jointA);
const spring = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .9, 8), brassDark);
spring.position.copy(ljR).add(new THREE.Vector3(.12, -.5, 0)); spring.rotation.z = .12; lampGrp.add(spring);
lampGrp.add(tubeBetween(ljR, leR, .045, brass));
const jointB = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 12), brass); jointB.position.copy(leR); lampGrp.add(jointB);
const head = new THREE.Group(); head.position.copy(leR); lampGrp.add(head);
head.add(tubeBetween(new THREE.Vector3(0, 0, 0), lhR.clone().sub(leR), .04, brass));
const shadeG = new THREE.Group(); shadeG.position.copy(lhR.clone().sub(leR)); head.add(shadeG);
const shadeInner = new THREE.Group(); shadeG.add(shadeInner);
const shadeDome = new THREE.Mesh(new THREE.SphereGeometry(.5, 48, 20, 0, 7, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b08a4c', metalness: .85, roughness: .28, side: THREE.FrontSide }));
shadeDome.scale.y = .82; shadeDome.position.y = -.06; shadeInner.add(shadeDome);
const liningMat = new THREE.MeshBasicMaterial({ color: '#ffd9a4', side: THREE.BackSide });
const lining = new THREE.Mesh(new THREE.SphereGeometry(.49, 40, 16, 0, 7, 0, Math.PI / 2), liningMat);
lining.scale.y = .8; lining.position.y = -.06; shadeInner.add(lining);
const shadeRim = new THREE.Mesh(new THREE.TorusGeometry(.495, .018, 8, 48), brass);
shadeRim.rotation.x = Math.PI / 2; shadeRim.position.y = -.06; shadeInner.add(shadeRim);
const shadeCap = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, .22, 16), brass); shadeCap.position.y = .42; shadeInner.add(shadeCap);
const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff6e6' });
const bulb = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 14), bulbMat); bulb.position.y = .02; shadeInner.add(bulb);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({
  map: (() => { const { c, x } = cv(128, 128); x.fillStyle = radial(x, 64, 64, 0, 64, [[0, 'rgba(255,214,150,1)'], [.3, 'rgba(255,214,150,.35)'], [1, 'rgba(255,214,150,0)']]); x.fillRect(0, 0, 128, 128); return tex(c); })(),
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .7
}));
halo.scale.set(1.5, 1.5, 1); halo.position.y = -.18; shadeInner.add(halo);
shadeG.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3().subVectors(new THREE.Vector3(1.2, 7.2, 3.0), LH).normalize());

/* ---------- 灯光 ---------- */
const bulbWorld = new THREE.Vector3();
const spotTarget = new THREE.Object3D(); spotTarget.position.set(0, 8.0, -.4); scene.add(spotTarget);
const spot = new THREE.SpotLight('#ffc994', 0, 30, .8, .95, 1.6);
spot.castShadow = true;
spot.shadow.mapSize.set(LITE ? 1024 : 2048, LITE ? 1024 : 2048);
spot.shadow.bias = -3e-4; spot.shadow.normalBias = .03; spot.shadow.radius = 4;
spot.shadow.camera.near = .5; spot.shadow.camera.far = 24;
scene.add(spot); spot.target = spotTarget;
const glowL = new THREE.PointLight('#ffb884', 0, 34, 1.7); bulb.add(glowL);
const hemi = new THREE.HemisphereLight('#8296c4', '#1a202e', 0); scene.add(hemi);
const bounce = new THREE.PointLight('#d79a68', 0, 16, 1.5); bounce.position.set(2.4, 6, 7); scene.add(bounce);
const fill = new THREE.DirectionalLight('#6f8ed0', 0); fill.position.set(-9, 6, 10); scene.add(fill);
const readL = new THREE.PointLight('#fffaf2', 0, 13, 1.3); scene.add(readL);
const listL = new THREE.PointLight('#fff1e0', 0, 9.2, 1.2); scene.add(listL);
const warm2 = new THREE.PointLight('#ffc994', 0, 9, 1.6); warm2.position.set(7.6, 6.6, 3.2); scene.add(warm2);

/* ---------- 浮尘 ---------- */
const DUST_N = LITE ? 90 : 240;
const dustPos = new Float32Array(DUST_N * 3), dustSeed = new Float32Array(DUST_N);
{
  const r = rng(3);
  for (let i = 0; i < DUST_N; i++) {
    if (r() < .75) { dustPos[i * 3] = -1.5 + r() * 7; dustPos[i * 3 + 1] = 6.5 + r() * 3.1; dustPos[i * 3 + 2] = -.6 + r() * 3; }
    else { dustPos[i * 3] = -6 + r() * 16; dustPos[i * 3 + 1] = 1 + r() * 9; dustPos[i * 3 + 2] = -.6 + r() * 4.6; }
    dustSeed[i] = r();
  }
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
dustGeo.setAttribute('seed', new THREE.BufferAttribute(dustSeed, 1));
const dustMat = new THREE.ShaderMaterial({
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
  uniforms: {
    uT: { value: 0 }, uSize: { value: 500 }, uB: { value: 1 },
    uLamp: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(0, -1, 0) }
  },
  vertexShader: `
    attribute float seed;
    uniform float uT, uSize;
    uniform vec3 uLamp, uDir;
    varying float vB;
    void main(){
      vec3 p = position;
      p.x += sin(.22*uT + 40.0*seed)*.25;
      p.y += sin(.3*uT + 17.0*seed)*.18 - fract(.02*uT + 3.0*seed)*.3;
      p.z += sin(.2*uT + 9.0*seed)*.2;
      vec4 mv = modelViewMatrix * vec4(p,1.0);
      gl_Position = projectionMatrix * mv;
      float inCone = smoothstep(.55,.85, dot(normalize(p - uLamp), uDir));
      vB = (.15 + .85*inCone) * (.55 + .45*sin(.9*uT*(1.0+seed) + 30.0*seed));
      gl_PointSize = uSize * (.006 + .01*seed) / (-mv.z);
    }`,
  fragmentShader: `
    varying float vB;
    uniform float uB;
    void main(){
      float d = distance(gl_PointCoord, vec2(.5));
      float a = smoothstep(.5, 0.0, d);
      gl_FragColor = vec4(vec3(1.0,.86,.66) * a * vB * uB * .9, 1.0);
    }`
});
const dust = new THREE.Points(dustGeo, dustMat); dust.frustumCulled = false; scene.add(dust);
const dustArr = dustGeo.attributes.position.array;
const dustBase = dustPos.slice();

/* ---------- 十三张手绘图版 ---------- */
const plateCache = new Map();
function glow(x, cx, cy, r, col, a) {
  x.fillStyle = radial(x, cx, cy, 0, r, [[0, `rgba(${col},${a})`], [1, `rgba(${col},0)`]]);
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
}
function field(x, S0, n, r) {
  for (let i = 0; i < n; i++) {
    x.globalAlpha = .25 + r() * .7;
    const c = r();
    x.fillStyle = c < .15 ? '#ffd9b0' : c < .3 ? '#cfdcff' : '#fff8ee';
    const rad = r() < .97 ? .6 + r() * 1.1 : 1.8 + r() * 1.6;
    x.beginPath(); x.arc(r() * S0, r() * S0, rad, 0, 7); x.fill();
  }
  x.globalAlpha = 1;
  for (let i = 0; i < 14; i++) glow(x, r() * S0, r() * S0, 10 + r() * 16, '255,245,225', .5);
}
function ball(x, S0, cx, cy, R, paint, light = [-.35, -.35]) {
  x.save();
  x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip();
  paint();
  x.fillStyle = radial(x, cx + light[0] * R, cy + light[1] * R, R * .1, R * 1.15, [[0, 'rgba(0,0,0,0)'], [.7, 'rgba(0,0,0,.25)'], [1, 'rgba(0,0,0,.85)']]);
  x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill();
  x.restore();
  x.fillStyle = radial(x, cx, cy, R, R * 1.25, [[0, 'rgba(190,210,255,.12)'], [1, 'rgba(190,210,255,0)']]);
  x.beginPath(); x.arc(cx, cy, R * 1.25, 0, 7); x.fill();
}
function paintPlate(kind, i) {
  const S0 = 900, { c, x } = cv(S0, S0), r = rng(500 + i);
  const bg = x.createRadialGradient(S0 * .5, S0 * .45, S0 * .05, S0 * .5, S0 * .5, S0 * .8);
  bg.addColorStop(0, '#0e1630'); bg.addColorStop(1, '#03050d');
  x.fillStyle = bg; x.fillRect(0, 0, S0, S0);
  if (kind === 'meteors') {
    field(x, S0, 1400, r);
    for (let k = 0; k < 11; k++) {
      const a = .35 + r() * .5 + .05 * Math.PI, len = 80 + r() * 220;
      const sx = (.18 + r() * .7) * S0, sy = (.08 + r() * .45) * S0;
      const g = x.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      g.addColorStop(0, 'rgba(255,250,235,0)'); g.addColorStop(1, 'rgba(255,250,235,.95)');
      x.strokeStyle = g; x.lineWidth = 1.2 + r() * 1.6;
      x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len); x.stroke();
    }
    x.fillStyle = '#04060c'; x.beginPath(); x.moveTo(0, S0);
    for (let px = 0; px <= S0; px += 10) x.lineTo(px, S0 * .8 - 40 * Math.sin(.006 * px) - 12 * Math.sin(.021 * px));
    x.lineTo(S0, S0); x.fill();
    glow(x, S0 * .5, S0 * .86, S0 * .5, '70,60,110', .25);
  } else if (kind === 'giant') {
    field(x, S0, 1500, r);
    glow(x, S0 * .52, S0 * .48, S0 * .42, '255,120,60', .35);
    glow(x, S0 * .52, S0 * .48, S0 * .2, '255,170,90', .8);
    glow(x, S0 * .52, S0 * .48, S0 * .07, '255,240,215', 1);
    for (const a of [0, Math.PI / 2, .2]) {
      x.save(); x.translate(S0 * .52, S0 * .48); x.rotate(a);
      const g = x.createLinearGradient(-S0 * .4, 0, S0 * .4, 0);
      g.addColorStop(0, 'rgba(255,200,160,0)'); g.addColorStop(.5, 'rgba(255,220,190,.8)'); g.addColorStop(1, 'rgba(255,200,160,0)');
      x.fillStyle = g; x.fillRect(-S0 * .4, -1, S0 * .8, 2); x.restore();
    }
  } else if (kind === 'deep') {
    x.fillStyle = '#020308'; x.fillRect(0, 0, S0, S0);
    field(x, S0, 500, r);
    const cols = [[255, 220, 170], [190, 210, 255], [255, 170, 140], [230, 230, 255]];
    for (let k = 0; k < 260; k++) {
      const w2 = 2 + 26 * Math.pow(r(), 3), h2 = w2 * (.3 + r() * .7);
      const cc = cols[(r() * 4) | 0];
      x.save(); x.translate(r() * S0, r() * S0); x.rotate(r() * 7);
      x.fillStyle = radial(x, 0, 0, 0, w2 / 2, [[0, `rgba(${cc},.95)`], [1, `rgba(${cc},0)`]]);
      x.beginPath(); x.ellipse(0, 0, w2 / 2, h2 / 2, 0, 0, 7); x.fill(); x.restore();
    }
  } else if (kind === 'galaxy') {
    field(x, S0, 1300, r);
    x.save(); x.translate(S0 * .5, S0 * .5); x.rotate(-.6); x.scale(1, .32);
    glow(x, 0, 0, S0 * .46, '150,170,230', .35);
    for (let k = 0; k < 5000; k++) {
      const ang = r() * 7, rad = Math.pow(r(), 1.6) * S0 * .44;
      x.globalAlpha = .25 + r() * .4;
      x.fillStyle = r() > .5 ? '#cfd8ff' : '#ffe2c4';
      x.fillRect(Math.cos(ang) * rad, Math.sin(ang) * rad, 2, 2);
    }
    x.globalAlpha = 1;
    for (const [rad, w2] of [[.2, 10], [.3, 10], [.38, 10]]) {
      x.strokeStyle = 'rgba(10,8,14,.55)'; x.lineWidth = w2;
      x.beginPath(); x.arc(0, 0, rad * S0, 1.05 * Math.PI, 1.95 * Math.PI); x.stroke();
    }
    glow(x, 0, 0, S0 * .16, '255,225,180', .9);
    x.restore();
    glow(x, S0 * .5, S0 * .5, S0 * .05, '255,245,225', 1);
  } else if (kind === 'jupiter') {
    field(x, S0, 900, r);
    ball(x, S0, S0 / 2, S0 / 2, S0 * .3, () => {
      const bands = ['#d9c3a0', '#b48a66', '#e8dcc4', '#a0704e', '#e0cfae', '#c29a74', '#efe5d0', '#9a6c4c', '#d8c4a4', '#b89270'];
      bands.forEach((col, k) => {
        x.fillStyle = col; x.beginPath();
        const y0 = S0 * .2 + k * S0 * .06;
        x.moveTo(0, y0);
        for (let px = 0; px <= S0; px += 12) x.lineTo(px, y0 + Math.sin(px * .03 + k) * 4);
        x.lineTo(S0, y0 + S0 * .06); x.lineTo(0, y0 + S0 * .06); x.closePath(); x.fill();
      });
      x.fillStyle = 'rgba(190,90,60,.85)';
      x.beginPath(); x.ellipse(S0 * .5 + S0 * .075, S0 * .5 + S0 * .084, S0 * .054, S0 * .03, 0, 0, 7); x.fill();
    });
    [[.1, 5], [.2, 4], [.82, 5], [.9, 3.5]].forEach(([px, sz]) => glow(x, S0 * px, S0 * .5, sz * 3, '255,250,235', .9));
  } else if (kind === 'ice') {
    field(x, S0, 1200, r);
    ball(x, S0, S0 / 2, S0 / 2, S0 * .3, () => {
      x.fillStyle = '#e6ddd0'; x.fillRect(0, 0, S0, S0);
      for (let k = 0; k < 60; k++) {
        x.strokeStyle = `rgba(${150 + r() * 40},${80 + r() * 30},50,${.3 + r() * .4})`;
        x.lineWidth = 1 + r() * 3;
        let px = S0 * .5 + (r() - .5) * S0 * .6, py = S0 * .5 + (r() - .5) * S0 * .6, ang = r() * 7;
        x.beginPath(); x.moveTo(px, py);
        for (let j = 0; j < 6; j++) { ang += (r() - .5) * .3; px += Math.cos(ang) * S0 * .06; py += Math.sin(ang) * S0 * .06; x.lineTo(px, py); }
        x.stroke();
      }
    }, [-.4, -.3]);
  } else if (kind === 'comet') {
    field(x, S0, 1300, r);
    const hx = S0 * .66, hy = S0 * .36;
    [[2.5, .7, 40, '235,235,240', .85], [2.75, .75, 10, '120,170,255', .8]].forEach(([ang, len, hw, col, a]) => {
      x.save(); x.translate(hx, hy); x.rotate(ang);
      const g = x.createLinearGradient(0, 0, S0 * len, 0);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
      x.fillStyle = g; x.beginPath(); x.moveTo(0, -hw); x.lineTo(S0 * len, 0); x.lineTo(0, hw); x.closePath(); x.fill(); x.restore();
    });
    glow(x, hx, hy, 60, '200,240,230', .7);
    x.fillStyle = '#fff'; x.beginPath(); x.arc(hx, hy, 12, 0, 7); x.fill();
  } else if (kind === 'rock') {
    field(x, S0, 1100, r);
    const cx = S0 * .5, cy = S0 * .52, R = S0 * .26;
    x.save(); x.beginPath();
    for (let k = 0; k <= 36; k++) {
      const t = k / 36 * Math.PI * 2;
      const rr = R * (1 + .12 * Math.sin(3 * t + 1) + .06 * Math.sin(7 * t));
      const px = cx + Math.cos(t) * rr, py = cy + Math.sin(t) * rr * .85;
      k ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath(); x.clip();
    x.fillStyle = '#8a8278'; x.fillRect(0, 0, S0, S0);
    for (let k = 0; k < 70; k++) {
      const px = cx + (r() - .5) * R * 1.8, py = cy + (r() - .5) * R * 1.6, rr = 4 + r() * 16;
      x.fillStyle = radial(x, px, py, 0, rr, [[0, 'rgba(40,36,32,.6)'], [.8, 'rgba(60,55,48,.25)'], [1, 'rgba(200,190,175,.35)']]);
      x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
    }
    x.fillStyle = radial(x, cx - R * .4, cy - R * .4, 0, R * 1.6, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.9)']]);
    x.fillRect(0, 0, S0, S0); x.restore();
    x.fillStyle = '#5c564e';
    for (let k = 0; k < 9; k++) { x.beginPath(); x.arc(r() * S0, r() * S0, 1.5 + r() * 2, 0, 7); x.fill(); }
  } else if (kind === 'ring') {
    field(x, S0, 1400, r);
    x.save(); x.translate(S0 / 2, S0 / 2); x.scale(1, .82);
    x.fillStyle = radial(x, 0, 0, S0 * .1, S0 * .34, [[0, 'rgba(90,150,255,.35)'], [.45, 'rgba(120,200,230,.45)'], [.62, 'rgba(255,140,80,.85)'], [.78, 'rgba(220,60,70,.55)'], [1, 'rgba(150,30,60,0)']]);
    x.beginPath(); x.arc(0, 0, S0 * .34, 0, 7); x.fill(); x.restore();
    glow(x, S0 / 2, S0 / 2, 8, '255,255,255', 1);
  } else if (kind === 'hole') {
    x.fillStyle = '#010104'; x.fillRect(0, 0, S0, S0);
    field(x, S0, 900, r);
    const R = S0 * .12;
    glow(x, S0 / 2, S0 / 2, S0 * .42, '255,150,60', .25);
    x.save(); x.translate(S0 / 2, S0 / 2); x.scale(1, .28);
    for (let k = 0; k < 6; k++) {
      x.strokeStyle = `rgba(255,${170 + 12 * k},${90 + 20 * k},${.25 + .08 * k})`; x.lineWidth = 18 - 2 * k;
      x.beginPath(); x.arc(0, 0, R * (1.5 + .32 * k), 0, 7); x.stroke();
    }
    x.restore();
    x.strokeStyle = 'rgba(255,210,150,.85)'; x.lineWidth = 6;
    x.beginPath(); x.arc(S0 / 2, S0 / 2, R * 1.12, 1.05 * Math.PI, 1.95 * Math.PI); x.stroke();
    x.fillStyle = '#000'; x.beginPath(); x.arc(S0 / 2, S0 / 2, R, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,240,210,.9)'; x.lineWidth = 2;
    x.beginPath(); x.arc(S0 / 2, S0 / 2, R * 1.02, 0, 7); x.stroke();
  } else if (kind === 'cmb') {
    x.fillStyle = '#020308'; x.fillRect(0, 0, S0, S0);
    field(x, S0, 300, r);
    x.save(); x.beginPath(); x.ellipse(S0 / 2, S0 / 2, S0 * .44, S0 * .24, 0, 0, 7); x.clip();
    x.fillStyle = '#3a5a9a'; x.fillRect(0, 0, S0, S0);
    for (let k = 0; k < 1400; k++) {
      const px = r() * S0, py = r() * S0, rr = 6 + r() * 26;
      x.fillStyle = radial(x, px, py, 0, rr, [[0, r() > .5 ? 'rgba(255,150,70,.55)' : 'rgba(40,80,170,.55)'], [1, 'rgba(0,0,0,0)']]);
      x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
    }
    x.restore();
    x.strokeStyle = 'rgba(240,230,210,.35)'; x.lineWidth = 1.5;
    x.beginPath(); x.ellipse(S0 / 2, S0 / 2, S0 * .44, S0 * .24, 0, 0, 7); x.stroke();
  } else if (kind === 'aurora') {
    field(x, S0, 1200, r);
    const bands = [[.42, '190,120,255'], [.5, '255,120,200'], [.58, '140,150,255']];
    bands.forEach(([base, col], k) => {
      for (let px = 0; px < S0; px += 3) {
        const y0 = S0 * base + 60 * Math.sin(.008 * px + 2 * k) + 20 * Math.sin(.023 * px);
        const hgt = 120 + 60 * Math.sin(.05 * px + k) + r() * 30;
        const g = x.createLinearGradient(0, y0, 0, y0 + hgt);
        g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.85, `rgba(${col},.35)`); g.addColorStop(1, `rgba(${col},0)`);
        x.fillStyle = g; x.fillRect(px, y0, 3, hgt);
      }
    });
    x.fillStyle = '#03050a'; x.beginPath(); x.moveTo(0, S0);
    for (let px = 0; px <= S0; px += 14) x.lineTo(px, S0 * .74 + Math.sin(px * .02) * 26 + Math.sin(px * .07) * 12);
    x.lineTo(S0, S0); x.fill();
    x.fillStyle = 'rgba(180,130,255,.12)'; x.fillRect(0, S0 * .82, S0, S0 * .18);
  } else if (kind === 'pulsar') {
    field(x, S0, 1300, r);
    x.save(); x.translate(S0 / 2, S0 / 2);
    for (let k = 0; k < 500; k++) {
      const rad = Math.pow(r(), .7) * S0 * .28, a0 = r() * 7;
      x.strokeStyle = `rgba(${r() > .5 ? '120,170,255' : '255,160,120'},${.05 + r() * .12})`;
      x.lineWidth = 1 + r() * 2;
      x.beginPath(); x.arc(0, 0, rad, a0, a0 + .4 + r()); x.stroke();
    }
    for (const a of [-.9, -.9 + Math.PI]) {
      x.save(); x.rotate(a);
      const g = x.createLinearGradient(0, 0, S0 * .5, 0);
      g.addColorStop(0, 'rgba(220,235,255,.8)'); g.addColorStop(1, 'rgba(220,235,255,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(0, -S0 * .06); x.lineTo(S0 * .5, 0); x.lineTo(0, S0 * .06); x.closePath(); x.fill(); x.restore();
    }
    glow(x, 0, 0, 70, '170,200,255', .7);
    x.fillStyle = '#fff'; x.beginPath(); x.arc(0, 0, 10, 0, 7); x.fill();
    x.restore();
  }
  for (let k = 0; k < 9000; k++) {
    x.globalAlpha = .03 + r() * .05;
    x.fillStyle = r() > .5 ? '#000' : '#fff';
    x.fillRect(r() * S0, r() * S0, 1.5, 1.5);
  }
  x.globalAlpha = 1;
  x.fillStyle = radial(x, S0 / 2, S0 / 2, S0 * .35, S0 * .75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.5)']]);
  x.fillRect(0, 0, S0, S0);
  // 竖版：模糊底 + 圆角遮罩
  const PH2 = Math.round(900 * 1.51), out = cv(900, PH2);
  out.x.filter = 'blur(36px) brightness(.65)';
  out.x.drawImage(c, -229.5, 0, 1359, 1359);
  out.x.filter = 'none';
  const r2 = rng(99 + i);
  for (let k = 0; k < 900; k++) {
    out.x.globalAlpha = .2 + r2() * .7; out.x.fillStyle = '#fff8ee';
    out.x.beginPath(); out.x.arc(r2() * 900, r2() * PH2, .5 + r2() * 1.2, 0, 7); out.x.fill();
  }
  out.x.globalAlpha = 1;
  const mask = cv(900, PH2);
  mask.x.fillStyle = radial(mask.x, 450, PH2 / 2, 900 * .33, 900 * .5, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]);
  mask.x.fillRect(0, 0, 900, PH2);
  out.x.globalCompositeOperation = 'destination-in';
  out.x.drawImage(mask.c, 0, 0);
  out.x.globalCompositeOperation = 'source-over';
  out.x.drawImage(c, 0, (PH2 - 900) / 2, 900, 900);
  return out.c;
}
function plate(i) {
  if (!plateCache.has(i)) plateCache.set(i, paintPlate(ATLAS[i].kind, i));
  return plateCache.get(i);
}

/* ---------- 书：纹理与几何 ---------- */
const photo = new Image();
photo.crossOrigin = 'anonymous';
let photoReady = false;
const SHEET_URL = '/assets/star/sheet.webp';

function cellSrc(i) {
  if (!photoReady) return null;
  const cell = cellRect(i), kx = photo.naturalWidth / SHEET_W, ky = photo.naturalHeight / SHEET_H;
  return { el: photo, x0: cell.x * kx, y0: cell.y * ky, w0: cell.w * kx, h0: cell.h * ky };
}
function srcOf(b) {
  if (b.row === 0) return cellSrc(b.i);
  const c = plate(b.i);
  return { el: c, x0: 0, y0: 0, w0: c.width, h0: c.height };
}
function drawCover(x, s, dx, dy, dw, dh) {
  if (!s) { x.fillStyle = '#0d1222'; x.fillRect(dx, dy, dw, dh); return; }
  const sa = s.w0 / s.h0, da = dw / dh;
  let sw = s.w0, sh = s.h0, sx = s.x0, sy = s.y0;
  if (sa > da) { sw = s.h0 * da; sx = s.x0 + (s.w0 - sw) / 2; }
  else { sh = s.w0 / da; sy = s.y0 + (s.h0 - sh) / 2; }
  x.drawImage(s.el, sx, sy, sw, sh, dx, dy, dw, dh);
}
function paperFill(x, w, h, base, r) {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  const n = Math.round(w * h / 90);
  for (let i = 0; i < n; i++) {
    x.globalAlpha = .03 + r() * .06;
    x.fillStyle = r() > .5 ? '#000' : '#fff';
    x.fillRect(r() * w, r() * h, 1 + r() * 3, .6);
  }
  x.globalAlpha = 1;
}
function spineTex(b, H) {
  const upper = b.row === 0;
  const w = upper ? 240 : 192, h = upper ? 1024 : 768, { c, x } = cv(w, h), r = rng(40 + b.i);
  paperFill(x, w, h, b.spine, r);
  const g = x.createLinearGradient(0, 0, 0, h);
  if (upper) { g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.16, 'rgba(0,0,0,0)'); g.addColorStop(.82, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(0,0,0,.32)'); }
  else { g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); }
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (upper) {
    x.fillStyle = '#1b2238'; x.textAlign = 'center';
    x.font = '500 104px Inter'; x.fillText(String(b.i + 1).padStart(2, '0'), w / 2, 190);
    x.font = '76px Inter'; x.fillText('★', w / 2, 292);
    x.font = '600 54px Inter';
    b.name.toUpperCase().split('').forEach((ch, k) => x.fillText(ch, w / 2, 392 + k * 62));
    x.fillStyle = 'rgba(27,34,56,.35)'; x.fillRect(w * .2, h - 70, w * .6, 2);
  } else {
    x.textAlign = 'center';
    x.fillStyle = '#c2a25e';
    [40, 52, h - 60, h - 48].forEach(y => x.fillRect(14, y, w - 28, 3));
    x.fillStyle = '#c9ab68'; x.font = '600 22px Inter';
    b.word.split(' ').forEach((word, k) => x.fillText(word, w / 2, 150 + 26 * k));
    x.font = '26px Inter';
    x.fillText('✦', w / 2, h * .62); x.fillText('✦', w / 2, h - 110);
  }
  return tex(c);
}
function coverTex(b) {
  const W = 568, H = 840, { c, x } = cv(W, H), r = rng(70 + b.i), upper = b.row === 0;
  paperFill(x, W, H, b.spine, r);
  const ink = upper ? '#1b2238' : '#c9ab68';
  x.fillStyle = ink; x.textAlign = 'left';
  x.font = '600 40px Inter'; x.fillText(b.name, 46, 92);
  x.globalAlpha = .75; x.font = '400 21px Inter'; x.fillText(b.title, 46, 128); x.globalAlpha = 1;
  x.fillRect(46, 150, 52, 2);
  x.fillStyle = '#0d1222'; x.fillRect(46, 200, 476, 297.5);
  drawCover(x, srcOf(b), 46, 200, 476, 297.5);
  x.fillStyle = ink;
  x.font = '600 21px Inter'; x.fillText(String(b.i + 1).padStart(2, '0'), 46, H - 56);
  x.font = '600 14px Inter';
  try { x.letterSpacing = '6px'; } catch (e) {}
  x.fillText('STAR', W - 170, H - 72); x.fillText('ATLAS', W - 170, H - 50);
  try { x.letterSpacing = '0px'; } catch (e) {}
  return tex(c);
}
const PC = [768, 1146];
function leftPageTex(b) {
  const { c, x } = cv(PC[0], PC[1]), s = PC[0] / 568, r = rng(99 + b.i), w = PC[0], h = PC[1];
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { x.globalAlpha = .02 + r() * .035; x.fillStyle = r() > .5 ? '#fff' : '#45413b'; x.fillRect(r() * w, r() * h, 2, 2); }
  x.globalAlpha = 1;
  const g = x.createLinearGradient(w * .84, 0, w, 0);
  g.addColorStop(0, 'rgba(46,42,38,0)'); g.addColorStop(1, 'rgba(46,42,38,.17)');
  x.fillStyle = g; x.fillRect(w * .84, 0, w * .16, h);
  x.fillStyle = 'rgb(30,28,44)'; x.textAlign = 'left';
  try { x.letterSpacing = (.84 * s).toFixed(1) + 'px'; } catch (e) {}
  x.font = `600 ${14 * s}px Inter`; x.fillText('STAR', 48 * s, 50 * s); x.fillText('ATLAS', 48 * s, 68 * s);
  try { x.letterSpacing = '0px'; } catch (e) {}
  x.globalAlpha = .55; x.font = `500 ${13 * s}px Inter`; x.textAlign = 'right';
  x.fillText(String(b.i + 1).padStart(2, '0'), w - 48 * s, 50 * s);
  x.globalAlpha = 1;
  x.fillStyle = '#0d1222'; x.fillRect(48 * s, 104 * s, 236 * s, 300 * s);
  drawCover(x, srcOf(b), 48 * s, 104 * s, 236 * s, 300 * s);
  x.fillStyle = 'rgb(30,28,44)'; x.textAlign = 'left';
  x.globalAlpha = .9; x.font = `500 ${19 * s}px Inter`; x.fillText(b.name, 48 * s, 448 * s);
  x.globalAlpha = .5; x.font = `400 ${15 * s}px Inter`; x.fillText(b.title, 48 * s, 472 * s);
  x.globalAlpha = .6; x.font = `400 ${14 * s}px Inter`;
  const maxW = 472 * s, step = 21 * s;
  let py = 448 * s + 34 * s;
  let line = '';
  for (const word of b.note.split(' ')) {
    const t = line ? line + ' ' + word : word;
    if (x.measureText(t).width > maxW && line) { x.fillText(line, 48 * s, py); py += step; line = word; }
    else line = t;
  }
  if (line) { x.fillText(line, 48 * s, py); py += step; }
  py += 40 * s;
  x.globalAlpha = .5; x.font = `500 ${13 * s}px Inter`; x.fillText('How to look', 48 * s, py);
  x.globalAlpha = .55; x.font = `400 ${16 * s}px Inter`; x.fillText('✦', 140 * s, py);
  py += 24 * s;
  x.globalAlpha = .66; x.font = `400 ${14 * s}px Inter`;
  b.how.forEach(step2 => { x.fillText('—  ' + step2, 48 * s, py); py += step; });
  x.globalAlpha = .22; x.fillRect(48 * s, h - 78 * s, w - 96 * s, 1);
  x.globalAlpha = .55; x.font = `400 ${12.5 * s}px Inter`;
  x.fillText(b.at, 48 * s, h - 54 * s); x.fillText(b.with, 48 * s, h - 36 * s);
  x.globalAlpha = 1;
  return tex(c);
}
const rightPageCanvas = (() => {
  const { c, x } = cv(PC[0], PC[1]), w = PC[0], h = PC[1], r = rng(5);
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { x.globalAlpha = .02 + r() * .035; x.fillStyle = r() > .5 ? '#fff' : '#45413b'; x.fillRect(r() * w, r() * h, 2, 2); }
  x.globalAlpha = 1;
  const g = x.createLinearGradient(w * .16, 0, 0, 0);
  g.addColorStop(0, 'rgba(46,42,38,0)'); g.addColorStop(1, 'rgba(46,38,38,.17)');
  x.fillStyle = g; x.fillRect(0, 0, w * .16, h);
  return c;
})();
const rightPageTexShared = tex(rightPageCanvas);
const paperEdge = (() => {
  const { c, x } = cv(64, 256);
  x.fillStyle = '#e9e3d4'; x.fillRect(0, 0, 64, 256);
  x.fillStyle = 'rgba(120,110,90,.18)';
  for (let y = 0; y < 256; y += 4) x.fillRect(0, y, 64, 1);
  return tex(c);
})();

/* ---------- 书：排布 ---------- */
const ROW_X0 = P(665, 0, .52).x, ROW_X1 = P(1050, 0, .52).x;
const ROW_CX = (ROW_X0 + ROW_X1) / 2;
const books = [];
const hitMeshes = [];

function makeBook(b, T, H, row) {
  const grp = new THREE.Group();
  const ct = Math.min(.012, T * .16);
  const PW = BD - .08, PHh = BH - .1;
  const paper = mat(b.spine, .88);
  const mkHit = m => { m.userData.book = b; hitMeshes.push(m); return m; };

  const back = new THREE.Mesh(rbox(ct, H, BD, .006, 2), paper);
  back.position.set(-T / 2 + ct / 2, 0, 0);
  back.castShadow = back.receiveShadow = true; grp.add(mkHit(back));

  const pagesMat = matM(b.spine, .92, paperEdge);
  const pages = new THREE.Mesh(rbox(T - 2 * ct - .004, H - .06, BD - .05, .01), pagesMat);
  pages.position.z = -.02; pages.castShadow = pages.receiveShadow = true; grp.add(mkHit(pages));

  const spine = new THREE.Mesh(rbox(T, H, .05, .018), paper);
  spine.position.z = BD / 2 - .02; spine.castShadow = true; grp.add(mkHit(spine));

  const spineMat = b.row === 1
    ? new THREE.MeshBasicMaterial({ map: spineTex(b, H), color: 0xcccccc })
    : matM(b.spine, .85, spineTex(b, H));
  const spineFace = new THREE.Mesh(new THREE.PlaneGeometry(T * .98, H * .995), spineMat);
  spineFace.position.z = BD / 2 + .0062; grp.add(mkHit(spineFace));

  const hinge = new THREE.Group();
  hinge.position.set(T / 2 - ct / 2, 0, BD / 2 - .02);
  grp.add(hinge);

  const coverBoard = new THREE.Mesh(rbox(ct, H, BD, .006, 2), paper);
  coverBoard.position.z = -BD / 2 + .02; coverBoard.castShadow = coverBoard.receiveShadow = true;
  hinge.add(mkHit(coverBoard));

  const outerCover = new THREE.Mesh(new THREE.PlaneGeometry(BD - .02, H - .02), matM(b.spine, .86, null));
  outerCover.position.set(ct / 2 + .0012, 0, 0);
  outerCover.rotation.y = Math.PI / 2;
  hinge.add(mkHit(outerCover));

  const leftPage = new THREE.Mesh(new THREE.PlaneGeometry(PW, PHh), matM('#ffffff', .9, null));
  leftPage.position.set(-ct / 2 - .0015, 0, 0);
  leftPage.rotation.y = -Math.PI / 2;
  hinge.add(mkHit(leftPage));

  const rightPage = new THREE.Mesh(new THREE.PlaneGeometry(PW, PHh), mat('#fff', .9));
  rightPage.material.map = rightPageTexShared;
  rightPage.position.set((T - 2 * ct - .004) / 2 + .002, 0, -.02);
  rightPage.rotation.y = Math.PI / 2;
  grp.add(mkHit(rightPage));

  b.grp = grp; b.hinge = hinge; b.outerCover = outerCover; b.leftPage = leftPage; b.T = T; b.H = H;
  b.pull = 0; b.pullv = 0; b.side = 0; b.sidev = 0; b.lean = 0; b.leanv = 0; b.near = 0; b.nearv = 0;
  b.home = new THREE.Vector3();
  scene.add(grp);
  return grp;
}

{
  const entries = document.querySelectorAll('#portfolio li h2');
  const spacing = (ROW_X1 - ROW_X0) / entries.length;
  entries.forEach((entry, index) => {
    const book = ATLAS[index];
    book.name = entry.textContent;
    book.title = book.name;
    book.sum = '点击打开项目';
    const thickness = spacing * .78, height = 2.04;
    const group = makeBook(book, thickness, height, 0);
    book.home.set(ROW_X0 + spacing * (index + .5), SHELF.hi + height / 2, SHELF.zf - .08 - BD / 2);
    book.boardY = SHELF.hi;
    group.position.copy(book.home);
    books.push(book);
  });
}

/* 屏幕坐标工具 */
const _v = new THREE.Vector3();
function toScreen(v) {
  _v.copy(v).project(camera);
  return { x: (_v.x * .5 + .5) * innerWidth, y: (-_v.y * .5 + .5) * innerHeight, z: _v.z };
}
function bookTopFront(b) {
  return new THREE.Vector3(b.home.x, b.home.y + b.H / 2, b.home.z + BD / 2 + .62 * b.pull);
}

/* ---------- 相机位姿 ---------- */
let mn = 0, mnTween = null;
const camKRef = { v: 1 };
function poseFar() {
  const asp = innerWidth / innerHeight, port = asp < 1;
  const roomZ = CZ * (port ? 1 + (1 - asp) * 1.1 : 1);
  const roomX = port ? mix(0, ROW_CX + .3, clamp((1 - asp) * 2)) : 0;
  return { x: roomX, y: CY + (port ? .6 : 0), z: roomZ, lookY: CY - (port ? .2 : 0) };
}
function poseNear() {
  const asp = innerWidth / innerHeight;
  const fy = (innerHeight / 2) / Math.tan(13.5 * Math.PI / 180);
  const dH = BH * fy / (.46 * innerHeight);
  const wide = asp < 1 ? .94 : .68;
  const dW = (ROW_X1 - ROW_X0 + .6) * fy / (wide * innerWidth);
  const d = Math.max(dH, dW);
  const cy = SHELF.hi + BH / 2 - .15;
  const f = poseFar();
  const z = Math.min(SHELF.zf + d, f.z);
  return { x: ROW_CX + .25, y: cy + .25, z, lookY: cy };
}
function setMn(to, dur = 1.2, ease = out3) {
  mnTween = { from: mn, to, t: 0, dur, ease };
}

/* ---------- 夜空贴片 ---------- */
const HOMO = (p, w, h) => {
  const [x0, y0] = p[0], [x1, y1] = p[1], [x2, y2] = p[2], [x3, y3] = p[3];
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, hh = (dx1 * sy - sx * dy1) / den;
  const a = (x1 - x0 + g * x1) / w, b = (y1 - y0 + g * y1) / w;
  const c = (x3 - x0 + hh * x3) / h, d = (y3 - y0 + hh * y3) / h;
  return `matrix3d(${a},${b},0,${g},${c},${d},0,${hh},0,0,1,0,${x0},${y0},0,1)`;
};

class Sky {
  constructor(b) {
    this.b = b;
    this.div = document.createElement('div');
    this.div.className = 'tile';
    this.canvas = document.createElement('canvas');
    this.div.appendChild(this.canvas);
    tilesEl.appendChild(this.div);
    this.w = 1; this.h = 1; this.d = Math.min(devicePixelRatio || 1, 1.5);
    this.alloc = false;
    const r = rng(100 + b.i);
    this.stars = Array.from({ length: 160 }, () => ({ x: r(), y: r(), s: r(), ox: 0, oy: 0, vx: 0, vy: 0 }));
    this.px = .5; this.py = .5; this.ax = .5; this.ay = .5;
    this.hasPointer = false;
    this.shots = [];
    this.nextShot = 1.2;
    this.preview = true;
    this.t = r() * 8;
    this.sq = 1;
    this.hintTime = 0;
  }
  size(w, h) {
    this.w = Math.max(1, w); this.h = Math.max(1, h);
    this.div.style.width = this.w + 'px';
    this.div.style.height = this.h + 'px';
    if (!this.alloc) return;
    this.canvas.width = Math.round(this.w * this.d);
    this.canvas.height = Math.round(this.h * this.d);
  }
  place(points, radius, shadow, opacity, clip) {
    if (opacity <= .002) { this.div.classList.remove('is-shown'); return; }
    this.div.classList.add('is-shown');
    this.div.style.transform = HOMO(points, this.w, this.h);
    this.div.style.borderRadius = radius + 'px';
    this.div.style.boxShadow = shadow > .01 ? `0 ${18 * shadow}px ${50 * shadow}px rgba(0,0,0,${.55 * shadow}),0 0 0 1px rgba(241,236,226,${.14 * shadow})` : 'none';
    this.div.style.opacity = opacity;
    this.div.style.clipPath = clip || 'none';
  }
  hide() { this.div.classList.remove('is-shown'); }
  pointerMove(cx, cy) {
    const r = this.div.getBoundingClientRect();
    this.px = clamp((cx - r.left) / Math.max(1, r.width));
    this.py = clamp((cy - r.top) / Math.max(1, r.height));
    this.hasPointer = true;
  }
  shoot(cx, cy) {
    const r = this.div.getBoundingClientRect();
    const x = clamp((cx - r.left) / Math.max(1, r.width)), y = clamp((cy - r.top) / Math.max(1, r.height));
    this.shots.push({ t: 0, x, y, a: .35 + Math.random() * .3 });
  }
  step(dt, now) {
    if (!this.alloc) {
      this.canvas.width = Math.round(this.w * this.d);
      this.canvas.height = Math.round(this.h * this.d);
      this.alloc = true;
    }
    const x = this.canvas.getContext('2d');
    const W = this.canvas.width, H = this.canvas.height, d = this.d;
    this.t += dt;
    const t = this.t;
    if (this.preview || !this.hasPointer) {
      this.px = .5 + .32 * Math.sin(.45 * t);
      this.py = .5 + .22 * Math.sin(.31 * t + 1);
    }
    const kk = ex(dt, .25);
    this.ax += (this.px - this.ax) * kk;
    this.ay += (this.py - this.ay) * kk;

    // 背景
    const src = srcOf(this.b);
    if (src) {
      const par = this.b.row === 0;
      const sc = Math.max(W / src.w0, H / src.h0) * 1.08;
      const dw = src.w0 * sc, dh = src.h0 * sc;
      const off = par ? .04 : .03;
      const dx = (W - dw) / 2 - (this.ax - .5) * W * off;
      const dy = (H - dh) / 2 - (this.ay - .5) * H * off;
      x.drawImage(src.el, src.x0, src.y0, src.w0, src.h0, dx, dy, dw, dh);
    } else { x.fillStyle = '#05060f'; x.fillRect(0, 0, W, H); }
    x.fillStyle = radial(x, W / 2, H / 2, .35 * Math.min(W, H), .75 * Math.max(W, H), [[0, 'rgba(3,4,12,0)'], [1, 'rgba(3,4,12,.55)']]);
    x.fillRect(0, 0, W, H);

    // 星点排斥
    const reach = .22 * Math.min(W, H), pxp = this.ax * W, pyp = this.ay * H;
    for (const s of this.stars) {
      const sx = s.x * W, sy = s.y * H;
      const dx = sx - pxp, dy = sy - pyp, dist = Math.hypot(dx, dy);
      let tx = 0, ty = 0;
      if (dist < reach) {
        const f = Math.pow(1 - dist / reach, 2) * reach * .5;
        const len = Math.max(1e-3, dist);
        tx = dx / len * f; ty = dy / len * f;
      }
      s.vx += (tx - s.ox) * .055 - s.vx * .3;
      s.vy += (ty - s.oy) * .055 - s.vy * .3;
      s.ox += s.vx * dt * 60; s.oy += s.vy * dt * 60;
      const tw = .45 + .55 * Math.sin(t * (1 + 2 * s.s) + 40 * s.s);
      x.fillStyle = '#f6ecd6';
      x.globalAlpha = (.25 + .6 * s.s) * tw;
      x.beginPath(); x.arc(sx + s.ox, sy + s.oy, (.6 + 1.4 * s.s) * d, 0, 7); x.fill();
    }
    x.globalAlpha = 1;

    // 星座自绘
    const cyc = (t % 9) / 9;
    const drawP = clamp(cyc / .45), fade = 1 - clamp((cyc - .8) / .2);
    if (fade > 0 && this.b.stars) {
      const pts = this.b.stars.map(([a, b2]) => [W * (.12 + a * .76), H * (.12 + b2 * .76)]);
      const segs = pts.slice(1);
      const total = segs.length, prog = drawP * total;
      x.strokeStyle = `rgba(232,206,140,${.75 * fade})`; x.lineWidth = 1.3 * d;
      for (let i = 0; i < Math.floor(prog); i++) {
        x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
        for (let j = 1; j <= i; j++) x.lineTo(pts[j][0], pts[j][1]);
        x.stroke();
      }
      if (prog > 0 && prog < total) {
        const a = Math.floor(prog), f = prog - a;
        x.beginPath(); x.moveTo(pts[0][0], pts[0][1]);
        for (let j = 1; j <= a; j++) x.lineTo(pts[j][0], pts[j][1]);
        const nx = mix(pts[a][0], pts[a + 1][0], f), ny = mix(pts[a][1], pts[a + 1][1], f);
        x.lineTo(nx, ny); x.stroke();
      }
      for (let i = 0; i <= Math.min(total, Math.floor(prog) + 1); i++) {
        const p = pts[Math.min(i, total)];
        x.fillStyle = `rgba(255,243,214,${fade})`;
        x.beginPath(); x.arc(p[0], p[1], 9 * d, 0, 7); x.globalAlpha = .35; x.fill();
        x.globalAlpha = 1; x.beginPath(); x.arc(p[0], p[1], 3 * d, 0, 7); x.fill();
      }
    }

    // 流星
    this.nextShot -= dt;
    if (this.nextShot <= 0) {
      this.shots.push({ t: 0, x: .2 + Math.random() * .5, y: .08 + Math.random() * .3, a: .35 + Math.random() * .3 });
      this.nextShot = 3.5 + Math.random() * 2;
    }
    for (let i = this.shots.length - 1; i >= 0; i--) {
      const s = this.shots[i]; s.t += dt;
      if (s.t > 1.1) { this.shots.splice(i, 1); continue; }
      const head = out3(clamp(s.t / .9)) * .35;
      const hx = (s.x + Math.cos(s.a) * head) * W, hy = (s.y + Math.sin(s.a) * head) * H;
      const len = .6 * .35 * Math.min(W, H);
      const tx = hx - Math.cos(s.a) * len, ty = hy - Math.sin(s.a) * len;
      const al = 1 - clamp((s.t - .6) / .5);
      const g = x.createLinearGradient(hx, hy, tx, ty);
      g.addColorStop(0, `rgba(255,246,226,${al})`); g.addColorStop(1, 'rgba(255,246,226,0)');
      x.strokeStyle = g; x.lineWidth = 2 * d;
      x.beginPath(); x.moveTo(hx, hy); x.lineTo(tx, ty); x.stroke();
    }

    // 图注
    x.fillStyle = 'rgba(244,238,228,.6)'; x.font = `400 ${13 * d}px Inter`; x.textAlign = 'left';
    x.fillText(this.b.title, 24 * d, H - 46 * d);
    x.fillStyle = 'rgba(244,238,228,.86)'; x.font = `600 ${13 * d}px Inter`;
    x.fillText(String(this.b.i + 1).padStart(2, '0') + '  ' + (this.b.gname || this.b.name), 24 * d, H - 26 * d);
  }
}
books.forEach(b => { b.sky = new Sky(b); });

/* ---------- 状态 ---------- */
const st = {
  mode: 'shelf', o: 0, openB: null, full: 0, lamp: 1, lampOn: true, lampB: 1,
  qa: 1, ready: false, locked: 0, list: 0, listAim: 0, listScroll: 0, away: 0, awayMode: null,
  hover: -1, hoverT: 0, card: 0, cardB: -1, kb: -1, kbMode: false, pointer: { x: 0, y: 0, in: false }
};

/* ---------- 悬停 ---------- */
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function rayHit(cx, cy) {
  ndc.set((cx / innerWidth) * 2 - 1, -(cy / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(hitMeshes, false);
  return hits.length ? hits[0].object.userData.book.i : -1;
}
function springUpdate(b, dt) {
  const steps = Math.max(1, Math.round(dt * 120)), h = dt * 60 / steps;
  const run = (obj, key, target) => {
    for (let i = 0; i < steps; i++) {
      obj[key + 'v'] += (.055 * (target - obj[key]) - .3 * obj[key + 'v']) * h;
      obj[key] += obj[key + 'v'] * h;
    }
  };
  run(b, 'pull', b.targetPull || 0);
  run(b, 'side', b.targetSide || 0);
  run(b, 'lean', b.targetLean || 0);
  run(b, 'near', b.targetNear || 0);
}

/* ---------- 文案面板 ---------- */
let labelShowT = 0;
function updateLabel(dt) {
  const b = st.hover >= 0 ? books[st.hover] : null;
  if (!b || st.mode !== 'shelf' || st.list > .02) { labelEl.classList.remove('is-on'); return; }
  if (labelH2.textContent !== (b.gname || b.name)) {
    labelH2.textContent = b.gname || b.name;
    labelP.textContent = b.sum;
  }
  const anchor = new THREE.Vector3(b.home.x, b.home.y - b.H / 2 - .12, SHELF.zf + .05);
  const s = toScreen(anchor);
  const lw = labelEl.offsetWidth || 260;
  const left = clamp(s.x - 8, 16, innerWidth - lw - 16);
  const wordsH = 74;
  const lineH = Math.max(40, innerHeight - wordsH - 58 - s.y);
  labelEl.style.transform = `translate(${left}px,${s.y}px)`;
  labelEl.style.setProperty('--lineH', lineH + 'px');
  labelEl.classList.add('is-on');
}

/* ---------- 开本 ---------- */
const CARD_K = () => clamp(.2 * innerWidth, 190, 330) / innerWidth;
function topOfBooks() {
  let top = 1e9;
  for (const b of books) {
    const s = toScreen(new THREE.Vector3(b.home.x, b.home.y + b.H / 2, b.home.z + BD / 2));
    top = Math.min(top, s.y);
  }
  return top;
}
let cardPointsSaved = null;

function cardQuad(b) {
  const W = innerWidth, H = innerHeight;
  const top = topOfBooks(), l = top - 12;
  const k = clamp((l - 12) / H, .07, CARD_K());
  const w = W * k, h = H * k;
  const anchor = toScreen(new THREE.Vector3(b.home.x, b.home.y + b.H / 2, b.home.z + BD / 2));
  const x = clamp(anchor.x - w / 2, 14, W - w - 14);
  const y = l - h;
  const s = .9 + .1 * out3(st.card);
  const cx = x + w / 2, cy = y + h;
  const hw = w * s / 2, hh = h * s;
  return [[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy], [cx - hw, cy]];
}

const spread = { target: new THREE.Vector3(), d: 10, quat: new THREE.Quaternion() };
function computeSpread(b) {
  const W = innerWidth, H = innerHeight;
  const fy = (H / 2) / Math.tan(13.5 * Math.PI / 180);
  const want = Math.min(Math.max(.64 * W, 2 * 330), .92 * W);
  const d = Math.max(3.04 * fy / want, BH * fy / (.78 * H), 6.2);
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  spread.target.copy(camera.position).addScaledVector(fwd, d)
    .addScaledVector(up, .03 * 2 * d * Math.tan(13.5 * Math.PI / 180))
    .addScaledVector(right, BD / 2 - .02);
  spread.d = d;
  spread.quat.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2));
  st.pageOK = (want / 2) >= 280;
}

function openBook(i) {
  if (st.mode !== 'shelf' || st.locked > 0) return;
  const b = books[i];
  st.mode = 'opening'; st.openB = b; st.o = 0; st.full = 0;
  st.cardB = st.cardB === i ? st.cardB : st.cardB;
  cardPointsSaved = (st.card > .05 && st.cardB === i) ? cardQuad(b) : null;
  body.classList.add('is-leaving-shelf');
  labelEl.classList.remove('is-on');
  computeSpread(b);
  if (!b.outerCover.material.map) { b.outerCover.material.map = coverTex(b); b.outerCover.material.needsUpdate = true; }
  if (!b.leftPage.material.map) { b.leftPage.material.map = leftPageTex(b); b.leftPage.material.needsUpdate = true; }
  renderer.setPixelRatio(DPR_HI);
  renderer.setSize(innerWidth, innerHeight, false);
  dirty = 4;
}
function putBack() {
  if (st.mode !== 'open' && st.mode !== 'opening') return;
  st.mode = 'closing';
  cardPointsSaved = null;
  st.full = 0;
  body.classList.remove('is-in');
  tilesEl.querySelectorAll('.tile').forEach(t => t.classList.remove('is-active'));
}
function finishClose() {
  const b = st.openB;
  st.mode = 'shelf'; st.o = 0; st.openB = null; st.full = 0;
  body.classList.remove('is-reading', 'is-leaving-shelf');
  renderer.setPixelRatio(DPR_BASE);
  renderer.setSize(innerWidth, innerHeight, false);
  if (b) {
    b.grp.position.copy(b.home);
    b.grp.quaternion.identity();
    b.hinge.rotation.y = 0;
    b.pull = 1; b.pullv = 0;
    b.sky.hide();
  }
  dirty = 4;
}

/* 打开时书的身姿 */
function placeBookOpen(b, o) {
  const p0 = b.home.clone().add(new THREE.Vector3(0, .03, .62));
  const p1 = b.home.clone().add(new THREE.Vector3(0, .07, 1.85));
  const tgt = spread.target;
  let p;
  if (o < .3) {
    const t = out3(o / .3);
    p = p0.clone().lerp(p1, t);
  } else {
    const t = inOut3((o - .3) / .7);
    p = p1.clone().lerp(tgt, t);
    p.y -= .22 * Math.pow(Math.sin(Math.PI * t), 2);
  }
  b.grp.position.copy(p);
  const startQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-mix(.11, .2, win(0, .34, o)), 0, 0));
  const turn = win(.2, .9, o);
  b.grp.quaternion.copy(startQ).slerp(spread.quat, turn);
  const roll = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), .16 * Math.sin(Math.PI * turn));
  b.grp.quaternion.multiply(roll);
  b.hinge.rotation.y = -2.86 * win(.28, 1, o);
}

/* 页面四点 */
const pageCorners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function pageScreenQuad(b) {
  const page = b.grp.children.find(c => c.geometry && c.geometry.parameters && c.geometry.parameters.width === BD - .08 && c.rotation && Math.abs(c.rotation.y - Math.PI / 2) < .01);
  if (!page) return null;
  const g = page.geometry.parameters;
  const hw = g.width / 2, hh = g.height / 2;
  const pts = [[-hw, hh], [hw, hh], [hw, -hh], [-hw, -hh]];
  pts.forEach(([x, y], k) => {
    _v.set(x, y, 0);
    page.localToWorld(_v);
    const s = toScreen(_v);
    pageCorners[k].set(s.x, s.y, 0);
  });
  return pageCorners;
}

/* ---------- 主循环 ---------- */
let last = performance.now(), time = 0, dirty = 4, frames = 0;
let uiArmed = false;
const Ht = { x: 0, y: 0 }, peek = { v: 0 };

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  if (st.locked > 0) st.locked = Math.max(0, st.locked - dt);

  // 相机
  if (mnTween) {
    mnTween.t += dt / mnTween.dur;
    const k = clamp(mnTween.t);
    mn = mix(mnTween.from, mnTween.to, mnTween.ease(k));
    if (k >= 1) mnTween = null;
  }
  const f = poseFar(), n = poseNear();
  const px2 = mix(f.x, n.x, mn), py2 = mix(f.y, n.y, mn), pz = mix(f.z, n.z, mn), ly = mix(f.lookY, n.lookY, mn);
  const kd = Math.max(.6, (pz - SHELF.zf) / 10.4);
  camKRef.v = kd;
  const look = (st.mode !== 'shelf' ? .35 : 1) * (REDUCED || !HOVER ? 0 : 1);
  const r = 1 - .55 * mn;
  camera.position.set(px2 + Ht.x * 1.3 * r * kd * look, py2 - Ht.y * .6 * r * kd * look, pz);
  camera.lookAt(px2, ly + .38 * kd * peek.v * mn, 0);
  camera.updateMatrixWorld();

  // 书的弹簧
  for (let i = 0; i < books.length; i++) {
    const b = books[i];
    if (b === st.openB) { b.targetPull = 0; b.targetSide = 0; b.targetLean = 0; b.targetNear = 0; continue; }
    const on = st.mode === 'shelf' && st.hover === i && !st.kbMode;
    b.targetPull = on ? 1 : 0;
    b.targetSide = (st.hover >= 0 && st.mode === 'shelf') ? Math.sign(i - st.hover) / Math.abs(i - st.hover || 1) : 0;
    b.targetLean = (st.mode !== 'shelf') ? -Math.sign(i - (st.openB ? st.openB.i : i)) / Math.pow(Math.abs(i - (st.openB ? st.openB.i : i)) || 1, 1.4) : 0;
    b.targetNear = 0;
    springUpdate(b, dt);
    if (b === st.openB) continue;
    b.grp.position.set(b.home.x + .016 * b.side, b.home.y + .03 * b.pull, b.home.z + .62 * b.pull);
    b.grp.rotation.set(-.11 * b.pull, 0, .045 * b.lean);
    b.grp.quaternion.setFromEuler(b.grp.rotation);
  }

  // 开本时间线
  if (st.mode === 'opening' || st.mode === 'closing') {
    const rate = st.mode === 'opening' ? dt / 1.6 : -dt * .72;
    st.o = clamp(st.o + rate);
    if (st.mode === 'opening' && st.o >= 1) {
      st.mode = 'open';
      body.classList.add('is-reading');
      st.openB.sky.preview = true;
      window.showProject(st.openB.i);
    }
    if (st.mode === 'closing' && st.o <= .01) finishClose();
  }
  if (st.mode !== 'shelf' && st.openB) {
    placeBookOpen(st.openB, st.o);
    if (st.o > .32) {
      const d0 = st.openB.home.distanceTo(camera.position), d1 = spread.target.distanceTo(camera.position);
      const z = clamp(1 - .55 * win(.2, 1, st.o));
    }
  }

  // 全屏
  if (st.mode === 'full' || (st.mode === 'open' && st.full > 0)) {
    st.full = clamp(st.full + (st.mode === 'full' ? dt / .6 : -dt / .83));
    if (st.mode === 'full' && st.full >= 1) body.classList.add('is-in');
    if (st.mode === 'open' && st.full <= 0) body.classList.remove('is-in');
  }

  // 灯光混合
  const lampT = st.lampOn ? Math.min(1, st.lamp + dt / .22) : Math.max(0, st.lamp - dt / .45);
  st.lamp = lampT;
  const lampB = st.lampOn ? out3(st.lamp) : Math.pow(st.lamp, 3);
  st.lampB = lampB;
  if (!st.ready) st.qa = 1; else st.qa = Math.max(0, st.qa - dt / 1.1);
  const zo = st.mode === 'full' ? 1 : (st.mode === 'shelf' ? 0 : win(.2, 1, st.o)) || (st.awayMode === 'contact' ? .75 * st.away : 0);
  const nn = 1 - .78 * zo;
  const o = nn * (1 - .55 * inOut3(st.qa)) * (1 - .6 * .92 * st.list) * (1 - .35 * st.away);
  bulb.getWorldPosition(bulbWorld);
  spot.position.copy(bulbWorld).add(new THREE.Vector3(-.4, 1.6, 2.6));
  spot.target.position.set(ROW_CX + .3, 8.0, -.4);
  spot.intensity = 46 * lampB * o * (st.list > .02 ? .6 : 1);
  glowL.intensity = 13 * lampB * o;
  bounce.intensity = 9 * (.06 + .94 * lampB) * o;
  hemi.intensity = .9 * .85 * 1.45 * o;
  hemi.groundColor.setStyle(lampB > .5 ? '#33261c' : '#1a202e');
  fill.intensity = .85 * .9 * 1.1 * (1 + .9 * (1 - lampB)) * o;
  warm2.intensity = 3.5 * lampB * o;
  renderer.toneMappingExposure = 1 + .32 * (1 - lampB) * (1 - .8 * zo);
  bulbMat.color.setStyle(lampB > .5 ? '#fff6e6' : '#57524b');
  liningMat.color.setStyle(lampB > .5 ? '#ffd9a4' : '#37322c');
  halo.material.opacity = .7 * lampB * (1 - .88 * st.list);
  moonPatch.material.opacity = .075 * (1 + 1.2 * (1 - lampB)) * (.35 + .65 * nn);
  const camK = camKRef.v;
  readL.intensity = ((st.mode === 'shelf' ? 0 : 46 * win(0, .6, st.o)) + (st.awayMode === 'contact' ? 30 * st.away : 0)) * Math.pow(camK, 1.3);
  readL.distance = 13 * camK;
  readL.position.copy(camera.position).add(new THREE.Vector3(.9, 1.3, -1.2).multiplyScalar(camK));
  listL.intensity = 26 * 1.45 * st.list;
  listL.position.copy(camera.position).add(new THREE.Vector3(0, 0, -6));
  vignetteEl.style.opacity = String(1 - (st.list > .02 ? st.list : zo));
  grainEl.style.opacity = String(.07 * (1 - zo));
  if (st.lamp < 1) dirty = Math.max(dirty, 1);
  if (pz !== undefined) dirty = Math.max(dirty, mnTween ? 1 : 0);
  if (st.mode !== 'shelf') dirty = Math.max(dirty, 1);

  // 浮尘
  dustMat.uniforms.uT.value = time;
  dustMat.uniforms.uB.value = o * (.1 + .9 * lampB) * (1 - .8 * zo);
  dustMat.uniforms.uLamp.value.copy(bulbWorld);
  dustMat.uniforms.uDir.value.copy(spot.target.position).sub(bulbWorld).normalize();
  dustMat.uniforms.uSize.value = renderer.domElement.height / (2 * Math.tan(13.5 * Math.PI / 180));

  // 灯光摇摆
  if (!REDUCED) {
    head.rotation.z = .012 * Math.sin(.55 * time) + .05 * 0;
    head.rotation.x = .006 * Math.cos(.385 * time);
  }

  // 舷窗
  paintSky(time);

  // 悬停与卡片
  if (st.mode === 'shelf' && st.ready && st.locked <= 0) {
    if (HOVER && st.pointer.in && !st.kbMode) {
      const h = rayHit(st.pointer.x, st.pointer.y);
      if (h !== st.hover) { st.hover = h; st.hoverT = 0; }
      canvas.classList.toggle('is-over', h >= 0 || overShade());
    } else if (!HOVER && st.hover >= 0) { /* 触屏：保留选中 */ }
    else canvas.classList.remove('is-over');
  } else canvas.classList.remove('is-over');
  updateLabel(dt);

  let cardTarget = 0;
  if (st.hover >= 0 && st.mode === 'shelf' && !st.kbMode && st.list < .02 && st.away < .02) {
    st.hoverT += dt;
    if (st.hoverT > .3) cardTarget = 1;
    if (st.cardB !== st.hover) {
      if (st.card > .05) cardTarget = -1;
      else st.cardB = st.hover;
    }
  }
  st.card = clamp(st.card + (cardTarget === -1 ? -dt / .2 : (cardTarget ? dt / .42 : -dt / .2)));

  // 贴片摆放
  placeTiles();

  // 阴影
  if (dirty > 0) { renderer.shadowMap.needsUpdate = true; dirty--; }
  if (st.mode !== 'full') renderer.render(scene, camera);

  frames++;
  if (!uiArmed && st.ready) { uiArmed = true; setTimeout(() => { body.classList.add('ui-in'); document.querySelectorAll('nav.menu,.views,a.mark').forEach(e => { e.style.pointerEvents = 'auto'; }); }, 1760); }
  requestAnimationFrame(frame);
}

function overShade() {
  ndc.set((st.pointer.x / innerWidth) * 2 - 1, -(st.pointer.y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  return raycaster.intersectObject(shadeInner, true).length > 0;
}

/* ---------- 贴片摆放 ---------- */
function placeTiles() {
  const b = st.openB;
  for (const bb of books) if (bb !== b) bb.sky.hide();
  if (!b) {
    if (st.hover >= 0 && st.card > .01 && st.mode === 'shelf') {
      const cb = books[st.cardB >= 0 ? st.cardB : st.hover];
      const q = cardQuad(cb);
      cb.sky.size(innerWidth, innerHeight);
      cb.sky.div.style.transformOrigin = '0 0';
      const w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
      const h = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
      cb.sky.size(w, h);
      cb.sky.preview = true;
      cb.sky.place(q, 10, 1, clamp(2.5 * st.card), 'none');
      cb.sky.step(1 / 60, time);
      const anchor = toScreen(new THREE.Vector3(cb.home.x, cb.home.y - cb.H / 2 - .1, SHELF.zf + .05));
      const cardBottom = Math.max(q[2][1], q[3][1]);
      tetherEl.style.left = (q[0][0] + (q[1][0] - q[0][0]) / 2) + 'px';
      tetherEl.style.top = (cardBottom) + 'px';
      tetherEl.style.height = Math.max(0, anchor.y - 4 - cardBottom) + 'px';
      tetherEl.style.transform = 'scaleY(' + (.2 <= st.card ? out3(clamp(st.card)) : 0) + ')';
    } else {
      tetherEl.style.transform = 'scaleY(0)';
      books.forEach(x => x.sky.hide());
    }
    return;
  }
  tetherEl.style.transform = 'scaleY(0)';
  const pq = pageScreenQuad(b);
  if (!pq) { b.sky.hide(); return; }
  const [tl, tr, , bl] = pq;
  const pageW = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]);
  const pageH = Math.hypot(bl[0] - tl[0], bl[1] - tl[1]);
  const tileW = pageH * (innerWidth / innerHeight);
  const cx = (tl[0] + tr[0] + pq[2][0] + bl[0]) / 4, cy = (tl[1] + tr[1] + pq[2][1] + bl[1]) / 4;
  const ux = [(tr[0] - tl[0]) / pageW, (tr[1] - tl[1]) / pageH], uy = [(bl[0] - tl[0]) / pageH, (bl[1] - tl[1]) / pageH];
  const quad = (w, h) => {
    const hw = w / 2, hh = h / 2;
    return [
      [cx - ux[0] * hw - uy[0] * hh, cy - ux[1] * hw - uy[1] * hh],
      [cx + ux[0] * hw - uy[0] * hh, cy + ux[1] * hw - uy[1] * hh],
      [cx + ux[0] * hw + uy[0] * hh, cy + ux[1] * hw + uy[1] * hh],
      [cx - ux[0] * hw + uy[0] * hh, cy - ux[1] * hw + uy[1] * hh]
    ];
  };
  const land = win(.6, .98, st.o);
  let q = quad(tileW, pageH), clip = 'none', radius = 0, shadow = 0, opacity = land;
  const pagePoly = `polygon(${pq.map(p => `${p[0]}px ${p[1]}px`).join(',')})`;
  if (st.o < .6 && cardPointsSaved) {
    q = cardPointsSaved; opacity = 1; radius = 10; shadow = 1;
  } else if (land < 1 && cardPointsSaved) {
    q = cardPointsSaved.map((p, k) => [mix(p[0], quad(tileW, pageH)[k][0], land), mix(p[1], quad(tileW, pageH)[k][1], land)]);
    opacity = 1; radius = 10 * (1 - land); shadow = 1 - land;
    if (land > .02) clip = pagePoly;
  } else if (land < 1) {
    opacity = land;
  } else {
    clip = pagePoly;
  }
  if (st.full > 0) {
    const e = st.full;
    const fullQ = [[0, 0], [innerWidth, 0], [innerWidth, innerHeight], [0, innerHeight]];
    q = quad(tileW, pageH).map((p, k) => [mix(p[0], fullQ[k][0], e), mix(p[1], fullQ[k][1], e)]);
    if (e > .98) { q = fullQ; clip = 'none'; }
    else if (e > .02) { radius = 10 * (1 - e); shadow = 1 - e; }
    opacity = 1;
  }
  if (st.mode === 'full' && st.full >= 1) {
    b.sky.div.style.transform = 'none';
    b.sky.div.style.clipPath = 'none';
    b.sky.div.style.borderRadius = '0px';
    b.sky.div.style.boxShadow = 'none';
    b.sky.div.style.opacity = '1';
    b.sky.div.classList.add('is-shown', 'is-active');
    b.sky.size(innerWidth, innerHeight);
    b.sky.preview = false;
    b.sky.step(1 / 60, time);
    return;
  }
  b.sky.div.classList.toggle('is-active', body.classList.contains('is-in'));
  const w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
  const h = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
  b.sky.size(Math.max(1, w), Math.max(1, h));
  b.sky.preview = st.mode === 'open' ? true : false;
  b.sky.place(q, radius, shadow, opacity, clip);
  b.sky.step(1 / 60, time);
}

/* ---------- 输入 ---------- */
let lastPX = 0, lastPY = 0;
addEventListener('pointermove', e => {
  const dx = e.clientX - lastPX, dy = e.clientY - lastPY;
  lastPX = e.clientX; lastPY = e.clientY;
  st.pointer.x = e.clientX; st.pointer.y = e.clientY; st.pointer.in = true;
  if (HOVER) {
    Ht.x += (clamp(e.clientX / innerWidth * 2 - 1, -1, 1) - Ht.x) * .25;
    Ht.y += (clamp(e.clientY / innerHeight * 2 - 1, -1, 1) - Ht.y) * .25;
    peek.v += ((1 - win(.04, .24, e.clientY / innerHeight)) - peek.v) * .1;
  }
  if (st.kbMode && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) st.kbMode = false;
  if (st.mode === 'full' && st.openB) st.openB.sky.pointerMove(e.clientX, e.clientY);
  if (st.awayMode === 'contact') globeWind(dx, dy);
  tagEl.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
}, { passive: true });
addEventListener('pointerleave', () => { st.pointer.in = false; Ht.x = 0; Ht.y = 0; });

canvas.addEventListener('pointerdown', e => {
  if (st.mode === 'shelf') {
    const i = rayHit(e.clientX, e.clientY);
    if (overShade() && HOVER) { toggleLamp(); return; }
    const topLeft = toScreen(new THREE.Vector3(SHELF.x0, SHELF.top, SHELF.zf));
    const bottomRight = toScreen(new THREE.Vector3(SHELF.x1, SHELF.lo, SHELF.zf));
    const onShelf = e.clientX >= topLeft.x && e.clientX <= bottomRight.x &&
      e.clientY >= topLeft.y && e.clientY <= bottomRight.y;
    if (mn < .95 && (i >= 0 || onShelf)) setMn(1);
    else if (i >= 0) openBook(i);
    else if (mn >= .95 && !onShelf) setMn(0);
    return;
  }
  if (st.mode === 'open' || st.mode === 'full') {
    if (st.mode === 'open') {
      if (st.pageOK) {
        st.mode = 'full';
        st.full = Math.max(st.full, .001);
        st.openB.sky.preview = false;
        dirty = 4;
      }
    } else if (st.mode === 'full') {
      st.openB.sky.shoot(e.clientX, e.clientY);
      if (!inHint.classList.contains('is-used')) inHint.classList.add('is-used');
    }
  }
});
// 触屏：第一下选中
canvas.addEventListener('pointerup', e => {
  if (!HOVER && st.mode === 'shelf' && !e.isPrimary) return;
});
const projectDialog = document.getElementById('portfolio');
projectDialog.addEventListener('close', () => {
  if (st.mode === 'open') putBack();
});
addEventListener('keydown', e => {
  if (projectDialog.open) return;
  const k = e.key;
  if (k === 'Escape') {
    if (st.mode === 'full') { st.mode = 'open'; st.full = 0; body.classList.remove('is-in'); st.openB.sky.preview = true; }
    else if (st.mode === 'open' || st.mode === 'opening') putBack();
    else if (st.awayMode) back();
    else if (st.list > .02) setList(false);
    else if (mn > 0 && !document.getElementById('portfolio').open) setMn(0);
    return;
  }
  if (k === 'l' || k === 'L') { toggleLamp(); return; }
  if (k === 'Enter' || k === ' ') {
    if (st.mode === 'open') { st.mode = 'full'; st.full = .001; st.openB.sky.preview = false; e.preventDefault(); }
    else if (st.mode === 'shelf' && st.hover >= 0) { if (mn < .95) setMn(1); else openBook(st.hover); e.preventDefault(); }
    return;
  }
  if (st.mode === 'shelf' && !st.awayMode) {
    if (k === 'ArrowRight' || k === 'ArrowLeft') {
      st.kbMode = true;
      const dir = k === 'ArrowRight' ? 1 : -1;
      st.hover = st.hover < 0 ? (dir > 0 ? 0 : books.length - 1) : (st.hover + dir + books.length) % books.length;
      st.hoverT = 0;
      e.preventDefault();
    }
  }
});
addEventListener('wheel', e => {
  if (st.mode !== 'shelf' || st.awayMode) return;
  if (Math.abs(e.deltaY) > 4) setMn(e.deltaY < 0 ? 1 : 0, 1.2, out3);
}, { passive: true });
closeEl.addEventListener('click', () => {
  if (st.mode === 'full') { st.mode = 'open'; st.full = 0; body.classList.remove('is-in'); }
  else if (st.mode === 'open' || st.mode === 'opening') putBack();
  else if (st.awayMode) back();
  else if (st.list > .02) setList(false);
});

function toggleLamp() {
  st.lampOn = !st.lampOn;
  dirty = 4;
}

/* 地球仪甩动 */
let globeA = 0, globeV = 0, drift = 0;
const GLOBE_SPRING = { k: Math.pow(2 * Math.PI / (6.5 * 60), 2), d: 2 / (2.4 * 60) };
function globeWind(dx, dy) {
  if (REDUCED) return;
  const s = toScreen(globe.position);
  const dist = Math.hypot(st.pointer.x - s.x, st.pointer.y - s.y);
  if (dist < 210) {
    const v = Math.min(80, Math.abs(dx));
    globeV += Math.pow(1 - dist / 210, 2) * (.3 + .7 * Math.min(1, v / 22)) * Math.sign(dx * 8) * .06;
  }
}
function updateGlobe(dt) {
  if (!REDUCED) {
    globeV += (0 + GLOBE_SPRING.k * (0 - globeA) - GLOBE_SPRING.d * globeV) * dt * 60;
    globeA += globeV * dt * 60;
    drift += .21 * dt;
  }
  globeSpin.rotation.y = 6 * globeA + (REDUCED ? 0 : .25 * Math.sin(drift));
}

/* ---------- 列表 / About / Contact（基础版） ---------- */
function setList(on) {
  if (st.mode !== 'shelf' || st.awayMode) return;
  body.classList.toggle('is-listed', on);
  document.querySelector('#viewList').setAttribute('aria-pressed', String(on));
  document.querySelector('#viewShelf').setAttribute('aria-pressed', String(!on));
  st.list = on ? .001 : st.list;
  st.listOn = on;
  dirty = 4;
}
function goAway(mode) {
  if (st.mode !== 'shelf') return;
  st.awayMode = mode;
  body.classList.add('is-away');
  document.querySelector('#aboutBtn').setAttribute('aria-pressed', String(mode === 'about'));
  document.querySelector('#contactBtn').setAttribute('aria-pressed', String(mode === 'contact'));
  if (mode === 'about') { skyAboutT = 0; }
}
function back() {
  st.awayMode = null;
  body.classList.remove('is-away');
  document.querySelectorAll('#aboutBtn,#contactBtn').forEach(b => b.setAttribute('aria-pressed', 'false'));
}
document.querySelector('#aboutBtn').addEventListener('click', () => { if (st.awayMode === 'about') back(); else goAway('about'); });
document.querySelector('#contactBtn').addEventListener('click', () => { if (st.awayMode === 'contact') back(); else goAway('contact'); });
document.querySelector('#viewList').addEventListener('click', () => setList(!st.listOn));
document.querySelector('#viewShelf').addEventListener('click', () => setList(false));
document.querySelector('a.mark').addEventListener('click', e => { e.preventDefault(); back(); setList(false); });

/* ---------- 尺寸 ---------- */
addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  books.forEach(b => b.sky.size(innerWidth, innerHeight));
  dirty = 3;
});

/* ---------- 启动 ---------- */
function setLine(v) { lineFill.style.transform = `scaleX(${v})`; }
async function boot() {
  try {
    await Promise.race([
      Promise.all([300, 500, 600, 700].map(w => document.fonts.load(`${w} 20px Inter`))),
      new Promise(r => setTimeout(r, 2500))
    ]);
  } catch (e) {}
  setLine(.16);
  await new Promise(res => {
    photo.onload = () => { photoReady = true; res(); };
    photo.onerror = () => res();
    photo.src = SHEET_URL;
  });
  if (photoReady) {
    books.forEach(b => {
      const sp = b.grp.children.find(c => c.geometry && c.geometry.type === 'PlaneGeometry');
      // 重画封面与左页
      hitMeshes.filter(m => m.userData.book === b).forEach(m => {
        if (m.rotation && Math.abs(m.rotation.y - Math.PI / 2) < .01 && m.geometry.type === 'PlaneGeometry') {
          if (m.material.map && m.material.map.image && m.material.map.image.width === BD - .02) {}
        }
      });
    });
  }
  buildAboutPoints();
  setLine(.28);
  body.classList.add('is-opening');
  requestAnimationFrame(frame);
  // 预热上排贴片
  for (let k = 0; k < books.length; k++) {
    books[k].sky.size(innerWidth, innerHeight);
    books[k].sky.step(1 / 60, 0);
    setLine(.28 + .72 * (k + 1) / books.length);
    await new Promise(r => requestAnimationFrame(r));
  }
  books.forEach(b => {
    const sf = b.grp.children[3];
    if (sf && sf.material) { if (sf.material.map) sf.material.map.needsUpdate = true; sf.material.needsUpdate = true; }
  });
  st.ready = true; st.locked = .5;
  body.classList.add('is-ready');
  st.lampOn = true; st.lamp = 0;
  st.qa = 1;
  setLine(1);
  const plain = document.getElementById('plainList');
  books.forEach(b => {
    const li = document.createElement('li');
    li.textContent = `${String(b.i + 1).padStart(2, '0')} ${b.gname || b.name}: ${b.title}. ${b.sum}`;
    plain.appendChild(li);
  });
}
window.room = { scene, books, camera, st, renderer, SHELF, ROW_X0, ROW_X1, P };
boot().catch(e => console.error(e));
addEventListener('unhandledrejection', e => console.error(e.reason));
