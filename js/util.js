/* Miado do Gato · utilidades: DOM, som, confete, timer, teclado */
(function () {
  const MG = (window.MG = window.MG || {});

  MG.$ = (s, r = document) => r.querySelector(s);
  MG.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  MG.h = function (tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const k of kids.flat(3)) {
      if (k == null || k === false) continue;
      el.append(k.nodeType ? k : document.createTextNode(k));
    }
    return el;
  };

  MG.store = {
    get(k, d) { try { const v = localStorage.getItem('mdg.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('mdg.' + k, JSON.stringify(v)); } catch (e) { /* sem storage */ } },
  };

  MG.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  MG.rand = (a, b) => a + Math.random() * (b - a);
  MG.ri = (a, b) => Math.floor(MG.rand(a, b + 1));
  MG.pick = (a) => a[Math.floor(Math.random() * a.length)];
  MG.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  MG.reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- som (WebAudio, sem arquivos) ---------- */
  let ac = null;
  MG.muted = MG.store.get('muted', false);
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d = 0.15, type = 'sine', v = 0.12, t0 = 0, slide = 0) {
    if (MG.muted) return;
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type;
    const t = a.currentTime + t0;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + d + 0.03);
  }
  MG.sfx = {
    ok() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.08)); },
    bad() { tone(220, 0.3, 'sawtooth', 0.1, 0, -120); tone(160, 0.3, 'square', 0.05, 0.05, -80); },
    tick() { tone(900, 0.04, 'square', 0.035); },
    pop() { tone(600, 0.08, 'sine', 0.1, 0, 300); },
    flip() { tone(400, 0.06, 'triangle', 0.08, 0, 200); },
    buzz() { tone(180, 0.25, 'square', 0.12); tone(360, 0.2, 'square', 0.07, 0.05); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, i * 0.1)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.15)); },
    meow() { tone(700, 0.35, 'sine', 0.1, 0, 500); tone(900, 0.25, 'sine', 0.06, 0.05, -400); },
  };
  MG.setMuted = (m) => { MG.muted = m; MG.store.set('muted', m); document.documentElement.classList.toggle('muted', m); };
  document.documentElement.classList.toggle('muted', MG.muted);

  /* ---------- confete ---------- */
  MG.confetti = function (n = 140) {
    const cv = document.getElementById('fx'); if (!cv) return;
    if (MG.reduced()) n = Math.min(n, 25);
    cv.width = innerWidth; cv.height = innerHeight;
    const c = cv.getContext('2d');
    const cols = ['#F5B73B', '#7FD6C8', '#F08FA8', '#7FB5F5', '#B79CFF', '#FFFFFF'];
    const ps = Array.from({ length: n }, () => ({
      x: innerWidth / 2 + MG.rand(-120, 120), y: innerHeight * 0.55,
      vx: MG.rand(-9, 9), vy: MG.rand(-17, -5), r: MG.rand(0, 6.28), vr: MG.rand(-0.3, 0.3),
      s: MG.rand(6, 12), c: MG.pick(cols), sh: Math.random() < 0.3 ? 1 : 0,
    }));
    let alive = true;
    (function loop() {
      c.clearRect(0, 0, cv.width, cv.height);
      let any = false;
      for (const p of ps) {
        p.vy += 0.38; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.r += p.vr;
        if (p.y < cv.height + 30) {
          any = true;
          c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c;
          if (p.sh) { c.beginPath(); c.arc(0, 0, p.s / 2, 0, 6.28); c.fill(); } else c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          c.restore();
        }
      }
      if (any && alive) requestAnimationFrame(loop); else c.clearRect(0, 0, cv.width, cv.height);
    })();
  };

  /* ---------- texto flutuante (+100) ---------- */
  MG.float = function (text, el, cls = '') {
    const layer = document.body;
    const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const f = MG.h('div', { class: 'float ' + cls }, text);
    f.style.left = r.left + r.width / 2 + 'px';
    f.style.top = r.top + r.height / 2 + 'px';
    layer.append(f);
    setTimeout(() => f.remove(), 1300);
  };

  MG.toast = function (msg, ms = 2200) {
    const t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(MG._tt); MG._tt = setTimeout(() => t.classList.remove('show'), ms);
  };

  /* ---------- timer com pausa ---------- */
  MG._timers = new Set();
  MG.timer = function (sec, onTick, onEnd) {
    let left = sec, last = 0, id = null, done = false;
    const api = {
      start() {
        if (id || done) return api;
        last = performance.now();
        id = setInterval(() => {
          const n = performance.now(); left -= (n - last) / 1000; last = n;
          if (left <= 0) { left = 0; api.stop(); onTick && onTick(0); onEnd && onEnd(); }
          else onTick && onTick(left);
        }, 100);
        onTick && onTick(left);
        return api;
      },
      pause() { clearInterval(id); id = null; return api; },
      resume() { return api.start(); },
      stop() { clearInterval(id); id = null; done = true; MG._timers.delete(api); return api; },
      add(s) { left += s; onTick && onTick(left); },
      left() { return left; },
      total: sec,
    };
    MG._timers.add(api);
    return api;
  };
  MG.clearTimers = () => { MG._timers.forEach((t) => t.stop()); MG._timers.clear(); };

  /* ---------- teclado (pilha de manipuladores) ---------- */
  MG.keys = { stack: [] };
  MG.keys.push = (fn) => { MG.keys.stack.push(fn); return () => { const i = MG.keys.stack.indexOf(fn); if (i >= 0) MG.keys.stack.splice(i, 1); }; };
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
    const fn = MG.keys.stack[MG.keys.stack.length - 1];
    if (fn) fn(e);
  });

  /* ---------- tela atual ---------- */
  MG._cleanups = [];
  MG.mount = function (node, cleanup) {
    MG._cleanups.splice(0).forEach((f) => { try { f(); } catch (e) { /* noop */ } });
    MG.clearTimers();
    MG.keys.stack.length = 0;
    document.body.classList.remove('host-mode');
    document.documentElement.classList.remove('host');
    if (cleanup) MG._cleanups.push(cleanup);
    const app = document.getElementById('app');
    app.replaceChildren(node);
    window.scrollTo(0, 0);
  };
  MG.go = (hash) => { if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = hash; };

  /* ---------- modal ---------- */
  MG.modal = function (title, content, buttons) {
    const old = document.querySelector('.modal-back'); if (old) old.remove();
    const close = () => { back.remove(); off(); };
    const back = MG.h('div', { class: 'modal-back', onclick: (e) => { if (e.target === back) close(); } },
      MG.h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        MG.h('h2', null, title),
        MG.h('div', { class: 'modal-body' }, content),
        MG.h('div', { class: 'modal-actions' }, (buttons || [{ label: 'Fechar' }]).map((b) =>
          MG.h('button', { class: 'btn ' + (b.cls || 'primary'), onclick: () => { close(); b.fn && b.fn(); } }, b.label)))));
    document.body.append(back);
    const off = MG.keys.push((e) => { if (e.key === 'Escape') close(); e.stopPropagation(); });
    const first = back.querySelector('button'); first && first.focus();
    return close;
  };

  MG.countTo = function (el, from, to, ms = 500) {
    const t0 = performance.now();
    (function f(t) {
      const p = Math.min(1, (t - t0) / ms);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  };
})();
