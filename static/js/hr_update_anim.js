/*
 * HARP update cycle (Hindsight Reflection section): rebuilds harp_update_cycle.mp4
 * (update_cycle_anim/make_update_cycle.py, slide 9 of HARP_animations.pptx) as a scripted SVG.
 * Geometry is the script's slide coordinates (inches) mapped 1:1 into the viewBox (crop 0.05..11.90 x 0.60..7.75 in).
 * Three rounds: a rollout plays in the policy's camera view, its experience flows along
 * "Collect experience" into the update batch, then the batch flows along "Update" into the
 * trainable high-level policy, and the subtask distribution shifts toward stopping.
 * Uses the engine in figure_anim.js. Usage:
 *   <div class="fig-anim" data-figure="hr-update" data-img-root="./static/images/hindsight/update/"></div>
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var lerp = F.lerp, clamp01 = F.clamp01, ease = F.ease;

  // ---------- slide inches -> viewBox units ----------
  var K = 960 / 11.85;
  function X(v) { return (v - 0.05) * K; }
  function Y(v) { return (v - 0.60) * K; }
  function L(v) { return v * K; }
  function PT(v) { return v / 72 * K; } // points -> units
  var VB_H = Math.round(7.15 * K);
  function n(v) { return +v.toFixed(2); }

  var TXT = [89, 89, 89];
  function rgb(c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; }
  function mixc(a, b, f) { return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * f; }); }
  function ramp(t, a, d) { return clamp01((t - a) / d); }

  // rect in inches; stroke centred on the edge grown outward like PIL's outline
  function box(r, fill, line, lw, extra) {
    lw = PT(lw || 3);
    return '<rect ' + (extra || '') + ' x="' + n(X(r[0])) + '" y="' + n(Y(r[1])) + '" width="' + n(L(r[2])) + '" height="' + n(L(r[3])) +
      '" fill="' + rgb(fill) + '"' + (line ? ' stroke="' + rgb(line) + '" stroke-width="' + n(lw) + '"' : '') + '/>';
  }
  // text centred ('mm') or left-middle ('lm') on a point in inches; size in points
  function tx(x, y, size, s, wght, fill, anchor, extra) {
    return '<text x="' + n(X(x)) + '" y="' + n(Y(y)) + '" font-size="' + n(PT(size)) + '" text-anchor="' + (anchor || 'middle') +
      '" dominant-baseline="central" font-weight="' + (wght >= 700 ? 700 : 500) + '" fill="' + (typeof fill === 'string' ? fill : rgb(fill || TXT)) + '"' +
      (extra || '') + '>' + s + '</text>';
  }

  // ---------- geometry (inches, from make_update_cycle.py) ----------
  var SEG = { // update-batch wedges (50 / 35 / 10 / 5), clockwise from 12 o'clock
    PRETRAIN: { a0: -90, a1: 90, fill: [165, 204, 241], dot: [111, 168, 220] },
    RISKY: { a0: 90, a1: 216, fill: [251, 227, 157], dot: [241, 194, 50] },
    BAD: { a0: 216, a1: 252, fill: [243, 170, 171], dot: [224, 102, 102] },
    GOOD: { a0: 252, a1: 270, fill: [178, 214, 175], dot: [106, 168, 79] },
  };
  var DCX = 2.30, DCY = 4.15, R_OUT = 1.96, R_IN = 0.84;
  var LABEL_R = { PRETRAIN: 1.40, RISKY: 1.40, BAD: 1.40, GOOD: 1.60 };
  var PANEL = [5.95, 1.00, 5.80, 6.35];
  var FOLLOW = [6.15, 1.18, 3.20, 0.62];
  var CAM = [6.15, 1.95, 3.20, 2.133];
  var HIGH = [6.15, 4.25, 3.20, 0.62];
  var LOW = [9.35, 4.25, 2.20, 0.62];
  var DXDY = [10.12, 5.05, 1.34, 0.50];
  var TOP_ARROW = { tip: 3.60, tail: 5.95, cy: 2.95, left: true };
  var BOT_ARROW = { tail: 3.85, tip: 6.12, cy: 4.74, left: false };
  var ARROW_H = 0.944;
  var AX_LBL = 4.90;
  var DOT_R = 0.07;
  var DX0 = 6.25, DX1 = 11.45, DBASE = 6.82, DTOP = 5.82; // subtask-distribution plot
  var GRAY_I = [200, 200, 200], GRAY_A = [166, 166, 166];

  // ---------- timeline (seconds, as in the source) ----------
  var ROUNDS = [
    { tag: 'r1', outcome: 'COLLISION', ot: (5.45 - 3.6) / 2.4, mix: rep('BAD', 5).concat(rep('RISKY', 4), rep('GOOD', 3)) },
    { tag: 'r2', outcome: 'COLLISION', ot: (6.85 - 4.9) / 2.4, mix: rep('BAD', 3).concat(rep('RISKY', 4), rep('GOOD', 5)) },
    { tag: 'r3', outcome: 'SAFE STOP', ot: (9.6 - 7.4) / 2.5, mix: rep('BAD', 1).concat(rep('RISKY', 3), rep('GOOD', 8)) },
  ];
  var NFR = 7; // stills per rollout (r1_0.jpg ... r1_6.jpg)
  var T0 = 0.3, RD = 3.0;
  var PLAY0 = 0.10, PLAYD = 1.60, XFADE = 0.2;
  var IN0 = 0.35, INS = 0.08, IND = 0.65;
  var TOP_OFF = 1.90, BOT_ON = 1.95, BOT_OFF = 2.95;
  var OUT0 = 1.95, OUTS = 0.025, OUTD = 0.55;
  var PULSE0 = 2.40, PULSED = 0.55;
  var END = T0 + RD * ROUNDS.length + 0.6;

  function rep(x, k) { var a = []; for (var i = 0; i < k; i++) a.push(x); return a; }

  // ---------- deterministic random dots (inches) ----------
  function rng32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var rnd = rng32(3);
  function uni(a, b) { return a + (b - a) * rnd(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function inWedge(name) {
    var s = SEG[name];
    var ang = uni(s.a0 + 4, s.a1 - 4) * Math.PI / 180, rr = uni(R_IN + 0.18, R_OUT - 0.18);
    return [DCX + rr * Math.cos(ang), DCY + rr * Math.sin(ang)];
  }
  var IN = ROUNDS.map(function (r) {
    return shuffle(r.mix.slice()).map(function (name) {
      return { c: SEG[name].dot, dy: uni(-0.17, 0.17), sy: uni(CAM[1] + 0.15, CAM[1] + 1.1), end: inWedge(name) };
    });
  });
  var OUT = [];
  [['PRETRAIN', 10], ['RISKY', 7], ['BAD', 2], ['GOOD', 1]].forEach(function (e) {
    for (var i = 0; i < e[1]; i++) {
      var p = inWedge(e[0]);
      OUT.push({ c: SEG[e[0]].dot, x: p[0], y: p[1], dy: uni(-0.17, 0.17), tx: uni(HIGH[0] + 0.4, HIGH[0] + 0.6 * HIGH[2]) });
    }
  });
  shuffle(OUT);

  function lerpPath(pts, u) {
    var segs = [], tot = 0, i;
    for (i = 0; i < pts.length - 1; i++) {
      var d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segs.push(d); tot += d;
    }
    var l = tot * u;
    for (i = 0; i < segs.length; i++) {
      if (l <= segs[i] || i === segs.length - 1) {
        var f = segs[i] === 0 ? 0 : Math.min(1, l / segs[i]);
        return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
      }
      l -= segs[i];
    }
  }

  // ---------- subtask distribution (same mixture as the teaser figure, teaser x units) ----------
  var DIST_BASE = [[502, 40, 172], [660, 22, 68], [800, 90, 7]]; // accelerate, decelerate, stop
  var DIST_HARP = [[510, 44, 25], [664, 24, 140], [830, 36, 172]];
  function distX(x) { return X(DX0 + (x - 412) / 563 * (DX1 - DX0)); }
  function distPts(prog) {
    var comps = DIST_BASE.map(function (b, i) {
      var h = DIST_HARP[i];
      return [lerp(b[0], h[0], prog), lerp(b[1], h[1], prog), lerp(b[2], h[2], prog)];
    });
    var pts = [];
    for (var k = 0; k <= 160; k++) {
      var x = 412 + 563 * k / 160, y = 0;
      comps.forEach(function (c) { var z = (x - c[0]) / c[1]; y += c[2] * Math.exp(-0.5 * z * z); });
      pts.push([distX(x), Y(DBASE - y / 172 * (DBASE - DTOP))]);
    }
    return pts;
  }
  function linePath(pts) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L'); }
  function areaPath(pts) {
    var b = Y(DBASE).toFixed(1);
    return linePath(pts) + 'L' + pts[pts.length - 1][0].toFixed(1) + ',' + b + 'L' + pts[0][0].toFixed(1) + ',' + b + 'Z';
  }

  // ---------- shapes ----------
  function arrowPts(a) {
    var hl = ARROW_H * 0.5, sh = ARROW_H * 0.25, hh = ARROW_H * 0.5, cy = a.cy, pts, x0, x1;
    if (a.left) {
      x0 = a.tip; x1 = a.tail;
      pts = [[x0, cy], [x0 + hl, cy - hh], [x0 + hl, cy - sh], [x1, cy - sh], [x1, cy + sh], [x0 + hl, cy + sh], [x0 + hl, cy + hh]];
    } else {
      x0 = a.tail; x1 = a.tip;
      pts = [[x1, cy], [x1 - hl, cy - hh], [x1 - hl, cy - sh], [x0, cy - sh], [x0, cy + sh], [x1 - hl, cy + sh], [x1 - hl, cy + hh]];
    }
    return pts.map(function (p) { return n(X(p[0])) + ',' + n(Y(p[1])); }).join(' ');
  }
  // light arrow + dark copy clipped to the active segment + dark copy that fades in at the end; all wiped in from the tail.
  function arrow(id, a) {
    var pts = arrowPts(a), y = n(Y(a.cy - ARROW_H / 2) - 2), h = n(L(ARROW_H) + 4);
    return '<clipPath id="' + id + '-rev"><rect id="' + id + '-revr" x="0" y="' + y + '" width="0" height="' + h + '"/></clipPath>' +
      '<clipPath id="' + id + '-seg"><rect id="' + id + '-segr" x="0" y="' + y + '" width="0" height="' + h + '"/></clipPath>' +
      '<g clip-path="url(#' + id + '-rev)">' +
      '<polygon points="' + pts + '" fill="' + rgb(GRAY_I) + '"/>' +
      '<polygon points="' + pts + '" fill="' + rgb(GRAY_A) + '" clip-path="url(#' + id + '-seg)"/>' +
      '<polygon id="' + id + '-fin" points="' + pts + '" fill="' + rgb(GRAY_A) + '" opacity="0"/></g>';
  }
  function arcPt(r, deg) { var a = deg * Math.PI / 180; return [DCX + r * Math.cos(a), DCY + r * Math.sin(a)]; }
  function wedge(s) {
    var o0 = arcPt(R_OUT, s.a0), o1 = arcPt(R_OUT, s.a1), i1 = arcPt(R_IN, s.a1), i0 = arcPt(R_IN, s.a0);
    var large = s.a1 - s.a0 > 180 ? 1 : 0, ro = n(L(R_OUT)), ri = n(L(R_IN));
    function P(p) { return n(X(p[0])) + ',' + n(Y(p[1])); }
    return '<path d="M' + P(o0) + 'A' + ro + ',' + ro + ' 0 ' + large + ' 1 ' + P(o1) +
      'L' + P(i1) + 'A' + ri + ',' + ri + ' 0 ' + large + ' 0 ' + P(i0) + 'Z" fill="' + rgb(s.fill) + '"/>';
  }

  var FIRE = 'M73.9 49.3C75.7 56.6 68.2 63.8 60.8 60.8 54.6 58.6 52.2 51.4 56.5 45.2 66.2 32.3 59.1 12 43 5 50.3 18.8 39.1 31.5 32.7 36.8 26.3 42.1 22 47.6 20.7 50.8 14.2 66.6 23.9 81.7 30.5 85.3 27.5 78.5 24.7 65.5 36.5 53.3 36.5 53.3 33.1 66.3 40.5 75.3 47.9 84.3 47.8 91 47.8 91 59.3 91 70.2 84.1 74.8 72.8 78.3 66.1 78.6 55.5 73.9 49.3Z';
  var SNOW = 'M76.7 62.3 72.2 59.7 75.7 58.8C76.8 58.5 77.4 57.4 77.1 56.4 76.8 55.4 75.7 54.7 74.7 55L67.3 57 64.4 55.3 73.4 52.9C74.5 52.6 75.1 51.5 74.8 50.5 74.5 49.5 73.4 48.8 72.4 49.1L59.5 52.5 55.7 50.3C55.9 49.6 56 48.9 56 48.2 56 47.5 55.9 46.7 55.7 46.1L59.5 43.9 72.4 47.3C72.6 47.3 72.7 47.4 72.9 47.4 73.8 47.4 74.6 46.8 74.8 45.9 75.1 44.8 74.5 43.7 73.4 43.5L64.4 41.1 67.3 39.4 74.7 41.4C74.9 41.4 75 41.5 75.2 41.5 76.1 41.5 76.9 40.9 77.1 40 77.4 38.9 76.8 37.8 75.7 37.6L72.2 36.7 76.7 34.1C77.7 33.5 78 32.3 77.4 31.4 76.8 30.4 75.6 30.1 74.7 30.7L70.2 33.3 71.1 29.8C71.4 28.7 70.8 27.6 69.7 27.4 68.6 27.1 67.5 27.7 67.3 28.8L65.3 36.2 62.4 37.9 64.8 28.9C65.1 27.8 64.5 26.7 63.4 26.5 62.3 26.2 61.2 26.8 61 27.9L57.6 40.8 53.8 43C52.8 42 51.5 41.2 50.1 40.9L50.1 36.5 59.5 27.1C60.3 26.3 60.3 25.1 59.5 24.3 58.7 23.5 57.5 23.5 56.7 24.3L50 30.2 50 26.9 55.4 21.5C56.2 20.7 56.2 19.5 55.4 18.7 54.6 17.9 53.4 17.9 52.6 18.7L50 21.2 50 16C50 14.9 49.1 14 48 14 46.9 14 46 14.9 46 16L46 21.2 43.4 18.6C42.6 17.8 41.4 17.8 40.6 18.6 39.8 19.4 39.8 20.6 40.6 21.4L46 26.8 46 30.1 39.4 23.5C38.6 22.7 37.4 22.7 36.6 23.5 35.8 24.3 35.8 25.5 36.6 26.3L46 35.7 46 40.1C44.6 40.5 43.3 41.2 42.3 42.2L38.5 40 35 27.3C34.7 26.2 33.6 25.6 32.6 25.9 31.5 26.2 30.9 27.3 31.2 28.3L33.6 37.3 30.7 35.6 28.7 28.2C28.4 27.1 27.3 26.5 26.3 26.8 25.2 27.1 24.6 28.2 24.9 29.2L25.8 32.7 21.3 30.1C20.3 29.5 19.1 29.9 18.6 30.8 18 31.8 18.4 33 19.3 33.5L23.8 36.1 20.3 37C19.2 37.3 18.6 38.4 18.9 39.4 19.1 40.3 19.9 40.9 20.8 40.9 21 40.9 21.1 40.9 21.3 40.8L28.7 38.8 31.6 40.5 22.6 42.9C21.5 43.2 20.9 44.3 21.2 45.3 21.4 46.2 22.2 46.8 23.1 46.8 23.3 46.8 23.4 46.8 23.6 46.7L36.5 43.3 40.3 45.5C40.1 46.5 40 47.3 40 48 40 48.7 40.1 49.5 40.3 50.1L36.5 52.3 23.6 48.9C22.5 48.6 21.4 49.2 21.2 50.3 21 51.4 21.5 52.5 22.6 52.7L31.6 55.1 28.7 56.8 21.3 54.8C20.2 54.5 19.1 55.1 18.9 56.2 18.7 57.3 19.2 58.4 20.3 58.6L23.8 59.5 19.3 62.1C18.3 62.7 18 63.9 18.6 64.8 19 65.4 19.6 65.8 20.3 65.8 20.6 65.8 21 65.7 21.3 65.5L25.8 62.9 24.9 66.4C24.6 67.5 25.2 68.6 26.3 68.8 26.5 68.8 26.6 68.9 26.8 68.9 27.7 68.9 28.5 68.3 28.7 67.4L30.7 60 33.6 58.3 31.2 67.3C30.9 68.4 31.5 69.5 32.6 69.7 32.8 69.7 32.9 69.8 33.1 69.8 34 69.8 34.8 69.2 35 68.3L38.4 55.4 42.2 53.2C43.2 54.2 44.5 55 45.9 55.3L45.9 59.7 36.5 69.1C35.7 69.9 35.7 71.1 36.5 71.9 37.3 72.7 38.5 72.7 39.3 71.9L45.9 65.3 45.9 68.6 40.5 74C39.7 74.8 39.7 76 40.5 76.8 41.3 77.6 42.5 77.6 43.3 76.8L45.9 74.2 45.9 80C45.9 81.1 46.8 82 47.9 82 49 82 49.9 81.1 49.9 80L49.9 74.8 52.5 77.4C53 77.8 53.5 78 54 78 54.5 78 55 77.8 55.4 77.4 56.2 76.6 56.2 75.4 55.4 74.6L50 69.2 50 65.9 56.6 72.5C57 72.8 57.5 73 58 73 58.5 73 59 72.8 59.4 72.4 60.2 71.6 60.2 70.4 59.4 69.6L50 60.2 50 55.8C51.4 55.4 52.7 54.7 53.7 53.7L57.5 55.9 61 68.7C61.2 69.6 62 70.2 62.9 70.2 63.1 70.2 63.2 70.2 63.4 70.1 64.5 69.8 65.1 68.7 64.8 67.7L62.4 58.7 65.3 60.4 67.3 67.8C67.5 68.7 68.3 69.3 69.2 69.3 69.4 69.3 69.5 69.3 69.7 69.2 70.8 68.9 71.4 67.8 71.1 66.8L70.2 63.3 74.7 65.9C75 66.1 75.4 66.2 75.7 66.2 76.4 66.2 77.1 65.8 77.4 65.2 78 64 77.7 62.8 76.7 62.3Z';
  var PURPLE = [142, 124, 195], ORANGE = [246, 145, 90];
  var HIGH_FILL = [218, 210, 233], HIGH_PULSE = [196, 182, 232];
  // stamps: 17 pt extra-bold white text on a rounded rect (text width + 0.22 in) x 0.42 in
  var STAMPS = { 'COLLISION': { w: 1.36, fill: [224, 102, 102] }, 'SAFE STOP': { w: 1.40, fill: [106, 168, 79] } };
  var STAMP_H = 0.42;

  function buildSVG(root) {
    var s = [];
    s.push('<svg class="ht-svg" viewBox="0 0 960 ' + VB_H + '" xmlns="http://www.w3.org/2000/svg" role="img" ' +
      'aria-label="Animated HARP update cycle over three rounds. A driving policy, prompted to follow the road, has a trainable high-level policy and a frozen low-level policy. Each round, a rollout plays in its camera view and ends in a collision, a collision, then a safe stop. Its experience, labelled good, risky or bad in hindsight, flows into an update batch that is half pretraining data; the batch then updates the high-level policy, and its subtask distribution shifts from mostly accelerate toward decelerate and stop.">');

    // ---------------- policy panel ----------------
    s.push(box(PANEL, [242, 242, 242], [166, 166, 166], 3));
    s.push(box(FOLLOW, [221, 235, 248], [112, 168, 220], 3) +
      tx(FOLLOW[0] + FOLLOW[2] / 2, FOLLOW[1] + FOLLOW[3] / 2, 21, '“Follow the road”', 600));
    s.push(box(DXDY, [228, 242, 222], [178, 214, 175], 3) +
      tx(DXDY[0] + DXDY[2] / 2, DXDY[1] + DXDY[3] / 2, 20, '(dx, dy)', 600));
    s.push(box(HIGH, HIGH_FILL, PURPLE, 3, 'id="update-high"') +
      tx(HIGH[0] + (HIGH[2] - 0.5) / 2, HIGH[1] + HIGH[3] / 2, 25, 'High-level', 800));
    s.push(box(LOW, HIGH_FILL, PURPLE, 3) +
      tx(LOW[0] + (LOW[2] - 0.55) / 2 + 0.02, LOW[1] + LOW[3] / 2, 22.5, 'Low-level', 800));
    s.push('<path id="update-fire" d="' + FIRE + '" fill="' + rgb(PURPLE) + '"/>');
    s.push('<path d="' + SNOW + '" fill="' + rgb(PURPLE) + '" transform="translate(' + n(X(LOW[0] + LOW[2] - 0.57)) + ',' +
      n(Y(LOW[1] + 0.025)) + ') scale(' + n(L(0.50) / 96 * 1000) / 1000 + ')"/>');

    // subtask distribution
    s.push(tx(DX0 - 0.05, 5.22, 21, 'Subtask distribution', 800, null, 'start'));
    s.push('<path d="M' + n(X(DX0)) + ',' + n(Y(DTOP - 0.02)) + 'V' + n(Y(DBASE)) + 'H' + n(X(DX1)) +
      '" fill="none" stroke="rgb(189,189,189)" stroke-width="' + n(PT(1.8)) + '"/>');
    [['accelerate', 496], ['decelerate', 671], ['stop', 836]].forEach(function (l) {
      s.push('<text x="' + n(distX(l[1])) + '" y="' + n(Y(DBASE + 0.25)) + '" font-size="' + n(PT(18)) +
        '" text-anchor="middle" dominant-baseline="central" font-weight="700" fill="' + rgb(TXT) + '">' + l[0] + '</text>');
    });
    var bp = distPts(0), lw = n(PT(2.4));
    s.push('<path d="' + areaPath(bp) + '" fill="rgb(207,226,243)" fill-opacity="0.59"/>' +
      '<path d="' + linePath(bp) + '" fill="none" stroke="rgb(111,168,220)" stroke-width="' + lw + '" stroke-linejoin="round"/>');
    s.push('<g id="update-harp" opacity="0"><path id="update-harp-fill" fill="rgb(217,234,211)" fill-opacity="0.59"/>' +
      '<path id="update-harp-line" fill="none" stroke="rgb(106,168,79)" stroke-width="' + lw + '" stroke-linejoin="round"/></g>');
    var ly = 5.55;
    s.push('<line x1="' + n(X(DX0 - 0.05)) + '" y1="' + n(Y(ly)) + '" x2="' + n(X(DX0 + 0.22)) + '" y2="' + n(Y(ly)) +
      '" stroke="rgb(111,168,220)" stroke-width="' + lw + '"/>' + tx(DX0 + 0.29, ly, 18, 'Base policy', 800, [111, 168, 220], 'start'));
    s.push('<g id="update-harp-legend" opacity="0"><line x1="' + n(X(DX0 + 1.80)) + '" y1="' + n(Y(ly)) + '" x2="' + n(X(DX0 + 2.07)) +
      '" y2="' + n(Y(ly)) + '" stroke="rgb(106,168,79)" stroke-width="' + lw + '"/>' +
      tx(DX0 + 2.14, ly, 18, 'with HARP', 800, [106, 168, 79], 'start') + '</g>');

    // camera: stills of each round's rollout, cross-faded by the tween
    ROUNDS.forEach(function (r) {
      for (var i = 0; i < NFR; i++) {
        s.push('<image class="update-cam" href="' + root + r.tag + '_' + i + '.jpg" x="' + n(X(CAM[0])) + '" y="' + n(Y(CAM[1])) +
          '" width="' + n(L(CAM[2])) + '" height="' + n(L(CAM[3])) + '" preserveAspectRatio="xMidYMid slice" opacity="0"/>');
      }
    });
    Object.keys(STAMPS).forEach(function (k, i) {
      var st = STAMPS[k], x = CAM[0] + CAM[2] - 0.08 - st.w, y = CAM[1] + 0.08;
      s.push('<g id="update-stamp-' + i + '" opacity="0">' +
        '<rect x="' + n(X(x)) + '" y="' + n(Y(y)) + '" width="' + n(L(st.w)) + '" height="' + n(L(STAMP_H)) + '" rx="' + n(L(0.04)) +
        '" fill="' + rgb(st.fill) + '"/>' + tx(x + st.w / 2, y + STAMP_H / 2, 17, k, 800, '#fff') + '</g>');
    });

    // ---------------- arrows + donut (slide z-order: bottom arrow, donut, top arrow) ----------------
    s.push(arrow('update-bot', BOT_ARROW));
    Object.keys(SEG).forEach(function (k) { s.push(wedge(SEG[k])); });
    Object.keys(SEG).forEach(function (k) {
      var a = arcPt(R_IN, SEG[k].a0), b2 = arcPt(R_OUT, SEG[k].a0);
      s.push('<line x1="' + n(X(a[0])) + '" y1="' + n(Y(a[1])) + '" x2="' + n(X(b2[0])) + '" y2="' + n(Y(b2[1])) +
        '" stroke="#fff" stroke-width="' + n(PT(2)) + '"/>');
    });
    s.push(tx(DCX, DCY - 0.22, 25, 'Update', 800) + tx(DCX, DCY + 0.22, 25, 'Batch', 800));
    Object.keys(SEG).forEach(function (k) {
      var sg = SEG[k], p;
      if (k === 'PRETRAIN') p = arcPt(1.30, 35); // upper half of the wedge, clear of "Update"
      else p = arcPt(LABEL_R[k], (sg.a0 + sg.a1) / 2);
      s.push(tx(p[0], p[1], k === 'PRETRAIN' ? 16 : 17, k, 800));
    });
    s.push(arrow('update-top', TOP_ARROW));
    s.push('<g id="update-lbl-top" opacity="0">' + tx(AX_LBL, TOP_ARROW.cy - 1.06, 24, 'Collect', 700, 'currentColor') +
      tx(AX_LBL, TOP_ARROW.cy - 0.68, 24, 'experience', 700, 'currentColor') + '</g>');
    s.push('<g id="update-lbl-bot" opacity="0">' + tx(AX_LBL, BOT_ARROW.cy - 0.52, 24, 'Update', 700, 'currentColor') + '</g>');

    // ---------------- experience dots ----------------
    var nd = 0;
    IN.forEach(function (r) { nd = Math.max(nd, r.length); });
    s.push('<g id="update-dots">');
    for (var i = 0; i < nd + OUT.length; i++) {
      s.push('<circle r="' + n(L(DOT_R)) + '" cx="0" cy="0" fill="#000" stroke="#fff" stroke-width="' + n(PT(1.3)) + '" opacity="0"/>');
    }
    s.push('</g>');

    s.push('</svg>');
    return s.join('');
  }

  // ---------- one master tween: the whole frame is a function of t ----------
  function makeTweens(svg) {
    var $ = function (id) { return svg.querySelector('#' + id); };
    var cams = Array.prototype.slice.call(svg.querySelectorAll('.update-cam'));
    var stamps = [$('update-stamp-0'), $('update-stamp-1')];
    var high = $('update-high'), fire = $('update-fire');
    var harp = $('update-harp'), harpFill = $('update-harp-fill'), harpLine = $('update-harp-line'), harpLeg = $('update-harp-legend');
    var lblTop = $('update-lbl-top'), lblBot = $('update-lbl-bot');
    var dots = Array.prototype.slice.call(svg.querySelectorAll('#update-dots circle'));
    var nIn = dots.length - OUT.length;
    var arrows = ['update-top', 'update-bot'].map(function (id, i) {
      return { a: i ? BOT_ARROW : TOP_ARROW, rev: $(id + '-revr'), seg: $(id + '-segr'), fin: $(id + '-fin') };
    });
    var lastProg = -1;

    // u: 0 at the arrow's tail, 1 at its tip -> x (units)
    function span(r, a, u0, u1) {
      var x0 = X(lerp(a.tail, a.tip, u0)), x1 = X(lerp(a.tail, a.tip, u1)), lo = Math.min(x0, x1), hi = Math.max(x0, x1);
      r.setAttribute('x', lo.toFixed(1));
      r.setAttribute('width', Math.max(0, hi - lo).toFixed(1));
    }
    function place(d, p, c, al) {
      d.setAttribute('cx', X(p[0]).toFixed(1));
      d.setAttribute('cy', Y(p[1]).toFixed(1));
      d.setAttribute('fill', rgb(c));
      d.setAttribute('opacity', al.toFixed(3));
    }

    function frame(t) {
      var k, lt;
      if (t < T0) { k = -1; lt = t - T0; } else { k = Math.min(ROUNDS.length - 1, Math.floor((t - T0) / RD)); lt = t - T0 - k * RD; }
      var kk = Math.max(k, 0), r = ROUNDS[kk];

      // camera stills: continuous frame index, cross-fade between neighbours (and from the previous round's last frame)
      var pl = k >= 0 ? clamp01((lt - PLAY0) / PLAYD) : 0, f;
      if (k >= 1 && lt < XFADE) f = kk * NFR - 1 + ease(lt / XFADE);
      else f = kk * NFR + pl * (NFR - 1);
      var fi = Math.floor(f), fr = f - fi;
      cams.forEach(function (im, i) { im.setAttribute('opacity', i === fi ? 1 : i === fi + 1 ? fr.toFixed(3) : 0); });

      // outcome stamp (pops in at the outcome time)
      stamps.forEach(function (st) { st.setAttribute('opacity', 0); });
      if (k >= 0 && pl >= r.ot) {
        var tt = (lt - PLAY0) - r.ot * PLAYD, st = stamps[r.outcome === 'COLLISION' ? 0 : 1];
        var sc = 1 + 0.4 * (1 - ease(clamp01(tt / 0.2))), w = STAMPS[r.outcome].w;
        var cx = X(CAM[0] + CAM[2] - 0.08 - w / 2), cy = Y(CAM[1] + 0.08 + STAMP_H / 2);
        st.setAttribute('opacity', clamp01(tt / 0.1).toFixed(3));
        st.setAttribute('transform', 'translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ') scale(' + sc.toFixed(3) + ') translate(' + (-cx).toFixed(1) + ',' + (-cy).toFixed(1) + ')');
      }

      // high-level pulse while it is updated
      var pulse = 0;
      if (k >= 0 && lt >= PULSE0 && lt <= PULSE0 + PULSED) pulse = Math.pow(Math.sin(Math.PI * (lt - PULSE0) / PULSED), 2);
      high.setAttribute('fill', rgb(mixc(HIGH_FILL, HIGH_PULSE, pulse)));
      var fs = 0.47 * (1 + 0.2 * pulse), fx = HIGH[0] + HIGH[2] - 0.33 - fs / 2, fy = HIGH[1] + HIGH[3] / 2 - fs / 2;
      fire.setAttribute('transform', 'translate(' + X(fx).toFixed(1) + ',' + Y(fy).toFixed(1) + ') scale(' + (L(fs) / 96).toFixed(4) + ')');
      fire.setAttribute('fill', rgb(mixc(PURPLE, ORANGE, pulse)));

      // distribution: each update shifts the HARP curve a step toward decelerate / stop
      var prog = k >= 0 ? (k + ease(ramp(lt, PULSE0, PULSED))) / ROUNDS.length : 0;
      var halpha = k >= 0 ? ramp(t, T0 + PULSE0, 0.3) : 0;
      harp.setAttribute('opacity', halpha.toFixed(3));
      harpLeg.setAttribute('opacity', halpha.toFixed(3));
      if (Math.abs(prog - lastProg) > 1e-4) {
        var pts = distPts(prog);
        harpLine.setAttribute('d', linePath(pts));
        harpFill.setAttribute('d', areaPath(pts));
        lastProg = prog;
      }

      // arrows: wipe in, darken the active stretch (runs from tail out through the tip), both dark at the end
      var fin = ramp(t, T0 + RD * ROUNDS.length - 0.05, 0.3);
      var revs = [k >= 0 ? ease(ramp(t, T0, 0.35)) : 0, ease(ramp(t, T0 + BOT_ON, 0.35))];
      var acts = [
        k >= 0 ? ramp(lt, 0, 0.15) * (1 - ramp(lt, TOP_OFF, 0.2)) : 0,
        k >= 0 ? ramp(lt, BOT_ON, 0.15) * (1 - ramp(lt, BOT_OFF, 0.2)) : 0,
      ];
      var heads = [k >= 0 ? 1.06 * ease(ramp(lt, 0, 0.5)) : 0, k >= 0 ? 1.06 * ease(ramp(lt, BOT_ON, 0.5)) : 0];
      var tails = [k >= 0 ? 1.06 * ease(ramp(lt, TOP_OFF - 0.3, 0.4)) : 0, k >= 0 ? 1.06 * ease(ramp(lt, BOT_OFF - 0.3, 0.35)) : 0];
      arrows.forEach(function (A, i) {
        span(A.rev, A.a, -0.02, revs[i] * 1.08);
        span(A.seg, A.a, Math.max(-0.02, tails[i]), Math.min(1.02, heads[i]));
        A.fin.setAttribute('opacity', fin.toFixed(3));
      });
      [lblTop, lblBot].forEach(function (el, i) {
        el.setAttribute('opacity', clamp01(revs[i] * 1.5).toFixed(3));
        el.setAttribute('color', rgb(mixc([175, 175, 175], TXT, Math.max(acts[i], fin))));
      });

      // dots: experience (camera -> top arrow -> its wedge), then batch (wedges -> bottom arrow -> high-level)
      dots.forEach(function (d) { d.setAttribute('opacity', 0); });
      if (k < 0) return;
      var cyT = TOP_ARROW.cy;
      IN[k].forEach(function (q, j) {
        var u = (lt - IN0 - j * INS) / IND;
        if (u < 0 || u > 1) return;
        var p = lerpPath([[CAM[0] + 0.25, q.sy], [TOP_ARROW.tail - 0.1, cyT + q.dy], [TOP_ARROW.tip + 0.4, cyT + q.dy], q.end], ease(u));
        place(dots[j], p, q.c, 1 - clamp01((u - 0.85) / 0.15));
      });
      var cyB = BOT_ARROW.cy;
      OUT.forEach(function (q, j) {
        var u = (lt - OUT0 - j * OUTS) / OUTD;
        if (u < 0 || u > 1) return;
        var p = lerpPath([[q.x, q.y], [BOT_ARROW.tail + 0.3, cyB + q.dy], [BOT_ARROW.tip - 0.15, cyB + q.dy], [q.tx, HIGH[1] + HIGH[3] / 2]], ease(u));
        place(dots[nIn + j], p, q.c, 1 - clamp01((u - 0.88) / 0.12));
      });
    }

    return [{ start: 0, dur: END, fn: function (p) { frame(p * END); } }];
  }

  F.define('hr-update', { end: END, build: buildSVG, tweens: makeTweens });
})();
