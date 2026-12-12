/* Miado do Gato · modo individual: mapa + 8 desafios */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h, shuffle, pick, sfx } = MG;

  const STAGES = [
    { id: 'quiz', icon: '⚡', name: 'Quiz Relâmpago', desc: '10 perguntas valendo pontos. Quanto mais rápido, melhor!' },
    { id: 'tf', icon: '🃏', name: 'Mito ou Verdade', desc: 'Arraste a carta: esquerda é mito, direita é verdade.' },
    { id: 'sort', icon: '📸', name: 'Cariótipo Express', desc: 'Monte o cariótipo: do maior para o menor!' },
    { id: 'spot', icon: '🔍', name: 'Detetive de Cariótipo', desc: 'Ache o cromossomo 5 alterado e escreva o diagnóstico.' },
    { id: 'order', icon: '🧩', name: 'Ordem Certa', desc: 'Coloque as etapas na sequência correta.' },
    { id: 'memory', icon: '🧠', name: 'Memória Genética', desc: 'Combine cada termo com o seu significado.' },
    { id: 'nome', icon: '✍️', name: 'Nomenclatura', desc: 'Monte o código do cariótipo com as peças.' },
    { id: 'boss', icon: '😼', name: 'Chefão: Dr. Gato', desc: 'Perguntas difíceis. Você só tem 3 corações!' },
  ];
  const RUN = { quiz: runQuiz, tf: runTF, sort: runSort, spot: runSpot, order: runOrder, memory: runMemory, nome: runNome, boss: runBoss };

  const getProg = () => MG.store.get('prog', {});
  const totalStars = () => Object.values(getProg()).reduce((s, p) => s + (p.stars || 0), 0);
  const rankOf = (st) => { let r = MG.RANKS[0][1]; for (const [n, name] of MG.RANKS) if (st >= n) r = name; return r; };
  const starsTxt = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

  function soundBtn() {
    const b = h('button', { class: 'btn ghost sm snd', 'aria-label': 'Som', onclick: () => { MG.setMuted(!MG.muted); b.textContent = MG.muted ? '🔇' : '🔊'; } }, MG.muted ? '🔇' : '🔊');
    return b;
  }
  MG.soundBtn = soundBtn;

  /* ---------------- mapa ---------------- */
  function map() {
    const prog = getProg(), st = totalStars(), max = STAGES.length * 3;
    const next = STAGES.find((s) => !(prog[s.id] && prog[s.id].stars));
    const root = h('section', { class: 'screen map' },
      h('header', { class: 'top' }, h('button', { class: 'btn ghost sm', onclick: () => MG.go('#/') }, '← Início'), h('h1', null, 'Mapa da Clínica'), soundBtn()),
      h('div', { class: 'rank-card' },
        h('div', { class: 'mia-lg', html: MG.miaSVG('happy') }),
        h('div', null, h('div', { class: 'rank-l' }, 'Seu título'), h('div', { class: 'rank-n' }, rankOf(st)), h('div', { class: 'rank-s' }, `★ ${st} / ${max} estrelas`))),
      h('div', { class: 'nodes' }, STAGES.map((s, i) => {
        const p = prog[s.id];
        return h('a', { class: 'node' + (next && next.id === s.id ? ' next' : ''), href: '#/solo/' + s.id },
          h('span', { class: 'n-i' }, s.icon),
          h('span', { class: 'n-t' }, h('b', null, `${i + 1}. ${s.name}`), h('small', null, s.desc)),
          h('span', { class: 'n-s' }, starsTxt(p ? p.stars : 0), p ? h('em', null, 'Melhor: ' + p.best) : null));
      })),
      st >= max ? h('p', { class: 'all-done' }, '🏆 Você completou tudo com nota máxima. Lenda!') : null);
    MG.mount(root);
  }

  /* ---------------- casca comum de cada desafio ---------------- */
  function shell(stage, opts = {}) {
    const S = { score: 0, streak: 0, lives: opts.lives || 0, maxLives: opts.lives || 0, stage, _off: [], done: false };
    const scoreEl = h('b', null, '0'), streakEl = h('b', null, '0'), heartsEl = h('span', { class: 'hearts' });
    const bubble = h('div', { class: 'bubble' }, pick(MG.MIA.hi));
    const miaEl = h('div', { class: 'mia-dock-img', html: MG.miaSVG('idle', stage.id === 'boss') });
    S.body = h('div', { class: 'stage-body' });
    S.root = h('section', { class: 'screen solo stage-' + stage.id },
      h('header', { class: 'hud' },
        h('button', { class: 'btn ghost sm', onclick: () => MG.go('#/solo') }, '← Mapa'),
        h('div', { class: 'hud-t' }, stage.icon + ' ' + stage.name),
        h('div', { class: 'hud-s' },
          h('span', { class: 'stat' }, 'Pontos ', scoreEl),
          opts.streak === false ? null : h('span', { class: 'stat' }, 'Sequência ', streakEl),
          heartsEl, soundBtn())),
      S.body,
      h('div', { class: 'mia-dock' }, miaEl, bubble));
    let sayT;
    S.say = (text, mood = 'idle') => {
      bubble.textContent = text; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
      miaEl.innerHTML = MG.miaSVG(mood, stage.id === 'boss');
      clearTimeout(sayT);
      if (mood !== 'idle') sayT = setTimeout(() => { miaEl.innerHTML = MG.miaSVG('idle', stage.id === 'boss'); }, 2400);
      MG.cleanupMia = () => clearTimeout(sayT);
    };
    S.add = (n, anchor) => {
      const from = S.score; S.score = Math.max(0, S.score + n);
      MG.countTo(scoreEl, from, S.score, 400);
      MG.float((n >= 0 ? '+' : '−') + Math.abs(n), anchor || scoreEl, n < 0 ? 'neg' : '');
    };
    S.setStreak = (n) => { S.streak = n; streakEl.textContent = n; streakEl.parentNode.classList.toggle('hot', n >= 3); };
    S.setLives = (n) => {
      S.lives = n;
      heartsEl.innerHTML = '<span>♥</span>'.repeat(Math.max(0, n)) + '<span class="lost">♥</span>'.repeat(Math.max(0, S.maxLives - n));
    };
    if (S.maxLives) S.setLives(S.maxLives);
    S.keys = (fn) => { S.clearKeys(); S._off.push(MG.keys.push(fn)); };
    S.clearKeys = () => { S._off.splice(0).forEach((f) => f()); };
    S.finish = (res) => {
      S.done = true; S.clearKeys(); MG.clearTimers();
      const prog = getProg(); const old = prog[stage.id] || { stars: 0, best: 0 };
      prog[stage.id] = { stars: Math.max(old.stars, res.stars), best: Math.max(old.best, S.score) };
      MG.store.set('prog', prog);
      const idx = STAGES.indexOf(stage), nx = STAGES[idx + 1];
      const share = `Miado do Gato 🐱 ${stage.name}: ${starsTxt(res.stars)} com ${S.score} pontos! Jogue em ${location.origin}${location.pathname}`;
      const card = h('div', { class: 'result' },
        h('div', { class: 'res-stars' }, [1, 2, 3].map((n) => h('span', { class: 'star' + (n <= res.stars ? ' on' : ''), style: { animationDelay: n * 0.25 + 's' } }, '★'))),
        h('h2', null, res.title), h('p', { class: 'res-msg' }, res.msg || ''),
        h('div', { class: 'res-score' }, 'Pontuação: ', h('b', null, S.score)),
        res.lines ? h('ul', { class: 'res-lines' }, res.lines.map((l) => h('li', null, l))) : null,
        h('div', { class: 'res-actions' },
          h('button', { class: 'btn primary', onclick: () => MG.go('#/solo/' + stage.id) }, res.stars >= 3 ? 'Jogar de novo' : 'Tentar de novo'),
          nx ? h('button', { class: 'btn', onclick: () => MG.go('#/solo/' + nx.id) }, 'Próximo: ' + nx.name) : null,
          h('button', { class: 'btn ghost', onclick: () => MG.go('#/solo') }, 'Mapa'),
          h('button', { class: 'btn ghost', onclick: () => { (navigator.clipboard ? navigator.clipboard.writeText(share) : Promise.reject()).then(() => MG.toast('Resultado copiado!'), () => MG.toast(share, 4000)); } }, 'Copiar resultado')));
      S.body.replaceChildren(card);
      S.say(res.stars >= 2 ? 'Miau-ravilhoso!' : 'Quase lá! Tente de novo.', res.stars >= 2 ? 'happy' : 'think');
      if (res.stars >= 2) { sfx.win(); setTimeout(() => MG.confetti(res.stars === 3 ? 180 : 100), 250); } else sfx.lose();
      window.scrollTo(0, 0);
    };
    MG.mount(S.root, () => { S.clearKeys(); S.done = true; if (MG.cleanupMia) MG.cleanupMia(); });
    return S;
  }

  function play(id) {
    const stage = STAGES.find((s) => s.id === id);
    if (!stage) return map();
    const S = shell(stage, { lives: id === 'tf' ? 3 : id === 'boss' ? 3 : 0, streak: id === 'quiz' || id === 'boss' || id === 'tf' });
    RUN[id](S);
  }

  /* ================= 1. QUIZ RELÂMPAGO ================= */
  function runQuiz(S) {
    const used = new Set(), sel = [];
    [1, 1, 2, 2, 3, 3, 4, 4, 5, 5].forEach((lv) => {
      const c = shuffle(MG.Q.filter((x) => x.lv === lv && !used.has(x.id)))[0];
      if (c) { used.add(c.id); sel.push(c); }
    });
    const TOTAL = 20;
    let i = 0, correct = 0, locked = false, opts = [], timer = null, fifty = 1, plus = 1;
    const dots = h('div', { class: 'dots' }, sel.map(() => h('i')));

    function render() {
      const Q = sel[i], cat = MG.CATS[Q.cat];
      opts = shuffle([{ t: Q.a, ok: true }, ...Q.w.map((t) => ({ t, ok: false }))]);
      locked = false;
      const bar = h('i');
      const btns = opts.map((o, k) => h('button', { class: 'opt', onclick: () => answer(k) }, h('span', { class: 'ltr' }, 'ABCD'[k]), h('span', { class: 'ot' }, o.t)));
      const fb = h('div', { class: 'feedback', hidden: true });
      const b50 = fifty ? h('button', { class: 'btn ghost sm', onclick: () => { if (locked || !fifty) return; fifty = 0; b50.remove(); sfx.pop();
        shuffle(opts.map((o, k) => k).filter((k) => !opts[k].ok)).slice(0, 2).forEach((k) => { btns[k].classList.add('gone'); btns[k].disabled = true; }); } }, '50/50') : null;
      const bT = plus ? h('button', { class: 'btn ghost sm', onclick: () => { if (locked || !plus) return; plus = 0; bT.remove(); sfx.pop(); timer.add(10); } }, '+10 s') : null;
      S.body.replaceChildren(dots, h('div', { class: 'qcard' },
        h('div', { class: 'qmeta' },
          h('span', { class: 'chip', style: { '--c': cat.color } }, cat.icon + ' ' + cat.name),
          h('span', { class: 'qn' }, `Pergunta ${i + 1} de ${sel.length}`), h('span', { class: 'lvl' }, '★'.repeat(Q.lv))),
        h('h2', { class: 'q' }, Q.q), h('div', { class: 'tbar' }, bar), h('div', { class: 'opts' }, btns),
        h('div', { class: 'lifelines' }, b50, bT), fb));
      [...dots.children].forEach((d, k) => { d.className = k < i ? (d.dataset.r === '1' ? 'ok' : 'no') : k === i ? 'cur' : ''; });
      let lastSec = 99;
      timer = MG.timer(TOTAL, (l) => {
        bar.style.width = Math.min(100, (l / TOTAL) * 100) + '%'; bar.classList.toggle('low', l < 6);
        const sc = Math.ceil(l); if (l < 5.1 && sc !== lastSec && l > 0) { lastSec = sc; sfx.tick(); }
      }, () => answer(-1)).start();
      S.keys((e) => {
        const k = e.key.toLowerCase();
        if (!locked && '1234'.includes(k) && k) answer(+k - 1);
        else if (!locked && 'abcd'.includes(k) && k.length === 1) answer('abcd'.indexOf(k));
        else if (locked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(); }
      });
      render.fb = fb; render.btns = btns;
    }
    function answer(k) {
      if (locked) return; locked = true; timer.stop();
      const btns = render.btns, fb = render.fb, Q = sel[i];
      const ok = k >= 0 && opts[k].ok;
      btns.forEach((b, n) => { b.disabled = true; if (opts[n].ok) b.classList.add('right'); else if (n === k) b.classList.add('wrong'); });
      dots.children[i].dataset.r = ok ? '1' : '0';
      if (ok) {
        correct++; S.setStreak(S.streak + 1);
        S.add(100 + Math.round((timer.left() / TOTAL) * 60) + Math.min(S.streak - 1, 5) * 10, btns[k]);
        sfx.ok(); S.say(pick(MG.MIA.ok), 'happy');
      } else { S.setStreak(0); sfx.bad(); S.say(k < 0 ? 'O tempo acabou!' : pick(MG.MIA.bad), 'sad'); }
      fb.hidden = false;
      fb.className = 'feedback ' + (ok ? 'good' : 'bad');
      fb.replaceChildren(h('b', null, ok ? 'Correto!' : k < 0 ? 'Tempo esgotado.' : 'Não foi dessa vez.'), ' ', Q.why,
        h('div', null, h('button', { class: 'btn primary', onclick: next }, i === sel.length - 1 ? 'Ver resultado' : 'Próxima  ⏎')));
      fb.querySelector('button').focus({ preventScroll: true });
    }
    function next() {
      i++;
      if (i >= sel.length) {
        const stars = correct >= 9 ? 3 : correct >= 6 ? 2 : 1;
        S.finish({ stars, title: correct >= 9 ? 'Gênio dos cromossomos!' : correct >= 6 ? 'Muito bem!' : 'Bom começo!', msg: `Você acertou ${correct} de ${sel.length} perguntas.`, lines: ['Dica: tente de novo para bater seu recorde.'] });
      } else render();
    }
    render();
  }

  /* ================= 2. MITO OU VERDADE ================= */
  function runTF(S) {
    const cards = shuffle(MG.TF).slice(0, 12);
    let i = 0, correct = 0, busy = false;
    const arena = h('div', { class: 'tf-arena' });
    const hint = h('p', { class: 'tf-hint' }, 'Arraste a carta (ou use ← →): esquerda é MITO, direita é VERDADE.');
    const why = h('div', { class: 'feedback', hidden: true });
    const btns = h('div', { class: 'tf-btns' },
      h('button', { class: 'btn bad-b', onclick: () => decide(false) }, '← Mito'),
      h('button', { class: 'btn good-b', onclick: () => decide(true) }, 'Verdade →'));
    S.body.replaceChildren(h('div', { class: 'tf-wrap' }, arena, hint, btns, why));
    let card = null, timer = null;

    function show() {
      if (i >= cards.length || S.lives <= 0) return end();
      busy = false; why.hidden = true;
      const c = cards[i];
      card = h('div', { class: 'tf-card' },
        h('div', { class: 'tf-n' }, `Carta ${i + 1} de ${cards.length}`),
        h('p', { class: 'tf-t' }, c.t), h('div', { class: 'tf-bar' }, h('i')),
        h('div', { class: 'stamp mito' }, 'MITO'), h('div', { class: 'stamp ver' }, 'VERDADE'));
      arena.replaceChildren(card);
      const bar = card.querySelector('.tf-bar i');
      timer = MG.timer(12, (l) => { bar.style.width = (l / 12) * 100 + '%'; }, () => decide(null)).start();
      let sx = 0, dx = 0, drag = false;
      card.addEventListener('pointerdown', (e) => { if (busy) return; drag = true; sx = e.clientX; card.setPointerCapture(e.pointerId); card.classList.add('drag'); });
      card.addEventListener('pointermove', (e) => {
        if (!drag) return; dx = e.clientX - sx;
        card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
        card.style.setProperty('--m', Math.min(1, Math.max(0, -dx / 110)));
        card.style.setProperty('--v', Math.min(1, Math.max(0, dx / 110)));
      });
      const up = () => {
        if (!drag) return; drag = false; card.classList.remove('drag');
        if (Math.abs(dx) > 110) decide(dx > 0);
        else { card.style.transform = ''; card.style.setProperty('--m', 0); card.style.setProperty('--v', 0); }
        dx = 0;
      };
      card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
      S.keys((e) => {
        if (e.key === 'ArrowLeft') decide(false); else if (e.key === 'ArrowRight') decide(true);
        else if (busy && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(); }
      });
    }
    function decide(v) {
      if (busy) return; busy = true; timer.stop();
      const c = cards[i], ok = v === c.a;
      card.classList.add('out'); card.style.transform = `translateX(${v === false ? -140 : v === true ? 140 : 0}%) rotate(${v === false ? -18 : v === true ? 18 : 0}deg)`;
      card.classList.add(ok ? 'is-ok' : 'is-bad');
      if (ok) { correct++; S.setStreak(S.streak + 1); S.add(100 + Math.min(S.streak - 1, 5) * 15, card); sfx.ok(); S.say(pick(MG.MIA.ok), 'happy'); }
      else { S.setStreak(0); S.setLives(S.lives - 1); sfx.bad(); S.say(v === null ? 'Tempo esgotado!' : pick(MG.MIA.bad), 'sad'); }
      why.hidden = false; why.className = 'feedback ' + (ok ? 'good' : 'bad');
      why.replaceChildren(h('b', null, (c.a ? 'VERDADE. ' : 'MITO. ')), c.why, h('div', null, h('button', { class: 'btn primary', onclick: go }, 'Próxima  ⏎')));
      why.querySelector('button').focus({ preventScroll: true });
    }
    function go() { i++; show(); }
    function end() {
      const stars = S.lives <= 0 ? 1 : correct >= 10 ? 3 : correct >= 7 ? 2 : 1;
      S.finish({ stars, title: S.lives <= 0 ? 'Acabaram os corações…' : 'Fim das cartas!', msg: `Você acertou ${correct} de ${cards.length}.`, lines: ['Leia a explicação de cada carta: ela vale ouro no questionário.'] });
    }
    show();
  }

  /* ================= 3. CARIÓTIPO EXPRESS ================= */
  function pickSet(n) {
    for (const gap of [9, 6, 3]) {
      for (let t = 0; t < 300; t++) {
        const s = shuffle([...Array(22).keys()].map((x) => x + 1)).slice(0, n);
        const l = s.map((k) => MG.LEN[k]).sort((a, b) => a - b);
        let ok = true; for (let q = 1; q < l.length; q++) if (l[q] - l[q - 1] < gap) ok = false;
        if (ok) return s;
      }
    }
    return shuffle([...Array(22).keys()].map((x) => x + 1)).slice(0, n);
  }
  function runSort(S) {
    const sizes = [5, 6, 8]; let round = 0, mistakes = 0;
    function start() {
      const n = sizes[round], set = pickSet(n), expected = [...set].sort((a, b) => MG.LEN[b] - MG.LEN[a]);
      let sel = null, placed = 0; const wrongOf = {};
      const slots = expected.map((k, idx) => h('div', { class: 'slot', 'data-i': idx }, h('span', { class: 'slot-n' }, idx + 1), h('div', { class: 'slot-in' })));
      const items = shuffle(set).map((k) => h('button', { class: 'pair', draggable: 'true', 'data-k': k, 'aria-label': 'Par de cromossomos', html: MG.pairSVG(k) }));
      const tray = h('div', { class: 'tray' }, items);
      const clock = h('span', { class: 'clock' }, '45');
      const timer = MG.timer(45, (l) => { clock.textContent = Math.ceil(l); }, () => timeUp());
      S.body.replaceChildren(h('div', { class: 'sort' },
        h('div', { class: 'sort-top' }, h('h2', null, `Rodada ${round + 1} de ${sizes.length}`), h('span', { class: 'tm' }, '⏱ ', clock, ' s')),
        h('p', { class: 'sub' }, 'Do MAIOR (1) para o MENOR: toque em um par e depois no espaço certo, ou arraste.'),
        h('div', { class: 'slots' }, slots), h('p', { class: 'sub sm' }, 'Pares embaralhados'), tray));
      items.forEach((el) => {
        el.addEventListener('click', () => { if (el.disabled) return; items.forEach((x) => x.classList.remove('sel')); sel = +el.dataset.k; el.classList.add('sel'); sfx.flip(); });
        el.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', el.dataset.k); sel = +el.dataset.k; });
      });
      slots.forEach((sl, idx) => {
        sl.addEventListener('click', () => { if (sel != null) place(idx, sel); });
        sl.addEventListener('dragover', (e) => { e.preventDefault(); sl.classList.add('over'); });
        sl.addEventListener('dragleave', () => sl.classList.remove('over'));
        sl.addEventListener('drop', (e) => { e.preventDefault(); sl.classList.remove('over'); place(idx, +e.dataTransfer.getData('text/plain')); });
      });
      function fill(idx, k) {
        const sl = slots[idx]; sl.classList.add('ok'); sl.querySelector('.slot-in').innerHTML = MG.pairSVG(k);
        sl.append(h('span', { class: 'slot-k' }, 'cromossomo ' + k));
        const el = items.find((x) => +x.dataset.k === k); el.disabled = true; el.classList.add('used'); el.classList.remove('sel');
      }
      function place(idx, k) {
        if (slots[idx].classList.contains('ok') || isNaN(k)) return;
        const el = items.find((x) => +x.dataset.k === k); if (!el || el.disabled) return;
        if (expected[idx] === k) {
          fill(idx, k); sel = null; placed++; sfx.pop();
          S.add(Math.max(30, 100 - 25 * (wrongOf[k] || 0)), slots[idx]);
          S.slotsLeft = n - placed;
          if (placed === n) endRound();
        } else {
          mistakes++; wrongOf[k] = (wrongOf[k] || 0) + 1; sfx.bad();
          slots[idx].classList.add('shake'); el.classList.add('shake');
          setTimeout(() => { slots[idx].classList.remove('shake'); el.classList.remove('shake'); }, 500);
          S.say(MG.LEN[k] > MG.LEN[expected[idx]] ? 'Esse é maior! Vai mais para a esquerda.' : 'Esse é menor! Vai mais para a direita.', 'think');
          if (wrongOf[k] >= 2) slots[expected.indexOf(k)].classList.add('hint');
        }
      }
      function timeUp() {
        sfx.bad(); S.say('O tempo acabou! Olhe como fica.', 'sad');
        expected.forEach((k, idx) => { if (!slots[idx].classList.contains('ok')) { mistakes += 2; fill(idx, k); } });
        setTimeout(endRound, 1400);
      }
      function endRound() {
        const bonus = Math.round(timer.left() * 3); timer.stop();
        if (bonus > 0) S.add(bonus, clock);
        S.say(placed === n ? 'Cariótipo montado!' : 'Vamos para a próxima.', placed === n ? 'happy' : 'idle'); sfx.win();
        setTimeout(() => {
          round++;
          if (round >= sizes.length) S.finish({ stars: mistakes <= 2 ? 3 : mistakes <= 6 ? 2 : 1, title: 'Cariótipo completo!', msg: `Você errou ${mistakes} ${mistakes === 1 ? 'vez' : 'vezes'}.`, lines: ['Lembre: no cariótipo, os pares vão do maior para o menor, e os sexuais ficam no fim.'] });
          else start();
        }, 1300);
      }
      timer.start();
    }
    start();
  }

  /* ================= 4. DETETIVE DE CARIÓTIPO ================= */
  function runSpot(S) {
    const R = [{ n: 8, f: 0.85, c: 5 }, { n: 8, f: 0.6, c: 5 }, { n: 12, f: 0.5, c: 6 }, { n: 12, f: 0.35, c: 6 }, { n: 22, f: 0.3, c: 12 }];
    let r = 0, goodA = 0, goodB = 0;
    function start() {
      const cfg = R[r], sex = pick(['XX', 'XY']), side = MG.ri(0, 1);
      const pairs = [...Array(cfg.n).keys()].map((x) => x + 1);
      let attempts = 0, phase = 'A', hinted = false;
      const wrap = h('div', { class: 'karyo-wrap' });
      const info = h('p', { class: 'spot-info' }, 'Um dos pares tem um cromossomo que perdeu a ponta do braço curto. Clique nele!');
      const lower = h('div', { class: 'spot-lower' });
      const clock = h('span', { class: 'clock' }, '30');
      const timer = MG.timer(30, (l) => { clock.textContent = Math.ceil(l); }, () => { if (phase === 'A') reveal(false); });
      const hintBtn = h('button', { class: 'btn ghost sm', onclick: () => {
        if (phase !== 'A' || hinted) return; hinted = true; hintBtn.disabled = true; S.add(-40, hintBtn); sfx.pop();
        shuffle(MG.$$('.chr', wrap).filter((g) => g.dataset.k !== '5')).slice(0, Math.floor(cfg.n * 1.2)).forEach((g) => g.classList.add('dim'));
      } }, 'Dica (−40)');
      S.body.replaceChildren(h('div', { class: 'spot' },
        h('div', { class: 'sort-top' }, h('h2', null, `Caso ${r + 1} de ${R.length}`), h('span', { class: 'tm' }, '⏱ ', clock, ' s'), hintBtn),
        info, wrap, lower));
      function draw(ghost) {
        wrap.innerHTML = MG.karyo({ pairs, sex, del: { k: 5, side, frac: cfg.f }, cols: cfg.c, labels: false, scale: cfg.n > 12 ? 1.05 : 1.45, ghost, hl: ghost ? 5 : null });
        if (phase === 'A') MG.$$('.chr', wrap).forEach((g) => g.addEventListener('click', () => click(g)));
      }
      function click(g) {
        if (phase !== 'A') return;
        if (g.dataset.k === '5') { S.add(100 + Math.round(timer.left() * 2), g); sfx.ok(); goodA++; reveal(true); }
        else { attempts++; g.classList.add('nope'); sfx.bad(); S.say('Esse não! Compare o tamanho dos dois do par.', 'think'); if (attempts >= 3) reveal(false); }
      }
      function reveal(found) {
        timer.stop(); phase = 'B'; hintBtn.disabled = true; draw(true);
        info.textContent = found ? 'Achou! É o par 5: o braço curto está mais curto. Agora, qual é o cariótipo?' : 'Era o par 5! Olhe a parte tracejada: é o pedaço que falta. Qual é o cariótipo?';
        const right = `46,${sex},del(5p)`, other = sex === 'XX' ? 'XY' : 'XX';
        const opts = shuffle([right, `47,${sex},+5`, `46,${sex},del(5q)`, `46,${other},del(5p)`]);
        lower.replaceChildren(h('p', { class: 'sub' }, 'Escolha o cariótipo certo:'), h('div', { class: 'opts two' }, opts.map((o) =>
          h('button', { class: 'opt', onclick: (ev) => pickB(o, right, ev.currentTarget) }, h('span', { class: 'ot mono' }, o)))));
      }
      function pickB(o, right, btn) {
        if (phase !== 'B') return; phase = 'C';
        MG.$$('.opt', lower).forEach((b) => { b.disabled = true; if (b.textContent === right) b.classList.add('right'); });
        if (o === right) { goodB++; S.add(100, btn); sfx.ok(); S.say(pick(MG.MIA.ok), 'happy'); } else { btn.classList.add('wrong'); sfx.bad(); S.say('O certo é ' + right + '.', 'sad'); }
        lower.append(h('div', { class: 'feedback ' + (o === right ? 'good' : 'bad') },
          h('b', null, right), ' = 46 cromossomos, sexo ', sex === 'XY' ? 'masculino (XY: repare no pequeno Y)' : 'feminino (XX)', ', deleção (del) no braço curto (p) do cromossomo 5.',
          h('div', null, h('button', { class: 'btn primary', onclick: nextR }, r === R.length - 1 ? 'Ver resultado' : 'Próximo caso'))));
      }
      function nextR() {
        r++;
        if (r >= R.length) { const sc = goodA + goodB; S.finish({ stars: sc >= 9 ? 3 : sc >= 6 ? 2 : 1, title: 'Caso encerrado!', msg: `Você achou ${goodA} de ${R.length} alterações e acertou ${goodB} cariótipos.`, lines: ['Truque: compare o tamanho dos dois cromossomos de cada par. Se um tem o braço curto menor, é deleção.'] }); }
        else start();
      }
      draw(false); timer.start();
    }
    start();
  }

  /* ================= 5. ORDEM CERTA ================= */
  function runOrder(S) {
    const seqs = shuffle(MG.SEQ).slice(0, 2); let si = 0, mistakes = 0;
    function start() {
      const sq = seqs[si]; let nextI = 0, wrongRun = 0;
      const slots = sq.steps.map((_, i) => h('li', { class: 'oslot' }, h('b', null, i + 1), h('span', null)));
      const tiles = shuffle(sq.steps.map((t, i) => ({ t, i }))).map((o) => h('button', { class: 'otile', 'data-i': o.i, onclick: (e) => tap(o, e.currentTarget) }, o.t));
      S.body.replaceChildren(h('div', { class: 'order' },
        h('div', { class: 'sort-top' }, h('h2', null, `${si + 1}/${seqs.length} · ${sq.title}`)),
        h('p', { class: 'sub' }, 'Toque nas etapas na ordem correta, da primeira para a última.'),
        h('ol', { class: 'oslots' }, slots), h('div', { class: 'otiles' }, tiles)));
      function tap(o, el) {
        if (o.i === nextI) {
          el.disabled = true; el.classList.add('used'); slots[nextI].classList.add('ok'); slots[nextI].querySelector('span').textContent = o.t;
          S.add(Math.max(20, 60 - wrongRun * 20), slots[nextI]); sfx.pop(); nextI++; wrongRun = 0;
          if (nextI === sq.steps.length) {
            sfx.ok(); S.say('Sequência perfeita!', 'happy');
            setTimeout(() => { si++; if (si >= seqs.length) S.finish({ stars: mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1, title: 'Tudo em ordem!', msg: `Você errou ${mistakes} ${mistakes === 1 ? 'vez' : 'vezes'}.`, lines: ['Saber a sequência ajuda a explicar COMO a síndrome acontece.'] }); else start(); }, 1100);
          }
        } else {
          mistakes++; wrongRun++; sfx.bad(); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500);
          S.say('Ainda não é essa. Pense no que vem antes.', 'think');
          if (wrongRun >= 2) tiles.find((t) => +t.dataset.i === nextI).classList.add('hint');
        }
      }
    }
    start();
  }

  /* ================= 6. MEMÓRIA GENÉTICA ================= */
  function runMemory(S) {
    const pairs = shuffle(MG.MEM).slice(0, 8);
    const deck = shuffle(pairs.flatMap((p, i) => [{ pid: i, t: p[0], term: true }, { pid: i, t: p[1], term: false }]));
    let first = null, lock = false, moves = 0, found = 0, secs = 0;
    const info = h('div', { class: 'mem-info' }, 'Vire duas cartas: um termo e o significado dele.');
    const stat = h('div', { class: 'mem-stat' });
    const upd = () => { stat.textContent = `Jogadas: ${moves}   ·   Pares: ${found}/8   ·   ${secs}s`; };
    const cardsEl = deck.map((c, idx) => {
      const el = h('button', { class: 'mcard', 'aria-label': 'Carta virada para baixo' },
        h('span', { class: 'mf front' }, '🐾'), h('span', { class: 'mf back' + (c.term ? ' term' : '') }, c.t));
      el.addEventListener('click', () => flip(idx, el)); return el;
    });
    S.body.replaceChildren(h('div', { class: 'memory' }, stat, h('div', { class: 'mgrid' }, cardsEl), info));
    MG.timer(9999, (l) => { const s = Math.round(9999 - l); if (s !== secs) { secs = s; upd(); } }).start();
    upd();
    function flip(idx, el) {
      if (lock || el.classList.contains('flipped') || el.classList.contains('done')) return;
      el.classList.add('flipped'); sfx.flip();
      if (!first) { first = { idx, el }; return; }
      moves++; upd(); lock = true;
      const a = deck[first.idx], b = deck[idx];
      if (a.pid === b.pid) {
        found++; first.el.classList.add('done'); el.classList.add('done'); sfx.ok();
        S.add(100, el); S.setStreak(S.streak + 1);
        info.innerHTML = ''; info.append(h('b', null, pairs[a.pid][0]), ' = ', pairs[a.pid][1]);
        S.say(pick(MG.MIA.ok), 'happy'); first = null; lock = false; upd();
        if (found === 8) setTimeout(() => {
          const bonus = Math.max(0, 300 - moves * 10 - secs * 2); if (bonus) S.add(bonus);
          S.finish({ stars: moves <= 14 ? 3 : moves <= 20 ? 2 : 1, title: 'Memória de elefante… ou de gato!', msg: `Você terminou em ${moves} jogadas e ${secs} segundos.`, lines: ['Esses termos aparecem na parte de características e diagnóstico.'] });
        }, 900);
      } else {
        S.setStreak(0); sfx.bad();
        setTimeout(() => { first.el.classList.remove('flipped'); el.classList.remove('flipped'); first = null; lock = false; }, 900);
      }
    }
  }

  /* ================= 7. NOMENCLATURA ================= */
  function runNome(S) {
    const must = MG.NOMEN.filter((n) => n.star), rest = MG.NOMEN.filter((n) => !n.star);
    const list = shuffle([...must, ...shuffle(rest).slice(0, 3)]); let i = 0, mistakes = 0;
    function start() {
      const sc = list[i]; let built = [], wrong = 0;
      const out = h('div', { class: 'built', 'aria-live': 'polite' });
      const draw = () => { out.replaceChildren(...(built.length ? built.map((t) => h('span', { class: 'tk' }, t)) : [h('em', null, 'toque nas peças…')])); };
      const toks = MG.NOMEN_TOKENS.map((t) => h('button', { class: 'tok', onclick: () => { built.push(t); sfx.pop(); draw(); } }, t));
      const msg = h('p', { class: 'sub' }, 'Monte o código do cariótipo.');
      S.body.replaceChildren(h('div', { class: 'nome' },
        h('div', { class: 'sort-top' }, h('h2', null, `Caso ${i + 1} de ${list.length}`)),
        h('div', { class: 'case' }, sc.t), out, h('div', { class: 'toks' }, toks),
        h('div', { class: 'nome-act' },
          h('button', { class: 'btn ghost', onclick: () => { built.pop(); draw(); } }, '⌫ Apagar'),
          h('button', { class: 'btn ghost', onclick: () => { built = []; draw(); } }, 'Limpar'),
          h('button', { class: 'btn primary', onclick: check }, 'Conferir')), msg,
        h('details', { class: 'how' }, h('summary', null, 'Como ler a nomenclatura?'), h('p', null, '46 = nº de cromossomos · XX/XY = sexo · del = deleção · 5p = braço curto do cromossomo 5 · +21 = um cromossomo 21 a mais.'))));
      draw();
      function check() {
        if (!built.length) return;
        if (built.join('') === sc.a) {
          S.add(Math.max(60, 200 - wrong * 50), out); sfx.ok(); S.say(pick(MG.MIA.ok), 'happy'); out.classList.add('okk');
          MG.$$('.tok,.nome-act button', S.body).forEach((b) => (b.disabled = true));
          msg.textContent = `Isso! ${sc.a}`;
          setTimeout(() => { i++; if (i >= list.length) S.finish({ stars: mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1, title: 'Fluente em cariótipos!', msg: `Você errou ${mistakes} ${mistakes === 1 ? 'vez' : 'vezes'}.`, lines: ['Memorize: menina 46,XX,del(5p) · menino 46,XY,del(5p).'] }); else start(); }, 1100);
        } else {
          wrong++; mistakes++; sfx.bad(); out.classList.add('shake'); setTimeout(() => out.classList.remove('shake'), 500);
          msg.textContent = wrong >= 2 ? `Dica: começa com “${sc.a.slice(0, 5)}…”` : 'Quase! Confira cada parte: total, sexo, alteração.'; S.say('Tente de novo!', 'think');
        }
      }
    }
    start();
  }

  /* ================= 8. CHEFÃO ================= */
  function runBoss(S) {
    const hard = shuffle(MG.Q.filter((q) => q.lv >= 4)), mid = shuffle(MG.Q.filter((q) => q.lv === 3));
    const pool = hard.slice(0, 12).concat(mid.slice(0, 3));
    let i = 0, hp = 100, hits = 0, locked = false, opts = [], timer = null;
    const TOTAL = 18;
    const hpBar = h('i'), boss = h('div', { class: 'boss-img', html: MG.miaSVG('idle', true) }), speech = h('div', { class: 'boss-say' }, 'Miau-ha-ha! Ninguém passa por mim!');
    function render() {
      if (i >= pool.length) return end(false);
      const Q = pool[i]; locked = false;
      opts = shuffle([{ t: Q.a, ok: true }, ...Q.w.map((t) => ({ t, ok: false }))]);
      const bar = h('i');
      const btns = opts.map((o, k) => h('button', { class: 'opt', onclick: () => answer(k) }, h('span', { class: 'ltr' }, 'ABCD'[k]), h('span', { class: 'ot' }, o.t)));
      const fb = h('div', { class: 'feedback', hidden: true });
      S.body.replaceChildren(h('div', { class: 'boss' },
        h('div', { class: 'boss-top' }, boss, h('div', { class: 'boss-col' }, speech, h('div', { class: 'hp' }, h('span', null, 'Dr. Gato'), h('div', { class: 'hp-bar' }, hpBar)))),
        h('div', { class: 'qcard' }, h('h2', { class: 'q' }, Q.q), h('div', { class: 'tbar' }, bar), h('div', { class: 'opts' }, btns), fb)));
      hpBar.style.width = hp + '%';
      let lastSec = 99;
      timer = MG.timer(TOTAL, (l) => { bar.style.width = (l / TOTAL) * 100 + '%'; bar.classList.toggle('low', l < 6); const sc = Math.ceil(l); if (l < 5.1 && sc !== lastSec && l > 0) { lastSec = sc; sfx.tick(); } }, () => answer(-1)).start();
      render.btns = btns; render.fb = fb;
      S.keys((e) => {
        const k = e.key.toLowerCase();
        if (!locked && '1234'.includes(k) && k) answer(+k - 1);
        else if (!locked && 'abcd'.includes(k) && k.length === 1) answer('abcd'.indexOf(k));
        else if (locked && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); nextQ(); }
      });
    }
    function answer(k) {
      if (locked) return; locked = true; timer.stop();
      const btns = render.btns, fb = render.fb, Q = pool[i], ok = k >= 0 && opts[k].ok;
      btns.forEach((b, n) => { b.disabled = true; if (opts[n].ok) b.classList.add('right'); else if (n === k) b.classList.add('wrong'); });
      if (ok) {
        hits++; hp = Math.max(0, hp - 20); hpBar.style.width = hp + '%'; S.setStreak(S.streak + 1);
        S.add(150 + Math.round((timer.left() / TOTAL) * 80), btns[k]); sfx.ok();
        boss.classList.remove('laugh'); boss.classList.add('hit'); setTimeout(() => boss.classList.remove('hit'), 600);
        speech.textContent = pick(['Aargh! Acertou!', 'Ai, isso doeu!', 'Miau-ito bom…', 'Não pode ser!']); S.say(pick(MG.MIA.ok), 'happy');
      } else {
        S.setStreak(0); S.setLives(S.lives - 1); sfx.bad(); hp = Math.min(100, hp + 8); hpBar.style.width = hp + '%';
        boss.classList.add('laugh'); setTimeout(() => boss.classList.remove('laugh'), 900);
        speech.textContent = pick(['Miau-ha-ha! Errou!', 'Facinho demais!', 'Volte para a escola!']); S.say(k < 0 ? 'O tempo acabou!' : 'Ai! Perdemos um coração.', 'sad');
      }
      fb.hidden = false; fb.className = 'feedback ' + (ok ? 'good' : 'bad');
      const last = hp <= 0 || S.lives <= 0;
      fb.replaceChildren(h('b', null, ok ? 'Golpe certeiro!' : 'Ele se defendeu.'), ' ', Q.why, h('div', null, h('button', { class: 'btn primary', onclick: nextQ }, last ? 'Continuar' : 'Próxima  ⏎')));
      fb.querySelector('button').focus({ preventScroll: true });
    }
    function nextQ() { if (hp <= 0) return end(true); if (S.lives <= 0) return end(false); i++; render(); }
    function end(win) {
      const stars = !win ? 1 : S.lives >= 3 ? 3 : S.lives === 2 ? 2 : 1;
      if (win) { boss.innerHTML = MG.miaSVG('sad', true); }
      S.finish({ stars: win ? stars : 1, title: win ? 'Dr. Gato foi derrotado!' : 'O Dr. Gato venceu desta vez…', msg: win ? `Você terminou com ${S.lives} ${S.lives === 1 ? 'coração' : 'corações'}.` : 'Revise os desafios anteriores e volte para a revanche.', lines: [`Acertos no chefão: ${hits}`] });
      if (win) { S.root.querySelector('.res-stars') && S.root.querySelector('.res-stars').after(h('p', { class: 'cert' }, '🎓 Diploma: Geneticista da Clínica do Miado do Gato')); }
    }
    render();
  }

  MG.solo = { map, play, STAGES, totalStars, rankOf };
})();
