/*
 * Animated driving-score bar charts, rebuilt from
 *   results/figures/v3/bc_vs_finetune_b2d_v3.pdf  (Bench2Drive subset)
 *   results/figures/v3/bc_vs_finetune_f2d_v3.pdf  (Fail2Drive subset)
 *   results/figures/v3/base_vs_harp_b2d.pdf       (policy comparison, Bench2Drive)
 *   results/figures/v3/base_vs_harp_f2d.pdf       (policy comparison, Fail2Drive)
 * Uses the engine in figure_anim.js. Figures (each plays once when scrolled into view):
 *   results-bc-b2d, results-bc-f2d       BC baselines vs. HARP + FLUTE
 *   results-auto-b2d, results-auto-f2d   autonomous-improvement baselines vs. HARP + FLUTE
 *   results-policy-b2d, results-policy-f2d   pi0.5 / SteerVLA / pi0.5-SteerVLA, base vs. HARP (+ FLUTE)
 * plus a shared HTML legend: <div class="results-legend" data-legend="bc|auto|policy"></div>
 *
 * Bar values and deltas are printed on the PDFs; error-bar half-widths were measured off
 * the renders. Bar names come from the F2D legend (both figures share colours).
 * `delta` is the change vs. the base policy; `bold` marks values set in bold in the paper.
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var text = F.text, g = F.g;

  var STYLE = {
    'ORION': { fill: '#d0ebf3', line: '#4f7a87' },
    'DriveMoE': { fill: '#98c8e6', line: '#2f5d78' },
    'SimLingo': { fill: '#6192c7', line: '#1d4a73' },
    'BLUE': { fill: '#304f84', line: '#142a4f' },
    'SteerVLA': { fill: '#dbe6f2', line: '#5a6a7e' },
    'YAY Robot': { fill: '#c3c7e1', line: '#4d5170' },
    'Residual RL': { fill: '#9577c4', line: '#3d2a6a' },
    'Base': { fill: '#e3e0ef', line: '#5b5070' },
    'FLUTE (Ours)': { fill: '#d9a5d9', line: '#66296a', ours: true },
    'HARP (Ours)': { fill: '#a77eab', line: '#2e1238', ours: true },
    'HARP + FLUTE (Ours)': { fill: '#631563', line: '#2e0b2e', ours: true },
  };

  // pi^AD_0.5 as SVG text (superscript AD stacked over subscript 0.5).
  var PI05 = 'π<tspan dy="-13" font-size="17">AD</tspan><tspan dx="-25" dy="24" font-size="17">0.5</tspan><tspan dy="-11"></tspan>';

  var DATA = {
    b2d: {
      bc: { title: 'BC', bars: [
        { name: 'ORION', v: 57.6 },
        { name: 'DriveMoE', v: 66.1 },
        { name: 'SimLingo', v: 64.2 },
        { name: 'BLUE', v: 73.6, err: 3.0 },
        { name: 'SteerVLA', v: 62.9, err: 4.85 },
      ] },
      auto: { title: 'Auto. Improv.', bars: [
        { name: 'YAY Robot', v: 62.9, err: 1.75, delta: -5.6 },
        { name: 'Residual RL', v: 74.7, err: 8.3, delta: 6.1 },
      ] },
      pi05: { title: PI05, plain: 'pi0.5', baseline: 62.6, bars: [
        { name: 'Base', v: 62.6, err: 4.65 },
        { name: 'HARP (Ours)', v: 67.0, err: 7.1, delta: 4.4, bold: true },
      ] },
      steer: { title: 'SteerVLA', baseline: 62.9, bars: [
        { name: 'Base', v: 62.9, err: 4.85 },
        { name: 'HARP (Ours)', v: 72.1, err: 7.95, delta: 9.2, bold: true },
      ] },
      harp: { title: 'HARP + FLUTE', baseline: 68.5, bars: [
        { name: 'Base', v: 68.5, err: 9.5 },
        { name: 'FLUTE (Ours)', v: 72.0, err: 1.6, delta: 3.4 },
        { name: 'HARP (Ours)', v: 71.0, err: 2.3, delta: 2.5, bold: true },
        { name: 'HARP + FLUTE (Ours)', v: 74.4, err: 2.5, delta: 5.9, bold: true },
      ] },
    },
    f2d: {
      bc: { title: 'BC', bars: [
        { name: 'SimLingo', v: 48.5 },
        { name: 'BLUE', v: 48.5, err: 5.4 },
        { name: 'SteerVLA', v: 52.6, err: 1.9 },
      ] },
      auto: { title: 'Auto. Improv.', bars: [
        { name: 'YAY Robot', v: 48.1, err: 4.7, delta: -15.4 },
        { name: 'Residual RL', v: 59.7, err: 8.15, delta: -3.8 },
      ] },
      pi05: { title: PI05, plain: 'pi0.5', baseline: 28.5, bars: [
        { name: 'Base', v: 28.5, err: 2.5 },
        { name: 'HARP (Ours)', v: 46.5, err: 4.65, delta: 18.0, bold: true },
      ] },
      steer: { title: 'SteerVLA', baseline: 52.6, bars: [
        { name: 'Base', v: 52.6, err: 1.85 },
        { name: 'HARP (Ours)', v: 48.2, err: 3.95, delta: -4.4, bold: true },
      ] },
      harp: { title: 'HARP + FLUTE', baseline: 63.5, bars: [
        { name: 'Base', v: 63.5, err: 4.2 },
        { name: 'FLUTE (Ours)', v: 66.4, err: 0.15, delta: 2.9 },
        { name: 'HARP (Ours)', v: 60.4, err: 3.9, delta: -3.1, bold: true },
        { name: 'HARP + FLUTE (Ours)', v: 74.7, err: 3.2, delta: 11.1, bold: true },
      ] },
    },
  };

  // Layout (viewBox units). Every chart uses the same scale so side-by-side charts line up.
  var Y0 = 520, PX = 4.75;                  // y of DS=0, pixels per DS point
  var X_AXIS = 96, STEP = 74, BAR_W = 54, GROUP_GAP = 46, SCALE = 0.4;
  var INK = '#333', MUTED = '#4a4f57', UP = '#1b7a45', DOWN = '#b3261e';
  function y(v) { return Y0 - v * PX; }

  function chart(groups, label) {
    var nBars = groups.reduce(function (n, gr) { return n + gr.bars.length; }, 0);
    var W = X_AXIS + 30 + nBars * STEP + (groups.length - 1) * GROUP_GAP + 10;
    var s = [], t;
    s.push('<svg class="ht-svg" style="max-width:' + Math.round(W * SCALE) + 'px" viewBox="0 0 ' + W +
      ' 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + label + '">');

    var axis = '<line x1="' + X_AXIS + '" y1="' + y(80) + '" x2="' + X_AXIS + '" y2="' + Y0 + '" stroke="#bdbdbd" stroke-width="2"/>' +
      '<line x1="' + (X_AXIS - 8) + '" y1="' + Y0 + '" x2="' + (W - 6) + '" y2="' + Y0 + '" stroke="#bdbdbd" stroke-width="2"/>';
    [0, 20, 40, 60, 80].forEach(function (v) {
      axis += '<line x1="' + (X_AXIS - 8) + '" y1="' + y(v) + '" x2="' + X_AXIS + '" y2="' + y(v) + '" stroke="#bdbdbd" stroke-width="2"/>' +
        text(X_AXIS - 14, y(v) + 8, 22, String(v), { anchor: 'end', weight: 700, fill: INK });
    });
    axis += '<text transform="translate(30 ' + y(40) + ') rotate(-90)" font-size="22" font-weight="700" fill="' + INK +
      '" text-anchor="middle">Driving score (DS) ↑</text>';
    s.push(g(0.1, axis, 'ht-fade'));

    var x = X_AXIS + 30;
    t = 0.4;
    groups.forEach(function (gr, gi) {
      var gx0 = x, gx1 = x + gr.bars.length * STEP;
      if (gi > 0) {
        var dx = gx0 - GROUP_GAP / 2 - 6;
        s.push(g(t, '<line x1="' + dx + '" y1="' + y(86) + '" x2="' + dx + '" y2="' + Y0 + '" stroke="#d0d0d0" stroke-width="2"/>', 'ht-fade'));
      }
      s.push(g(t, text((gx0 + gx1) / 2 - 10, 46, 27, gr.title, { weight: 700, fill: INK }), 'ht-rise'));
      t += 0.25;
      var first = t;
      gr.bars.forEach(function (bar) {
        var st = STYLE[bar.name];
        var cx = x + STEP / 2 - 10, bx = cx - BAR_W / 2;
        var top = bar.v + (bar.err || 0);
        s.push(g(t, '<rect class="ht-bar" x="' + bx + '" y="' + y(bar.v) + '" width="' + BAR_W + '" height="' + (bar.v * PX) +
          '" fill="' + st.fill + '" stroke="' + st.line + '" stroke-width="4"><title>' + bar.name + ': ' + bar.v.toFixed(1) + '</title></rect>', ''));
        var info = '';
        if (bar.err) {
          info += '<g stroke="#4a4f57" stroke-width="2.2">' +
            '<line x1="' + cx + '" y1="' + y(bar.v + bar.err) + '" x2="' + cx + '" y2="' + y(bar.v - bar.err) + '"/>' +
            '<line x1="' + (cx - 7) + '" y1="' + y(bar.v + bar.err) + '" x2="' + (cx + 7) + '" y2="' + y(bar.v + bar.err) + '"/>' +
            '<line x1="' + (cx - 7) + '" y1="' + y(bar.v - bar.err) + '" x2="' + (cx + 7) + '" y2="' + y(bar.v - bar.err) + '"/></g>';
        }
        info += text(cx, y(top) - 12, 21, bar.v.toFixed(1), { weight: bar.bold ? 700 : 400, fill: bar.bold ? INK : MUTED });
        s.push(g(t + 0.6, info, 'ht-fade'));
        if (bar.delta) {
          var up = bar.delta > 0;
          s.push(g(t + 0.9, text(cx, y(top) - 40, 21, (up ? '▲+' : '▼') + bar.delta.toFixed(1).replace('-', '−'),
            { weight: 700, fill: up ? UP : DOWN }), 'ht-pop'));
        }
        x += STEP;
        t += 0.16;
      });
      if (gr.baseline) {
        var lx0 = gx0 + STEP / 2 - 10 + BAR_W / 2, lx1 = gx1 - 6;
        s.push(g(first + 0.7, '<line x1="' + lx0 + '" y1="' + y(gr.baseline) + '" x2="' + lx1 + '" y2="' + y(gr.baseline) +
          '" stroke="#4a4f57" stroke-width="2" stroke-dasharray="5 5"/>', 'ht-fade'));
      }
      x += GROUP_GAP;
      t += 0.35;
    });
    s.push('</svg>');
    return { svg: s.join(''), end: t + 1.2 };
  }

  function describe(bench, groups) {
    return 'Bar chart of driving score on the ' + bench + ' subset. ' + groups.map(function (gr) {
      return (gr.plain || gr.title) + ': ' + gr.bars.map(function (b) {
        return b.name.replace(' (Ours)', '') + ' ' + b.v.toFixed(1) + (b.delta ? ' (' + (b.delta > 0 ? '+' : '') + b.delta.toFixed(1) + ')' : '');
      }).join(', ');
    }).join('. ') + '.';
  }

  var BENCH = { b2d: 'Bench2Drive', f2d: 'Fail2Drive' };
  // Each section lists its groups; [key, title] overrides a group's title for that section.
  var SECTIONS = {
    bc: ['bc', 'harp'],
    auto: ['auto', 'harp'],
    policy: ['pi05', 'steer', ['harp', PI05 + '-SteerVLA', 'pi0.5-SteerVLA']],
  };
  function sectionGroups(sec, b) {
    return SECTIONS[sec].map(function (k) {
      if (typeof k === 'string') return DATA[b][k];
      var gr = Object.assign({}, DATA[b][k[0]]);
      gr.title = k[1]; gr.plain = k[2];
      return gr;
    });
  }
  Object.keys(SECTIONS).forEach(function (sec) {
    Object.keys(BENCH).forEach(function (b) {
      var groups = sectionGroups(sec, b);
      var c = chart(groups, describe(BENCH[b], groups));
      F.define('results-' + sec + '-' + b, { end: c.end, build: function () { return c.svg; } });
    });
  });

  // Shared legend under each pair of charts.
  function fillLegends() {
    Array.prototype.forEach.call(document.querySelectorAll('.results-legend[data-legend]'), function (el) {
      var sec = el.getAttribute('data-legend'), seen = {}, html = '';
      ['b2d', 'f2d'].forEach(function (b) {
        if (!SECTIONS[sec]) return;
        sectionGroups(sec, b).forEach(function (gr) {
          gr.bars.forEach(function (bar) { seen[bar.name] = true; });
        });
      });
      Object.keys(STYLE).forEach(function (name) {
        if (!seen[name]) return;
        var st = STYLE[name];
        html += '<span class="results-legend-item' + (st.ours ? ' is-ours' : '') + '"><span class="results-legend-swatch" style="background:' +
          st.fill + ';border-color:' + st.line + '"></span>' + name + '</span>';
      });
      el.innerHTML = html;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillLegends);
  else fillLegends();
})();
