/*
 * Animated HARP critic: a faithful SVG port of update_cycle_anim/make_critic.py (slide 13 of
 * HARP_animations.pptx, rendered as harp_critic.mp4). Same geometry, colours, timeline and camera move.
 * Starts on the end state of the distribution clip (slide 12), then: observation fades out -> view eases
 * out to fit the critic -> the two samples glide over as critic inputs -> CRITIC -> per-criterion scores
 * grow in -> the "...stop..." sample is highlighted and shown as the selected action.
 * All geometry is in slide inches x 100 (slide 13 shapes shifted by DY13, as in the source).
 * Usage:
 *   <div class="fig-anim" data-figure="hr-critic" data-img-root="./static/images/hindsight/critic/"></div>
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var lerp = F.lerp, ease = F.ease, clamp01 = F.clamp01;

  var VW = 960, VH = 579;                 // 1024:618, the mp4's aspect
  var U = 100;                            // units per slide inch
  var PT = U / 72;                        // units per point
  var LW = 3 * PT;                        // 3 pt outlines
  var TXT = '#595959', AXIS = '#9a9b9a', GREEN = '#93c57d';
  var EX_BLUE = '#2a83ba', EX_ORANGE = '#feae61', BAR_ORANGE = '#fdae61';
  var BLUE_LBL = '#a5ccf1', ORANGE_LBL = '#fff7ee';
  var PURPLE = '#8e7cc3', PURPLE_FILL = '#dad2e9', HL_ORANGE = '#d77319';
  var BAR_BLUE_RGB = [42, 131, 186];

  // ---------- views (centre x, centre y, width) in slide inches ----------
  var START = [(1.176 + 11.528) / 2, (2.497 + 5.62) / 2, 10.96];
  var FINAL = [(1.176 + 12.136) / 2, (0.805 + 5.842) / 2, 11.5];
  var DY13 = 3.012 - 4.243;
  var LABEL_PT = 18 * START[2] / 11.85;

  // ---------- slide geometry (inches) ----------
  var GREEN_CURVE = [
    [1.187, 5.249],
    [[1.489, 5.037], [1.806, 4.831], [2.17, 4.821]],
    [[2.534, 4.811], [3.039, 5.389], [3.372, 5.187]],
    [[3.704, 4.984], [3.914, 3.608], [4.165, 3.606]],
    [[4.417, 3.605], [4.617, 5.275], [4.879, 5.18]],
    [[5.141, 5.084], [5.481, 3.207], [5.738, 3.034]],
    [[5.996, 2.86], [6.232, 3.766], [6.423, 4.138]],
    [[6.613, 4.509], [6.893, 5.341], [6.962, 5.269]],
  ];
  var LABELS = [[2.157, 'accelerate'], [4.058, 'decelerate'], [5.959, 'stop']];
  var LABEL_Y = 5.355 + 0.269 / 2;
  var HARP_TXT = [5.309 + 1.118 / 2, 3.814 + 0.665 / 2];
  var DOT_MID = [5.617, 3.22], DOT_BLUE = [4.074, 3.68], DOT_ORANGE = [5.933, 3.05], DOT_R = 0.093;
  var OBS = [7.498, 2.737, 4.03, 2.686];
  var EX1 = [1.431, 1.041, 2.737, 1.83], EX2 = [4.282, 1.041, 2.729, 1.825];
  function s13(r) { return [r[0], r[1] + DY13, r[2], r[3]]; }
  var CAND1 = s13([7.595, 2.046, 2.027, 1.356]), CAND2 = s13([9.871, 2.036, 2.057, 1.376]);
  var CAND1_LBL = s13([7.595, 3.483, 2.049, 0.34]), CAND2_LBL = s13([9.871, 3.483, 2.049, 0.34]);
  var CRITIC = s13([8.863, 3.899, 1.756, 0.457]);
  var PANEL = s13([7.217, 4.44, 4.919, 0.906]);
  var BARS = [
    [7.31, 4.772, 0.22, 0.542], [7.591, 5.017, 0.22, 0.297],
    [8.059, 5.125, 0.22, 0.193], [8.339, 5.16, 0.22, 0.157],
    [8.807, 5.157, 0.22, 0.157], [9.088, 5.157, 0.22, 0.157],
    [9.556, 4.888, 0.22, 0.426], [9.836, 4.888, 0.22, 0.426],
    [10.312, 5.157, 0.22, 0.161], [10.592, 5.241, 0.22, 0.076],
    [11.286, 5.044, 0.22, 0.271], [11.566, 4.809, 0.22, 0.506],
  ].map(s13);
  var NAMES = ['crash', 'offroad', 'traffic', 'goal', 'progress', 'correctness'];
  var BAR_LBL_Y = 5.365 + DY13 + 0.16;
  var RES = s13([8.713, 5.697, 2.057, 1.376]), RES_LBL = s13([8.707, 5.678, 2.069, 0.34]);

  // ---------- timeline (s), from make_critic.py ----------
  var T_OBS_OUT = 0.5, D_OBS = 0.6;
  var T_VIEW = 1.1, D_VIEW = 1.4;
  var T_FLY1 = 2.6, T_FLY2 = 3.3, D_FLY = 1.1;
  var T_CRITIC = 4.7;
  var T_PANEL = 5.5;
  var T_BARS = 5.9, BAR_STAG = 0.18, D_BAR = 0.7;
  var T_HL = 7.9, D_HL = 0.7;
  var T_RES = 9.0, D_RES = 0.8;
  var END = 12.0;

  // ---------- helpers (all in units) ----------
  function n(v) { return +(v * U).toFixed(2); }
  function P(q) { return n(q[0]) + ',' + n(q[1]); }
  function box(r, fill, stroke, sw, extra) {
    return '<rect x="' + n(r[0]) + '" y="' + n(r[1]) + '" width="' + n(r[2]) + '" height="' + n(r[3]) + '" fill="' + fill +
      '" stroke="' + stroke + '" stroke-width="' + (sw || LW).toFixed(2) + '" ' + (extra || '') + '/>';
  }
  function txt(x, y, pt, s, fill, weight) {
    return '<text x="' + n(x) + '" y="' + n(y) + '" font-size="' + (pt * PT).toFixed(2) + '" text-anchor="middle" ' +
      'dominant-baseline="central" fill="' + (fill || TXT) + '" font-weight="' + (weight || 700) + '">' + s + '</text>';
  }
  function photo(root, file, r, col) {
    return '<image href="' + root + file + '" x="' + n(r[0]) + '" y="' + n(r[1]) + '" width="' + n(r[2]) + '" height="' + n(r[3]) +
      '" preserveAspectRatio="none"/>' + box(r, 'none', col);
  }
  function labelBox(r, fill, line, s) {
    return box(r, fill, line) + txt(r[0] + r[2] / 2, r[1] + r[3] / 2, 16.77, s, TXT, 500);
  }
  function dot(c, col) {
    return '<circle cx="' + n(c[0]) + '" cy="' + n(c[1]) + '" r="' + n(DOT_R) + '" fill="' + col + '"/>';
  }
  function line(a, b, col) {
    return '<line x1="' + n(a[0]) + '" y1="' + n(a[1]) + '" x2="' + n(b[0]) + '" y2="' + n(b[1]) + '" stroke="' + col +
      '" stroke-width="' + LW.toFixed(2) + '"/>';
  }
  function hid(id, inner, extra) { return '<g id="' + id + '" style="opacity:0" ' + (extra || '') + '>' + inner + '</g>'; }

  function buildSVG(root) {
    var s = [];
    s.push('<svg class="ht-svg" viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" role="img" ' +
      'aria-label="Animated HARP critic: from the HARP subtask distribution, a decelerate sample and a stop sample are copied over as ' +
      'candidate behaviors and passed to a critic, which scores each on six criteria (crash, offroad, traffic, goal, progress, ' +
      'correctness) as a grouped bar chart; the stop candidate is highlighted and shown as the selected action.">');
    s.push('<style>.critic-pulse rect{animation:critic-pulse .8s ease}' +
      '@keyframes critic-pulse{50%{fill:#c4b6e8}}</style>');
    s.push('<g id="critic-cam">');

    // ---- end state of the distribution clip (slide 12)
    s.push(hid('critic-obs', '<image href="' + root + 'observation.jpg" x="' + n(OBS[0]) + '" y="' + n(OBS[1]) +
      '" width="' + n(OBS[2]) + '" height="' + n(OBS[3]) + '" preserveAspectRatio="none"/>', ''));
    s.push(line([1.176, 2.497], [1.176, 5.292], AXIS) + line([1.176, 5.274], [7.010, 5.274], AXIS));
    LABELS.forEach(function (l) { s.push(txt(l[0], LABEL_Y, LABEL_PT, l[1])); });
    var d = 'M' + P(GREEN_CURVE[0]);
    for (var i = 1; i < GREEN_CURVE.length; i++) d += 'C' + GREEN_CURVE[i].map(P).join(' ');
    s.push('<path d="' + d + 'Z" fill="' + GREEN + '" fill-opacity="0.25"/>');
    s.push('<path d="' + d + '" fill="none" stroke="' + GREEN + '" stroke-width="' + LW.toFixed(2) + '" stroke-linejoin="round"/>');
    var lh = 16.77 / 72 * 1.12;
    s.push(txt(HARP_TXT[0], HARP_TXT[1] - lh / 2, 16.77, 'With', GREEN) + txt(HARP_TXT[0], HARP_TXT[1] + lh / 2, 16.77, 'HARP', GREEN));
    s.push(dot(DOT_MID, GREEN));
    s.push(line([4.074, 3.587], [1.431, 2.891], EX_BLUE) + line([4.074, 3.587], [4.167, 2.865], EX_BLUE));
    s.push(line([5.933, 2.957], [4.261, 2.891], EX_ORANGE) + line([5.933, 2.957], [7.010, 2.872], EX_ORANGE));
    s.push(photo(root, 'sample_decelerate.jpg', EX1, EX_BLUE));
    s.push(photo(root, 'sample_stop.jpg', EX2, EX_ORANGE));
    s.push(dot(DOT_BLUE, EX_BLUE) + dot(DOT_ORANGE, EX_ORANGE));

    // ---- the two samples glide over to become the critic's inputs
    s.push(hid('critic-fly1', photo(root, 'sample_decelerate.jpg', CAND1, EX_BLUE)));
    s.push(hid('critic-lbl1', labelBox(CAND1_LBL, BLUE_LBL, EX_BLUE, '“…decelerate…”')));
    s.push(hid('critic-fly2', photo(root, 'sample_stop.jpg', CAND2, EX_ORANGE)));
    s.push(hid('critic-lbl2', labelBox(CAND2_LBL, ORANGE_LBL, BAR_ORANGE, '“…stop…”')));

    // ---- CRITIC
    var cc = [CRITIC[0] + CRITIC[2] / 2, CRITIC[1] + CRITIC[3] / 2];
    s.push('<g data-t="' + T_CRITIC + '" class="ht-item ht-pop" data-x="' + (T_CRITIC + 0.4) + ':critic-pulse">' +
      box(CRITIC, PURPLE_FILL, PURPLE) + txt(cc[0], cc[1], 16.77, 'CRITIC', TXT, 700) + '</g>');

    // ---- per-criterion scores
    var p = [box(PANEL, '#fff', '#a6a6a6')];
    NAMES.forEach(function (nm, gi) {
      var b1 = BARS[2 * gi], b2 = BARS[2 * gi + 1];
      p.push(txt((b1[0] + b2[0] + b2[2]) / 2, BAR_LBL_Y, 13, nm)); // source: 14 pt Nunito; Google Sans bold runs wider
      p.push('<rect id="critic-bar' + gi + 'a" x="' + n(b1[0]) + '" width="' + n(b1[2]) + '" y="' + n(b1[1] + b1[3]) +
        '" height="0" fill="' + EX_BLUE + '"/>');
      p.push('<rect id="critic-bar' + gi + 'b" x="' + n(b2[0]) + '" width="' + n(b2[2]) + '" y="' + n(b2[1] + b2[3]) +
        '" height="0" fill="' + BAR_ORANGE + '"/>');
    });
    var k = 2.5 / 72;
    p.push(hid('critic-hl', BARS.filter(function (_, i) { return i % 2; }).map(function (b) {
      return box([b[0] - k, b[1] - k, b[2] + 2 * k, b[3] + k], 'none', HL_ORANGE);
    }).join('')));
    s.push(hid('critic-panel', p.join('')));

    // ---- the selected sample
    s.push(hid('critic-res', photo(root, 'sample_stop.jpg', RES, EX_ORANGE) + labelBox(RES_LBL, ORANGE_LBL, BAR_ORANGE, '“…stop…”')));

    s.push('</g></svg>');
    return s.join('');
  }

  function ramp(t, a, d) { return clamp01((t - a) / d); }

  function makeTweens(svg) {
    var $ = function (id) { return svg.querySelector('#' + id); };
    var cam = $('critic-cam');
    function view(v) {
      var cx = lerp(START[0], FINAL[0], v), cy = lerp(START[1], FINAL[1], v), w = lerp(START[2], FINAL[2], v);
      var sc = VW / (w * U);
      cam.setAttribute('transform', 'translate(' + (VW / 2 - cx * U * sc).toFixed(2) + ',' + (VH / 2 - cy * U * sc).toFixed(2) +
        ') scale(' + sc.toFixed(5) + ')');
    }
    function fade(el, fn) { return function (p) { el.style.opacity = fn(p); }; }
    // Copy drawn at dst; at p=0 it sits exactly on src.
    function fly(el, src, dst) {
      return function (p) {
        var u = ease(p);
        var sx = lerp(src[2] / dst[2], 1, u), sy = lerp(src[3] / dst[3], 1, u);
        var x = lerp(src[0], dst[0], u), y = lerp(src[1], dst[1], u);
        el.setAttribute('transform', 'translate(' + ((x - dst[0] * sx) * U).toFixed(2) + ',' + ((y - dst[1] * sy) * U).toFixed(2) +
          ') scale(' + sx.toFixed(5) + ',' + sy.toFixed(5) + ')');
        el.style.opacity = p > 0 ? Math.min(1, u * 4) : 0;
      };
    }
    var res = $('critic-res');
    var tw = [
      { start: T_OBS_OUT, dur: D_OBS, fn: fade($('critic-obs'), function (p) { return 1 - ease(p); }) },
      { start: T_VIEW, dur: D_VIEW, fn: function (p) { view(ease(p)); } },
      { start: T_FLY1, dur: D_FLY, fn: fly($('critic-fly1'), EX1, CAND1) },
      { start: T_FLY2, dur: D_FLY, fn: fly($('critic-fly2'), EX2, CAND2) },
      { start: T_FLY1 + D_FLY - 0.3, dur: 0.5, fn: fade($('critic-lbl1'), ease) },
      { start: T_FLY2 + D_FLY - 0.3, dur: 0.5, fn: fade($('critic-lbl2'), ease) },
      { start: T_PANEL, dur: 0.55, fn: fade($('critic-panel'), ease) },
      { start: T_HL, dur: D_HL, fn: fade($('critic-hl'), ease) },
      { start: T_RES, dur: D_RES, fn: function (p) {
        var u = ease(p);
        res.style.opacity = u;
        res.setAttribute('transform', 'translate(0,' + (0.15 * (1 - u) * U).toFixed(2) + ')');
      } },
    ];
    BARS.forEach(function (b, i) {
      var gi = i >> 1, j = i & 1, r = $('critic-bar' + gi + (j ? 'b' : 'a'));
      var base = b[1] + b[3];
      tw.push({ start: T_BARS + gi * BAR_STAG + j * 0.07, dur: D_BAR, fn: function (p) {
        var h = b[3] * ease(p);
        r.setAttribute('y', n(base - h));
        r.setAttribute('height', n(h));
      } });
      if (!j) { // blue (not selected) recedes towards white
        tw.push({ start: T_HL, dur: D_HL, fn: function (p) {
          var hl = ease(p);
          r.setAttribute('fill', 'rgb(' + BAR_BLUE_RGB.map(function (c) { return Math.round(c + (255 - c) * 0.65 * hl); }).join(',') + ')');
        } });
      }
    });
    return tw;
  }

  F.define('hr-critic', { end: END, build: buildSVG, tweens: makeTweens });
})();
