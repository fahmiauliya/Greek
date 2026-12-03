// The phone's speed meter: only with ?perf in Home's address (index.html loads it before anything else; without ?perf
// it is never asked for). It times the page's frames and the graphics calls that can hold them up, and shows them in a
// small box with a Copy button. The report stays in the page: nothing is sent anywhere.
(function () {
  'use strict';
  var now = function () { return performance.now(); }, T = function (t) { return (t / 1000).toFixed(2) + 's'; };
  var log = [], more = 0, ctxs = [], stalls = [], phases = {}, phase = 'load', hist = [];
  var tot = { frames: 0, g50: 0, g200: 0, ups: 0, mb: 0 };
  function note(s) { if (log.length < 700) log.push(T(now()) + ' ' + s); else more++; }
  function setPhase(p) { if (p !== phase) { phase = p; note('== ' + p); } }
  // what happened since the last frame
  function fresh() { return { js: 0, gl: 0, draws: 0, ups: 0, mb: 0, what: {}, sc: 0 }; }
  var cur = fresh();
  function add(name, ms, extra) {
    var w = cur.what[name] || (cur.what[name] = { n: 0, ms: 0, x: '' }); w.n++; w.ms += ms; if (extra && w.x.length < 60) w.x += (w.x ? ' ' : '') + extra;
  }

  // ---- graphics calls: on the prototypes, before any context exists
  var GL = [window.WebGLRenderingContext, window.WebGL2RenderingContext], CTX = new WeakMap();
  function nameOf(c) { var p = c && c.parentElement; return !c || !c.getBoundingClientRect ? 'offscreen' : String(c.className || c.id || (!p || p === document.body ? 'hero' : p.className || p.id || 'canvas')); }
  function sizeOf(a, m) {
    var l = a[a.length - 1];
    if (/Storage/.test(m)) return [a[3], a[4]];
    if (l && typeof l === 'object' && (l.naturalWidth || l.videoWidth || l.width)) return [l.naturalWidth || l.videoWidth || l.width, l.naturalHeight || l.videoHeight || l.height];
    if (/compressedTexImage/.test(m)) return [a[3], a[4]];
    if (/Sub/.test(m)) return [a[4], a[5]];
    return a.length >= 9 ? [a[3], a[4]] : [0, 0];
  }
  GL.forEach(function (C) {
    if (!C) return; var P = C.prototype;
    ['texImage2D', 'texSubImage2D', 'texStorage2D', 'compressedTexImage2D', 'compressedTexSubImage2D'].forEach(function (m) {
      var o = P[m]; if (!o) return;
      P[m] = function () {
        var t = now(), r = o.apply(this, arguments), ms = now() - t, s = sizeOf(arguments, m), mb = /Storage/.test(m) ? 0 : (s[0] || 0) * (s[1] || 0) * 4 / 1e6;
        cur.gl += ms; cur.ups++; cur.mb += mb; tot.ups++; tot.mb += mb; add(m, ms, mb > 0.5 ? s[0] + 'x' + s[1] : '');
        if (mb > 0.5 || ms >= 4 || /Storage/.test(m)) note(m + ' ' + s[0] + 'x' + s[1] + ' ' + ms.toFixed(0) + 'ms [' + nameOf(this.canvas) + ']');
        return r;
      };
    });
    ['generateMipmap', 'readPixels', 'compileShader', 'linkProgram', 'getProgramParameter', 'getShaderParameter', 'getError', 'finish', 'clear'].forEach(function (m) {
      var o = P[m]; if (!o) return;
      P[m] = function () { var t = now(), r = o.apply(this, arguments), ms = now() - t; cur.gl += ms; add(m, ms); if (ms >= 8) note(m + ' ' + ms.toFixed(0) + 'ms [' + nameOf(this.canvas) + ']'); return r; };
    });
    ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'].forEach(function (m) {
      var o = P[m]; if (!o) return;
      P[m] = function () { var t = now(), r = o.apply(this, arguments), ms = now() - t; cur.gl += ms; cur.draws++; if (ms >= 8) { add(m, ms); note(m + ' ' + ms.toFixed(0) + 'ms [' + nameOf(this.canvas) + ']'); } return r; };
    });
  });
  function hookCanvas(C) {
    if (!C) return; var g = C.prototype.getContext;
    C.prototype.getContext = function (t, a) {
      var x = g.apply(this, arguments), cv = this;
      if (x && /webgl/.test(t) && !CTX.has(x)) {
        CTX.set(x, 1);
        var e = ['OES_texture_float_linear', 'OES_texture_half_float_linear', 'EXT_color_buffer_float', 'EXT_color_buffer_half_float'], have = x.getSupportedExtensions() || [];
        var c = { cv: cv, t: T(now()), a: 'antialias ' + !!(a && a.antialias) + ', kept buffer ' + !!(a && a.preserveDrawingBuffer), no: e.filter(function (k) { return have.indexOf(k) < 0; }).join(' ') || 'none' };
        ctxs.push(c); note('WebGL context ' + ctxs.length);
        if (cv.addEventListener) cv.addEventListener('webglcontextlost', function () { note('!! CONTEXT LOST [' + nameOf(cv) + ']'); });
      }
      return x;
    };
  }
  hookCanvas(window.HTMLCanvasElement); hookCanvas(window.OffscreenCanvas);

  // ---- pictures: decoding (the wait) and 2D canvas work (the time taken)
  var cib = window.createImageBitmap;
  if (cib) window.createImageBitmap = function () {
    var t = now(), p = cib.apply(window, arguments), s = now() - t; add('createImageBitmap(call)', s);
    return p.then(function (b) { var ms = now() - t; if (ms >= 30) note('createImageBitmap ' + b.width + 'x' + b.height + ' waited ' + ms.toFixed(0) + 'ms'); return b; });
  };
  var dec = window.HTMLImageElement && HTMLImageElement.prototype.decode;
  if (dec) HTMLImageElement.prototype.decode = function () {
    var t = now(), im = this;
    return dec.apply(this, arguments).then(function (v) { var ms = now() - t; if (ms >= 60) note('image decode ' + im.naturalWidth + 'x' + im.naturalHeight + ' waited ' + ms.toFixed(0) + 'ms ' + (im.currentSrc || im.src).split('/').slice(-2).join('/').slice(0, 60)); return v; });
  };
  [[window.CanvasRenderingContext2D, ['drawImage', 'getImageData', 'putImageData']], [window.HTMLCanvasElement, ['toDataURL']]].forEach(function (q) {
    if (q[0]) q[1].forEach(function (m) {
      var o = q[0].prototype[m]; if (!o) return;
      q[0].prototype[m] = function () { var t = now(), r = o.apply(this, arguments), ms = now() - t; add(m, ms); if (ms >= 8) note(m + ' ' + ms.toFixed(0) + 'ms'); return r; };
    });
  });

  // ---- frames
  var raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = function (f) { return raf(function (t) { var a = now(); try { f(t); } finally { cur.js += now() - a; } }); };
  var touch = 0, lastY = 0, last = 0;
  addEventListener('touchstart', function () { touch = 1; }, { passive: true, capture: true });
  addEventListener('touchend', function (e) { touch = e.touches.length ? 1 : 0; }, { passive: true, capture: true });
  addEventListener('touchcancel', function () { touch = 0; }, { passive: true, capture: true });
  addEventListener('scroll', function () { cur.sc++; }, { passive: true, capture: true });
  function whatText(w) { return Object.keys(w).filter(function (k) { return w[k].ms >= 1 || /tex|compressed/i.test(k); }).sort(function (a, b) { return w[b].ms - w[a].ms; }).slice(0, 5).map(function (k) { return k + ' x' + w[k].n + ' ' + w[k].ms.toFixed(0) + 'ms' + (w[k].x ? ' (' + w[k].x + ')' : ''); }).join('; '); }
  function frame() {
    var t = now(); raf(frame);
    if (last) {
      var d = t - last, y = window.scrollY, ph = phases[phase] || (phases[phase] = { n: 0, ms: 0, worst: 0, g50: 0, js: 0, gl: 0, draws: 0, mb: 0 });
      tot.frames++; if (d > 50) tot.g50++; if (d > 200) tot.g200++;
      ph.n++; ph.ms += d; ph.worst = Math.max(ph.worst, d); if (d > 50) ph.g50++; ph.js += cur.js; ph.gl += cur.gl; ph.draws += cur.draws; ph.mb += cur.mb;
      hist.push([t, d]); while (hist.length && t - hist[0][0] > 2000) hist.shift();
      if (d > 34 && (stalls.length < 10 || d > stalls[stalls.length - 1].d)) {
        stalls.push({ d: d, s: T(last) + ' ' + d.toFixed(0) + 'ms in "' + phase + '" js ' + cur.js.toFixed(0) + ' gl ' + cur.gl.toFixed(0) + ' draws ' + cur.draws + ' uploads ' + cur.ups + '/' + cur.mb.toFixed(1) + 'MB finger ' + (touch ? 'down' : 'up') + ' scrolled ' + Math.round(y - lastY) + 'px, scroll events ' + cur.sc + (whatText(cur.what) ? ' | ' + whatText(cur.what) : '') });
        stalls.sort(function (a, b) { return b.d - a.d; }); stalls.length = Math.min(stalls.length, 10);
      }
      lastY = y; look();
    }
    last = t; cur = fresh();
  }
  document.addEventListener('visibilitychange', function () { note(document.hidden ? 'page hidden' : 'page shown'); last = 0; });

  // ---- where the visitor is (read from the page as it is; its code knows nothing of this)
  var contact = false, seenCta = null, preGone = false, preTxt = '';
  function look() {
    var h = document.documentElement, vz = document.getElementById('vz'), p = window.scrollY / (3 * window.innerHeight), pre = document.getElementById('pre');
    if (!preGone) {
      var c = pre ? pre.className + '' : 'gone', v = !pre || pre.hidden || pre.style.display === 'none';
      if (c !== preTxt) { preTxt = c; note('preloader: ' + (c || 'on')); }
      if (v) { preGone = true; note('preloader end'); }
    }
    if (!seenCta && window.IntersectionObserver) { seenCta = document.getElementById('pcta'); if (seenCta) new IntersectionObserver(function (es) { contact = es[es.length - 1].isIntersecting; note('contact ' + (contact ? 'in view' : 'out of view')); }).observe(seenCta); }
    setPhase(h.classList.contains('pd-open') || /^#project\//.test(location.hash) ? 'project ' + location.hash.replace('#project/', '') : vz && vz.classList.contains('on') ? 'card open'
      : p >= 0.999 ? (contact ? 'contact' : 'room') : p > 0.002 ? 'burn' : window.__heroTextRevealed ? 'hero' : preGone ? 'intro' : 'load');
  }
  addEventListener('hero:text-revealed', function () { note('intro end (text in)'); });
  addEventListener('error', function (e) { note('!! error ' + (e.message || (e.target && (e.target.src || e.target.href)) || '')); }, true);

  // ---- the box
  function canvases() { return ctxs.map(function (c, i) { return '  ' + (i + 1) + ' [' + nameOf(c.cv) + '] ' + c.cv.width + 'x' + c.cv.height + ', made ' + c.t + ', ' + c.a + ', missing: ' + c.no; }); }
  function report() {
    return ['SPEED REPORT 1  ' + new Date().toISOString(), navigator.userAgent, 'screen ' + screen.width + 'x' + screen.height + ' window ' + innerWidth + 'x' + innerHeight + ' DPR ' + devicePixelRatio,
      'frames ' + tot.frames + ', over 50ms ' + tot.g50 + ', over 200ms ' + tot.g200 + ', uploads ' + tot.ups + ' / ' + tot.mb.toFixed(0) + 'MB', '', 'PHASES (fps, worst ms, over 50ms, per frame: js ms, gl ms, draws; uploaded)']
      .concat(Object.keys(phases).map(function (k) { var p = phases[k]; return '  ' + k + ': ' + (p.n / p.ms * 1000).toFixed(0) + ' fps, ' + p.worst.toFixed(0) + ', ' + p.g50 + ', ' + (p.js / p.n).toFixed(1) + ', ' + (p.gl / p.n).toFixed(1) + ', ' + (p.draws / p.n).toFixed(1) + '; ' + p.mb.toFixed(0) + 'MB, ' + (p.ms / 1000).toFixed(1) + 's'; }),
        ['', 'LONGEST GAPS'], stalls.map(function (s) { return '  ' + s.s; }), ['', 'WEBGL CANVASES ' + ctxs.length], canvases(), ['', 'LOG'], log, more ? ['(+' + more + ' more)'] : []).join('\n');
  }
  function box() {
    var b = document.createElement('div'), tx = document.createElement('div'), row = document.createElement('div');
    b.id = 'perf-box'; b.style.cssText = 'position:fixed;left:6px;bottom:calc(env(safe-area-inset-bottom) + 6px);z-index:2147483647;width:236px;padding:7px 8px;border-radius:8px;background:rgba(0,0,0,.82);color:#fff;font:11px/15px ui-monospace,Menlo,monospace;pointer-events:none;white-space:pre-wrap;word-break:break-word';
    row.style.cssText = 'display:flex;gap:6px;margin-top:6px';
    function btn(t, f) { var e = document.createElement('button'); e.type = 'button'; e.textContent = t; e.style.cssText = 'pointer-events:auto;flex:1;height:34px;border:0;border-radius:6px;background:#fff;color:#000;font:600 13px/34px system-ui;padding:0'; e.addEventListener('click', function (v) { v.stopPropagation(); f(e); }); row.appendChild(e); }
    btn('Copy', function (e) {
      var s = report(), ok = function (w) { e.textContent = w ? 'Copied' : 'Failed'; setTimeout(function () { e.textContent = 'Copy'; }, 1500); };
      var old = function () { var a = document.createElement('textarea'); a.value = s; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;width:10px;height:10px;opacity:0;font-size:16px'; document.body.appendChild(a); a.focus({ preventScroll: true }); a.setSelectionRange(0, s.length); var r = false; try { r = document.execCommand('copy'); } catch (x) {} a.remove(); ok(r); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { ok(true); }, old); else old();
    });
    btn('Reset', function () { tot = { frames: 0, g50: 0, g200: 0, ups: 0, mb: 0 }; stalls = []; phases = {}; hist = []; log = []; more = 0; note('reset in "' + phase + '"'); });
    b.appendChild(tx); b.appendChild(row); document.body.appendChild(b);
    setInterval(function () {
      var ms = hist.reduce(function (a, h) { return a + h[1]; }, 0), w = hist.reduce(function (a, h) { return Math.max(a, h[1]); }, 0);
      tx.textContent = (ms ? (hist.length / ms * 1000).toFixed(0) : '-') + ' fps  worst ' + w.toFixed(0) + 'ms (2s)\n>50ms: ' + tot.g50 + '  >200ms: ' + tot.g200 + '\n' + phase + '  canvases ' + ctxs.length + '  DPR ' + devicePixelRatio
        + '\nuploads ' + tot.mb.toFixed(0) + 'MB' + stalls.slice(0, 3).map(function (s) { return '\n' + s.s.slice(0, 44); }).join('');
    }, 500);
  }
  if (document.body) box(); else document.addEventListener('DOMContentLoaded', box);
  note('meter on'); raf(frame);
  window.__perfReport = report;
})();
