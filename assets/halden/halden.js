/* Halden. 陶器展厅 —— 项目页单屏主视觉
   陶器静帧与旋转视频都用绿幕底色，在 WebGL 里实时抠掉绿色再画。
   点开一件：原地转一圈 → 房间淡入 → 飞到木台上 → 出现品名与卡片；关掉全部倒放。 */
(function () {
  'use strict';

  var stage = document.getElementById('stage');
  var glc = document.getElementById('gl');
  var roomc = document.getElementById('room');
  var shadowEl = document.getElementById('shadow');
  var brandEl = document.getElementById('brand');
  var navEl = document.getElementById('nav');
  var titleEl = document.getElementById('title');
  var titleSq = titleEl.querySelector('.sq');
  var cardEl = document.getElementById('card');
  var closeEl = document.getElementById('close');
  var copyEl = cardEl.querySelector('.copy');
  var glazeEl = cardEl.querySelector('.glaze');
  var priceEl = cardEl.querySelector('.price .sq');
  var srEl = document.getElementById('srlist');
  var ledeEl = document.getElementById('lede');
  var hintEl = document.getElementById('hint');

  var MEDIA = '/assets/halden/';
  var V = [
    { key: 'bottle', name: 'Sora Vase', price: '\u00a3180', h: 553, offset: 0, still: 'bottle.webp', clip: 'bottle.mp4',
      copy: 'Sora is thrown tall and slender from red terracotta, then burnished by hand until the clay holds a low sheen. Lit from inside, its narrow neck glows like a struck match: one stem, one candle, or nothing at all.' },
    { key: 'moon', name: 'Ora Jar', price: '\u00a3240', h: 377, offset: 367, still: 'moon.webp', clip: 'moon.mp4',
      copy: 'Ora is thrown by hand from iron-flecked stoneware and fired twice, until the glaze runs like weather on stone. Set a candle inside and the rim wakes slowly: speckles warm, and the whole room settles into amber.' },
    { key: 'amphora', name: 'Vela Urn', price: '\u00a3320', h: 407, offset: 790, still: 'amphora.webp', clip: 'amphora.mp4',
      copy: 'Vela is ribbed with a wooden comb while the clay is still soft, then dipped in a tenmoku glaze that pools dark in every groove. Lit from within, each rib catches the light. Two loop handles, made to be carried.' },
    { key: 'bowl', name: 'Nami Bowl', price: '\u00a3150', h: 209, offset: 1162, still: 'bowl.webp', clip: 'bowl.mp4',
      copy: 'Nami is pinched from a single ball of clay, its rim left to wave the way the hand made it. Light a candle in its hollow and the waves throw soft shadows. A low bowl for fruit, keys or a small pool of lamplight.' }
  ];

  var W = 0, H = 0, DPR = 1, S = 1, SI = 1, BASE = 0, P = 0, phone = false;
  function RU_() { return phone ? SI : S; }
  var scroll = 0, target = 0, vel = 0, dragging = false, dragMoved = 0, dragId = null;
  var lastMoveT = 0, lastPointerX = 0, rowReady = 0, rowFadeStart = 0;
  var pdp = { i: -1, t: 0, closing: false, open: false };
  var px = 0, py = 0, ptx = 0, pty = 0;              // 鼠标相对屏幕中心（视差）
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = !!reduceMq.matches;

  /* ---------- WebGL 基础 ---------- */
  function compile(gl, type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  function program(gl, vs, fs) {
    var p = gl.createProgram();
    var a = compile(gl, gl.VERTEX_SHADER, vs), b = compile(gl, gl.FRAGMENT_SHADER, fs);
    if (!a || !b) return null;
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
    return p;
  }

  var KEY = [
    'vec4 key(vec4 c){ float d = c.g - max(c.r, c.b);',
    '  float a = 1.0 - smoothstep(.10, .38, d);',
    '  c.g = min(c.g, max(c.r, c.b) * .96);',
    '  return vec4(c.rgb * a, a); }'
  ].join('\n');

  var VS_QUAD = [
    '#version 300 es',
    'in vec2 a_corner;',
    'uniform vec2 u_res;',
    'uniform vec4 u_rect;',   // x, y, w, h（设备像素，y 向下）
    'uniform vec4 u_uv;',     // u0, v0, du, dv
    'out vec2 v_uv;',
    'void main(){',
    '  vec2 c = a_corner * .5 + .5;',
    '  vec2 p = u_rect.xy + c * u_rect.zw;',
    '  gl_Position = vec4(p.x / u_res.x * 2.0 - 1.0, 1.0 - p.y / u_res.y * 2.0, 0.0, 1.0);',
    '  v_uv = u_uv.xy + vec2(c.x, c.y) * u_uv.zw;',
    '}'
  ].join('\n');

  var FS_VESSEL = [
    '#version 300 es',
    'precision highp float;',
    'precision highp sampler2DArray;',
    'in vec2 v_uv;',
    'uniform sampler2D u_tex;',
    'uniform sampler2DArray u_arr;',
    'uniform int u_mode;',       // 0 静帧，1 单帧，2 两帧混合
    'uniform float u_l0, u_l1, u_mix;',
    'uniform float u_alpha;',
    'out vec4 o;',
    KEY,
    'void main(){',
    '  vec4 c;',
    '  if (u_mode == 0) c = key(texture(u_tex, v_uv));',
    '  else if (u_mode == 1) c = key(texture(u_arr, vec3(v_uv, u_l0)));',
    '  else c = mix(key(texture(u_arr, vec3(v_uv, u_l0))), key(texture(u_arr, vec3(v_uv, u_l1))), u_mix);',
    '  o = c * u_alpha;',
    '}'
  ].join('\n');

  var gl, vesselProg, quadBuf, canGL = false;
  try { gl = glc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); } catch (e) { gl = null; }
  if (gl) {
    vesselProg = program(gl, VS_QUAD, FS_VESSEL);
    if (vesselProg) {
      canGL = true;
      quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.useProgram(vesselProg);
      var loc = gl.getAttribLocation(vesselProg, 'a_corner');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.uniform1i(gl.getUniformLocation(vesselProg, 'u_tex'), 0);
      gl.uniform1i(gl.getUniformLocation(vesselProg, 'u_arr'), 1);
    }
  }

  var U = {};
  if (canGL) {
    U.res = gl.getUniformLocation(vesselProg, 'u_res');
    U.rect = gl.getUniformLocation(vesselProg, 'u_rect');
    U.uv = gl.getUniformLocation(vesselProg, 'u_uv');
    U.tex = gl.getUniformLocation(vesselProg, 'u_tex');
    U.arr = gl.getUniformLocation(vesselProg, 'u_arr');
    U.mode = gl.getUniformLocation(vesselProg, 'u_mode');
    U.l0 = gl.getUniformLocation(vesselProg, 'u_l0');
    U.l1 = gl.getUniformLocation(vesselProg, 'u_l1');
    U.mix = gl.getUniformLocation(vesselProg, 'u_mix');
    U.alpha = gl.getUniformLocation(vesselProg, 'u_alpha');
  }

  /* ---------- 静帧 ---------- */
  function loadStill(v) {
    return new Promise(function (res) {
      var img = new Image();
      img.decoding = 'async';
      img.onload = function () { v.img = img; res(); };
      img.onerror = function () { res(); };
      img.src = MEDIA + v.still;
    });
  }

  /* 在缩小副本里找陶器实际占的框（绿幕底色之外的部分） */
  function objectBox(src, sw, sh) {
    var cw = 160, ch = Math.max(1, Math.round(160 * sh / sw));
    var c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    try { ctx.drawImage(src, 0, 0, cw, ch); } catch (e) { return null; }
    var d;
    try { d = ctx.getImageData(0, 0, cw, ch).data; } catch (e) { return null; }
    var x0 = cw, y0 = ch, x1 = -1, y1 = -1;
    for (var y = 0; y < ch; y++) {
      for (var x = 0; x < cw; x++) {
        var i = (y * cw + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
        if (g - Math.max(r, b) < 60) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return null;
    var sx = sw / cw, sy = sh / ch;
    return { x: x0 * sx, y: y0 * sy, w: (x1 - x0 + 1) * sx, h: (y1 - y0 + 1) * sy };
  }

  function stillTexture(img) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  /* ---------- 旋转视频抓帧缓存 ---------- */
  var LAYERS = 24;
  var cacheQueue = [];

  function startCaches() {
    if (reduce || !canGL) return;
    V.forEach(function (v) { cacheQueue.push(v); });
    nextCache();
  }
  function nextCache() {
    var v = cacheQueue.shift();
    if (!v) return;
    buildCache(v, function () { setTimeout(nextCache, 90); });
  }

  function buildCache(v, done) {
    var vid = document.createElement('video');
    vid.muted = true; vid.playsInline = true; vid.preload = 'auto';
    vid.setAttribute('muted', ''); vid.setAttribute('playsinline', '');
    vid.src = MEDIA + v.clip;
    var stop = false;
    var frames = new Array(LAYERS).fill(-1);
    var tex = null, tw = 0, th = 0, cw2 = null, cx2 = null, box = null;

    function cleanup() {
      stop = true;
      try { vid.pause(); } catch (e) {}
      vid.removeAttribute('src'); try { vid.load(); } catch (e) {}
    }
    function fail() { cleanup(); done(); }

    function ensureTex(w, h) {
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, w, h, LAYERS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      tw = w; th = h;
    }

    function grab() {
      if (stop) return;
      var dur = vid.duration || 5.04;
      var idx = Math.round(vid.currentTime / dur * (LAYERS - 1));
      idx = Math.max(0, Math.min(LAYERS - 1, idx));
      var targetH = phone ? 260 : 320;
      var w = Math.min(1100, Math.max(2, Math.round(targetH * vid.videoWidth / vid.videoHeight)));
      if (!tex) {
        ensureTex(w, targetH);
        cw2 = document.createElement('canvas'); cw2.width = w; cw2.height = targetH;
        cx2 = cw2.getContext('2d');
      }
      if (w !== tw || targetH !== th) return;
      if (cw2.width !== w) return;
      cx2.drawImage(vid, 0, 0, w, targetH);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      try { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, idx, w, targetH, 1, gl.RGBA, gl.UNSIGNED_BYTE, cw2); }
      catch (e) { return; }
      frames[idx] = idx;
      if (!box) box = objectBox(cw2, w, targetH);
    }

    function finish() {
      if (stop) return;
      if (!tex || frames.every(function (f) { return f < 0; })) return fail();
      // 空帧指向最近的已填帧
      for (var i = 0; i < LAYERS; i++) {
        if (frames[i] >= 0) continue;
        var best = 0, bd = 1e9;
        for (var j = 0; j < LAYERS; j++) {
          if (frames[j] < 0) continue;
          var d = Math.min(Math.abs(i - j), LAYERS - Math.abs(i - j));
          if (d < bd) { bd = d; best = j; }
        }
        frames[i] = best;
      }
      v.cache = { tex: tex, layers: frames, w: tw, h: th, box: box || { x: 0, y: 0, w: tw, h: th } };
      v.cacheUV = null;
      cleanup();
      done();
    }

    var timeout = setTimeout(fail, 20000);
    vid.addEventListener('loadeddata', function () {
      if (stop) return;
      vid.playbackRate = 1;
      var p = vid.play();
      if (p && p.catch) p.catch(function () {});
    }, { once: true });
    vid.addEventListener('ended', function () { clearTimeout(timeout); finish(); }, { once: true });
    vid.addEventListener('error', function () { clearTimeout(timeout); fail(); }, { once: true });

    if (typeof vid.requestVideoFrameCallback === 'function') {
      var step = function () {
        if (stop) return;
        grab();
        vid.requestVideoFrameCallback(step);
      };
      vid.requestVideoFrameCallback(step);
    } else {
      var iv = setInterval(function () { if (stop) { clearInterval(iv); return; } grab(); }, Math.round(1000 / 24));
      vid.addEventListener('ended', function () { clearInterval(iv); }, { once: true });
    }
  }

  /* ---------- 尺寸 ---------- */
  function measure() {
    W = window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    phone = W <= 820 || H > W;
    S = Math.min(W / 1440, H / 900);
    SI = Math.min(H / 900 * 0.74, W / 520);
    BASE = phone ? H - Math.max(104, H * 0.12) : H - 93 * S;
    P = Math.max(1530, V.length * 390 + 300) * RU_();
    if (glc) { glc.width = Math.round(W * DPR); glc.height = Math.round(H * DPR); }
    if (roomc) { roomc.width = Math.round(W * DPR); roomc.height = Math.round(H * DPR); }
    if (canGL && gl) gl.viewport(0, 0, glc.width, glc.height);
    if (roomGLReady) roomResize();
    layoutVessels();
  }

  function vesselRect(v) {
    var h = v.h * RU_();
    var box = (v.cache && pdp.i >= 0 && V[pdp.i] === v && pdp.t < 1.05) ? v.cache.box : (v.box || { w: 1, h: 1 });
    var w = h * (box.w / box.h);
    return { w: w, h: h };
  }

  function rowCentres(v) {
    var base = (v.offset + 138) * RU_() + scroll;
    var x = ((base % P) + P) % P;
    return [x - P, x, x + P];
  }

  function layoutVessels() {
    V.forEach(function (v) {
      if (v.box) { v.aspect = v.box.w / v.box.h; }
    });
    if (pdp.i >= 0 && pdp.t > 0 && !pdp.closing) fitTitle();
  }

  /* ---------- 房间（深度视差） ---------- */
  var roomProg = null, roomReady = false, roomGLReady = false;
  var rgl = null, plateTex = null, depthTex = null, roomRes = { sc: 1, ox: 0, oy: 0 };
  var RU = {};

  var VS_FULL = [
    '#version 300 es',
    'in vec2 a_corner;',
    'out vec2 v_uv;',
    'void main(){ v_uv = vec2(a_corner.x * .5 + .5, .5 - a_corner.y * .5); gl_Position = vec4(a_corner, 0.0, 1.0); }'
  ].join('\n');

  var FS_ROOM = [
    '#version 300 es',
    'precision highp float;',
    'in vec2 v_uv;',
    'uniform sampler2D u_plate;',
    'uniform sampler2D u_depth;',
    'uniform vec2 u_scale;',
    'uniform vec2 u_off;',
    'uniform vec2 u_shift;',
    'out vec4 o;',
    'float dep(vec2 uv){ return texture(u_depth, clamp(uv, 0.0, 1.0)).r; }',
    'void main(){',
    '  vec2 uv = u_off + v_uv * u_scale;',
    '  float d = dep(uv);',
    '  d = dep(uv - u_shift * d);',
    '  d = dep(uv - u_shift * d);',
    '  o = vec4(texture(u_plate, clamp(uv - u_shift * d, 0.0, 1.0)).rgb, 1.0);',
    '}'
  ].join('\n');

  function buildDepth() {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 344;
    var x = c.getContext('2d');
    x.fillStyle = 'rgb(140,140,140)'; x.fillRect(0, 0, 512, 344);
    x.save(); x.scale(0.5, 0.5);
    // 地面
    var g = x.createLinearGradient(0, 560, 0, 688);
    g.addColorStop(0, 'rgb(102,102,102)'); g.addColorStop(1, 'rgb(36,36,36)');
    x.fillStyle = g; x.fillRect(0, 560, 1024, 128);
    // 拱门内部（最深）
    x.fillStyle = 'rgb(255,255,255)';
    x.beginPath();
    x.moveTo(282, 575); x.lineTo(282, 95);
    x.quadraticCurveTo(285, -30, 400, -2);
    x.quadraticCurveTo(515, -30, 522, 95);
    x.lineTo(522, 575); x.closePath(); x.fill();
    // 枯枝
    x.fillStyle = 'rgb(92,92,92)'; x.fillRect(0, 80, 195, 300);
    // 长凳与布
    x.fillStyle = 'rgb(31,31,31)';
    x.beginPath(); x.moveTo(0, 360); x.lineTo(285, 368); x.lineTo(345, 395); x.lineTo(345, 688); x.lineTo(0, 688); x.closePath(); x.fill();
    // 木台
    x.fillRect(452, 474, 376, 214);
    x.restore();
    var d = x.getImageData(0, 0, 512, 344).data;
    var out = new Uint8Array(512 * 344);
    for (var i = 0, j = 0; i < out.length; i++, j += 4) out[i] = d[j];
    return out;
  }

  function roomResize() {
    var sc = Math.max(W / 1024, H / 688) * 1.05;
    roomRes.sc = sc;
    roomRes.ox = (W - 1024 * sc) * (phone ? 0.61 : 0.5);
    roomRes.oy = (H - 688 * sc) * 0.5;
    if (!rgl) return;
    rgl.viewport(0, 0, roomc.width, roomc.height);
    rgl.uniform2f(RU.scale, W / (1024 * sc), H / (688 * sc));
    rgl.uniform2f(RU.off, -roomRes.ox / (1024 * sc), -roomRes.oy / (688 * sc));
  }

  function initRoom() {
    try { rgl = roomc.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false }); } catch (e) { rgl = null; }
    if (!rgl) return;
    roomProg = program(rgl, VS_FULL, FS_ROOM);
    if (!roomProg) return;
    rgl.useProgram(roomProg);
    var b = rgl.createBuffer();
    rgl.bindBuffer(rgl.ARRAY_BUFFER, b);
    rgl.bufferData(rgl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), rgl.STATIC_DRAW);
    var l = rgl.getAttribLocation(roomProg, 'a_corner');
    rgl.enableVertexAttribArray(l);
    rgl.vertexAttribPointer(l, 2, rgl.FLOAT, false, 0, 0);

    RU.plate = rgl.getUniformLocation(roomProg, 'u_plate');
    RU.depth = rgl.getUniformLocation(roomProg, 'u_depth');
    RU.scale = rgl.getUniformLocation(roomProg, 'u_scale');
    RU.off = rgl.getUniformLocation(roomProg, 'u_off');
    RU.shift = rgl.getUniformLocation(roomProg, 'u_shift');
    rgl.uniform1i(RU.plate, 0);
    rgl.uniform1i(RU.depth, 1);

    // 深度图
    var dd = buildDepth();
    depthTex = rgl.createTexture();
    rgl.activeTexture(rgl.TEXTURE1);
    rgl.bindTexture(rgl.TEXTURE_2D, depthTex);
    rgl.pixelStorei(rgl.UNPACK_ALIGNMENT, 1);
    rgl.texImage2D(rgl.TEXTURE_2D, 0, rgl.R8, 512, 344, 0, rgl.RED, rgl.UNSIGNED_BYTE, dd);
    rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_MIN_FILTER, rgl.LINEAR);
    rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_MAG_FILTER, rgl.LINEAR);
    rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_WRAP_S, rgl.CLAMP_TO_EDGE);
    rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_WRAP_T, rgl.CLAMP_TO_EDGE);

    var img = new Image();
    img.onload = function () {
      plateTex = rgl.createTexture();
      rgl.activeTexture(rgl.TEXTURE0);
      rgl.bindTexture(rgl.TEXTURE_2D, plateTex);
      rgl.pixelStorei(rgl.UNPACK_FLIP_Y_WEBGL, false);
      rgl.texImage2D(rgl.TEXTURE_2D, 0, rgl.RGBA, rgl.RGBA, rgl.UNSIGNED_BYTE, img);
      rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_MIN_FILTER, rgl.LINEAR);
      rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_MAG_FILTER, rgl.LINEAR);
      rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_WRAP_S, rgl.CLAMP_TO_EDGE);
      rgl.texParameteri(rgl.TEXTURE_2D, rgl.TEXTURE_WRAP_T, rgl.CLAMP_TO_EDGE);
      roomReady = true;
    };
    img.src = MEDIA + 'room.webp';
    roomGLReady = true;
    roomResize();
  }

  function drawRoom() {
    if (!rgl || !roomReady) return;
    var sc = roomRes.sc;
    var sx = px ? -0.040 * px : 0, sy = py ? -0.028 * py : 0;
    rgl.useProgram(roomProg);
    rgl.uniform2f(RU.shift, sx / (sc * 1024), sy / (sc * 688));
    rgl.drawArrays(rgl.TRIANGLE_STRIP, 0, 4);
  }

  /* ---------- 画陶器 ---------- */
  function quadFor(rect, box, srcW, srcH) {
    var scale = rect.h / box.h;
    var padL = Math.min(box.w * 0.5, box.x);
    var padR = Math.min(box.w * 0.5, Math.max(0, srcW - (box.x + box.w)));
    var padT = Math.min(box.h * 0.02, box.y);
    var padB = Math.min(box.h * 0.02, Math.max(0, srcH - (box.y + box.h)));
    var x = rect.x - padL * scale;
    var y = rect.y - padT * scale;
    var w = (box.w + padL + padR) * scale;
    var h = (box.h + padT + padB) * scale;
    var u0 = (box.x - padL) / srcW;
    var v0 = (box.y - padT) / srcH;
    var du = (box.w + padL + padR) / srcW;
    var dv = (box.h + padT + padB) / srcH;
    return { x: x, y: y, w: w, h: h, u: u0, v: v0, du: du, dv: dv };
  }

  function drawVesselAt(v, cx, objH, extraY, spin, alpha) {
    if (!canGL) return;
    var cache = v.cache;
    var box, srcW, srcH, tex, layers = null;
    if (spin && cache) { box = cache.box; srcW = cache.w; srcH = cache.h; tex = cache.tex; layers = cache.layers; }
    else if (v.img && v.box) { box = v.box; srcW = v.img.naturalWidth; srcH = v.img.naturalHeight; tex = v.tex; }
    else return;
    var rect = { h: objH, w: objH * (box.w / box.h) };
    rect.x = cx - rect.w / 2;
    rect.y = BASE - rect.h + (extraY || 0);
    var q = quadFor(rect, box, srcW, srcH);
    var d = DPR;
    gl.useProgram(vesselProg);
    gl.uniform2f(U.res, glc.width, glc.height);
    gl.uniform4f(U.rect, q.x * d, q.y * d, q.w * d, q.h * d);
    gl.uniform4f(U.uv, q.u, q.v, q.du, q.dv);
    gl.uniform1f(U.alpha, alpha == null ? 1 : alpha);
    if (layers) {
      var n = layers.length;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.uniform1i(U.arr, 1);
      gl.uniform1i(U.tex, 0);
      if (spin && spin.angle != null) {
        var f = ((spin.angle % 1) + 1) % 1 * n;
        var a = Math.floor(f) % n, b = (a + 1) % n;
        gl.uniform1i(U.mode, 2);
        gl.uniform1f(U.l0, layers[a]);
        gl.uniform1f(U.l1, layers[b]);
        gl.uniform1f(U.mix, f - Math.floor(f));
      } else {
        gl.uniform1i(U.mode, 1);
        gl.uniform1f(U.l0, layers[0]);
      }
    } else {
      if (!tex) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(U.tex, 0);
      gl.uniform1i(U.mode, 0);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* ---------- 时间线 ---------- */
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function easeOut(f) { return 1 - Math.pow(1 - f, 3); }
  function easeInOut(f) { return f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; }
  function sineIO(f) { return -(Math.cos(Math.PI * f) - 1) / 2; }

  var T = { row: 1, room: 0, titleA: 0, cardA: 0, spin: 0, fly: 0, shadow: 0 };

  function landedRect(v) {
    var sc = roomRes.sc;
    var h = 213 * sc * (v.h / 377);
    var w = h * (v.box.w / v.box.h);
    var cx = roomRes.ox + 627 * sc;
    var cy = roomRes.oy + 496 * sc;
    return { x: cx - w / 2, y: cy - h, w: w, h: h, cx: cx, cy: cy };
  }

  function fitTitle() {
    var v = V[pdp.i];
    if (!v || !v.box) return;
    var baseSize, avail;
    if (phone) {
      baseSize = Math.min(120, Math.max(66, W * 0.19));
      titleEl.style.fontSize = baseSize + 'px';
      avail = W - 32;
    } else {
      var cr = rowCentres(v);
      var rowW = v.h * RU_() * (v.box.w / v.box.h);
      var vesselLeft = cr[1] - rowW / 2;
      baseSize = 222 * S;
      titleEl.style.fontSize = baseSize + 'px';
      avail = vesselLeft - 30 * S - 24 * S;
    }
    var full = titleSq.offsetWidth * 0.66;
    if (full > avail && full > 0) {
      var k = Math.max(0.3, avail / full);
      titleEl.style.fontSize = Math.max(phone ? 40 : 40, baseSize * k) + 'px';
    }
  }

  function updateTimeline(dt) {
    if (pdp.i < 0) { T.row = 1; T.room = 0; T.titleA = 0; T.cardA = 0; T.spin = 0; T.fly = 0; T.shadow = 0; return; }
    if (pdp.closing) {
      pdp.t -= dt * 1.15;
      if (pdp.t <= 0.8) {
        pdp.i = -1; pdp.t = 0; pdp.closing = false; pdp.open = false;
        stage.classList.remove('open');
        titleEl.style.opacity = 0; cardEl.style.opacity = 0; closeEl.style.opacity = 0;
        cardEl.style.pointerEvents = ''; closeEl.style.pointerEvents = '';
        T.row = 1; T.room = 0; T.titleA = 0; T.cardA = 0; T.spin = 0; T.fly = 0; T.shadow = 0;
        return;
      }
    } else {
      pdp.t = Math.min(2.6, pdp.t + dt);
      pdp.open = pdp.t > 1.2;
    }
    var t = pdp.t;
    T.spin = sineIO(seg(t, 0, 0.8));
    T.row = 1 - easeOut(seg(t, 0.8, 1.2));
    T.room = sineIO(seg(t, 1.0, 1.55));
    T.fly = seg(t, 1.05, 1.8);
    T.titleA = easeOut(seg(t, 1.8, 2.2));
    T.cardA = easeOut(seg(t, 2.05, 2.6));
    T.shadow = Math.pow(seg(t, 1.55, 1.8), 2);
    stage.classList.toggle('open', T.cardA > 0.02);
    cardEl.style.pointerEvents = T.cardA > 0.2 ? 'auto' : 'none';
    closeEl.style.pointerEvents = T.cardA > 0.2 ? 'auto' : 'none';
  }

  /* ---------- 主循环 ---------- */
  var last = 0, raf = 0, running = false;

  function frame(now) {
    if (!running) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!rowFadeStart && V.every(function (v) { return v.done || v.img; })) rowFadeStart = now;
    if (rowFadeStart) rowReady = Math.min(1, rowReady + dt / 1.0);
    var fade = reduce ? 1 : easeOut(clamp01(rowReady));

    // 行物理
    if (!dragging) {
      if (Math.abs(vel) > 1 && pdp.i < 0) {
        scroll += vel * dt;
        vel *= Math.exp(-dt / 0.38);
        target = scroll;
      } else if (pdp.i < 0) {
        vel = 0;
        scroll += (target - scroll) * (1 - Math.exp(-dt / 0.16));
      }
    }

    // 视差
    if (!reduce) {
      var kp = 1 - Math.exp(-dt / 0.07);
      px += (ptx - px) * kp;
      py += (pty - py) * kp;
    } else { px = 0; py = 0; }

    updateTimeline(dt);

    // 文案与 UI 透明度
    brandEl.style.opacity = fade * T.row;
    navEl.style.opacity = fade * T.row;
    ledeEl.style.opacity = fade * T.row;
    hintEl.style.opacity = fade * T.row;
    var shiftX = reduce ? 0 : -0.040 * px * 0.12 * T.room;
    var roomP = T.room;

    if (gl && canGL) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      var dim = T.row;
      // 其它陶器
      V.forEach(function (v, i) {
        if (!v.img || !v.box) return;
        var isSel = i === pdp.i;
        if (isSel && pdp.t > 0) return;
        var a = dim;
        if (a <= 0.01) return;
        var cx = rowCentres(v)[1];
        var rise = reduce ? 0 : (1 - fade) * 40 * SI;
        gl.enable(gl.BLEND);
        drawVesselAt(v, cx, v.h * RU_(), rise, null, fade * T.row);
      });

      // 选中的那件：转圈 → 飞上台
      if (pdp.i >= 0) {
        var v = V[pdp.i];
        if (v.img && v.box) {
          var rowH = v.h * RU_();
          var land = landedRect(v);
          var fx0 = rowCentres(v);
          var nearest = fx0[1];
          var startRect = { x: nearest, h: rowH };
          var t = pdp.t;
          var fx = easeInOut(seg(t, 1.05, 1.75));
          var fy = easeInOut(seg(t, 1.05, 1.8));
          var fs = easeInOut(seg(t, 1.09, 1.8));
          var lift = Math.sin(Math.PI * Math.pow(seg(t, 1.05, 1.8), 0.8));
          lift = Math.pow(Math.max(0, lift), 1.4) * 62 * S;
          var fromX = nearest, fromY = BASE - rowH;
          var toX = land.x + land.w / 2, toY = land.y;
          var fromW = rowH * v.aspect, toW = land.w;
          var cxNow = fromX + (toX - fromX) * fx;
          var topNow = fromY + (toY - fromY) * fy - lift;
          var hNow = rowH + (land.h - rowH) * fs;
          var spin = (t < 0.8) ? { angle: T.spin } : null;
          // 画到指定位置
          var cache = v.cache;
          var useCache = t < 0.8 ? false : false;
          var box = v.box, srcW = v.img.naturalWidth, srcH = v.img.naturalHeight, tex = v.tex, layers = null;
          if (spin && cache) { box = cache.box; srcW = cache.w; srcH = cache.h; tex = cache.tex; layers = cache.layers; }
          var rect = { x: cxNow - hNow * (box.w / box.h) / 2, y: topNow, w: hNow * (box.w / box.h), h: hNow };
          var q = quadFor(rect, box, srcW, srcH);
          var d = DPR;
          gl.useProgram(vesselProg);
          gl.uniform2f(U.res, glc.width, glc.height);
          gl.uniform4f(U.rect, q.x * d, q.y * d, q.w * d, q.h * d);
          gl.uniform4f(U.uv, q.u, q.v, q.du, q.dv);
          gl.uniform1f(U.alpha, 1);
          if (layers) {
            var n = layers.length;
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
            gl.uniform1i(U.arr, 1); gl.uniform1i(U.tex, 0);
            if (spin) {
              var f = ((spin.angle % 1) + 1) % 1 * n;
              var a0 = Math.floor(f) % n, b0 = (a0 + 1) % n;
              gl.uniform1i(U.mode, 2);
              gl.uniform1f(U.l0, layers[a0]);
              gl.uniform1f(U.l1, layers[b0]);
              gl.uniform1f(U.mix, f - Math.floor(f));
            } else {
              gl.uniform1i(U.mode, 1);
              gl.uniform1f(U.l0, layers[0]);
            }
          } else {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.uniform1i(U.tex, 0);
            gl.uniform1i(U.mode, 0);
          }
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          // 接触阴影
          if (T.shadow > 0.01) {
            var shW = land.w * 0.88;
            shadowEl.style.opacity = String(T.room * T.shadow);
            shadowEl.style.left = (land.x + land.w * 0.06 + shiftX) + 'px';
            shadowEl.style.top = (land.y + land.h - land.w * 0.05) + 'px';
            shadowEl.style.width = shW + 'px';
            shadowEl.style.height = (shW * 0.1) + 'px';
          } else {
            shadowEl.style.opacity = '0';
          }
        }
      }

      // 选中品名
      if (T.titleA > 0) {
        titleEl.style.opacity = String(T.titleA);
        var rise = 18 * S * (1 - T.titleA);
        titleEl.style.transform = 'translateY(' + rise.toFixed(1) + 'px)';
      } else {
        titleEl.style.opacity = '0';
      }

      // 房间
      roomc.style.opacity = String(T.room);
      if (T.room > 0.001) drawRoom();

      cardEl.style.opacity = String(T.cardA);
      closeEl.style.opacity = String(T.cardA);
    }
    raf = requestAnimationFrame(frame);
  }

  function start() { if (running) return; running = true; last = 0; raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  /* ---------- 交互 ---------- */
  function hitTest(x, y) {
    if (pdp.i >= 0) return -1;
    for (var i = 0; i < V.length; i++) {
      var v = V[i];
      if (!v.img || !v.box) continue;
      var h = v.h * RU_(), w = h * v.aspect;
      var cs = rowCentres(v);
      var top = BASE - h;
      for (var k = 0; k < 3; k++) {
        var left = cs[k] - w / 2;
        if (x >= left && x <= left + w && y >= top && y <= BASE) return i;
      }
    }
    return -1;
  }

  function openVessel(i) {
    if (pdp.i >= 0) return;
    pdp.i = i; pdp.t = 0; pdp.closing = false;
    var v = V[i];
    copyEl.textContent = v.copy;
    priceEl.textContent = v.price;
    titleSq.textContent = v.name;
    fitTitle();
    if (reduce) {
      pdp.t = 2.6;
      updateTimeline(0);
      titleEl.style.opacity = '1';
      cardEl.style.opacity = '1';
      closeEl.style.opacity = '1';
      titleEl.style.transform = 'translateY(0)';
      stage.classList.add('open');
    }
    setTimeout(function () {
      if (pdp.i === i && !pdp.closing) closeEl.focus();
    }, reduce ? 0 : 2400);
  }

  function closePdp() {
    if (pdp.i < 0 || pdp.closing) return;
    pdp.closing = true;
    if (reduce) {
      pdp.t = 0.8;
      updateTimeline(0);
    }
  }

  stage.addEventListener('pointerdown', function (e) {
    if (pdp.i >= 0) return;
    dragging = true; dragId = e.pointerId; dragMoved = 0; vel = 0;
    lastPointerX = e.clientX; lastMoveT = performance.now();
    stage.classList.add('is-grabbing');
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  });

  stage.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'mouse') {
      ptx = e.clientX - W / 2; pty = e.clientY - H / 2;
    }
    if (dragging && e.pointerId === dragId) {
      var dx = e.clientX - lastPointerX;
      var now = performance.now();
      var dt = Math.max(1, now - lastMoveT) / 1000;
      scroll += dx;
      target = scroll;
      dragMoved += Math.abs(dx);
      lastPointerX = e.clientX; lastMoveT = now;
      if (!reduce) vel = vel * 0.6 + (dx / dt) * 0.4;
      return;
    }
    if (e.pointerType === 'mouse' && pdp.i < 0) {
      stage.classList.toggle('is-vessel', hitTest(e.clientX, e.clientY) >= 0);
    }
  }, { passive: true });

  function endDrag(e) {
    if (!dragging || (e && e.pointerId !== dragId)) return;
    dragging = false; dragId = null;
    stage.classList.remove('is-grabbing');
    if (performance.now() - lastMoveT > 80) vel = 0;
    if (dragMoved < 6 && e && pdp.i < 0) {
      var i = hitTest(e.clientX, e.clientY);
      if (i >= 0) { vel = 0; openVessel(i); }
    }
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  stage.addEventListener('wheel', function (e) {
    if (pdp.i >= 0) return;
    e.preventDefault();
    var d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (e.deltaMode === 1) d *= 32;
    target -= d;
    if (Math.abs(target - scroll) > 0) vel = 0;
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePdp(); return; }
    if (pdp.i >= 0) return;
    if (e.key === 'ArrowRight') { target += 380 * RU_(); }
    else if (e.key === 'ArrowLeft') { target -= 380 * RU_(); }
    else if (e.key === 'Enter') {
      var best = -1, bd = 1e9;
      V.forEach(function (v, i) {
        if (!v.img) return;
        var cs = rowCentres(v);
        var d = Math.abs(cs[1] - W / 2);
        if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0) openVessel(best);
    }
  });

  document.addEventListener('mouseleave', function () { ptx = 0; pty = 0; });

  closeEl.addEventListener('click', closePdp);
  var glazeBtns = glazeEl.querySelectorAll('button');
  Array.prototype.forEach.call(glazeBtns, function (b) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(glazeBtns, function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
    });
  });

  window.addEventListener('resize', measure);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  /* ---------- 启动 ---------- */
  initRoom();
  measure();

  // 没写死位置的，按等间距排开（以后加件数不用改代码）
  V.forEach(function (v, i) { if (typeof v.offset !== 'number') v.offset = i * 390; });

  Promise.all(V.map(loadStill)).then(function () {
    if (!canGL) return;
    V.forEach(function (v) {
      if (!v.img) { v.done = true; return; }
      v.box = objectBox(v.img, v.img.naturalWidth, v.img.naturalHeight) || { x: 0, y: 0, w: v.img.naturalWidth, h: v.img.naturalHeight };
      v.aspect = v.box.w / v.box.h;
      v.tex = stillTexture(v.img);
      v.done = true;
      var b = document.createElement('button');
      b.className = 'sr';
      b.type = 'button';
      b.textContent = v.name + ', ' + v.price;
      b.addEventListener('click', function () { openVessel(V.indexOf(v)); });
      srEl.appendChild(b);
    });
    start();
    setTimeout(startCaches, 1200);
  });

  start();
  window.__hv = V;
})();
