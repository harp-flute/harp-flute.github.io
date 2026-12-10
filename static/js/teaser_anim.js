/*
 * Animated HARP + FLUTE teaser (rebuilds results/figures/teaser.pdf, 2000x676).
 * Uses the engine in figure_anim.js. Usage:
 *   <div class="fig-anim" data-figure="teaser" data-img-root="./static/images/teaser/"></div>
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var C = F.C, rect = F.rect, text = F.text, b = F.b, g = F.g, lerp = F.lerp, ease = F.ease;
  function photo(root, file, x, y, w, h, stroke) { return F.photo(root, file, x, y, w, h, stroke); }

  // ---------- distribution curves (mixtures of Gaussians) ----------
  var BASELINE = 607;
  var BASE = [ // accelerate, decelerate, stop
    { mu: 502, s: 40, a: 172 }, { mu: 660, s: 22, a: 68 }, { mu: 800, s: 90, a: 7 },
  ];
  var HARP = [
    { mu: 510, s: 44, a: 25 }, { mu: 664, s: 24, a: 140 }, { mu: 830, s: 36, a: 172 },
  ];
  var FLUTE_SHIFT = 606; // FLUTE chart is the HARP chart shifted right

  function mix(p) {
    return BASE.map(function (b, i) {
      var h = HARP[i];
      return { mu: lerp(b.mu, h.mu, p), s: lerp(b.s, h.s, p), a: lerp(b.a, h.a, p) };
    });
  }
  function curvePts(comps, x0, x1, shift) {
    var pts = [];
    for (var x = x0; x <= x1; x += 3) {
      var y = 0;
      for (var i = 0; i < comps.length; i++) {
        var c = comps[i], z = (x - shift - c.mu) / c.s;
        y += c.a * Math.exp(-0.5 * z * z);
      }
      pts.push([x, BASELINE - y]);
    }
    return pts;
  }
  function linePath(pts) {
    return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L');
  }
  function areaPath(pts) {
    return linePath(pts) + 'L' + pts[pts.length - 1][0] + ',' + BASELINE + 'L' + pts[0][0] + ',' + BASELINE + 'Z';
  }

  function buildSVG(root) {
    var s = [];
    s.push('<svg class="ht-svg" viewBox="0 0 2000 676" xmlns="http://www.w3.org/2000/svg" role="img" ' +
      'aria-label="Animated overview of HARP and FLUTE: a driving policy collides with an adversarial wall; HARP relabels the experience in hindsight to reshape the policy\'s behavior distribution; FLUTE evaluates sampled behaviors with foresight and rejects unsafe ones; the result adapts to out-of-distribution and challenging scenarios.">');
    s.push('<defs><clipPath id="ht-type-clip"><rect id="ht-type-rect" x="418" y="118" width="0" height="56"/></clipPath>' +
      F.glowFilter('ht-glow') + '</defs>');
    s.push('<g id="ht-root">');

    // ---------------- LEFT: the failure ----------------
    s.push(g(0.3, photo(root, 'wall_approach.jpg', 10, 32, 240, 160, C.blue), 'ht-rise'));
    s.push(g(1.0,
      rect(72, 70, 96, 70, 'none', C.red, 3.5) +
      '<line x1="168" y1="70" x2="228" y2="44" stroke="' + C.red + '" stroke-width="3"/>' +
      '<line x1="168" y1="140" x2="228" y2="112" stroke="' + C.red + '" stroke-width="3"/>' +
      rect(228, 44, 144, 68, '#fff', C.red, 3.5) +
      text(300, 72, 21, 'Adversarial', { weight: 600 }) + text(300, 99, 21, 'wall', { weight: 600 }),
      'ht-pop'));
    s.push(g(1.8, rect(10, 204, 240, 34, C.blueFill, C.blue, 3) + text(130, 228, 16, '“Follow the road”', { weight: 600 }), 'ht-rise'));
    s.push(g(2.4,
      rect(10, 252, 238, 52, C.purpleFill, C.purple, 3) + text(129, 287, 22, 'High-level', { weight: 600 }) +
      rect(248, 252, 134, 52, C.purpleFill, C.purple, 3) + text(315, 287, 22, 'Low-level', { weight: 600 }),
      'ht-rise', 'data-x="2.4:ht-pulse"'));
    s.push(g(3.0,
      rect(90, 318, 156, 42, C.orangeFill, C.orange, 3) +
      text(168, 336, 16, '“The vehicle', { weight: 600 }) + text(168, 356, 16, 'accelerates...”', { weight: 600 }),
      'ht-rise'));
    s.push(g(3.3, rect(276, 318, 76, 42, '#fff', C.greenBright, 3) + text(314, 345, 15, '(dx, dy)', { weight: 600 }), 'ht-rise'));
    s.push(g(3.9,
      '<g class="ht-shake">' + photo(root, 'collision.jpg', 12, 386, 370, 252, C.orange) +
      '<rect class="ht-flash" x="12" y="386" width="370" height="252" fill="' + C.red + '"/>' +
      rect(48, 396, 298, 44, C.red, C.red, 1) + text(197, 428, 26, 'COLLISION', { fill: '#fff', weight: 700 }) + '</g>',
      'ht-rise'));

    // ---------------- HARP: hindsight ----------------
    s.push(g(5.0, text(690, 50, 42, 'HARP', { weight: 700 }), 'ht-rise'));
    s.push(g(5.0, text(664, 96, 21, b('Reflect') + ' on experience in ' + b('hindsight') + '...'), 'ht-rise'));
    s.push(g(5.3, rect(404, 110, 570, 216, 'none', C.box, 3), 'ht-fade'));
    s.push(g(5.6,
      rect(418, 118, 546, 56, '#eeeeee', C.box, 3) +
      '<g clip-path="url(#ht-type-clip)">' +
      text(691, 140, 18.5, '“The vehicle ' + b('accelerated') + ' into a ' + b('static wall blocking the')) +
      text(691, 165, 18.5, b('road.') + ' It should have stopped earlier.”') + '</g>' +
      '<rect id="ht-caret" x="420" y="124" width="2.5" height="46" fill="' + C.gray + '"/>',
      'ht-fade'));
    var hs = [
      { x: 418, f: 'hindsight_1.jpg', l: '“...decelerate...”', t: 7.6 },
      { x: 602, f: 'hindsight_2.jpg', l: '“...stop...”', t: 7.9 },
      { x: 790, f: 'hindsight_3.jpg', l: '“...stop...”', t: 8.2 },
    ];
    hs.forEach(function (h) {
      s.push(g(h.t,
        photo(root, h.f, h.x, 178, 176, 104, C.green) +
        rect(h.x, 282, 176, 32, C.greenLabel, C.green, 3) + text(h.x + 88, 305, 19, h.l, { weight: 700 }),
        'ht-rise'));
    });
    s.push(g(8.7, text(972, 349, 17.5, 'Finetune on relabeled experience', { anchor: 'end', italic: true, weight: 600 }), 'ht-fade'));

    // HARP distribution chart
    s.push(g(9.2, text(680, 405, 21, '...to ' + b('strengthen modes') + ' and ' + b('introduce new ones') + '...'), 'ht-rise'));
    s.push(g(9.2,
      '<path d="M410,412V608H976" fill="none" stroke="' + C.box + '" stroke-width="3"/>' +
      xLabels(414, [[164, '“...accelerate...”'], [162, '“...decelerate...”'], [140, '“...stop...”']], [0, 176, 352]),
      'ht-fade'));
    s.push('<g data-t="9.6" class="ht-item ht-fade"><path id="ht-base-fill" fill="' + C.blueFill + '" fill-opacity="0.55"/>' +
      '<path id="ht-base-line" fill="none" stroke="' + C.blue + '" stroke-width="3.5" stroke-linejoin="round"/></g>');
    s.push('<g data-t="11.2" class="ht-item ht-fade"><path id="ht-harp-fill" fill="' + C.greenFill + '" fill-opacity="0.6"/>' +
      '<path id="ht-harp-line" fill="none" stroke="' + C.green + '" stroke-width="3.8" stroke-linejoin="round"/></g>');
    s.push(g(10.3, text(503, 514, 21, 'BASE', { fill: C.blue, weight: 600 }) + text(503, 540, 21, 'POLICY', { fill: C.blue, weight: 600 }), 'ht-fade'));
    s.push(g(12.6, text(826, 514, 21, 'with', { fill: C.green, weight: 600 }) + text(826, 540, 21, 'HARP', { fill: C.green, weight: 600 }), 'ht-fade'));

    // ---------------- FLUTE: foresight ----------------
    s.push(g(13.6, '<polygon points="976,205 998,205 998,193 1018,222 998,251 998,239 976,239" fill="#c9c9c9"/>', 'ht-slide'));
    s.push(g(13.6, text(1000, 32, 22, 'AND', { weight: 700 }), 'ht-fade'));
    s.push(g(13.8, text(1303, 50, 42, 'FLUTE', { weight: 700 }), 'ht-rise'));
    s.push(g(13.8, text(1283, 102, 21, '... ' + b('and evaluate') + ' at test-time with ' + b('foresight') + '...'), 'ht-rise'));
    s.push(g(14.0, rect(1018, 112, 572, 216, 'none', C.box, 3), 'ht-fade'));
    s.push(g(14.0, text(1283, 406, 21, '...to ' + b('verify') + ' behaviors ' + b('before they occur.')), 'ht-rise'));
    s.push(g(14.0,
      '<path d="M1016,412V608H1592" fill="none" stroke="' + C.box + '" stroke-width="3"/>' +
      xLabels(1020, [[160, '“...accelerate...”'], [162, '“...decelerate...”'], [140, '“...stop...”']], [0, 174, 350]),
      'ht-fade'));
    s.push('<g data-t="14.3" class="ht-item ht-fade"><path id="ht-flute-fill" fill="' + C.greenFill + '" fill-opacity="0.6"/>' +
      '<path id="ht-flute-line" fill="none" stroke="' + C.green + '" stroke-width="3.8" stroke-linejoin="round"/></g>');

    // samples (dots) -> cones -> candidate frames
    s.push(g(15.7, '<polygon points="1268,468 1050,328 1286,328" fill="' + C.blue + '" fill-opacity="0.16"/>', 'ht-fade', 'data-x="17.3:ht-recede"'));
    s.push(g(15.9, '<polygon points="1437,432 1316,328 1556,328" fill="' + C.orange + '" fill-opacity="0.2"/>', 'ht-fade'));
    s.push(g(15.3, '<circle cx="1268" cy="468" r="8.5" fill="' + C.blueDark + '"/>', 'ht-pop ht-dot'));
    s.push(g(15.5, '<circle cx="1437" cy="432" r="8.5" fill="' + C.orangeDot + '"/>', 'ht-pop ht-dot'));
    s.push(g(16.1,
      '<g class="ht-cand-a" data-x="17.3:ht-rejected">' +
      photo(root, 'cand_decelerate.jpg', 1046, 120, 242, 164, C.blueDark) +
      rect(1046, 284, 242, 30, C.blueFill, C.blueDark, 3.5) + text(1167, 306, 19, '“...decelerate...”', { weight: 700 }) + '</g>',
      'ht-rise'));
    s.push(g(16.4,
      '<g class="ht-cand-b" data-x="17.9:ht-selected">' +
      '<rect class="ht-sel-glow" x="1314" y="120" width="242" height="194" fill="none" stroke="' + C.orange + '" stroke-width="7" filter="url(#ht-glow)"/>' +
      photo(root, 'cand_stop.jpg', 1314, 120, 242, 164, C.orange) +
      rect(1314, 284, 242, 30, C.orangeFill, C.orange, 3.5) + text(1435, 306, 19, '“...stop...”', { weight: 700 }) + '</g>',
      'ht-rise'));
    s.push(g(16.7, text(1588, 347, 17.5, 'Best-of-N Sampling', { anchor: 'end', italic: true, weight: 600 }), 'ht-fade'));
    s.push(g(17.3, rect(1106, 128, 120, 32, C.red, C.red, 1) + text(1166, 152, 19, 'REJECT', { fill: '#fff', weight: 700 }), 'ht-stamp'));

    // ---------------- RIGHT: outcomes ----------------
    s.push(g(18.6, '<polygon points="1556,206 1656,46 1656,316" fill="' + C.orange + '" fill-opacity="0.12"/>', 'ht-fade'));
    s.push(g(18.6, text(1818, 34, 18, 'Adapt to out-of-distribution scenarios', { weight: 600 }), 'ht-rise'));
    s.push(g(18.9,
      photo(root, 'hindsight_3.jpg', 1656, 44, 324, 218, C.orange) +
      '<ellipse cx="1815" cy="246" rx="11" ry="8" fill="' + C.orangeDot + '"/>' +
      rect(1656, 262, 324, 54, C.orangeFill, C.orange, 3.5) +
      text(1818, 284, 16.5, '“The vehicle ' + b('remains stopped,')) +
      text(1818, 306, 16.5, b('steadily maintaining its position') + '”'),
      'ht-rise'));
    s.push(g(19.8, text(1812, 366, 18, 'Refine behavior in challenging scenarios', { weight: 600 }), 'ht-rise'));
    s.push(g(20.1,
      photo(root, 'child_crossing.jpg', 1656, 374, 324, 214, C.orange) +
      rect(1656, 588, 324, 54, C.orangeFill, C.orange, 3.5) +
      text(1818, 610, 16.5, '“The vehicle ' + b('turns left, decelerating')) +
      text(1818, 632, 16.5, b('abruptly to a stop') + ' for a child”'),
      'ht-rise'));

    s.push('</g></svg>');
    return s.join('');
  }

  function xLabels(x0, items, offs) {
    return items.map(function (it, i) {
      var x = x0 + offs[i];
      return rect(x, 618, it[0], 25, '#fff', C.box, 2.5) + text(x + it[0] / 2, 637, 17, it[1], { weight: 700 });
    }).join('');
  }

  // ---------- continuous tweens: fn(p) with p in [0,1] ----------
  function makeTweens(svg) {
    var $ = function (id) { return svg.querySelector('#' + id); };
    var baseFill = $('ht-base-fill'), baseLine = $('ht-base-line');
    var harpFill = $('ht-harp-fill'), harpLine = $('ht-harp-line');
    var fluteFill = $('ht-flute-fill'), fluteLine = $('ht-flute-line');
    var typeRect = $('ht-type-rect'), caret = $('ht-caret');

    // Static shapes, revealed by a left-to-right sweep (dash offset).
    var basePts = curvePts(BASE, 412, 975, 0);
    baseFill.setAttribute('d', areaPath(basePts));
    baseLine.setAttribute('d', linePath(basePts));
    var flutePts = curvePts(HARP, 1018, 1546, FLUTE_SHIFT);
    fluteFill.setAttribute('d', areaPath(flutePts));
    fluteLine.setAttribute('d', linePath(flutePts));
    [baseLine, fluteLine].forEach(function (p) { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1 1'; });

    function sweep(line, fill, x0, x1) {
      return function (p) {
        var e = ease(p);
        line.style.strokeDashoffset = String(1 - e);
        fill.style.clipPath = 'inset(0 ' + ((1 - e) * 100).toFixed(2) + '% 0 0)';
      };
    }

    return [
      { start: 5.7, dur: 1.7, fn: function (p) {
        var w = 546 * p;
        typeRect.setAttribute('width', w.toFixed(1));
        caret.setAttribute('x', (420 + Math.min(w, 540)).toFixed(1));
        caret.style.opacity = p > 0 && p < 1 ? (Math.floor(p * 14) % 2 ? 0.25 : 1) : 0;
      } },
      { start: 9.6, dur: 1.1, fn: sweep(baseLine, baseFill) },
      { start: 11.2, dur: 1.9, fn: function (p) {
        var pts = curvePts(mix(ease(p)), 412, 975, 0);
        harpLine.setAttribute('d', linePath(pts));
        harpFill.setAttribute('d', areaPath(pts));
      } },
      { start: 14.3, dur: 1.0, fn: sweep(fluteLine, fluteFill) },
    ];
  }

  F.define('teaser', { end: 21.0, build: buildSVG, tweens: makeTweens });
})();
