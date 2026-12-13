/* Miado do Gato · núcleo: modos, mapa, casca das fases, perguntas, resultado */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h, shuffle, pick, sfx, store } = MG;

  MG.mode = 'solo';
  MG.levels = [];
  MG.setMode = () => {};
  const LV = () => MG.levels;
  const getProg = () => store.get('prog.' + MG.mode, {});
  const total = () => Object.values(getProg()).reduce((s, p) => s + (p.stars || 0), 0);
  const rankOf = (st, max) => { const v = (st / max) * 24; let r = MG.RANKS[0][1]; for (const [n, name] of MG.RANKS) if (v >= n) r = name; return r; };
  MG.stats = { total, getProg, rankOf, count: () => LV().length };

  function soundBtn() {
    const b = h('button', { class: 'ibtn', 'aria-label': 'Som', title: 'Som (M)', onclick: () => { MG.setMuted(!MG.muted); b.textContent = MG.muted ? '🔇' : '🔊'; } }, MG.muted ? '🔇' : '🔊');
    return b;
  }
  MG.soundBtn = soundBtn;

  /* ---------------- fases (menu) ---------------- */
  MG.map = function () {
    const L = LV(), P = getProg(), st = total(), max = L.length * 3;
    const next = L.find((l) => !(P[l.id] && P[l.id].stars));
    const done = L.filter((l) => P[l.id] && P[l.id].stars).length;
    const root = h('section', { class: 'screen map' },
      h('header', { class: 'top' },
        h('button', { class: 'btn ghost sm', onclick: () => MG.go('#/') }, '← Início'),
        h('div', { class: 'top-t' }, 'Fases'),
        h('div', { class: 'top-r' }, soundBtn())),
      h('div', { class: 'rank' },
        h('div', { class: 'rank-mia', html: MG.miaSVG(st >= max ? 'wow' : 'happy') }),
        h('div', { class: 'rank-b' },
          h('div', { class: 'rank-l' }, 'Seu título'),
          h('div', { class: 'rank-n' }, rankOf(st, max)),
          h('div', { class: 'meter' }, h('i', { style: { width: (st / max) * 100 + '%' } })),
          h('div', { class: 'rank-s' }, `${st} de ${max} estrelas · ${done} de ${L.length} fases jogadas`)),
        next ? h('a', { class: 'btn primary lg', href: '#/solo/' + next.id }, done ? 'Continuar' : 'Começar', h('span', { html: MG.icon('play') })) : null),
      h('div', { class: 'levels' }, L.map((l, i) => {
        const p = P[l.id];
        return h('a', { class: 'lcard' + (next && next.id === l.id ? ' next' : '') + (p ? ' done' : ''), href: '#/solo/' + l.id, style: { '--c': l.color } },
          h('div', { class: 'lc-top' }, h('div', { class: 'lc-ico', html: MG.icon(l.icon) }), h('span', { class: 'lc-n' }, 'Fase ' + (i + 1))),
          h('h3', null, l.name), h('p', null, l.desc),
          h('div', { class: 'lc-foot' }, h('div', { class: 'tn-s' }, [1, 2, 3].map((n) => h('span', { class: 'st' + (p && p.stars >= n ? ' on' : '') }, '★'))), p && p.best ? h('em', null, 'Recorde ' + p.best) : h('em', null, 'Não jogada')));
      })),
      st >= max ? h('div', { class: 'all-done' }, 'Tudo com nota máxima. Lenda do Cromossomo 5!') : null);
    MG.mount(root);
  };

  /* ---------------- fase ---------------- */
  MG.play = function (id) {
    const L = LV(), i = L.findIndex((l) => l.id === id);
    if (i < 0) return MG.go('#/solo');
    const lv = L[i];
    const S = makeShell(lv, i, L);
    S.intro().then(() => lv.run(S));
  };

  function makeShell(lv, idx, L) {
    const S = { lv, score: 0, streak: 0, lives: null, maxLives: 0, dead: false, mistakes: 0 };
    const scoreEl = h('b', null, '0'), streakEl = h('span', { class: 'pill fire hidden' }), heartsEl = h('span', { class: 'pill hearts hidden' });
    const bar = h('i'), stage = h('div', { class: 'stage' }), foot = h('div', { class: 'foot' });
    const root = h('section', { class: 'screen play', style: { '--c': lv.color } },
      h('header', { class: 'hud' },
        h('button', { class: 'ibtn', title: 'Voltar ao mapa', onclick: () => MG.go('#/solo') }, '←'),
        h('div', { class: 'hud-mid' }, h('div', { class: 'hud-t' }, h('span', { class: 'hud-ico', html: MG.icon(lv.icon) }), lv.name), h('div', { class: 'meter' }, bar)),
        h('div', { class: 'hud-r' }, heartsEl, streakEl, h('span', { class: 'pill' }, '⭐ ', scoreEl),
          soundBtn())),
      stage, foot);
    S.root = root; S.stage = stage; S.foot = foot;
    MG.mount(root, () => { S.dead = true; });

    S.show = (n) => { stage.replaceChildren(n); foot.replaceChildren(); };
    S.progress = (i, n) => { bar.style.width = (i / n) * 100 + '%'; };
    S.add = (pts, el) => {
      const from = S.score; S.score += pts; MG.countTo(scoreEl, from, S.score, 400);
      if (pts) MG.float((pts > 0 ? '+' : '') + pts, el || scoreEl, pts < 0 ? 'neg' : '');
    };
    S.good = () => { S.streak++; renderStreak(); };
    S.bad = () => { S.streak = 0; S.mistakes++; renderStreak(); };
    const renderStreak = () => { streakEl.classList.toggle('hidden', S.streak < 2); streakEl.textContent = '🔥 ' + S.streak; };
    S.setLives = (n) => { S.lives = S.maxLives = n; renderHearts(); };
    const renderHearts = () => {
      heartsEl.classList.remove('hidden');
      heartsEl.replaceChildren(...Array.from({ length: S.maxLives }, (_, i) => h('span', { class: i < S.lives ? '' : 'lost' }, '❤')));
    };
    S.hurt = () => { S.lives--; renderHearts(); heartsEl.classList.remove('shake'); void heartsEl.offsetWidth; heartsEl.classList.add('shake'); return S.lives <= 0; };

    /* faixa de feedback com a Mia */
    S.feedback = (ok, text, label = 'Continuar ▶', title) => new Promise((res) => {
      let fin = false;
      const done = () => { if (fin) return; fin = true; off(); foot.replaceChildren(); res(); };
      const btn = h('button', { class: 'btn primary lg', onclick: done }, label);
      foot.replaceChildren(h('div', { class: 'fb ' + (ok ? 'good' : 'bad') },
        h('div', { class: 'fb-mia', html: MG.miaSVG(ok ? 'happy' : 'sad') }),
        h('div', { class: 'fb-t' }, h('b', null, title || pick(ok ? MG.MIA.ok : MG.MIA.bad)), text ? h('p', null, text) : null),
        btn));
      btn.focus({ preventScroll: true });
      const off = MG.keys.push((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); } });
      foot.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });

    /* introdução da fase */
    S.intro = () => new Promise((res) => {
      const go = () => { off(); ov.remove(); res(); };
      const rules = lv.rules || [];
      const ov = h('div', { class: 'intro' },
        h('div', { class: 'intro-card' },
          h('div', { class: 'intro-n' }, `Fase ${idx + 1} de ${L.length}`),
          h('div', { class: 'intro-i', html: MG.icon(lv.icon) }),
          h('h1', null, lv.name),
          h('p', { class: 'intro-d' }, lv.desc),
          h('ul', { class: 'rules' }, rules.map((r) => h('li', null, r))),
          h('button', { class: 'btn primary lg', onclick: go }, 'Começar! ▶')));
      root.append(ov);
      ov.querySelector('button').focus();
      const off = MG.keys.push((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } if (e.key === 'Escape') MG.go('#/solo'); });
      sfx.pop();
    });

    /* resultado */
    S.finish = (stars, lines = []) => {
      if (S.dead) return;
      const P = getProg(), old = P[lv.id] || {};
      const before = total();
      P[lv.id] = { stars: Math.max(old.stars || 0, stars), best: Math.max(old.best || 0, S.score) };
      store.set('prog.' + MG.mode, P);
      const max = L.length * 3, after = total();
      const nextLv = L[idx + 1];
      const moods = ['sad', 'think', 'happy', 'wow'];
      const title = ['Não foi dessa vez', 'Bom começo!', 'Muito bem!', 'Perfeito!'][stars];
      const scoreEl = h('span', null, '0');
      const card = h('div', { class: 'result' },
        h('div', { class: 'res-mia', html: MG.miaSVG(moods[stars], lv.id === 'boss') }),
        h('h2', null, title),
        h('div', { class: 'res-stars' }, [1, 2, 3].map((n) => h('span', { class: 'star' + (stars >= n ? ' on' : ''), style: { '--d': n * 0.25 + 's' } }, '★'))),
        h('div', { class: 'res-score' }, scoreEl, ' pontos'),
        h('div', { class: 'res-lines' }, lines.map((l) => h('p', null, l))),
        after > before ? h('p', { class: 'res-rank' }, `Título: ${rankOf(after, max)}`) : null,
        h('div', { class: 'res-act' },
          nextLv && stars > 0 ? h('a', { class: 'btn primary lg', href: `#/solo/${nextLv.id}` }, 'Próxima fase ▶') : null,
          h('button', { class: 'btn lg' + (nextLv && stars > 0 ? '' : ' primary'), onclick: () => MG.go(location.hash) }, '↻ Jogar de novo'),
          h('a', { class: 'btn ghost lg', href: '#/solo' }, '🗺 Mapa')));
      S.progress(1, 1);
      S.show(card);
      MG.countTo(scoreEl, 0, S.score, 900);
      if (stars >= 2) { sfx.win(); MG.confetti(stars === 3 ? 220 : 120); } else if (stars === 0) sfx.lose(); else sfx.ok();
      if (stars === 3) setTimeout(() => sfx.meow(), 500);
    };
    return S;
  }

  /* ---------------- pergunta de múltipla escolha ---------------- */
  /* o: {cat, lv, text, opts:[{t,right}], secs, life, kind:'tf'} → {ok, left, timeout} */
  const LET = ['A', 'B', 'C', 'D'];
  MG.ask = function (S, o) {
    return new Promise((res) => {
      const n = o.opts.length, isTf = o.kind === 'tf';
      let locked = false, timer = null, offKeys = null;
      const cat = MG.CATS[o.cat] || MG.CATS[0];
      const tbar = h('i');
      const btns = o.opts.map((op, i) => h('button', { class: 'opt o' + i + (isTf ? ' tfo' : ''), onclick: () => onPick(i) },
        h('span', { class: 'ltr' }, isTf ? (i ? '✔' : '✘') : LET[i]), h('span', { class: 'ot' }, op.t)));
      const tools = h('div', { class: 'qtools' });
      const card = h('div', { class: 'qcard' },
        h('div', { class: 'qmeta' }, h('span', { class: 'chip', style: { '--c': cat.color } }, cat.name), h('span', { class: 'lvl', title: 'Dificuldade' }, '★'.repeat(o.lv || 1) + '☆'.repeat(5 - (o.lv || 1)))),
        h('div', { class: 'q' }, o.text),
        o.secs ? h('div', { class: 'tbar' }, tbar) : null,
        h('div', { class: 'opts n' + n }, btns), tools);
      S.show(card);
      if (o.secs) {
        timer = MG.timer(o.secs, (l) => { tbar.style.width = (l / o.secs) * 100 + '%'; tbar.classList.toggle('low', l < 5); if (l < 5 && l > 0 && Math.abs(l - Math.round(l)) < 0.06) sfx.tick(); }, () => onPick(-1)).start();
      }
      if (o.life) {
        const l50 = h('button', { class: 'btn ghost sm', onclick: () => {
          if (S.used50 || locked) return; S.used50 = true; l50.disabled = true;
          shuffle(o.opts.map((x, i) => i).filter((i) => !o.opts[i].right)).slice(0, 2).forEach((i) => btns[i].classList.add('gone')); sfx.pop(); } }, '50/50');
        const lt = h('button', { class: 'btn ghost sm', onclick: () => { if (S.usedT || locked || !timer) return; S.usedT = true; lt.disabled = true; timer.add(10); sfx.pop(); } }, '+10 s');
        if (S.used50) l50.disabled = true; if (S.usedT) lt.disabled = true;
        tools.append(h('span', { class: 'qt-l' }, 'Ajudas:'), l50, lt);
      }
      function onPick(i) {
        if (locked) return; locked = true;
        if (timer) timer.stop(); offKeys && offKeys();
        const right = i >= 0 && o.opts[i].right;
        btns.forEach((b, j) => { b.disabled = true; if (o.opts[j].right) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); else b.classList.add('dim'); });
        right ? sfx.ok() : sfx.bad();
        res({ ok: right, left: timer ? timer.left() : 0, idx: i, timeout: i < 0 });
      }
      offKeys = MG.keys.push((e) => {
        const k = e.key.toLowerCase();
        let i = -1;
        if (isTf) { if (k === 'arrowleft' || k === '1' || k === 'm') i = 0; else if (k === 'arrowright' || k === '2' || k === 'v') i = 1; }
        else { const j = 'abcd'.indexOf(k); i = j >= 0 ? j : '1234'.indexOf(k); }
        if (i >= 0 && i < n) { e.preventDefault(); onPick(i); }
      });
    });
  };
})();
