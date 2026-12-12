/* Miado do Gato · núcleo: modos, mapa, casca das fases, perguntas, resultado */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h, shuffle, pick, sfx, store } = MG;

  MG.mode = 'solo';
  MG.levels = [];
  MG.setMode = (m) => { MG.mode = m; document.documentElement.classList.toggle('sala', m === 'sala'); };
  const sala = () => MG.mode === 'sala';
  const LV = () => MG.levels.filter((l) => (sala() ? l.sala : l.solo));
  const getProg = () => store.get('prog.' + MG.mode, {});
  const total = () => Object.values(getProg()).reduce((s, p) => s + (p.stars || 0), 0);
  const rankOf = (st, max) => { const v = (st / max) * 24; let r = MG.RANKS[0][1]; for (const [n, name] of MG.RANKS) if (v >= n) r = name; return r; };
  MG.stats = { total, getProg, rankOf, count: () => LV().length };

  function soundBtn() {
    const b = h('button', { class: 'ibtn', 'aria-label': 'Som', title: 'Som (M)', onclick: () => { MG.setMuted(!MG.muted); b.textContent = MG.muted ? '🔇' : '🔊'; } }, MG.muted ? '🔇' : '🔊');
    return b;
  }
  MG.soundBtn = soundBtn;

  /* ---------------- mapa ---------------- */
  MG.map = function () {
    const L = LV(), P = getProg(), st = total(), max = L.length * 3;
    const next = L.find((l) => !(P[l.id] && P[l.id].stars));
    const root = h('section', { class: 'screen map' },
      h('header', { class: 'top' },
        h('button', { class: 'btn ghost sm', onclick: () => MG.go('#/') }, '← Início'),
        h('div', { class: 'top-t' }, sala() ? '📺 Modo Apresentador' : '🎮 Modo Solo'),
        h('div', { class: 'top-r' }, sala() ? h('button', { class: 'ibtn', title: 'Sortear aluno', onclick: () => MG.draw() }, '🎲') : null, soundBtn())),
      h('div', { class: 'rank' },
        h('div', { class: 'rank-mia', html: MG.miaSVG(st >= max ? 'wow' : 'happy') }),
        h('div', { class: 'rank-b' },
          h('div', { class: 'rank-l' }, sala() ? 'Título da sala' : 'Seu título'),
          h('div', { class: 'rank-n' }, rankOf(st, max)),
          h('div', { class: 'meter' }, h('i', { style: { width: (st / max) * 100 + '%' } })),
          h('div', { class: 'rank-s' }, `★ ${st} de ${max} estrelas`))),
      sala() ? h('p', { class: 'sala-note' }, 'A turma toda joga junta. Uma pessoa controla o computador; todos participam levantando a mão, ficando em pé, falando ou apontando.') : null,
      h('div', { class: 'trail' }, L.map((l, i) => {
        const p = P[l.id];
        return h('a', { class: 'tnode ' + (i % 2 ? 'r' : 'l') + (next && next.id === l.id ? ' next' : '') + (p ? ' done' : ''), href: `#/${MG.mode}/${l.id}`, style: { '--c': l.color } },
          h('div', { class: 'tn-badge' }, h('span', { class: 'tn-i' }, l.icon), h('span', { class: 'tn-n' }, i + 1)),
          h('div', { class: 'tn-b' },
            h('b', null, l.name),
            h('small', null, l.desc),
            h('div', { class: 'tn-s' }, [1, 2, 3].map((n) => h('span', { class: 'st' + (p && p.stars >= n ? ' on' : '') }, '★')), p && p.best ? h('em', null, ' ' + p.best + ' pts') : null)));
      })),
      st >= max ? h('div', { class: 'all-done' }, '🏆 Tudo com nota máxima. Lenda do Cromossomo 5!') : null);
    MG.mount(root);
  };

  /* ---------------- fase ---------------- */
  MG.play = function (id) {
    const L = LV(), i = L.findIndex((l) => l.id === id);
    if (i < 0) return MG.go('#/' + MG.mode);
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
        h('button', { class: 'ibtn', title: 'Voltar ao mapa', onclick: () => MG.go('#/' + MG.mode) }, '←'),
        h('div', { class: 'hud-mid' }, h('div', { class: 'hud-t' }, lv.icon + ' ' + lv.name), h('div', { class: 'meter' }, bar)),
        h('div', { class: 'hud-r' }, heartsEl, streakEl, h('span', { class: 'pill' }, '⭐ ', scoreEl),
          sala() ? h('button', { class: 'ibtn', title: 'Sortear aluno', onclick: () => MG.draw() }, '🎲') : null, soundBtn())),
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
      const rules = (sala() && lv.how ? lv.how : lv.rules) || [];
      const ov = h('div', { class: 'intro' },
        h('div', { class: 'intro-card' },
          h('div', { class: 'intro-n' }, `Fase ${idx + 1} de ${L.length}`),
          h('div', { class: 'intro-i' }, lv.icon),
          h('h1', null, lv.name),
          h('p', { class: 'intro-d' }, lv.desc),
          h('ul', { class: 'rules' }, rules.map((r) => h('li', null, r))),
          h('button', { class: 'btn primary lg', onclick: go }, 'Começar! ▶')));
      root.append(ov);
      ov.querySelector('button').focus();
      const off = MG.keys.push((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } if (e.key === 'Escape') MG.go('#/' + MG.mode); });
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
          nextLv && stars > 0 ? h('a', { class: 'btn primary lg', href: `#/${MG.mode}/${nextLv.id}` }, 'Próxima fase ▶') : null,
          h('button', { class: 'btn lg' + (nextLv && stars > 0 ? '' : ' primary'), onclick: () => MG.go(location.hash) }, '↻ Jogar de novo'),
          h('a', { class: 'btn ghost lg', href: '#/' + MG.mode }, '🗺 Mapa')));
      S.progress(1, 1);
      S.show(card);
      MG.countTo(scoreEl, 0, S.score, 900);
      if (stars >= 2) { sfx.win(); MG.confetti(stars === 3 ? 220 : 120); } else if (stars === 0) sfx.lose(); else sfx.ok();
      if (stars === 3) setTimeout(() => sfx.meow(), 500);
    };
    return S;
  }

  /* ---------------- pergunta de múltipla escolha (solo: clique · sala: mãos) ---------------- */
  /* o: {cat, lv, text, opts:[{t,right}], secs, life, kind:'tf'|'mc'} → {ok, left, pct} */
  const LET = ['A', 'B', 'C', 'D'];
  MG.ask = function (S, o) {
    return new Promise((res) => {
      const n = o.opts.length, hands = new Array(n).fill(0), isTf = o.kind === 'tf';
      let locked = false, timer = null, offKeys = null;
      const cat = MG.CATS[o.cat] || MG.CATS[0];
      const tbar = h('i');
      const btns = o.opts.map((op, i) => {
        const b = h('button', { class: 'opt o' + i + (isTf ? ' tfo' : ''), onclick: () => onPick(i) },
          h('span', { class: 'ltr' }, isTf ? (i ? '✔' : '✘') : LET[i]), h('span', { class: 'ot' }, op.t), sala() ? h('span', { class: 'hands' }) : null);
        return b;
      });
      const tools = h('div', { class: 'qtools' });
      const unit = isTf && sala() ? h('div', { class: 'vote-hint' }, '🧍 Em pé = VERDADE · 🪑 Sentados = MITO') : null;
      const card = h('div', { class: 'qcard' },
        h('div', { class: 'qmeta' }, h('span', { class: 'chip', style: { '--c': cat.color } }, cat.icon + ' ' + cat.name), h('span', { class: 'lvl' }, '★'.repeat(o.lv || 1) + '☆'.repeat(5 - (o.lv || 1)))),
        h('div', { class: 'q' }, o.text),
        !sala() && o.secs ? h('div', { class: 'tbar' }, tbar) : null,
        h('div', { class: 'opts n' + n }, btns), unit, tools);
      S.show(card);

      const lock = () => { locked = true; if (timer) timer.stop(); offKeys && offKeys(); };
      const mark = () => {
        btns.forEach((b, i) => {
          b.disabled = true;
          if (o.opts[i].right) b.classList.add('right');
          else if (!sala() || hands[i] > 0 || locked) b.classList.add(b.classList.contains('picked') || (sala() && hands[i] > 0) ? 'wrong' : 'dim');
        });
      };

      if (!sala()) {
        if (o.secs) {
          timer = MG.timer(o.secs, (l) => { tbar.style.width = (l / o.secs) * 100 + '%'; tbar.classList.toggle('low', l < 5); if (l < 5 && l > 0 && Math.abs(l - Math.round(l)) < 0.06) sfx.tick(); }, () => onPick(-1)).start();
        }
        if (o.life) {
          const l50 = h('button', { class: 'btn ghost sm', onclick: () => {
            if (S.used50 || locked) return; S.used50 = true; l50.disabled = true;
            shuffle(o.opts.map((x, i) => i).filter((i) => !o.opts[i].right)).slice(0, 2).forEach((i) => btns[i].classList.add('gone'));
            sfx.pop(); } }, '✂ 50/50');
          const lt = h('button', { class: 'btn ghost sm', onclick: () => { if (S.usedT || locked || !timer) return; S.usedT = true; lt.disabled = true; timer.add(10); sfx.pop(); } }, '⏱ +10s');
          if (S.used50) l50.disabled = true; if (S.usedT) lt.disabled = true;
          tools.append(l50, lt);
        }
      } else {
        const reveal = h('button', { class: 'btn primary lg', onclick: () => reveal_() }, 'Revelar resposta (Espaço)');
        const clear = h('button', { class: 'btn ghost', onclick: () => { hands.fill(0); paint(); } }, '↺ Zerar mãos');
        tools.append(h('div', { class: 'vote-bar' }, h('span', null, '🖐 Clique na resposta a cada mão levantada (ou tecle ' + (isTf ? '←/→' : 'A–D') + ')'), clear, reveal));
      }
      const paint = () => btns.forEach((b, i) => { const e = b.querySelector('.hands'); if (e) e.textContent = hands[i] ? '🖐 ' + hands[i] : ''; });

      function onPick(i) {
        if (locked) return;
        if (sala()) { hands[i]++; sfx.pop(); paint(); return; }
        lock();
        const right = i >= 0 && o.opts[i].right;
        if (i >= 0) btns[i].classList.add('picked');
        btns.forEach((b, j) => { b.disabled = true; if (o.opts[j].right) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); else b.classList.add('dim'); });
        right ? sfx.ok() : sfx.bad();
        res({ ok: right, left: timer ? timer.left() : 0, idx: i, timeout: i < 0 });
      }
      async function reveal_() {
        if (locked) return;
        lock();
        const tot = hands.reduce((a, b) => a + b, 0), ri = o.opts.findIndex((x) => x.right);
        btns.forEach((b, i) => { b.disabled = true; if (i === ri) b.classList.add('right'); else if (hands[i]) b.classList.add('wrong'); else b.classList.add('dim'); });
        let ok, pct = null;
        if (tot > 0) { pct = Math.round((hands[ri] / tot) * 100); ok = pct >= 50; tools.replaceChildren(h('div', { class: 'vote-res ' + (ok ? 'good' : 'bad') }, `🖐 ${pct}% da sala acertou`)); }
        else {
          ok = await new Promise((r) => tools.replaceChildren(h('div', { class: 'vote-bar' }, h('span', null, 'A maioria da sala acertou?'),
            h('button', { class: 'btn good-b lg', onclick: () => r(true) }, '✔ Acertou'), h('button', { class: 'btn bad-b lg', onclick: () => r(false) }, '✘ Errou'))));
        }
        ok ? sfx.ok() : sfx.bad();
        res({ ok, left: 0, pct });
      }
      offKeys = MG.keys.push((e) => {
        const k = e.key.toLowerCase();
        let i = -1;
        if (isTf) { if (k === 'arrowleft' || k === '1' || k === 'm') i = 0; else if (k === 'arrowright' || k === '2' || k === 'v') i = 1; }
        else { const j = 'abcd'.indexOf(k); i = j >= 0 ? j : '1234'.indexOf(k); }
        if (i >= 0 && i < n) { e.preventDefault(); if (sala() && e.shiftKey) { hands[i] = Math.max(0, hands[i] - 1); paint(); } else onPick(i); }
        else if (sala() && (k === ' ' || k === 'enter')) { e.preventDefault(); reveal_(); }
      });
    });
  };

  /* ---------------- sortear aluno ---------------- */
  MG.drawn = new Set();
  MG.draw = function () {
    let n = store.get('sala.n', 30), spinning = false;
    const big = h('div', { class: 'draw-n' }, '?'), cnt = h('b', null, String(n));
    const set = (d) => { n = Math.max(2, Math.min(80, n + d)); cnt.textContent = n; store.set('sala.n', n); MG.drawn.clear(); };
    const go = h('button', { class: 'btn primary lg', onclick: async () => {
      if (spinning) return; spinning = true;
      const pool = []; for (let i = 1; i <= n; i++) if (!MG.drawn.has(i)) pool.push(i);
      if (!pool.length) { MG.drawn.clear(); for (let i = 1; i <= n; i++) pool.push(i); }
      const win = pick(pool);
      for (let i = 0; i < 18; i++) { big.textContent = pick(pool); sfx.tick(); await MG.sleep(50 + i * 12); }
      big.textContent = win; MG.drawn.add(win); big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
      sfx.win(); MG.confetti(50); spinning = false;
    } }, '🎲 Sortear');
    MG.modal('Sortear aluno', h('div', { class: 'draw' },
      h('div', { class: 'draw-cfg' }, 'Alunos na chamada: ', h('button', { class: 'ibtn', onclick: () => set(-1) }, '−'), cnt, h('button', { class: 'ibtn', onclick: () => set(1) }, '+')),
      big, go, h('p', { class: 'dim' }, 'Números já sorteados não se repetem até acabar a turma.')), [{ label: 'Fechar', cls: 'ghost' }]);
    return big;
  };
  MG.drawInline = () => { const el = document.createElement('div'); return el; };
})();
