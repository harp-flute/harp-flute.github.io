/*
 * Animated "VLM Query" panel (Hindsight Reflection): a 1:1 rebuild of slide 8 of HARP_animations.pptx
 * and its render query_animation.mov. Geometry is the slide's EMU geometry scaled to a 960-wide viewBox
 * (960 / 11356975 per EMU); font sizes are the slide's point sizes scaled the same way (1 pt = 1.0735 units).
 * Uses the engine in figure_anim.js. Usage:
 *   <div class="fig-anim" data-figure="hr-query" data-img-root="./static/images/hindsight/query/"></div>
 */
(function () {
  'use strict';
  var F = window.FigureAnim;
  var g = F.g;

  var INK = '#4d4d4d', FRAME = '#9a9b9a';
  var BLUE = '#70a8dc', BLUE_FILL = '#ddebf8', ORANGE = '#f7b26b', ORANGE_FILL = '#fce6ce';
  var SW = 3.2; // 3 pt outlines

  function rect(x, y, w, h, fill, stroke) { return F.rect(x, y, w, h, fill, stroke, SW); }
  function t(x, y, size, content, opts) {
    opts = opts || {};
    opts.fill = opts.fill || INK;
    return F.text(x, y, size, content, opts);
  }
  function cap(x, y, content) { return t(x, y, 21.5, content, { italic: true }); } // 20 pt italic captions
  var b = F.b;

  function buildSVG(root) {
    var s = [];
    s.push('<svg class="ht-svg" viewBox="0 0 960 580" xmlns="http://www.w3.org/2000/svg" role="img" ' +
      'aria-label="Animated build-up of the VLM query used for hindsight reflection: a rollout video clip of the policy driving toward a wall, ' +
      'its control inputs and outputs (collision, speed, brake, throttle, steer), the task “Follow the road” and the predicted subtasks, ' +
      'a strategy memory of earlier episodes with their driving scores, and a prompt asking the VLM to describe the policy\'s ' +
      'behavior and outcomes, then suggest subtasks that correct bad or risky behaviors.">');

    // Panel and "VLM Query" tab are on screen from the start (as in the source).
    s.push(rect(26.0, 37.0, 898.3, 506.2, '#fff', FRAME));
    s.push(rect(723.9, 516.0, 214.2, 47.3, '#fff', FRAME) + t(831.0, 550.5, 32, 'VLM Query', { weight: 700 }));

    // 3.1 s: video clip
    s.push(g(3.1,
      '<image href="' + root + 'video_clip.jpg" x="40.2" y="70.4" width="451.6" height="272.5" preserveAspectRatio="none"/>' +
      cap(443.2, 368.4, 'Video clip'),
      'ht-fade'));

    // 4.4 s: control inputs/outputs (source plot image, with its own legend)
    s.push(g(4.4,
      '<image href="' + root + 'control_plot.jpg" x="42.7" y="406.1" width="449.4" height="49.9" preserveAspectRatio="none"/>' +
      cap(377.6, 485.3, 'Control inputs/outputs'),
      'ht-fade'));

    // 5.9 s: task + predicted subtasks, side by side
    s.push(g(5.9,
      rect(509.0, 65.0, 163.7, 64.3, BLUE_FILL, BLUE) +
      t(590.9, 89.6, 25.8, '“Follow the') + t(590.9, 120.2, 25.8, 'road”') +
      cap(648.7, 152.8, 'Task') +
      rect(686.9, 65.0, 218.5, 64.3, ORANGE_FILL, ORANGE) +
      t(796.1, 83.1, 16, '“The vehicle follows the') + t(796.1, 102.0, 16, 'route with steady lane') +
      t(796.1, 120.9, 16, 'keeping”…') +
      cap(821.6, 151.5, 'Predicted subtasks'),
      'ht-fade'));

    // 7.7 s: strategy memory
    s.push(g(7.7,
      rect(510.0, 180.6, 395.7, 63.7, BLUE_FILL, BLUE) +
      t(518.0, 206.6, 18, b('Episode 1:') + ' Slowed down, sped up close to', { anchor: 'start' }) +
      t(518.0, 227.6, 18, 'wall… ' + b('DS = 65'), { anchor: 'start' }) +
      cap(810.7, 268.2, 'Strategy Memory'),
      'ht-fade'));

    // 9.3 s: empty prompt box; 10.8 s: step 1; 13.0 s: step 2
    s.push(g(9.3, rect(509.0, 293.1, 396.7, 162.9, '#fff', FRAME) + cap(851.6, 479.4, 'Prompt'), 'ht-fade'));
    s.push(g(10.8,
      t(516.8, 323.6, 24, b('Step 1:') + ' Describe the behavior of', { anchor: 'start' }) +
      t(516.8, 352.2, 24, 'the policy and the outcomes', { anchor: 'start' }),
      'ht-fade'));
    s.push(g(13.0,
      t(516.8, 409.6, 24, b('Step 2:') + ' Suggest subtasks that', { anchor: 'start' }) +
      t(516.8, 438.2, 24, 'correct bad or risky behaviors', { anchor: 'start' }),
      'ht-fade'));

    s.push('</svg>');
    return s.join('');
  }

  F.define('hr-query', { end: 14.0, build: buildSVG });
})();
