/*!
 * cyber-bg-3d.js
 * Full-Screen Holographic Cyber-HUD & Volumetric Space Engine
 * Zero-dependency · HTML5 Canvas 2D · custom 3D perspective projection
 *
 * Layers (back → front):
 *   1. Obsidian-navy deep space + drifting bi-color nebula fog + horizon glow
 *   2. Dual-plane 3D cyber terrain (floor + inverted ceiling), energy pulses, node waves
 *   3. 3D hyperspace particle field with motion streaks, bokeh DOF, holographic polyhedra
 *   4. Neural constellation filaments, magnetic cursor field, click shockwaves, HUD frame
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * Idempotent guard + legacy stubs
   * ------------------------------------------------------------------ */
  if (window.__RK_CYBER_BG_3D_ACTIVE__) return;
  window.__RK_CYBER_BG_3D_ACTIVE__ = true;

  var noop = function () {};
  function stubLegacy() {
    window.initStarfield = noop;
    window.initHyperRain = noop;
  }
  stubLegacy();

  /* ------------------------------------------------------------------ *
   * Constants & helpers
   * ------------------------------------------------------------------ */
  var TAU = Math.PI * 2;
  var NEAR_CLIP = 24;      // camera-space near plane
  var GRID_NEAR = 130;
  var GRID_FAR = 3400;
  var P_NEAR = 60;         // particle near / far
  var P_FAR = 2400;
  var FLOOR_Y = 270;       // +y is screen-down
  var CEIL_Y = 330;
  var BASE_SPEED = 190;    // particle z-speed (units / s)
  var GRID_SPEED = 240;    // grid scroll speed (units / s)

  var CYAN = [0, 243, 255];
  var VIOLET = [188, 19, 254];
  var CYAN_SOFT = [40, 200, 255];
  var VIOLET_SOFT = [150, 80, 255];

  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a > 0 ? a.toFixed(3) : '0') + ')';
  }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, v) {
    var k = clamp((v - a) / (b - a), 0, 1);
    return k * k * (3 - 2 * k);
  }

  /* ------------------------------------------------------------------ *
   * State
   * ------------------------------------------------------------------ */
  var canvas, ctx;
  var W = 0, H = 0, cx = 0, cy = 0, f = 800, dpr = 1, dprScale = 1;
  var t = 0, last = 0, raf = 0, running = false, destroyed = false;
  var quality = 1;
  var gridOffset = 0, scrollBoost = 0, lastScroll = 0, speedMul = 1;
  var yaw = 0, pitch = 0, camX = 0, camY = 0;
  var cYaw = 1, sYaw = 0, cPitch = 1, sPitch = 0;
  var horizonY = 0;
  var tx = 0, ty = 0, tz = 0;        // camera-space scratch
  var px = 0, py = 0, ps = 1;        // projection scratch
  var mouse = { x: 0, y: 0, active: false };
  var cfg = null;
  var pool = [], list = [], shapes = [], pulses = [], ripples = [];
  var linkBuf = null;
  var spr = {};
  var bgGrad = null, scanGrad = null, calmGrad = null;
  var listeners = [];
  var observer = null;
  var resizeTimer = 0;
  var perfAcc = 0, perfN = 0, perfWarm = 0;

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var motion = reduceMotion ? 0.35 : 1;

  var CUBE_V = [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];
  var CUBE_E = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  var OCT_V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  var OCT_E = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]];
  var sxs = new Float32Array(8), sys = new Float32Array(8), okv = new Uint8Array(8);

  var BLOBS = [
    { s: 'C', ax: 0.03, ay: 0.06, rx: 0.05, ry: 0.06, fx: 0.11, fy: 0.09, ph: 0.0, r: 0.52, a: 0.20 },
    { s: 'V', ax: 0.97, ay: 0.05, rx: 0.05, ry: 0.07, fx: 0.08, fy: 0.12, ph: 1.7, r: 0.55, a: 0.21 },
    { s: 'V', ax: 0.04, ay: 0.96, rx: 0.06, ry: 0.05, fx: 0.10, fy: 0.07, ph: 3.1, r: 0.52, a: 0.19 },
    { s: 'C', ax: 0.96, ay: 0.95, rx: 0.05, ry: 0.06, fx: 0.07, fy: 0.11, ph: 4.4, r: 0.55, a: 0.20 },
    { s: 'V', ax: 0.50, ay: -0.06, rx: 0.14, ry: 0.03, fx: 0.06, fy: 0.05, ph: 2.2, r: 0.42, a: 0.12 },
    { s: 'C', ax: 0.50, ay: 1.08, rx: 0.14, ry: 0.03, fx: 0.05, fy: 0.06, ph: 5.3, r: 0.46, a: 0.12 }
  ];

  /* ------------------------------------------------------------------ *
   * Event helper (so everything can be torn down cleanly)
   * ------------------------------------------------------------------ */
  function on(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    listeners.push([target, type, fn, opts]);
  }

  /* ------------------------------------------------------------------ *
   * Canvas mounting (drop-in replacement for any existing #particleCanvas)
   * ------------------------------------------------------------------ */
  function mountCanvas() {
    var old = document.querySelectorAll('#particleCanvas');
    for (var i = 0; i < old.length; i++) {
      if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    }
    canvas = document.createElement('canvas');
    canvas.id = 'particleCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    var s = canvas.style;
    s.position = 'fixed';
    s.top = '0';
    s.left = '0';
    s.width = '100vw';
    s.height = '100vh';
    s.zIndex = '-1';
    s.pointerEvents = 'none';
    s.display = 'block';
    s.background = '#020512';
    document.body.insertBefore(canvas, document.body.firstChild);
    ctx = canvas.getContext('2d', { alpha: false });

    // Keep ours the only #particleCanvas, even if a legacy script injects another.
    if (window.MutationObserver) {
      observer = new MutationObserver(function () {
        if (destroyed) return;
        var all = document.querySelectorAll('#particleCanvas');
        for (var i = 0; i < all.length; i++) {
          if (all[i] !== canvas && all[i].parentNode) all[i].parentNode.removeChild(all[i]);
        }
        if (!canvas.isConnected) document.body.insertBefore(canvas, document.body.firstChild);
      });
      observer.observe(document.body, { childList: true });
    }
  }

  /* ------------------------------------------------------------------ *
   * Pre-rendered sprites (avoid per-frame gradient creation)
   * ------------------------------------------------------------------ */
  function radial(size, stops) {
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var g = c.getContext('2d');
    var r = size / 2;
    var gr = g.createRadialGradient(r, r, 0, r, r, r);
    for (var i = 0; i < stops.length; i++) gr.addColorStop(stops[i][0], stops[i][1]);
    g.fillStyle = gr;
    g.fillRect(0, 0, size, size);
    return c;
  }

  function buildSprites() {
    function core(rgb, hot) {
      return radial(64, [
        [0, 'rgba(' + hot + ',1)'], [0.10, rgba(rgb, 0.95)], [0.30, rgba(rgb, 0.28)],
        [0.65, rgba(rgb, 0.06)], [1, rgba(rgb, 0)]
      ]);
    }
    function bokeh(rgb) {
      return radial(128, [
        [0, rgba(rgb, 0.20)], [0.72, rgba(rgb, 0.30)], [0.90, rgba(rgb, 0.62)], [1, rgba(rgb, 0)]
      ]);
    }
    function neb(rgb) {
      return radial(256, [
        [0, rgba(rgb, 0.95)], [0.30, rgba(rgb, 0.45)], [0.65, rgba(rgb, 0.12)], [1, rgba(rgb, 0)]
      ]);
    }
    function node(rgb) {
      return radial(48, [
        [0, 'rgba(255,255,255,0.95)'], [0.18, rgba(rgb, 0.85)], [0.50, rgba(rgb, 0.20)], [1, rgba(rgb, 0)]
      ]);
    }
    spr.coreC = core(CYAN, '235,255,255');
    spr.coreV = core(VIOLET, '250,228,255');
    spr.bokC = bokeh(CYAN);
    spr.bokV = bokeh(VIOLET);
    spr.nebC = neb(CYAN);
    spr.nebV = neb(VIOLET);
    spr.nodeC = node(CYAN);
    spr.nodeV = node(VIOLET);
  }

  /* ------------------------------------------------------------------ *
   * 3D math: camera transform, near-plane clipping, projection
   * ------------------------------------------------------------------ */
  function toCam(x, y, z) {
    x -= camX;
    y -= camY;
    var x1 = x * cYaw - z * sYaw;
    var z1 = x * sYaw + z * cYaw;
    ty = y * cPitch - z1 * sPitch;
    tz = y * sPitch + z1 * cPitch;
    tx = x1;
  }

  function proj(x, y, z) {
    toCam(x, y, z);
    if (tz < NEAR_CLIP) return false;
    ps = f / tz;
    px = cx + tx * ps;
    py = cy + ty * ps;
    return true;
  }

  // Adds one clipped 3D line segment to the current canvas path.
  function seg(ax, ay, az, bx, by, bz) {
    toCam(ax, ay, az);
    var x0 = tx, y0 = ty, z0 = tz;
    toCam(bx, by, bz);
    var x1 = tx, y1 = ty, z1 = tz;
    var N = NEAR_CLIP;
    if (z0 < N && z1 < N) return false;
    var k;
    if (z0 < N) {
      k = (N - z0) / (z1 - z0);
      x0 += (x1 - x0) * k; y0 += (y1 - y0) * k; z0 = N;
    } else if (z1 < N) {
      k = (N - z1) / (z0 - z1);
      x1 += (x0 - x1) * k; y1 += (y0 - y1) * k; z1 = N;
    }
    var s0 = f / z0, s1 = f / z1;
    ctx.moveTo(cx + x0 * s0, cy + y0 * s0);
    ctx.lineTo(cx + x1 * s1, cy + y1 * s1);
    return true;
  }

  // Keeps effects calmer in the middle of the screen where UI text lives.
  function calm(x, y) {
    var dx = (x - cx) / (W * 0.5), dy = (y - cy) / (H * 0.5);
    var d = Math.sqrt(dx * dx + dy * dy * 0.9);
    return 0.42 + 0.58 * smooth(0.12, 0.85, d);
  }

  function gridFade(z) {
    return Math.pow(1 - z / GRID_FAR, 1.7) * smooth(GRID_NEAR, GRID_NEAR + 380, z);
  }

  /* ------------------------------------------------------------------ *
   * Sizing & scene construction
   * ------------------------------------------------------------------ */
  function resize() {
    if (destroyed || !canvas) return;
    var mobile = window.innerWidth < 768;
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2) * dprScale;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx = W / 2;
    cy = H / 2;
    f = Math.max(Math.min(W * 0.7, H * 1.05), 320);

    bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#020512');
    bgGrad.addColorStop(0.55, '#050c24');
    bgGrad.addColorStop(1, '#09132e');

    scanGrad = ctx.createLinearGradient(0, 0, 0, 120);
    scanGrad.addColorStop(0, 'rgba(0,243,255,0)');
    scanGrad.addColorStop(0.85, 'rgba(0,243,255,0.05)');
    scanGrad.addColorStop(1, 'rgba(0,243,255,0)');

    var rad = Math.max(W, H) * 0.62;
    calmGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    calmGrad.addColorStop(0, 'rgba(2,5,18,0.34)');
    calmGrad.addColorStop(0.55, 'rgba(2,5,18,0.14)');
    calmGrad.addColorStop(1, 'rgba(2,5,18,0)');

    if (!mouse.x && !mouse.y) { mouse.x = cx; mouse.y = cy; }
    buildScene(mobile);
  }

  function buildScene(mobile) {
    cfg = mobile
      ? { mobile: true, particles: 120, shapes: 6, pulses: 6, spacing: 230, linkDist: 230, maxLinks: 90, scan: false }
      : { mobile: false, particles: 300, shapes: 14, pulses: 14, spacing: 170, linkDist: 290, maxLinks: 230, scan: true };

    pool = [];
    for (var i = 0; i < cfg.particles; i++) pool.push(spawnParticle({}, true));
    applyQuality();

    shapes = [];
    for (i = 0; i < cfg.shapes; i++) {
      var s = {};
      placeShape(s, true);
      shapes.push(s);
    }

    pulses = [];
    for (i = 0; i < cfg.pulses; i++) {
      var p = {};
      resetPulse(p, true);
      pulses.push(p);
    }

    ripples = [];
    linkBuf = new Float32Array(cfg.maxLinks * 5);
  }

  function applyQuality() {
    list = pool.slice(0, Math.max(60, Math.round(pool.length * quality)));
  }

  /* ------------------------------------------------------------------ *
   * Entities
   * ------------------------------------------------------------------ */
  function spawnParticle(p, initial) {
    var z = initial ? rand(P_NEAR + 20, P_FAR) : rand(P_FAR - 220, P_FAR);
    var hw = W * 0.5 * z / f * 1.35;
    var hh = H * 0.5 * z / f * 1.35;
    var u = rand(-1, 1), v = rand(-1, 1);
    u = (u < 0 ? -1 : 1) * Math.pow(Math.abs(u), 0.85);   // gentle edge bias keeps the centre calmer
    v = (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), 0.85);
    p.x = u * hw;
    p.y = v * hh;
    p.z = z;
    p.vx = 0; p.vy = 0;
    p.dx = rand(-7, 7); p.dy = rand(-7, 7);
    p.sp = rand(0.45, 1.5);
    p.size = rand(0.7, 2.1) * (Math.random() < 0.08 ? 1.8 : 1);
    p.hue = Math.random() < 0.62 ? 0 : 1;
    p.tw = rand(0, TAU);
    p.sx = 0; p.sy = 0; p.ps = 1; p.vis = false;
    return p;
  }

  function placeShape(s, initial) {
    var z = initial ? rand(650, 2100) : rand(1900, 2300);
    var zone = (Math.random() * 4) | 0, nx, ny;
    if (zone === 0) { nx = rand(-1.1, -0.55); ny = rand(-0.95, 0.95); }
    else if (zone === 1) { nx = rand(0.55, 1.1); ny = rand(-0.95, 0.95); }
    else if (zone === 2) { nx = rand(-0.85, 0.85); ny = rand(-1.05, -0.6); }
    else { nx = rand(-0.85, 0.85); ny = rand(0.6, 1.05); }
    s.x = nx * W * 0.5 * z / f;
    s.baseY = ny * H * 0.5 * z / f;
    s.y = s.baseY;
    s.z = z;
    s.size = rand(22, 58) * (cfg && cfg.mobile ? 0.75 : 1);
    s.type = Math.random() < 0.5 ? 0 : 1;
    s.hue = Math.random() < 0.5 ? 0 : 1;
    s.rx = rand(0, TAU); s.ry = rand(0, TAU);
    s.wx = rand(-0.6, 0.6); s.wy = rand(-0.7, 0.7);
    s.ph = rand(0, TAU);
    s.sp = rand(0.6, 1.3);
  }

  function resetPulse(p, initial) {
    p.plane = Math.random() < 0.72 ? 1 : -1;
    p.kind = Math.random() < 0.62 ? 0 : 1;      // 0: along a lane (z), 1: along a cross line (x)
    p.hue = Math.random() < 0.6 ? 0 : 1;
    p.len = rand(300, 640);
    p.speed = rand(520, 1100);
    p.dir = Math.random() < 0.7 ? -1 : 1;
    if (p.kind === 0) {
      p.lane = Math.round(rand(-16, 16));
      p.z = initial ? rand(GRID_NEAR, GRID_FAR) : (p.dir < 0 ? GRID_FAR : GRID_NEAR - p.len);
    } else {
      var S = cfg.spacing;
      p.gk = Math.ceil(gridOffset / S) + Math.round(rand(3, 18));
      p.x = -p.dir * rand(900, 2600);
    }
  }

  function addRipple(mx, my) {
    // Un-project the click onto the floor (below horizon) or ceiling (above).
    var dx = mx - cx, dy = my - cy, dz = f;
    var y1 = dy * cPitch + dz * sPitch;
    var z1 = -dy * sPitch + dz * cPitch;
    var x2 = dx * cYaw + z1 * sYaw;
    var z2 = -dx * sYaw + z1 * cYaw;
    var plane = y1 >= 0 ? 1 : -1;
    var planeY = plane > 0 ? FLOOR_Y : -CEIL_Y;
    var tt = Math.abs(y1) > 1e-4 ? (planeY - camY) / y1 : 1e9;
    if (!(tt > 0) || !(z2 > 0) || tt * z2 > 3000) tt = 2400 / Math.max(z2, 0.05);
    var hz = Math.max(tt * z2, 200);
    var hx = camX + tt * x2;
    ripples.push({ x: hx, z: hz, plane: plane, r: 0, max: 3200, age: 0, sx: mx, sy: my });
    if (ripples.length > 4) ripples.shift();
  }

  /* ------------------------------------------------------------------ *
   * Update
   * ------------------------------------------------------------------ */
  function update(dt) {
    // --- camera (mouse parallax + idle drift) ---
    var nx = clamp((mouse.x - cx) / (W * 0.5), -1, 1);
    var ny = clamp((mouse.y - cy) / (H * 0.5), -1, 1);
    var tYaw = nx * 0.12 + Math.sin(t * 0.21) * 0.018 * motion;
    var tPitch = ny * 0.075 + Math.sin(t * 0.17 + 1.3) * 0.012 * motion;
    var k = 1 - Math.exp(-dt * 3);
    yaw += (tYaw - yaw) * k;
    pitch += (tPitch - pitch) * k;
    camX += (nx * 60 - camX) * k;
    camY += (ny * 30 + Math.sin(t * 0.4) * 10 * motion - camY) * k;
    cYaw = Math.cos(yaw); sYaw = Math.sin(yaw);
    cPitch = Math.cos(pitch); sPitch = Math.sin(pitch);
    if (proj(0, 0, 50000)) horizonY = py; else horizonY = cy;

    // --- speed ---
    scrollBoost *= Math.exp(-dt * 2.2);
    speedMul = (1 + scrollBoost) * motion;
    gridOffset += GRID_SPEED * dt * speedMul;

    // --- ripples ---
    for (var i = ripples.length - 1; i >= 0; i--) {
      var r = ripples[i];
      r.r += 1500 * dt;
      r.age += dt;
      if (r.r > r.max) ripples.splice(i, 1);
    }

    // --- particles ---
    var R = 170, R2 = R * R;
    for (i = 0; i < list.length; i++) {
      var p = list[i];
      p.z -= p.sp * BASE_SPEED * speedMul * dt;
      p.x += (p.dx * motion + p.vx) * dt;
      p.y += (p.dy * motion + p.vy) * dt;
      var damp = Math.exp(-dt * 2.0);
      p.vx *= damp; p.vy *= damp;

      // magnetic field: repel close, orbit/attract mid-range
      if (mouse.active && p.vis) {
        var mdx = p.sx - mouse.x, mdy = p.sy - mouse.y;
        var d2 = mdx * mdx + mdy * mdy;
        if (d2 < R2 && d2 > 1) {
          var d = Math.sqrt(d2), n = 1 - d / R;
          var ux = mdx / d, uy = mdy / d;
          var wz = p.z / f;
          if (d < R * 0.42) {
            p.vx += ux * 2600 * n * dt * wz;
            p.vy += uy * 2600 * n * dt * wz;
          } else {
            p.vx += (-ux * 0.8 - uy * 0.5) * 700 * n * dt * wz;
            p.vy += (-uy * 0.8 + ux * 0.5) * 700 * n * dt * wz;
          }
        }
      }

      // shockwave shells push particles outward
      for (var j = 0; j < ripples.length; j++) {
        var rp = ripples[j];
        var oy = rp.plane > 0 ? FLOOR_Y : -CEIL_Y;
        var ex = p.x - rp.x, ey = p.y - oy, ez = p.z - rp.z;
        var ed = Math.sqrt(ex * ex + ey * ey + ez * ez) + 0.001;
        var w = 1 - Math.abs(ed - rp.r) / 160;
        if (w > 0) {
          var kk = w * (1 - rp.r / rp.max) * dt;
          p.vx += ex / ed * 3400 * kk;
          p.vy += ey / ed * 3400 * kk;
          p.z += ez / ed * 420 * kk;
        }
      }

      if (p.z < P_NEAR ||
          Math.abs(p.x) > W * 0.5 * p.z / f * 1.7 + 200 ||
          Math.abs(p.y) > H * 0.5 * p.z / f * 1.7 + 200) {
        spawnParticle(p, false);
      }
    }

    // --- holographic polyhedra ---
    for (i = 0; i < shapes.length; i++) {
      var s = shapes[i];
      s.z -= 26 * s.sp * speedMul * dt;
      s.rx += s.wx * dt * motion;
      s.ry += s.wy * dt * motion;
      s.y = s.baseY + Math.sin(t * 0.7 + s.ph) * s.size * 0.5 * motion;
      if (s.z < 350 || Math.abs(s.x) > W * 0.5 * s.z / f * 1.7 + 200) placeShape(s, false);
    }

    // --- energy pulses ---
    var S = cfg.spacing;
    for (i = 0; i < pulses.length; i++) {
      var pu = pulses[i];
      if (pu.kind === 0) {
        pu.z += pu.dir * pu.speed * dt * motion;
        if ((pu.dir < 0 && pu.z + pu.len < GRID_NEAR) || (pu.dir > 0 && pu.z > GRID_FAR)) resetPulse(pu, false);
      } else {
        pu.x += pu.dir * pu.speed * 1.4 * dt * motion;
        var zl = pu.gk * S - gridOffset;
        if (zl < GRID_NEAR || Math.abs(pu.x) > 3200) resetPulse(pu, false);
      }
    }

    scrollBoost = Math.min(scrollBoost, 3.2);
  }

  /* ------------------------------------------------------------------ *
   * Render
   * ------------------------------------------------------------------ */
  function drawNebula() {
    var m = Math.max(W, H);
    for (var i = 0; i < BLOBS.length; i++) {
      var b = BLOBS[i];
      var x = (b.ax + Math.sin(t * b.fx + b.ph) * b.rx * motion) * W;
      var y = (b.ay + Math.cos(t * b.fy + b.ph) * b.ry * motion) * H;
      var size = b.r * m * 2;
      ctx.globalAlpha = b.a * (0.85 + 0.15 * Math.sin(t * 0.3 + b.ph * 2));
      ctx.drawImage(b.s === 'C' ? spr.nebC : spr.nebV, x - size / 2, y - size / 2, size, size);
    }
    // horizon glow
    ctx.globalAlpha = 0.30;
    ctx.drawImage(spr.nebC, -W * 0.1, horizonY - 120, W * 1.2, 240);
    ctx.globalAlpha = 0.20;
    ctx.drawImage(spr.nebV, W * 0.12, horizonY - 80, W * 0.76, 160);
    ctx.globalAlpha = 1;
  }

  function drawGrid(sign) {
    var S = cfg.spacing;
    var planeY = sign > 0 ? FLOOR_Y : -CEIL_Y;
    var aMul = sign > 0 ? 1 : 0.55;
    var cLong = sign > 0 ? CYAN : VIOLET;
    var cLat = sign > 0 ? VIOLET_SOFT : CYAN_SOFT;
    var nodeSpr = sign > 0 ? spr.nodeC : spr.nodeV;
    var i, a, n;

    ctx.lineCap = 'butt';

    // Longitudinal lanes, drawn per depth slice so they fade into the fog.
    var sliceLen = 240;
    for (var z0 = GRID_NEAR; z0 < GRID_FAR; z0 += sliceLen) {
      var z1 = Math.min(z0 + sliceLen, GRID_FAR);
      a = gridFade((z0 + z1) * 0.5) * aMul;
      if (a < 0.008) continue;
      n = Math.min(Math.ceil((W * 0.5 * z1 / f * 1.5 + 400) / S), 40);
      ctx.beginPath();
      for (i = -n; i <= n; i++) if (i % 4 !== 0) seg(i * S, planeY, z0, i * S, planeY, z1);
      ctx.strokeStyle = rgba(cLong, a * 0.34);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      for (i = -n; i <= n; i++) if (i % 4 === 0) seg(i * S, planeY, z0, i * S, planeY, z1);
      ctx.strokeStyle = rgba(cLong, a * 0.62);
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    // Cross lines (scrolling toward camera), scanlines and travelling node waves.
    var kStart = Math.ceil((gridOffset + GRID_NEAR) / S);
    for (var k = kStart; ; k++) {
      var z = k * S - gridOffset;
      if (z > GRID_FAR) break;
      a = gridFade(z) * aMul;
      if (a < 0.008) continue;

      var X = W * 0.5 * z / f * 1.6 + 600;
      ctx.beginPath();
      seg(-X, planeY, z, X, planeY, z);
      ctx.strokeStyle = rgba(cLat, a * 0.5);
      ctx.lineWidth = 0.6 + 1.1 * (1 - z / GRID_FAR);
      ctx.stroke();

      if (sign > 0 && cfg.scan) {
        var zs = z + S * 0.5;
        if (zs < GRID_FAR) {
          var a2 = gridFade(zs) * 0.28;
          if (a2 > 0.006) {
            ctx.beginPath();
            seg(-X, planeY, zs, X, planeY, zs);
            ctx.strokeStyle = rgba(cLong, a2);
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // intersection nodes: diagonal energy waves + shockwave flashes
      n = Math.min(Math.ceil((W * 0.5 * z / f * 1.35 + 300) / S), 40);
      for (i = -n; i <= n; i++) {
        var wv = 0.5 + 0.5 * Math.sin(k * 0.55 - t * 2.2 + i * 0.23);
        var w2 = wv * wv;
        var w4 = w2 * w2;
        var b = w4 * w4 * w4;
        for (var j = 0; j < ripples.length; j++) {
          var rp = ripples[j];
          if (rp.plane !== sign) continue;
          var dd = Math.sqrt((i * S - rp.x) * (i * S - rp.x) + (z - rp.z) * (z - rp.z));
          var u = (dd - rp.r) / 110;
          b += Math.exp(-u * u) * (1 - rp.r / rp.max) * 1.2;
        }
        if (b * a < 0.05) continue;
        if (!proj(i * S, planeY, z)) continue;
        if (px < -30 || px > W + 30 || py < -30 || py > H + 30) continue;
        var sz = clamp(30 * ps, 4, 30);
        ctx.globalAlpha = clamp(b * a * 1.1 * calm(px, py), 0, 1);
        ctx.drawImage(nodeSpr, px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawPulses() {
    var S = cfg.spacing;
    ctx.lineCap = 'round';
    for (var i = 0; i < pulses.length; i++) {
      var p = pulses[i];
      var planeY = p.plane > 0 ? FLOOR_Y : -CEIL_Y;
      var col = p.hue ? VIOLET : CYAN;
      var aMul = p.plane > 0 ? 1 : 0.6;
      var head, tail, zc, lane, fixedZ;

      if (p.kind === 0) {
        lane = p.lane * S;
        head = p.dir < 0 ? p.z : p.z + p.len;
        tail = p.dir < 0 ? p.z + p.len : p.z;
        zc = clamp(p.z + p.len * 0.5, GRID_NEAR, GRID_FAR);
      } else {
        fixedZ = p.gk * S - gridOffset;
        if (fixedZ < GRID_NEAR || fixedZ > GRID_FAR) continue;
        zc = fixedZ;
        // head leads in the travel direction
        head = p.dir > 0 ? p.x + p.len : p.x;
        tail = p.dir > 0 ? p.x : p.x + p.len;
      }

      var a = gridFade(zc) * aMul;
      if (a < 0.02) continue;

      for (var sI = 0; sI < 4; sI++) {
        var f0 = sI / 4, f1 = (sI + 1) / 4;
        var q0 = tail + (head - tail) * f0;
        var q1 = tail + (head - tail) * f1;
        var sa = Math.pow(f1, 1.5) * a;
        ctx.beginPath();
        var ok;
        if (p.kind === 0) {
          if (q0 < GRID_NEAR && q1 < GRID_NEAR) continue;
          ok = seg(lane, planeY, clamp(q0, GRID_NEAR, GRID_FAR), lane, planeY, clamp(q1, GRID_NEAR, GRID_FAR));
        } else {
          ok = seg(q0, planeY, fixedZ, q1, planeY, fixedZ);
        }
        if (!ok) continue;
        ctx.strokeStyle = rgba(col, sa * 0.20);
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = rgba(col, sa * 0.75);
        ctx.lineWidth = 2;
        ctx.stroke();
        if (sI === 3) {
          ctx.strokeStyle = 'rgba(235,255,255,' + (sa * 0.9).toFixed(3) + ')';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }
  }

  function drawRing(ox, y, oz, rad, style, lw) {
    ctx.beginPath();
    var N = 72;
    for (var i = 0; i < N; i++) {
      var a0 = i / N * TAU, a1 = (i + 1) / N * TAU;
      seg(ox + Math.cos(a0) * rad, y, oz + Math.sin(a0) * rad,
          ox + Math.cos(a1) * rad, y, oz + Math.sin(a1) * rad);
    }
    ctx.strokeStyle = style;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  function drawRipples() {
    ctx.lineCap = 'round';
    for (var i = 0; i < ripples.length; i++) {
      var r = ripples[i];
      var k = 1 - r.r / r.max;
      if (k <= 0) continue;
      var planeY = r.plane > 0 ? FLOOR_Y : -CEIL_Y;
      drawRing(r.x, planeY, r.z, r.r, rgba(CYAN, 0.55 * k * k), 2);
      drawRing(r.x, planeY, r.z, r.r * 0.78, rgba(VIOLET, 0.35 * k * k), 1.2);

      // screen-space echo so every click reads instantly
      var sk = 1 - r.age / 1.2;
      if (sk > 0) {
        ctx.beginPath();
        ctx.arc(r.sx, r.sy, r.age * 420, 0, TAU);
        ctx.strokeStyle = rgba(CYAN, 0.30 * sk * sk);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(r.sx, r.sy, r.age * 260, 0, TAU);
        ctx.strokeStyle = rgba(VIOLET, 0.22 * sk * sk);
        ctx.stroke();
      }
    }
  }

  function byDepthDesc(a, b) { return b.z - a.z; }

  function drawParticle(p) {
    var z = p.z;
    var depthA = smooth(P_NEAR, P_NEAR + 180, z) * (1 - smooth(P_FAR * 0.7, P_FAR, z));
    if (depthA < 0.01) return;
    var sx = p.sx, sy = p.sy, pps = p.ps;
    var a = depthA * calm(sx, sy) * (0.78 + 0.22 * Math.sin(t * 2.2 + p.tw));
    var col = p.hue ? VIOLET : CYAN;

    // motion streak toward the vanishing point
    var tl = p.sp * BASE_SPEED * speedMul * 0.09 + 6;
    if (proj(p.x, p.y, z + tl)) {
      var ex = px - sx, ey = py - sy;
      if (ex * ex + ey * ey > 1.4) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = rgba(col, a * 0.55);
        ctx.lineWidth = clamp(p.size * pps * 0.9, 0.6, 3.2);
        ctx.stroke();
      }
    }

    var r = p.size * pps;
    var bk = smooth(560, 300, z);                 // bokeh amount for close particles
    if (bk > 0.02) {
      var bs = clamp(r * 2.2, 10, 95);
      ctx.globalAlpha = a * 0.5 * bk;
      ctx.drawImage(p.hue ? spr.bokV : spr.bokC, sx - bs, sy - bs, bs * 2, bs * 2);
    }
    if (r < 0.75) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = rgba(col, a * 0.9);
      ctx.fillRect(sx - 0.5, sy - 0.5, 1.2, 1.2);
    } else {
      var cs = clamp(r * 6, 4, 34);
      ctx.globalAlpha = a * (1 - 0.6 * bk);
      ctx.drawImage(p.hue ? spr.coreV : spr.coreC, sx - cs / 2, sy - cs / 2, cs, cs);
    }
    ctx.globalAlpha = 1;
  }

  function drawPoly(s, scale, dirSign, alpha, dots) {
    var V = s.type ? OCT_V : CUBE_V, E = s.type ? OCT_E : CUBE_E;
    var ay = s.ry * dirSign, ax = s.rx * dirSign;
    var ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
    var sz = s.size * scale;
    var i, x, y, z, tt;
    for (i = 0; i < V.length; i++) {
      x = V[i][0] * sz; y = V[i][1] * sz; z = V[i][2] * sz;
      tt = x * ca + z * sa; z = -x * sa + z * ca; x = tt;
      tt = y * cb - z * sb; z = y * sb + z * cb; y = tt;
      if (proj(s.x + x, s.y + y, s.z + z)) { sxs[i] = px; sys[i] = py; okv[i] = 1; } else okv[i] = 0;
    }
    var col = s.hue ? VIOLET : CYAN;
    ctx.beginPath();
    for (i = 0; i < E.length; i++) {
      var A = E[i][0], B = E[i][1];
      if (okv[A] && okv[B]) { ctx.moveTo(sxs[A], sys[A]); ctx.lineTo(sxs[B], sys[B]); }
    }
    ctx.strokeStyle = rgba(col, alpha);
    ctx.lineWidth = 1;
    ctx.stroke();
    if (dots) {
      ctx.globalAlpha = clamp(alpha * 1.3, 0, 1);
      var ds = s.hue ? spr.nodeV : spr.nodeC;
      for (i = 0; i < V.length; i++) if (okv[i]) ctx.drawImage(ds, sxs[i] - 6, sys[i] - 6, 12, 12);
      ctx.globalAlpha = 1;
    }
  }

  function drawShape(s) {
    if (!proj(s.x, s.y, s.z)) return;
    var sx = px, sy = py, rpx = s.size * ps * 1.9;
    if (sx < -rpx || sx > W + rpx || sy < -rpx || sy > H + rpx) return;
    var fade = smooth(350, 650, s.z) * (1 - smooth(1500, 2300, s.z));
    var a = 0.5 * fade * calm(sx, sy);
    if (a < 0.01) return;
    var halo = rpx * 3.2;
    ctx.globalAlpha = a * 0.22;
    ctx.drawImage(s.hue ? spr.nebV : spr.nebC, sx - halo / 2, sy - halo / 2, halo, halo);
    ctx.globalAlpha = 1;
    drawPoly(s, 1, 1, a, true);
    drawPoly(s, s.type ? 0.55 : 0.5, -1, a * 0.55, false);
  }

  function drawParticlesAndShapes() {
    var n = list.length, i, p;
    list.sort(byDepthDesc);

    for (i = 0; i < n; i++) {
      p = list[i];
      if (proj(p.x, p.y, p.z)) {
        p.sx = px; p.sy = py; p.ps = ps;
        p.vis = px > -90 && px < W + 90 && py > -90 && py < H + 90;
      } else p.vis = false;
    }

    // neural constellation links (3D distance, bucketed by closeness)
    var nLinks = 0, L = cfg.linkDist, L2 = L * L, a, b, j;
    for (i = 0; i < n && nLinks < cfg.maxLinks; i++) {
      a = list[i];
      if (!a.vis || a.z < 380 || a.z > 2100) continue;
      for (j = i + 1; j < n; j++) {
        b = list[j];
        var dz = a.z - b.z;
        if (dz > L) break;
        if (!b.vis || b.z < 380) continue;
        var dx = a.x - b.x, dy = a.y - b.y;
        var d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < L2) {
          var o = nLinks * 5, r = d2 / L2;
          linkBuf[o] = a.sx; linkBuf[o + 1] = a.sy; linkBuf[o + 2] = b.sx; linkBuf[o + 3] = b.sy;
          linkBuf[o + 4] = r < 0.35 ? 0 : r < 0.7 ? 1 : 2;
          if (++nLinks >= cfg.maxLinks) break;
        }
      }
    }
    var alphas = [0.20, 0.14, 0.07];
    ctx.lineCap = 'butt';
    ctx.lineWidth = 0.7;
    for (var bkt = 0; bkt < 3; bkt++) {
      ctx.beginPath();
      for (i = 0; i < nLinks; i++) {
        if (linkBuf[i * 5 + 4] !== bkt) continue;
        ctx.moveTo(linkBuf[i * 5], linkBuf[i * 5 + 1]);
        ctx.lineTo(linkBuf[i * 5 + 2], linkBuf[i * 5 + 3]);
      }
      ctx.strokeStyle = 'rgba(0,243,255,' + alphas[bkt] + ')';
      ctx.stroke();
    }

    // far/mid particles → polyhedra → near particles (keeps bokeh in front)
    ctx.lineCap = 'round';
    var split = 0;
    while (split < n && list[split].z > 900) split++;
    for (i = 0; i < split; i++) if (list[i].vis) drawParticle(list[i]);

    shapes.sort(byDepthDesc);
    for (i = 0; i < shapes.length; i++) drawShape(shapes[i]);

    ctx.lineCap = 'round';
    for (i = split; i < n; i++) if (list[i].vis) drawParticle(list[i]);
  }

  function drawCursor() {
    if (!mouse.active) return;
    var x = mouse.x, y = mouse.y, i;
    ctx.globalAlpha = 0.10;
    ctx.drawImage(spr.nebC, x - 150, y - 150, 300, 300);
    ctx.globalAlpha = 1;

    ctx.lineWidth = 1;
    ctx.setLineDash([6, 9]);
    ctx.lineDashOffset = -t * 18;
    ctx.beginPath(); ctx.arc(x, y, 34, 0, TAU);
    ctx.strokeStyle = rgba(CYAN, 0.24); ctx.stroke();
    ctx.lineDashOffset = t * 24;
    ctx.beginPath(); ctx.arc(x, y, 62, 0, TAU);
    ctx.strokeStyle = rgba(VIOLET, 0.12); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU);
    ctx.fillStyle = rgba(CYAN, 0.45); ctx.fill();

    // filaments from the cursor to nearby particles
    ctx.lineWidth = 0.7;
    var count = 0;
    for (i = 0; i < list.length && count < 12; i++) {
      var p = list[i];
      if (!p.vis || p.z < 300) continue;
      var dx = p.sx - x, dy = p.sy - y, d2 = dx * dx + dy * dy;
      if (d2 < 22500) {
        var k = 1 - Math.sqrt(d2) / 150;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(p.sx, p.sy);
        ctx.strokeStyle = rgba(CYAN, 0.22 * k);
        ctx.stroke();
        count++;
      }
    }
  }

  function drawHUD() {
    var m = 18, L = 30;
    ctx.lineCap = 'butt';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = rgba(CYAN, 0.34);
    ctx.beginPath();
    ctx.moveTo(m, m + L); ctx.lineTo(m, m); ctx.lineTo(m + L, m);
    ctx.moveTo(W - m - L, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + L);
    ctx.moveTo(m, H - m - L); ctx.lineTo(m, H - m); ctx.lineTo(m + L, H - m);
    ctx.moveTo(W - m - L, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - L);
    ctx.stroke();

    ctx.fillStyle = rgba(VIOLET, 0.55);
    ctx.fillRect(m + 6, m + 6, 3, 3);
    ctx.fillRect(W - m - 9, m + 6, 3, 3);
    ctx.fillRect(m + 6, H - m - 9, 3, 3);
    ctx.fillRect(W - m - 9, H - m - 9, 3, 3);

    // scrolling edge ruler
    var step = 36, shift = gridOffset * 0.12;
    var base = Math.floor(shift / step), off = shift - base * step;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var kI = 0, y = -step + off; y < H; kI++, y += step) {
      var id = kI - base;
      var major = (((id % 5) + 5) % 5) === 0;
      var len = major ? 12 : 6;
      ctx.moveTo(0, y); ctx.lineTo(len, y);
      ctx.moveTo(W, y); ctx.lineTo(W - len, y);
    }
    ctx.strokeStyle = rgba(CYAN, 0.10);
    ctx.stroke();
  }

  function render() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.globalCompositeOperation = 'lighter';
    drawNebula();

    if (cfg.scan) {
      var sy = ((t * 55) % (H + 240)) - 120;
      ctx.save();
      ctx.translate(0, sy);
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, 0, W, 120);
      ctx.restore();
    }

    drawGrid(-1);
    drawGrid(1);
    drawPulses();
    drawRipples();
    drawParticlesAndShapes();
    drawCursor();
    drawHUD();

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = calmGrad;
    ctx.fillRect(0, 0, W, H);
  }

  /* ------------------------------------------------------------------ *
   * Main loop (auto-pauses when the tab is hidden)
   * ------------------------------------------------------------------ */
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);

    var raw = (now - last) / 1000;
    last = now;
    var dt = Math.min(Math.max(raw, 0), 0.05);
    t += dt;

    // guard against foreign code resizing our canvas
    if (canvas.width !== Math.round(W * dpr)) resize();

    update(dt);
    render();

    // adaptive quality: shed load if we can't hold ~48+ fps
    if (raw > 0 && raw < 0.2) {
      if (perfWarm < 60) perfWarm++;
      else {
        perfAcc += raw; perfN++;
        if (perfN >= 90) {
          if (perfAcc / perfN > 0.0215) {
            if (quality > 0.6) { quality = Math.max(0.55, quality - 0.2); applyQuality(); }
            else if (dprScale > 0.8) { dprScale = 0.75; resize(); }
          }
          perfAcc = 0; perfN = 0;
        }
      }
    }
  }

  function startLoop() {
    if (running || destroyed) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  /* ------------------------------------------------------------------ *
   * Input & lifecycle
   * ------------------------------------------------------------------ */
  function bindEvents() {
    var P = { passive: true };

    on(window, 'mousemove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true;
    }, P);

    on(window, 'touchmove', function (e) {
      var tc = e.touches && e.touches[0];
      if (tc) { mouse.x = tc.clientX; mouse.y = tc.clientY; mouse.active = true; }
    }, P);
    on(window, 'touchstart', function (e) {
      var tc = e.touches && e.touches[0];
      if (tc) { mouse.x = tc.clientX; mouse.y = tc.clientY; mouse.active = true; }
    }, P);
    on(window, 'touchend', function () { mouse.active = false; }, P);

    on(document.documentElement, 'mouseleave', function () { mouse.active = false; }, P);

    on(window, 'click', function (e) {
      if (!ctx) return;
      addRipple(e.clientX, e.clientY);
    }, P);

    on(window, 'scroll', function (e) {
      var el = e && e.target;
      var y = (el && el.scrollTop != null) ? el.scrollTop : (window.pageYOffset || 0);
      var d = Math.abs(y - lastScroll);
      lastScroll = y;
      scrollBoost = Math.min(3.2, scrollBoost + Math.min(d, 200) * 0.006);
    }, { passive: true, capture: true });

    on(window, 'resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 120);
    }, P);

    on(document, 'visibilitychange', function () {
      if (document.hidden) stopLoop(); else startLoop();
    }, P);

    // re-assert stubs in case a legacy script re-declares them
    on(document, 'DOMContentLoaded', stubLegacy, P);
    on(window, 'load', stubLegacy, P);
  }

  function destroy() {
    destroyed = true;
    stopLoop();
    clearTimeout(resizeTimer);
    for (var i = 0; i < listeners.length; i++) {
      var l = listeners[i];
      l[0].removeEventListener(l[1], l[2], l[3]);
    }
    listeners = [];
    if (observer) observer.disconnect();
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    window.__RK_CYBER_BG_3D_ACTIVE__ = false;
  }

  function init() {
    if (destroyed) return;
    mountCanvas();
    buildSprites();
    bindEvents();
    resize();
    stubLegacy();
    if (!document.hidden) startLoop();
  }

  window.RKCyberBG3D = { destroy: destroy };

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
