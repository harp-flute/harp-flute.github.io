/*
 * Animated method figure (rebuilds results/figures/method.pdf, 2000x1004).
 * Uses the engine in figure_anim.js. Usage:
 *   <div class="fig-anim" data-figure="method" data-img-root="./static/images/method/"></div>
 *
 * Story: Step 1 deploy -> rollout ends in a collision (experience is logged)
 *        Step 2 HARP: hindsight caption, strategy memory, VLM query -> correction labels
 *        Step 3 correction labels fill the update batch -> high-level policy is updated
 *        FLUTE: sample candidate subtasks -> critic scores -> execute the best -> success
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var C = F.C, rect = F.rect, text = F.text, b = F.b, g = F.g, photo = F.photo, typed = F.typed;

  var GRAYFILL = '#e3e3e3', GRAYLINE = '#b5b5b5';
  var BAR = { blue: '#3a87c0', orange: '#f98f5b', green: '#9dd893', greenLine: '#3f9a3a' };

  // Critic scores, measured from the bar chart in method.pdf (pixels in a 2000px-wide
  // render of that chart; scaled into the figure below). [blue, orange, green]
  var CRITIC = [
    { label: 'crash', x: 85, cx: 172, v: [0, 183, 222] },
    { label: 'offroad', x: 385, cx: 476, v: [127, 115, 107] },
    { label: 'traffic', x: 690, cx: 780, v: [0, 0, 4] },
    { label: 'goal', x: 1129, cx: 1220, v: [130, 76, 79] },
    { label: 'progress', x: 1433, cx: 1524, v: [2, 196, 202] },
    { label: 'correctness', x: 1736, cx: 1828, v: [30, 2, 17] },
  ];

  // Donut ("update batch") segments, angles in degrees (0 = east, clockwise).
  var DONUT = { cx: 182, cy: 762, r: 120, w: 64 };
  var SEGMENTS = [
    { a0: 180, a1: 360, color: '#a9cbee', label: 'PRETRAIN', lx: 186, ly: 662, t: 17.8 },
    { a0: 138, a1: 180, color: '#b9dfb1', label: 'GOOD', lx: 72, ly: 811, t: 18.4 },
    { a0: 0, a1: 58, color: '#fbe39a', label: 'RISKY', lx: 293, ly: 819, t: 18.7 },
    { a0: 58, a1: 138, color: '#f4a9a9', label: 'BAD', lx: 168, ly: 886, t: 19.0 },
  ];

  function arc(cx, cy, r, a0, a1) {
    var rad = Math.PI / 180;
    var x0 = cx + r * Math.cos(a0 * rad), y0 = cy + r * Math.sin(a0 * rad);
    var x1 = cx + r * Math.cos(a1 * rad), y1 = cy + r * Math.sin(a1 * rad);
    return 'M' + x0.toFixed(1) + ',' + y0.toFixed(1) + 'A' + r + ',' + r + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' +
      x1.toFixed(1) + ',' + y1.toFixed(1);
  }
  function stamp(t, x, y, w, h, fill, label, size) {
    return g(t, rect(x, y, w, h, fill, fill, 1) + text(x + w / 2, y + h / 2 + size * 0.36, size, label, { fill: '#fff', weight: 700 }), 'ht-stamp');
  }
  function pipe(d) { return '<path d="' + d + '" fill="none" stroke="' + C.pipe + '" stroke-width="12"/>'; }

  function buildSVG(root) {
    var s = [];
    s.push('<svg class="ht-svg" viewBox="0 0 2000 1004" xmlns="http://www.w3.org/2000/svg" role="img" ' +
      'aria-label="Animated method overview. Step 1: the policy is deployed and its rollout ends in a collision. ' +
      'Step 2, HARP hindsight reflection: a vision-language model reviews the logged experience and strategy memory and labels ' +
      'subtasks as risky or bad with corrections. Step 3: these labels form an update batch that fine-tunes the high-level policy. ' +
      'FLUTE foresight evaluation: candidate subtasks are scored by a critic and the best one is executed successfully.">');
    s.push('<defs>' + F.glowFilter('hm-glow') + '</defs>');

    // ================= STEP 1: deploy =================
    s.push(g(0.3, text(22, 82, 27, b('Step 1:') + ' Deploy policy', { anchor: 'start' }), 'ht-rise'));
    s.push(g(0.6, photo(root, 'deploy.jpg', 10, 256, 234, 158, C.blue, 4), 'ht-rise'));
    s.push(g(1.1,
      rect(96, 482, 94, 26, GRAYFILL, GRAYLINE, 3) +
      rect(12, 424, 230, 58, C.blueFill, C.blue, 4) +
      text(127, 448, 20, 'Turn left at next', { weight: 600 }) + text(127, 474, 20, 'intersection', { weight: 600 }),
      'ht-rise'));
    s.push(g(1.7,
      '<g data-x="20.4:ht-pulse-b">' + rect(12, 176, 248, 70, C.purpleFill, C.purple, 4) + '</g>' + text(136, 222, 29, 'High-level', { weight: 600 }) +
      rect(260, 176, 120, 70, C.purpleFill, C.purple, 4) +
      text(320, 205, 29, 'Low-', { weight: 600 }) + text(320, 239, 29, 'level', { weight: 600 }),
      'ht-rise', 'data-x="1.7:ht-pulse"'));
    s.push(g(2.4,
      rect(110, 131, 143, 37, C.orangeFill, C.orange, 3.5) + text(181, 156, 16, '“The vehicle...”') +
      rect(263, 131, 103, 37, '#fff', C.greenBright, 4) + text(314, 156, 17, '(dx, dy)'),
      'ht-rise'));

    // ================= STEP 2: HARP =================
    s.push(g(2.9, rect(404, 48, 746, 612, C.panel, '#cccccc', 4), 'ht-fade'));
    s.push(g(2.9, pipe('M244,266H404'), 'ht-fade'));
    // rollout t=0 / t=2 / t=4, with the experience plot recorded alongside
    var roll = [
      { x: 422, f: 'rollout_t0.jpg', l: 't=0', t: 3.2, cx: 366, cw: 58 },
      { x: 666, f: 'rollout_t2.jpg', l: 't=2', t: 3.9, cx: 644, cw: 22 },
      { x: 911, f: 'rollout_t4.jpg', l: 't=4', t: 4.6, cx: 887, cw: 24 },
    ];
    roll.forEach(function (r, i) {
      s.push(g(r.t,
        rect(r.cx, 140, r.cw, 20, C.greenLabel, 'none', 0) +
        (i === 2 ? '<g data-x="5.3:ht-shaking">' : '<g>') +
        photo(root, r.f, r.x, 60, 222, 150, C.blue, 4) +
        rect(r.x + 2, 62, 68, 26, C.blue, C.blue, 1) + text(r.x + 36, 83, 21, r.l, { fill: '#fff', weight: 600 }) + '</g>',
        'ht-rise'));
    });
    s.push(stamp(5.3, 931, 98, 182, 36, C.red, 'COLLISION', 22));
    s.push(g(3.2,
      rect(418, 292, 717, 86, '#fff', '#cccccc', 4) +
      '<clipPath id="hm-plot-clip"><rect id="hm-plot-rect" x="420" y="294" width="0" height="82"/></clipPath>' +
      '<image href="' + root + 'experience_plot.jpg" x="421" y="297" width="711" height="79" preserveAspectRatio="none" clip-path="url(#hm-plot-clip)"/>' +
      '<line id="hm-plot-head" x1="420" y1="300" x2="420" y2="374" stroke="' + C.gray + '" stroke-width="2" opacity="0"/>',
      'ht-fade'));

    s.push(g(6.0, text(777, 34, 34, b('HARP:') + ' Hindsight Reflection'), 'ht-rise'));
    s.push(g(6.2, '<polygon points="380,212 418,226 418,278" fill="' + C.orangeFill + '"/>', 'ht-fade'));
    s.push(g(6.3,
      rect(418, 224, 717, 55, C.orangeFill, C.orange, 4) +
      typed('hm-cap', 420, 226, 714, 51, text(777, 259, 19.5, '“The vehicle ' + b('accelerates') + ' through the junction with ' + b('a steady left turn.') + '”')),
      'ht-fade'));
    s.push(g(8.2, text(1124, 398, 20, 'Robot experience', { anchor: 'end', italic: true, weight: 700 }), 'ht-fade'));
    s.push(g(8.6,
      rect(418, 410, 717, 70, C.blueFill, C.blue, 4) +
      typed('hm-mem1', 420, 422, 712, 30, text(432, 444, 20, b('Episode 1:') + ' Stopped at light, turned too early... ' + b('DS=60'), { anchor: 'start' })) +
      typed('hm-mem2', 420, 450, 712, 28, text(432, 471, 20, b('Episode 2:') + ' Sped through intersection, ignoring light... ' + b('DS=40'), { anchor: 'start' })),
      'ht-fade'));
    s.push(g(10.0, text(1124, 502, 20, 'Strategy Memory', { anchor: 'end', italic: true, weight: 700 }), 'ht-fade'));
    s.push(g(10.8,
      rect(415, 515, 717, 58, '#fff', '#cccccc', 4) +
      typed('hm-q1', 417, 520, 712, 27, text(431, 541, 18, b('Step 1:') + ' Describe the behavior of the policy and the outcomes. Where did the', { anchor: 'start' })) +
      typed('hm-q2', 417, 547, 712, 24, text(431, 563, 18, 'policy perform well and what behaviors lead to risky or bad outcomes?', { anchor: 'start' })),
      'ht-fade'));
    s.push(g(12.6,
      rect(415, 583, 717, 45, '#fff', '#cccccc', 4) +
      typed('hm-q3', 417, 588, 712, 34, text(431, 612, 18, b('Step 2:') + ' Suggest subtasks that would correct the bad behaviors.', { anchor: 'start' })),
      'ht-fade'));
    s.push(g(13.6, rect(364, 636, 218, 44, C.panel, '#cccccc', 4) + text(473, 667, 26, 'VLM Query', { weight: 600 }), 'ht-slide'));
    s.push(g(14.0, '<polygon points="874,660 954,660 914,700" fill="' + GRAYFILL + '" stroke="' + GRAYLINE + '" stroke-width="3"/>', 'ht-drop'));
    s.push(g(14.3, rect(404, 704, 746, 252, C.panel, '#cccccc', 4), 'ht-fade'));
    var resp = [
      { x: 420, f: 'rollout_t0.jpg', c: C.yellow, tag: 'RISKY', tw: 103, t: 14.6,
        lab: ['“...decelerates...waiting', 'for a gap...”'], fill: C.yellowFill },
      { x: 664, f: 'rollout_t2.jpg', c: C.yellow, tag: 'RISKY', tw: 103, t: 15.0,
        lab: ['“...decelerates...wait for', 'vehicle to pass...”'], fill: C.yellowFill },
      { x: 908, f: 'rollout_t4.jpg', c: C.red, tag: 'BAD', tw: 104, t: 15.4,
        lab: ['“...stop immediately...”'], fill: C.redFill },
    ];
    resp.forEach(function (r, i) {
      s.push(g(r.t, photo(root, r.f, r.x, 712, 222, 150, r.c, 4.5), 'ht-rise'));
      s.push(stamp(r.t + 0.35, r.x + 222 - r.tw - 3, 715, r.tw, 32, r.c, r.tag, 22));
      var lab = r.lab.length === 2
        ? text(r.x + 111, 894, 16.5, r.lab[0], { weight: 600 }) + text(r.x + 111, 915, 16.5, r.lab[1], { weight: 600 })
        : text(r.x + 111, 906, 16.5, r.lab[0], { weight: 600 });
      s.push(g(15.9 + 0.3 * i, rect(r.x, 874, 222, 52, r.fill, r.c, 4) + lab, 'ht-rise'));
    });
    s.push(g(16.8, rect(938, 934, 250, 46, C.panel, '#cccccc', 4) + text(1063, 967, 26, 'VLM Response', { weight: 600 }), 'ht-slide'));
    s.push(g(16.8, text(676, 994, 27, b('Step 2:') + ' Generate ' + b('correction') + ' labels'), 'ht-rise'));

    // ================= STEP 3: update =================
    s.push(g(19.8,
      '<polygon points="98,700 98,605 52,605 145,518 237,605 190,605 190,700" fill="' + GRAYFILL + '" stroke="' + GRAYLINE + '" stroke-width="3"/>',
      'ht-rise-up'));
    s.push(g(17.4, pipe('M404,818H318') + pipe('M404,912H222'), 'ht-fade'));
    s.push(g(17.7,
      '<circle cx="' + DONUT.cx + '" cy="' + DONUT.cy + '" r="' + (DONUT.r - DONUT.w / 2) + '" fill="#fff"/>' +
      text(DONUT.cx - 2, 756, 24, 'UPDATE', { weight: 600 }) + text(DONUT.cx - 2, 786, 24, 'BATCH', { weight: 600 }),
      'ht-fade'));
    SEGMENTS.forEach(function (sg) {
      s.push(g(sg.t,
        '<path class="ht-arc" pathLength="1" d="' + arc(DONUT.cx, DONUT.cy, DONUT.r, sg.a0, sg.a1) +
        '" fill="none" stroke="' + sg.color + '" stroke-width="' + DONUT.w + '"/>' +
        '<g class="hm-seg-label">' + text(sg.lx, sg.ly, 20, sg.label, { weight: 600 }) + '</g>',
        'ht-fade'));
    });
    s.push(g(19.4, text(10, 952, 25, b('Step 3:') + ' Update high-level policy', { anchor: 'start' }), 'ht-rise'));
    // ================= FLUTE =================
    s.push(g(21.0, text(1615, 34, 34, b('FLUTE:') + ' Foresight Evaluation'), 'ht-rise'));
    s.push(g(21.3, photo(root, 'flute_input.jpg', 1238, 62, 222, 150, C.blue, 4), 'ht-rise'));
    s.push(g(21.7,
      rect(1475, 152, 230, 58, C.blueFill, C.blue, 4) +
      text(1590, 176, 20, 'Turn left at next', { weight: 600 }) + text(1590, 202, 20, 'intersection', { weight: 600 }),
      'ht-rise'));
    s.push(g(22.2,
      rect(1238, 222, 552, 58, C.purpleFill, C.purple, 4) + text(1514, 262, 28, 'High-level', { weight: 600 }) +
      rect(1790, 222, 204, 58, C.purpleFill, C.purple, 4) + text(1892, 262, 28, 'Low-level', { weight: 600 }),
      'ht-rise', 'data-x="22.2:ht-pulse"'));
    var cands = [
      { x: 1238, f: 'cand_orange.jpg', c: C.salmon, fill: C.salmonFill, t: 22.8,
        lab: ['“...accelerates...wide', 'left turn...following the', 'green car.”'], dim: true },
      { x: 1508, f: 'cand_green.jpg', c: C.greenSoft, fill: C.greenLabel, t: 23.1,
        lab: ['“...accelerates...wide', 'left turn...monitoring', 'oncoming traffic.”'], dim: false },
      { x: 1776, f: 'cand_blue.jpg', c: C.blueDark, fill: C.blueFill, t: 23.4,
        lab: ['“...remains', 'stopped...monitoring', 'oncoming traffic.”'], dim: true },
    ];
    cands.forEach(function (c) {
      var inner =
        (c.dim ? '' : '<rect class="ht-sel-glow" x="' + c.x + '" y="296" width="218" height="236" fill="none" stroke="' +
          C.greenSoft + '" stroke-width="8" filter="url(#hm-glow)"/>') +
        rect(c.x, 296, 218, 74, c.fill, c.c, 4) +
        text(c.x + 109, 320, 16.5, c.lab[0], { weight: 600 }) +
        text(c.x + 109, 340, 16.5, c.lab[1], { weight: 600 }) +
        text(c.x + 109, 361, 16.5, c.lab[2], { weight: 600 }) +
        photo(root, c.f, c.x, 382, 218, 150, c.c, 4.5);
      s.push(g(c.t,
        '<g class="ht-dimmable' + (c.dim ? '' : ' hm-chosen') + '" data-x="' + (c.dim ? '25.8:ht-dim' : '25.8:ht-selected') + '">' + inner + '</g>',
        'ht-rise'));
    });
    s.push(g(24.0,
      rect(1238, 546, 756, 58, C.purpleFill, C.purple, 4) + text(1616, 587, 28, 'CRITIC', { weight: 600 }),
      'ht-rise', 'data-x="24.0:ht-pulse"'));
    // critic bar chart
    var bars = [], k = 0.376, X0 = 1240, BASE = 712;
    CRITIC.forEach(function (grp, gi) {
      var offs = [0, 64, 122], ws = [55, 55, 56], cols = [BAR.blue, BAR.orange, BAR.green];
      grp.v.forEach(function (v, j) {
        if (v <= 0) return;
        var h = v * k, x = X0 + (grp.x + offs[j]) * k, w = ws[j] * k;
        bars.push('<rect class="ht-bar" style="transition-delay:' + (gi * 0.12 + j * 0.05).toFixed(2) + 's" x="' + x.toFixed(1) +
          '" y="' + (BASE - h).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + cols[j] + '"' +
          (j === 2 ? ' stroke="' + BAR.greenLine + '" stroke-width="2.2"' : '') + '/>');
      });
      bars.push(text(X0 + grp.cx * k, 736, 17, grp.label, { weight: 700, fill: '#3c3c3c' }));
    });
    s.push(g(24.4,
      rect(1238, 614, 756, 130, '#fff', '#cccccc', 4) +
      '<line x1="1242" y1="712" x2="1990" y2="712" stroke="#cfcfcf" stroke-width="1.5"/>' + bars.join(''),
      'ht-fade'));
    // execute the chosen candidate
    var exec = [
      { x: 1238, f: 'exec_1.jpg', t: 26.4 },
      { x: 1498, f: 'exec_2.jpg', t: 26.9, cx: 1472, cw: 26 },
      { x: 1760, f: 'exec_3.jpg', t: 27.4, cx: 1732, cw: 28 },
    ];
    exec.forEach(function (e) {
      s.push(g(e.t,
        (e.cx ? rect(e.cx, 824, e.cw, 22, C.greenLabel, 'none', 0) : '') +
        photo(root, e.f, e.x, 754, 234, 158, C.greenSoft, 4.5),
        'ht-rise'));
    });
    s.push(stamp(28.0, 1788, 794, 178, 34, C.greenSoft, 'SUCCESS', 22));
    s.push(g(28.4,
      rect(1238, 924, 756, 54, C.greenLabel, C.greenSoft, 4) +
      typed('hm-fin1', 1240, 928, 752, 26, text(1616, 948, 18, '“The vehicle steadily ' + b('accelerates') + ' through a ' + b('wide left turn') + ', cautiously ' + b('monitoring'))) +
      typed('hm-fin2', 1240, 954, 752, 22, text(1616, 970, 18, b('oncoming traffic.') + '”')),
      'ht-fade'));

    s.push('</svg>');
    return s.join('');
  }

  function makeTweens(svg) {
    var plotRect = svg.querySelector('#hm-plot-rect'), head = svg.querySelector('#hm-plot-head');
    var tw = F.typeTween;
    return [
      // experience plot is "recorded" while the rollout plays (collision mark lands with t=4)
      { start: 3.2, dur: 2.6, fn: function (p) {
        var w = 712 * p;
        plotRect.setAttribute('width', w.toFixed(1));
        head.setAttribute('x1', (420 + w).toFixed(1));
        head.setAttribute('x2', (420 + w).toFixed(1));
        head.setAttribute('opacity', p > 0 && p < 1 ? '0.6' : '0');
      } },
      tw(svg, 'hm-cap', 714, 6.4, 1.5),
      tw(svg, 'hm-mem1', 712, 8.8, 0.8),
      tw(svg, 'hm-mem2', 712, 9.6, 0.8),
      tw(svg, 'hm-q1', 712, 10.9, 0.8),
      tw(svg, 'hm-q2', 712, 11.7, 0.7),
      tw(svg, 'hm-q3', 712, 12.7, 0.6),
      tw(svg, 'hm-fin1', 752, 28.5, 0.9),
      tw(svg, 'hm-fin2', 752, 29.4, 0.3),
    ];
  }

  F.define('method', { end: 30.4, build: buildSVG, tweens: makeTweens });
})();
