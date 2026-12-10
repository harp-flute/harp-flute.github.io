/*
 * Tiny engine for the animated paper figures (teaser_anim.js, method_anim.js).
 *
 * Each figure is an inline SVG rebuilt from the paper PDF and played once as a
 * timeline, holding on the final frame. Every visual state is a pure function
 * of the clock `t`:
 *   - elements with data-t="<sec>" fade in at that time (class "on"),
 *   - elements with data-x="<sec>:<class>" gain an extra class at that time,
 *   - tweens ({start, dur, fn(p)}) drive continuous things (morphs, typing, sweeps).
 *
 * A figure registers itself with FigureAnim.define(name, {end, build(root), tweens(svg)})
 * and renders into <div class="fig-anim" data-figure="name" data-img-root="..."></div>.
 * Append #t=<sec> to the page URL to open frozen at that moment (debugging / stills).
 */
(function () {
  'use strict';

  var C = {
    gray: '#5f5f5f', light: '#9a9a9a', box: '#bdbdbd', panel: '#f2f2f2', pipe: '#d4d4d4',
    blue: '#6fa8dc', blueDark: '#3d85c6', blueFill: '#cfe2f3',
    green: '#6aa84f', greenFill: '#d9ead3', greenLabel: '#d4f0cc', greenBright: '#3cc43c', greenSoft: '#93d68a',
    orange: '#f6b26b', orangeDot: '#f39c4a', orangeFill: '#fdf0e2',
    salmon: '#f6915a', salmonFill: '#fcdcc8',
    yellow: '#f1c232', yellowFill: '#fff2cc',
    purple: '#8e7cc3', purpleFill: '#e6e0f2',
    red: '#e06666', redFill: '#f4cccc',
  };

  function lerp(a, b, p) { return a + (b - a) * p; }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }

  function rect(x, y, w, h, fill, stroke, sw, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill +
      '" stroke="' + stroke + '" stroke-width="' + (sw || 3) + '" ' + (extra || '') + '/>';
  }
  function text(x, y, size, content, opts) {
    opts = opts || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="' + (opts.anchor || 'middle') +
      '" fill="' + (opts.fill || C.gray) + '" font-weight="' + (opts.weight || 400) + '"' +
      (opts.italic ? ' font-style="italic"' : '') + (opts.extra || '') + '>' + content + '</text>';
  }
  function b(s) { return '<tspan font-weight="700">' + s + '</tspan>'; }
  function photo(root, file, x, y, w, h, stroke, sw) {
    return '<image href="' + root + file + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" preserveAspectRatio="xMidYMid slice"/>' + rect(x, y, w, h, 'none', stroke, sw || 3.5);
  }
  function g(t, inner, cls, extra) {
    return '<g data-t="' + t + '" class="ht-item ' + (cls || '') + '" ' + (extra || '') + '>' + inner + '</g>';
  }
  // A text block that "types" in: wrap content in a clip whose width a tween grows.
  function typed(id, x, y, w, h, inner) {
    return '<clipPath id="' + id + '-clip"><rect id="' + id + '" x="' + x + '" y="' + y + '" width="0" height="' + h + '"/></clipPath>' +
      '<g clip-path="url(#' + id + '-clip)">' + inner + '</g>';
  }
  function typeTween(svg, id, w, start, dur) {
    var r = svg.querySelector('#' + id);
    return { start: start, dur: dur, fn: function (p) { r.setAttribute('width', (w * p).toFixed(1)); } };
  }
  function glowFilter(id) {
    return '<filter id="' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" result="b"/>' +
      '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  }

  // ---------- player (plays once, then holds on the final frame) ----------
  function init(host, spec) {
    var root = host.getAttribute('data-img-root') || './static/images/';
    host.innerHTML = '<div class="ht-stage">' + spec.build(root) + '</div>' +
      '<div class="ht-toolbar"><button type="button" class="ht-replay" aria-label="Replay animation">' +
      '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z" fill="currentColor"/></svg>' +
      '<span>Replay</span></button></div>';
    var END = spec.end;

    var svg = host.querySelector('svg');
    var items = Array.prototype.slice.call(svg.querySelectorAll('[data-t]')).map(function (el) {
      return { el: el, t: parseFloat(el.getAttribute('data-t')), on: false };
    });
    var extras = Array.prototype.slice.call(svg.querySelectorAll('[data-x]')).map(function (el) {
      var parts = el.getAttribute('data-x').split(':');
      return { el: el, t: parseFloat(parts[0]), cls: parts[1], on: false };
    });
    var tweens = spec.tweens ? spec.tweens(svg) : [];

    // Always autoplays for every visitor (it waits until the figure is on screen).
    var t = 0, visible = true, last = null;
    var hashT = /(?:^#|&)t=([\d.]+)/.exec(location.hash);
    var frozen = !!hashT;
    if (hashT) t = Math.min(parseFloat(hashT[1]), END);

    function render() {
      items.forEach(function (it) {
        var on = t >= it.t;
        if (on !== it.on) { it.el.classList.toggle('on', on); it.on = on; }
      });
      extras.forEach(function (x) {
        var on = t >= x.t;
        if (on !== x.on) { x.el.classList.toggle(x.cls, on); x.on = on; }
      });
      tweens.forEach(function (tw) { tw.fn(clamp01((t - tw.start) / tw.dur)); });
    }

    var running = false;
    function frame(now) {
      if (last !== null && visible) {
        t = Math.min(END, t + Math.min(0.1, (now - last) / 1000));
        render();
      }
      last = now;
      if (t < END) requestAnimationFrame(frame); // stop ticking once finished
      else { running = false; host.classList.add('ht-done'); }
    }
    function start() {
      if (running) return;
      running = true; last = null;
      host.classList.remove('ht-done');
      requestAnimationFrame(frame);
    }
    function applyInstantly() {
      host.classList.add('ht-instant');
      render();
      void host.offsetWidth; // flush styles so transitions are skipped
      host.classList.remove('ht-instant');
    }

    // Replay: jump back to the start (no transitions) and play through again.
    host.querySelector('.ht-replay').addEventListener('click', function () {
      t = 0;
      applyInstantly();
      start();
    });

    // Only advance while on screen, so the figure starts when scrolled to.
    if ('IntersectionObserver' in window) {
      visible = false;
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.25 }).observe(host);
    }

    applyInstantly();
    if (!frozen && t < END) start();
    else host.classList.add('ht-done');
  }

  function whenReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  window.FigureAnim = {
    C: C, lerp: lerp, clamp01: clamp01, ease: ease,
    rect: rect, text: text, b: b, photo: photo, g: g, typed: typed, typeTween: typeTween, glowFilter: glowFilter,
    define: function (name, spec) {
      whenReady(function () {
        Array.prototype.forEach.call(document.querySelectorAll('.fig-anim[data-figure="' + name + '"]'), function (h) {
          init(h, spec);
        });
      });
    },
  };
})();
