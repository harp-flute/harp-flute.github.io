/*
 * HARP distribution samples: a faithful SVG port of harp_distribution_samples.mp4
 * (make_distribution_samples.py, slides 10-12 of HARP_animations.pptx). Uses figure_anim.js. Usage:
 *   <div class="fig-anim" data-figure="hr-distribution" data-img-root="./static/images/hindsight/distribution/"></div>
 *
 * Story: observation + base/HARP distributions -> base fades out -> HARP samples appear one by one
 * -> each sampled example fades in with its callout. Geometry is the slide geometry (inches) in the
 * source's 1024:618 crop, scaled to a 960-unit-wide viewBox; the timeline is the source's.
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var ease = F.ease, clamp01 = F.clamp01;

  var GM = {"S": 87.5912, "H": 579.4, "base": "M27.0,397.6L30.9,383.8L34.8,370.1L38.7,356.5L42.6,343.0L46.5,329.7L50.5,316.7L54.4,303.9L58.3,291.4L62.3,279.4L66.3,267.7L70.2,256.5L74.2,245.8L78.3,235.6L82.3,226.1L86.3,217.2L90.4,209.0L94.5,201.5L98.6,194.9L102.8,189.0L106.9,184.1L111.1,180.0L115.4,177.0L119.6,174.9L123.9,174.0L128.3,174.5L132.8,176.8L137.4,180.8L142.1,186.3L146.8,193.2L151.7,201.2L156.6,210.3L161.5,220.3L166.5,231.0L171.4,242.3L176.4,254.1L181.3,266.1L186.2,278.3L191.1,290.4L195.8,302.4L200.5,314.0L205.1,325.2L209.6,335.7L214.0,345.5L218.2,354.3L222.3,362.0L226.2,368.4L230.0,373.5L233.5,377.0L236.9,379.1L240.0,380.1L243.0,380.1L245.8,379.1L248.5,377.2L251.1,374.6L253.5,371.3L255.8,367.4L258.1,363.1L260.2,358.4L262.3,353.4L264.3,348.2L266.3,342.9L268.3,337.5L270.2,332.2L272.1,327.1L274.1,322.3L276.0,317.8L278.0,313.8L280.1,310.3L282.2,307.4L284.3,305.2L286.6,303.9L288.9,303.5L291.3,303.9L293.4,304.8L295.4,306.3L297.3,308.3L299.1,310.7L300.9,313.5L302.6,316.7L304.3,320.1L306.0,323.9L307.7,327.8L309.5,332.0L311.4,336.2L313.4,340.5L315.4,344.9L317.7,349.2L320.1,353.5L322.8,357.6L325.7,361.7L328.8,365.5L332.2,369.0L335.9,372.3L339.9,375.2L344.3,377.8L349.0,379.9L354.1,381.7L359.5,383.3L365.1,384.8L371.0,386.1L377.1,387.3L383.5,388.4L390.2,389.3L397.1,390.1L404.2,390.9L411.6,391.5L419.3,392.0L427.1,392.5L435.2,392.9L443.5,393.2L452.0,393.5L460.7,393.8L469.7,394.1L478.8,394.3L488.1,394.5L497.7,394.7L507.4,394.9L517.3,395.2L527.4,395.4L537.7,395.8", "harp": "M27.6,393.9L30.9,391.6L34.2,389.3L37.6,387.0L40.9,384.8L44.3,382.6L47.7,380.4L51.1,378.2L54.6,376.2L58.0,374.1L61.5,372.2L65.0,370.4L68.6,368.6L72.2,366.9L75.8,365.3L79.4,363.8L83.1,362.4L86.8,361.2L90.5,360.1L94.3,359.1L98.1,358.3L101.9,357.6L105.8,357.0L109.7,356.7L113.7,356.5L117.7,356.6L121.9,357.2L126.2,358.3L130.5,359.8L135.0,361.5L139.5,363.6L144.1,365.9L148.7,368.3L153.3,370.9L158.0,373.5L162.7,376.2L167.3,378.8L172.0,381.3L176.7,383.7L181.2,385.9L185.8,387.9L190.3,389.5L194.7,390.9L199.0,391.8L203.2,392.2L207.4,392.2L211.4,391.6L215.2,390.4L218.9,388.5L222.5,385.8L226.0,382.1L229.4,377.5L232.7,372.1L235.9,366.1L239.0,359.4L242.0,352.3L245.0,344.8L247.9,336.9L250.8,328.9L253.6,320.8L256.4,312.7L259.1,304.6L261.8,296.8L264.5,289.3L267.1,282.1L269.8,275.4L272.4,269.3L275.1,263.8L277.7,259.1L280.4,255.3L283.0,252.5L285.7,250.7L288.5,250.1L291.2,250.8L293.9,252.9L296.5,256.3L299.1,260.9L301.7,266.4L304.3,272.8L306.8,279.9L309.4,287.6L311.9,295.9L314.4,304.4L316.9,313.2L319.4,322.1L321.9,330.9L324.4,339.6L326.9,347.9L329.5,355.9L332.0,363.2L334.6,369.9L337.2,375.7L339.9,380.6L342.6,384.4L345.4,386.9L348.1,388.2L351.0,387.9L353.9,386.1L356.9,382.7L359.9,378.0L363.0,372.1L366.1,365.1L369.3,357.1L372.5,348.3L375.7,338.8L378.9,328.8L382.2,318.3L385.5,307.4L388.8,296.5L392.1,285.5L395.3,274.6L398.6,263.9L401.8,253.6L405.0,243.7L408.2,234.5L411.4,226.1L414.4,218.6L417.5,212.0L420.5,206.7L423.4,202.6L426.2,199.9L429.1,198.5L431.9,198.0L434.6,198.4L437.4,199.6L440.1,201.5L442.8,204.1L445.5,207.2L448.1,211.0L450.7,215.3L453.3,219.9L455.9,225.0L458.4,230.4L460.9,236.0L463.4,241.8L465.9,247.7L468.3,253.7L470.6,259.7L473.0,265.7L475.3,271.5L477.5,277.1L479.8,282.5L482.0,287.6L484.1,292.3L486.2,296.6L488.3,300.9L490.5,305.5L492.8,310.5L495.1,315.7L497.4,321.1L499.8,326.7L502.2,332.4L504.5,338.2L506.9,343.9L509.2,349.7L511.6,355.3L513.8,360.8L516.0,366.0L518.2,371.0L520.2,375.7L522.2,380.1L524.1,384.0L525.9,387.5L527.5,390.5L529.0,392.9L530.4,394.6L531.5,395.8L532.6,396.1L533.4,395.8", "baseX": [26.98, 537.64], "harpX": [27.59, 533.43], "axes": [26.63, 152.91, 397.73, 396.15, 537.64], "labels": [[112.49, 415.07, "accelerate"], [279.0, 415.07, "decelerate"], [445.51, 415.26, "stop"]], "baseTxt": [124.34, 267.43], "harpTxt": [437.64, 297.38], "dots": [[280.49, 255.19], [415.65, 216.19], [443.31, 200.01]], "dotR": 8.16, "dotBlue": [280.49, 256.44], "dotOrange": [443.31, 201.27], "obs": [580.37, 173.89, 352.96, 235.3], "ex1": [48.96, 25.36, 239.74, 160.31], "ex2": [298.65, 25.36, 239.03, 159.83], "lines1": [[280.47, 248.39, 48.96, 187.42], [280.47, 248.39, 288.61, 185.15]], "lines2": [[443.3, 193.21, 296.85, 187.42], [443.3, 193.21, 537.64, 185.76]]};
  var S = GM.S, VH = GM.H;
  function pt(v) { return v * S / 72; }

  var TXT = '#595959', AXIS = '#9a9b9a', BLUE = '#70a8dc', GREEN = '#93c57d';
  var EX_BLUE = '#2a83ba', EX_ORANGE = '#feae61';
  var LW = pt(3);
  var LABEL = pt(18 * 10.96 / 11.85), CURVE_LABEL = pt(16.77);

  // ---------- timeline (seconds), from make_distribution_samples.py ----------
  var T_OBS = 0.0, T_AXES = 0.35;
  var T_BLUE = 0.9, D_BLUE = 1.1, T_GREEN = 2.0, D_GREEN = 1.1;
  var T_BLUE_OUT = 4.0, D_OUT = 0.7, T_DOTS = 5.0, DOT_GAP = 0.5;
  var T_EX1 = 6.8, T_EX2 = 7.9, D_EX = 0.6, END = 10.5;

  var EXAMPLES = [
    { id: 'a', t: T_EX1, col: EX_BLUE, r: GM.ex1, img: 'sample_decelerate.jpg', dot: GM.dotBlue, lines: GM.lines1 },
    { id: 'b', t: T_EX2, col: EX_ORANGE, r: GM.ex2, img: 'sample_stop.jpg', dot: GM.dotOrange, lines: GM.lines2 },
  ];

  function f1(v) { return (+v).toFixed(1); }
  function txt(x, y, size, s, fill) {
    return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + size.toFixed(2) + '" text-anchor="middle" ' +
      'dominant-baseline="central" font-weight="700" fill="' + fill + '">' + s + '</text>';
  }
  function twoLine(c, lines, fill) {
    var lh = CURVE_LABEL * 1.12;
    return lines.map(function (s, i) { return txt(c[0], c[1] + (i - (lines.length - 1) / 2) * lh, CURVE_LABEL, s, fill); }).join('');
  }
  function area(d) {
    var first = d.slice(1, d.indexOf(',')), last = d.slice(d.lastIndexOf('L') + 1).split(',');
    var firstY = d.slice(d.indexOf(',') + 1).split('L')[0];
    // close the freeform like PIL's polygon fill: straight back to the start point
    return d + 'L' + last[0] + ',' + last[1] + 'L' + first + ',' + firstY + 'Z';
  }
  function img(root, file, r, extra) {
    return '<image href="' + root + file + '" x="' + f1(r[0]) + '" y="' + f1(r[1]) + '" width="' + f1(r[2]) +
      '" height="' + f1(r[3]) + '" preserveAspectRatio="none"' + (extra || '') + '/>';
  }
  function circle(c, r, fill, id) {
    return '<circle' + (id ? ' id="' + id + '"' : '') + ' cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + r.toFixed(2) + '" fill="' + fill + '"/>';
  }

  function buildSVG(root) {
    var s = [], P = 'hr-distribution-';
    s.push('<svg class="ht-svg" viewBox="0 0 960 ' + Math.round(VH) + '" xmlns="http://www.w3.org/2000/svg" role="img" ' +
      'aria-label="Animated plot of the driving policy\'s distribution over subtasks (accelerate, decelerate, stop) next to the camera observation. ' +
      'The base policy puts most of its mass on accelerate; with HARP the distribution shifts toward decelerate and stop. ' +
      'The base curve fades, samples are drawn from the HARP distribution, and two of them are shown as camera-frame callouts: ' +
      'a blue one that decelerates and an orange one that stops.">');
    s.push('<defs>' +
      '<linearGradient id="' + P + 'soft"><stop offset="0.985" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      ['base', 'harp'].map(function (k) {
        return '<mask id="' + P + 'mask-' + k + '" maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="' + Math.round(VH) + '">' +
          '<rect id="' + P + 'rev-' + k + '" x="0" y="0" width="0" height="' + Math.round(VH) + '" fill="url(#' + P + 'soft)"/></mask>';
      }).join('') + '</defs>');

    // observation (camera view), fades in rising slightly
    s.push('<g id="' + P + 'obs" opacity="0">' + img(root, 'observation.jpg', GM.obs) + '</g>');

    // axes + subtask labels
    var A = GM.axes;
    s.push('<g id="' + P + 'axes" opacity="0">' +
      '<path d="M' + f1(A[0]) + ',' + f1(A[1]) + 'V' + f1(A[2]) + 'M' + f1(A[0]) + ',' + f1(A[3]) + 'H' + f1(A[4]) +
      '" fill="none" stroke="' + AXIS + '" stroke-width="' + LW.toFixed(2) + '"/>' +
      GM.labels.map(function (l) { return txt(l[0], l[1], LABEL, l[2], TXT); }).join('') + '</g>');

    // base policy (blue): draws in left to right, later fades out
    s.push('<g id="' + P + 'base" opacity="0"><g mask="url(#' + P + 'mask-base)">' +
      '<path d="' + area(GM.base) + '" fill="' + BLUE + '" fill-opacity="0.247"/>' +
      '<path d="' + GM.base + '" fill="none" stroke="' + BLUE + '" stroke-width="' + LW.toFixed(2) + '" stroke-linejoin="round"/></g>' +
      '<g id="' + P + 'base-lbl" opacity="0">' + twoLine(GM.baseTxt, ['Base', 'policy'], BLUE) + '</g></g>');

    // with HARP (green)
    s.push('<g mask="url(#' + P + 'mask-harp)">' +
      '<path d="' + area(GM.harp) + '" fill="' + GREEN + '" fill-opacity="0.247"/>' +
      '<path d="' + GM.harp + '" fill="none" stroke="' + GREEN + '" stroke-width="' + LW.toFixed(2) + '" stroke-linejoin="round"/></g>' +
      '<g id="' + P + 'harp-lbl" opacity="0">' + twoLine(GM.harpTxt, ['With', 'HARP'], GREEN) + '</g>');

    // samples from the HARP distribution
    GM.dots.forEach(function (c, i) { s.push(circle(c, 0, GREEN, P + 'dot' + i)); });

    // examples: callout lines + framed image + recoloured dot, fading in together
    EXAMPLES.forEach(function (e) {
      var r = e.r, k = LW / 2;
      s.push('<g id="' + P + 'ex-' + e.id + '" opacity="0">' +
        e.lines.map(function (l) {
          return '<line x1="' + f1(l[0]) + '" y1="' + f1(l[1]) + '" x2="' + f1(l[2]) + '" y2="' + f1(l[3]) +
            '" stroke="' + e.col + '" stroke-width="' + LW.toFixed(2) + '"/>';
        }).join('') +
        img(root, e.img, r) +
        '<rect x="' + f1(r[0] - k) + '" y="' + f1(r[1] - k) + '" width="' + f1(r[2] + 2 * k) + '" height="' + f1(r[3] + 2 * k) +
        '" fill="none" stroke="' + e.col + '" stroke-width="' + LW.toFixed(2) + '"/>' +
        circle(e.dot, GM.dotR, e.col) + '</g>');
    });

    s.push('</svg>');
    return s.join('');
  }

  function back(x) { // ease-out with a little overshoot (dot "pop"), as in the source
    x = clamp01(x); var c = 1.9;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  }
  function ramp(t, a, d) { return clamp01((t - a) / d); }

  function makeTweens(svg) {
    var P = 'hr-distribution-';
    var $ = function (id) { return svg.querySelector('#' + P + id); };
    var obs = $('obs'), axes = $('axes'), base = $('base'), baseLbl = $('base-lbl'), harpLbl = $('harp-lbl');
    var revBase = $('rev-base'), revHarp = $('rev-harp');
    var dots = GM.dots.map(function (_, i) { return $('dot' + i); });
    var exs = EXAMPLES.map(function (e) { return $('ex-' + e.id); });
    var oy = 0.12 * S;
    // one tween over the whole clip: every state is a pure function of t, exactly like the source renderer
    return [{ start: 0, dur: END, fn: function (p) {
      var t = p * END;
      var a = ease(ramp(t, T_OBS, 0.5));
      obs.setAttribute('opacity', a.toFixed(3));
      obs.setAttribute('transform', 'translate(0,' + (oy * (1 - a)).toFixed(2) + ')');
      axes.setAttribute('opacity', ease(ramp(t, T_AXES, 0.5)).toFixed(3));

      var rv = ease(ramp(t, T_BLUE, D_BLUE));
      var w = GM.baseX[0] + (GM.baseX[1] - GM.baseX[0]) * rv;
      revBase.setAttribute('width', (rv > 0 ? (rv >= 1 ? 960 : w) : 0).toFixed(1));
      base.setAttribute('opacity', (rv > 0 ? 1 - ease(ramp(t, T_BLUE_OUT, D_OUT)) : 0).toFixed(3));
      baseLbl.setAttribute('opacity', ramp(t, T_BLUE + 0.7, 0.4).toFixed(3));

      rv = ease(ramp(t, T_GREEN, D_GREEN));
      w = GM.harpX[0] + (GM.harpX[1] - GM.harpX[0]) * rv;
      revHarp.setAttribute('width', (rv > 0 ? (rv >= 1 ? 960 : w) : 0).toFixed(1));
      harpLbl.setAttribute('opacity', ramp(t, T_GREEN + 0.7, 0.4).toFixed(3));

      dots.forEach(function (d, i) {
        var u = (t - (T_DOTS + i * DOT_GAP)) / 0.35;
        d.setAttribute('r', (u > 0 ? GM.dotR * back(u) : 0).toFixed(2));
      });
      EXAMPLES.forEach(function (e, i) { exs[i].setAttribute('opacity', ease(ramp(t, e.t, D_EX)).toFixed(3)); });
    } }];
  }

  F.define('hr-distribution', { end: END, build: buildSVG, tweens: makeTweens });
})();
