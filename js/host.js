/* Miado do Gato · MODO APRESENTADOR (para a TV da sala) */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h, shuffle, pick, sfx } = MG;
  const COLORS = ['#F5B73B', '#7FD6C8', '#F08FA8', '#7FB5F5', '#B79CFF'];
  const H = { teams: [], used: new Set(), penalty: true, tok: 0, board: null, kh: null, screen: 'setup', root: null, top: null, main: null, bar: null };

  const btn = (label, fn, cls = '') => h('button', { class: 'btn ' + cls, onclick: fn }, label);
  const chip = (t, c) => h('span', { class: 'chip', style: c ? { '--c': c } : null }, t);
  const $ = (s, r) => (r || H.root).querySelector(s);

  /* ---------- entrada ---------- */
  function open() {
    const saved = MG.store.get('host', null);
    H.root = h('section', { class: 'screen host' });
    MG.mount(H.root, () => { document.body.classList.remove('host-mode'); document.documentElement.classList.remove('host'); H.kh = null; });
    document.body.classList.add('host-mode'); document.documentElement.classList.add('host');
    MG.keys.push(onKey);
    setup(saved);
  }

  function onKey(e) {
    const k = e.key;
    if (k === 'f' || k === 'F') return fullscreen();
    if (k === 'm' || k === 'M') return toggleMute();
    if (k === 'h' || k === 'H' || k === '?') return help();
    if (k === 'Escape') { if (H.screen !== 'setup' && H.screen !== 'menu') menu(); else if (H.screen === 'menu') MG.go('#/'); return; }
    if (H.kh) H.kh(e);
  }
  function fullscreen() {
    try { const d = document; if (!d.fullscreenElement) { const p = d.documentElement.requestFullscreen && d.documentElement.requestFullscreen(); p && p.catch && p.catch(() => {}); } else d.exitFullscreen(); } catch (e) { /* noop */ }
  }
  function toggleMute() { MG.setMuted(!MG.muted); renderTop(); MG.toast(MG.muted ? 'Som desligado' : 'Som ligado', 1200); }
  function help() {
    MG.modal('Atalhos do apresentador', h('div', { class: 'help' },
      h('p', null, h('kbd', null, '1'), '–', h('kbd', null, '5'), ' equipe aperta o buzzer / escolhe a atividade'),
      h('p', null, h('kbd', null, 'A'), h('kbd', null, 'B'), h('kbd', null, 'C'), h('kbd', null, 'D'), ' marca a resposta da equipe que apertou'),
      h('p', null, h('kbd', null, 'Espaço'), ' revela a resposta · ', h('kbd', null, 'Enter'), ' continua'),
      h('p', null, h('kbd', null, 'Esc'), ' volta ao menu · ', h('kbd', null, 'F'), ' tela cheia · ', h('kbd', null, 'M'), ' som'),
      h('p', null, 'Clique em ', h('b', null, '+'), ' / ', h('b', null, '−'), ' no placar para ajustar pontos à mão.')));
  }
  const setBar = (t) => { if (H.bar) H.bar.textContent = t; };

  /* ---------- configuração das equipes ---------- */
  function setup(saved) {
    let n = saved ? saved.teams.length : 3;
    const names = saved ? saved.teams.map((t) => t.name) : [];
    const box = h('div', { class: 'host-setup' });
    H.root.replaceChildren(box);
    H.screen = 'setup'; H.kh = null;
    const pen = h('input', { type: 'checkbox', id: 'pen' }); pen.checked = saved ? saved.penalty !== false : true;
    function render() {
      box.replaceChildren(
        h('div', { class: 'setup-head' }, h('div', { class: 'mia-lg', html: MG.miaSVG('happy') }), h('div', null, h('h1', null, 'Modo Apresentador'), h('p', null, 'Abra esta tela na TV da sala. A turma joga em equipes e você comanda tudo com o teclado ou o mouse.'))),
        h('div', { class: 'setup-card' },
          h('h3', null, 'Quantas equipes?'),
          h('div', { class: 'count' }, [2, 3, 4, 5].map((c) => h('button', { class: 'btn' + (c === n ? ' primary' : ' ghost'), onclick: () => { n = c; render(); } }, c))),
          h('h3', null, 'Nomes das equipes'),
          h('div', { class: 'tnames' }, Array.from({ length: n }, (_, i) => h('label', { class: 'tname', style: { '--c': COLORS[i] } },
            h('kbd', null, i + 1), h('input', { type: 'text', maxlength: 18, value: names[i] || 'Equipe ' + (i + 1), 'aria-label': 'Nome da equipe ' + (i + 1), oninput: (e) => { names[i] = e.target.value; } })))),
          h('label', { class: 'chk' }, pen, ' Descontar pontos quando a equipe erra no buzzer'),
          h('div', { class: 'setup-act' },
            btn('Começar!', () => begin(false), 'primary lg'),
            saved && saved.teams.some((t) => t.score > 0) ? btn('Continuar com os pontos de antes', () => begin(true), 'lg') : null,
            btn('← Voltar', () => MG.go('#/'), 'ghost'))));
    }
    function begin(keep) {
      H.penalty = pen.checked;
      H.teams = Array.from({ length: n }, (_, i) => ({ name: (names[i] || 'Equipe ' + (i + 1)).trim() || 'Equipe ' + (i + 1), color: COLORS[i], score: keep && saved && saved.teams[i] ? saved.teams[i].score : 0 }));
      H.board = null; H.used = new Set(); save();
      H.top = h('header', { class: 'host-top' }); H.main = h('main', { class: 'host-main' }); H.bar = h('footer', { class: 'host-bar' });
      H.root.replaceChildren(H.top, H.main, H.bar);
      renderTop(); menu();
    }
    render();
  }
  const save = () => MG.store.set('host', { teams: H.teams, penalty: H.penalty });

  /* ---------- placar ---------- */
  function renderTop() {
    H.top.replaceChildren(
      h('div', { class: 'brand', onclick: () => menu() }, '🐱 Miado do Gato ', h('small', null, 'Modo Apresentador')),
      h('div', { class: 'teams' }, H.teams.map((t, i) => h('div', { class: 'team', 'data-i': i, style: { '--c': t.color } },
        h('span', { class: 'tk' }, i + 1), h('span', { class: 'tn' }, t.name), h('b', { class: 'ts' }, t.score),
        h('span', { class: 'adj' }, h('button', { title: '−100', 'aria-label': 'Tirar 100 pontos', onclick: () => award(i, -100) }, '−'), h('button', { title: '+100', 'aria-label': 'Dar 100 pontos', onclick: () => award(i, 100) }, '+'))))),
      h('div', { class: 'tools' },
        h('button', { class: 'tbtn', title: 'Tela cheia (F)', onclick: fullscreen }, '⛶'),
        h('button', { class: 'tbtn', title: 'Som (M)', onclick: toggleMute }, MG.muted ? '🔇' : '🔊'),
        h('button', { class: 'tbtn', title: 'Atalhos (H)', onclick: help }, '?'),
        h('button', { class: 'tbtn', title: 'Menu (Esc)', onclick: () => menu() }, '☰')));
  }
  function award(i, pts) {
    const t = H.teams[i]; const from = t.score; t.score = Math.max(0, t.score + pts);
    const el = $(`.team[data-i="${i}"] .ts`); if (el) MG.countTo(el, from, t.score, 500);
    const chipEl = $(`.team[data-i="${i}"]`); MG.float((pts >= 0 ? '+' : '−') + Math.abs(pts), chipEl, 'big ' + (pts < 0 ? 'neg' : ''));
    if (chipEl) { chipEl.classList.remove('pulse'); void chipEl.offsetWidth; chipEl.classList.add('pulse'); }
    save();
  }

  /* ---------- perguntas ---------- */
  function takeQ(cat, lv) {
    let pool = MG.Q.filter((q) => (cat == null || q.cat === cat) && (lv == null || q.lv === lv));
    let fresh = pool.filter((q) => !H.used.has(q.id)); if (!fresh.length) { pool.forEach((q) => H.used.delete(q.id)); fresh = pool; }
    const q = pick(fresh); H.used.add(q.id); return q;
  }

  function ask(q, value, o = {}) {
    return new Promise((resolve) => {
      const cat = MG.CATS[q.cat];
      const opts = shuffle([{ t: q.a, ok: true }, ...q.w.map((t) => ({ t, ok: false }))]);
      let state = 'open', buzzed = null, at = null; const out = new Set();
      const QT = o.time || 20;
      const bar = h('i'); const status = h('div', { class: 'hq-status' }, 'Equipes: apertem o botão da sua equipe para responder!');
      const optEls = opts.map((op, k) => h('button', { class: 'hq-opt c' + k, onclick: () => choose(k) }, h('b', null, 'ABCD'[k]), h('span', null, op.t)));
      const buzzers = h('div', { class: 'buzzers' }, H.teams.map((t, i) => h('button', { class: 'buzz', style: { '--c': t.color }, onclick: () => buzz(i) }, h('kbd', null, i + 1), t.name)));
      const explain = h('div', { class: 'hq-explain', hidden: true });
      const nextB = btn('Continuar  ⏎', () => finish(), 'primary hidden');
      const revealB = btn('Revelar (Espaço)', () => reveal('Resposta revelada.'), 'ghost');
      H.main.replaceChildren(h('div', { class: 'hq' },
        h('div', { class: 'hq-head' }, chip(cat.icon + ' ' + cat.name, cat.color), chip('Vale ' + value), o.double ? h('span', { class: 'chip dbl' }, '✨ DUPLO!') : null, h('span', { class: 'lvl' }, '★'.repeat(q.lv))),
        h('h2', { class: 'hq-q' }, q.q), h('div', { class: 'tbar big' }, bar), h('div', { class: 'hq-opts' }, optEls), status, buzzers, explain,
        h('div', { class: 'hq-actions' }, revealB, nextB)));
      setBar('1–5 buzzer · A–D resposta da equipe · Espaço revela · Enter continua · Esc menu');
      let lastSec = 99;
      const qt = MG.timer(QT, (l) => { bar.style.width = (l / QT) * 100 + '%'; bar.classList.toggle('low', l < 6); const sc = Math.ceil(l); if (l < 5.1 && sc !== lastSec && l > 0 && state === 'open') { lastSec = sc; sfx.tick(); } }, () => { if (state === 'open') reveal('Tempo esgotado!'); }).start();
      sfx.pop();

      function buzz(i) {
        if (state !== 'open' || out.has(i) || !H.teams[i]) return;
        state = 'answer'; buzzed = i; qt.pause(); sfx.buzz();
        [...buzzers.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.disabled = k !== i; });
        const t = H.teams[i];
        const left = h('b', null, '12'); status.replaceChildren(h('span', { style: { color: t.color } }, t.name), ' na vez! Qual é a resposta? (A, B, C ou D)  ·  ', left, ' s');
        at = MG.timer(12, (l) => { left.textContent = Math.ceil(l); }, () => wrong(-1)).start();
      }
      function choose(k) {
        if (state !== 'answer') return;
        at.stop(); opts[k].ok ? correct(k) : wrong(k);
      }
      function correct(k) {
        state = 'done'; qt.stop(); mark(); optEls[k].classList.add('hit');
        award(buzzed, value); sfx.ok(); MG.confetti(110);
        status.replaceChildren(h('span', { style: { color: H.teams[buzzed].color } }, H.teams[buzzed].name), ' acertou! +' + value);
        done();
      }
      function wrong(k) {
        sfx.bad(); if (k >= 0) { optEls[k].classList.add('wrong'); optEls[k].disabled = true; }
        if (H.penalty) award(buzzed, -Math.round(value / 100) * 50);
        out.add(buzzed); buzzers.children[buzzed].disabled = true; buzzers.children[buzzed].classList.remove('on');
        if (out.size >= H.teams.length) return reveal('Ninguém acertou desta vez.');
        state = 'open'; buzzed = null;
        [...buzzers.children].forEach((b, i) => { b.disabled = out.has(i); b.classList.remove('on'); });
        status.textContent = (k < 0 ? 'Tempo! ' : 'Errou! ') + 'As outras equipes podem roubar a pergunta. Apertem o botão!';
        qt.resume();
      }
      function reveal(msg) {
        if (state === 'done') return; state = 'done'; qt.stop(); at && at.stop(); mark(); status.textContent = msg; done();
      }
      function mark() { optEls.forEach((b, k) => { b.disabled = true; if (opts[k].ok) b.classList.add('right'); else b.classList.add('dim'); }); [...buzzers.children].forEach((b) => (b.disabled = true)); }
      function done() {
        explain.hidden = false; explain.replaceChildren(h('b', null, 'Resposta: '), q.a, h('p', null, q.why));
        nextB.classList.remove('hidden'); revealB.classList.add('hidden');
      }
      function finish() { if (state !== 'done') return; qt.stop(); resolve({ winner: buzzed }); }
      H.kh = (e) => {
        const k = e.key.toLowerCase();
        if (/^[1-5]$/.test(k)) buzz(+k - 1);
        else if ('abcd'.includes(k) && k.length === 1) choose('abcd'.indexOf(k));
        else if (k === ' ') { e.preventDefault(); reveal('Resposta revelada.'); }
        else if (k === 'p') reveal('Pergunta passada.');
        else if (k === 'enter') finish();
      };
    });
  }

  function awardPicker(value, title) {
    return new Promise((resolve) => {
      const sel = new Set();
      const teams = h('div', { class: 'award-teams' }, H.teams.map((t, i) => h('button', { class: 'at', style: { '--c': t.color }, onclick: () => toggle(i) }, h('kbd', null, i + 1), t.name)));
      const toggle = (i) => { sel.has(i) ? sel.delete(i) : sel.add(i); teams.children[i].classList.toggle('on', sel.has(i)); sfx.pop(); };
      const panel = h('div', { class: 'award' }, h('h3', null, title || 'Quem pontuou?'), teams,
        h('div', { class: 'award-act' }, btn(`Dar +${value} às marcadas  ⏎`, () => end(true), 'primary'), btn('Ninguém pontuou', () => end(false), 'ghost')));
      H.main.append(panel); panel.scrollIntoView({ behavior: 'smooth', block: 'end' });
      function end(give) { if (give) { sel.forEach((i) => award(i, value)); if (sel.size) { sfx.ok(); MG.confetti(60); } } panel.remove(); resolve(); }
      H.kh = (e) => { if (/^[1-5]$/.test(e.key) && H.teams[+e.key - 1]) toggle(+e.key - 1); else if (e.key === 'Enter') end(true); };
      setBar('Digite o número das equipes que acertaram · Enter confirma · Esc menu');
    });
  }

  /* ---------- menu ---------- */
  function menu() {
    H.tok++; MG.clearTimers(); H.screen = 'menu';
    const acts = [
      { icon: '🧮', name: 'Painel de Pistas', desc: '25 perguntas em 5 categorias. Tem casa DUPLA escondida!', fn: board },
      { icon: '⚡', name: 'Quiz Buzzer', desc: '10 perguntas rápidas. Quem aperta primeiro responde.', fn: buzzQuiz },
      { icon: '🃏', name: 'Mito ou Verdade', desc: 'A sala toda decide: mão levantada ou braços cruzados.', fn: tfLive },
      { icon: '🔍', name: 'Detetive de Cariótipo', desc: 'Normal ou alterado? Ache o par 5 no cariótipo gigante.', fn: spotLive },
      { icon: '🧩', name: 'Ordem na Sala', desc: 'A turma monta a sequência de etapas junta.', fn: orderLive },
      { icon: '🎡', name: 'Roleta', desc: 'Sorteia a equipe, a categoria ou uma pergunta bônus.', fn: wheel },
      { icon: '🏆', name: 'Pódio', desc: 'Encerre com a classificação e confete.', fn: podium },
    ];
    H.main.replaceChildren(h('div', { class: 'menu' },
      h('h1', { class: 'host-h' }, 'Escolha a atividade'),
      h('div', { class: 'acts' }, acts.map((a, i) => h('button', { class: 'act', onclick: a.fn }, h('span', { class: 'ai' }, a.icon), h('b', null, `${i + 1}. ${a.name}`), h('small', null, a.desc)))),
      h('div', { class: 'menu-tools' },
        btn('Zerar placar', () => MG.modal('Zerar o placar?', 'Todas as equipes voltam a 0 ponto.', [{ label: 'Cancelar', cls: 'ghost' }, { label: 'Zerar', fn: () => { H.teams.forEach((t) => (t.score = 0)); H.used = new Set(); H.board = null; save(); renderTop(); MG.toast('Placar zerado'); } }]), 'ghost'),
        btn('Trocar equipes', () => setup(MG.store.get('host', null)), 'ghost'),
        btn('Sair do modo apresentador', () => MG.go('#/'), 'ghost'))));
    H.kh = (e) => { const n = +e.key; if (n >= 1 && n <= acts.length) acts[n - 1].fn(); };
    setBar('Teclas 1–7 escolhem a atividade · F tela cheia · M som · H atalhos');
    renderTop();
  }

  /* ---------- 1. painel de pistas ---------- */
  async function board() {
    const tok = ++H.tok; H.screen = 'board';
    if (!H.board) {
      const tiles = MG.CATS.map((c) => [1, 2, 3, 4, 5].map((lv) => ({ cat: c.id, lv, q: takeQ(c.id, lv), used: false, value: lv * 100 })));
      H.board = { tiles, dbl: pick(tiles.flat().filter((t) => t.lv >= 2)) };
    }
    const B = H.board;
    function draw() {
      H.main.replaceChildren(h('div', { class: 'board' },
        h('div', { class: 'bgrid head' }, MG.CATS.map((c) => h('div', { class: 'bcat', style: { '--c': c.color } }, h('span', null, c.icon), c.name))),
        h('div', { class: 'bgrid' }, [1, 2, 3, 4, 5].flatMap((lv) => MG.CATS.map((c) => {
          const t = B.tiles[c.id][lv - 1];
          return h('button', { class: 'tile' + (t.used ? ' used' : ''), disabled: t.used, style: { '--c': c.color }, onclick: () => pickTile(t) }, t.used ? '' : String(t.value));
        }))),
        h('div', { class: 'board-act' }, btn('Pódio', () => podium(), 'ghost'), btn('Novo painel', () => { H.board = null; board(); }, 'ghost'))));
      setBar('Clique numa casa (ou use as setas e Enter) · Esc menu');
      H.kh = (e) => {
        const tiles = [...H.main.querySelectorAll('.tile')], cur = tiles.indexOf(document.activeElement);
        const mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 5, ArrowUp: -5 }[e.key];
        if (mv) { e.preventDefault(); let n = cur < 0 ? 0 : cur + mv; while (n >= 0 && n < tiles.length && tiles[n].disabled) n += mv; if (tiles[n]) tiles[n].focus(); }
      };
    }
    async function pickTile(t) {
      const dbl = t === B.dbl; sfx.pop();
      if (dbl) { sfx.win(); MG.toast('✨ CASA DUPLA! Vale o dobro!', 1800); await MG.sleep(900); if (tok !== H.tok) return; }
      await ask(t.q, t.value * (dbl ? 2 : 1), { double: dbl });
      if (tok !== H.tok) return;
      t.used = true;
      if (B.tiles.flat().every((x) => x.used)) return podium(); draw();
    }
    draw();
  }

  /* ---------- 2. quiz buzzer ---------- */
  async function buzzQuiz() {
    const tok = ++H.tok; H.screen = 'buzz';
    const lvs = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5];
    for (let i = 0; i < lvs.length; i++) {
      const q = takeQ(null, lvs[i]);
      await ask(q, lvs[i] * 100);
      if (tok !== H.tok) return;
    }
    podium();
  }

  /* ---------- 3. mito ou verdade ao vivo ---------- */
  async function tfLive() {
    const tok = ++H.tok; H.screen = 'tf';
    const list = shuffle(MG.TF).slice(0, 10);
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      const bar = h('i'), stamp = h('div', { class: 'big-stamp', hidden: true }), exp = h('div', { class: 'hq-explain', hidden: true });
      const revealB = btn('Revelar (Espaço)', () => doReveal(), 'primary');
      H.main.replaceChildren(h('div', { class: 'tf-live' },
        h('div', { class: 'hq-head' }, chip(`Afirmação ${i + 1} de ${list.length}`)),
        h('h2', { class: 'tf-big' }, s.t),
        h('div', { class: 'tf-sides' }, h('div', { class: 'side mito' }, '🙅 Braços cruzados = MITO'), h('div', { class: 'side ver' }, '🙋 Mão levantada = VERDADE')),
        h('div', { class: 'tbar big' }, bar), stamp, exp, h('div', { class: 'hq-actions' }, revealB)));
      setBar('A turma decide! Espaço revela · Esc menu');
      let revealed = false, resolveR;
      const t = MG.timer(10, (l) => { bar.style.width = (l / 10) * 100 + '%'; bar.classList.toggle('low', l < 4); if (l < 4 && l > 0 && Math.abs(l - Math.round(l)) < 0.06) sfx.tick(); }, () => doReveal()).start();
      function doReveal() {
        if (revealed) return; revealed = true; t.stop(); revealB.remove();
        stamp.hidden = false; stamp.className = 'big-stamp ' + (s.a ? 'ver' : 'mito'); stamp.textContent = s.a ? 'VERDADE' : 'MITO';
        exp.hidden = false; exp.textContent = s.why; sfx.win(); resolveR();
      }
      await new Promise((r) => { resolveR = r; H.kh = (e) => { if (e.key === ' ') { e.preventDefault(); doReveal(); } }; });
      if (tok !== H.tok) return;
      await awardPicker(100, 'Quais equipes acertaram?');
      if (tok !== H.tok) return;
    }
    podium();
  }

  /* ---------- 4. detetive de cariótipo ao vivo ---------- */
  async function spotLive() {
    const tok = ++H.tok; H.screen = 'spot';
    const rounds = shuffle([{ abn: true, f: 0.7 }, { abn: false }, { abn: true, f: 0.45 }, { abn: true, f: 0.3 }, { abn: false }]);
    for (let i = 0; i < rounds.length; i++) {
      const R = rounds[i], sex = pick(['XX', 'XY']), side = MG.ri(0, 1), pairs = [...Array(22).keys()].map((x) => x + 1);
      const wrap = h('div', { class: 'karyo-wrap big' });
      const cap = h('div', { class: 'hq-explain', hidden: true });
      const draw = (reveal) => { wrap.innerHTML = MG.karyo({ pairs, sex, del: R.abn ? { k: 5, side, frac: R.f } : null, cols: 12, labels: reveal, scale: 1.25, ghost: reveal, hl: reveal && R.abn ? 5 : null }); };
      draw(false);
      const revealB = btn('Revelar (Espaço)', () => doReveal(), 'primary');
      H.main.replaceChildren(h('div', { class: 'spot-live' },
        h('div', { class: 'hq-head' }, chip(`Caso ${i + 1} de ${rounds.length}`), chip('Normal ou alterado?')),
        h('p', { class: 'spot-q' }, 'Este cariótipo é normal ou tem alguma alteração? Se tiver, qual par e como se escreve?'),
        wrap, cap, h('div', { class: 'hq-actions' }, revealB)));
      setBar('Discutam em equipe! Espaço revela · Esc menu');
      let revealed = false, resolveR;
      function doReveal() {
        if (revealed) return; revealed = true; revealB.remove(); draw(true);
        cap.hidden = false;
        cap.replaceChildren(R.abn
          ? h('div', null, h('b', null, 'Alterado! '), 'Par 5: um dos cromossomos tem o braço curto menor (tracejado = parte perdida). Cariótipo: ', h('span', { class: 'mono big' }, `46,${sex},del(5p)`))
          : h('div', null, h('b', null, 'Normal! '), 'Todos os pares têm dois cromossomos iguais. Cariótipo: ', h('span', { class: 'mono big' }, `46,${sex}`)));
        sfx.win(); resolveR();
      }
      await new Promise((r) => { resolveR = r; H.kh = (e) => { if (e.key === ' ') { e.preventDefault(); doReveal(); } }; });
      if (tok !== H.tok) return;
      await awardPicker(R.abn ? 200 : 150, 'Quais equipes acertaram?');
      if (tok !== H.tok) return;
    }
    podium();
  }

  /* ---------- 5. ordem na sala ---------- */
  async function orderLive() {
    const tok = ++H.tok; H.screen = 'order';
    const seqs = shuffle(MG.SEQ).slice(0, 2);
    for (const sq of seqs) {
      let nextI = 0, mistakes = 0;
      const slots = sq.steps.map((_, i) => h('li', { class: 'oslot' }, h('b', null, i + 1), h('span', null)));
      const items = shuffle(sq.steps.map((t, i) => ({ t, i })));
      const tiles = items.map((o, k) => h('button', { class: 'otile', onclick: () => tap(o, tiles[k], k) }, h('kbd', null, 'ABCDE'[k]), o.t));
      let resolveR;
      H.main.replaceChildren(h('div', { class: 'order-live' }, h('h2', { class: 'host-h' }, sq.title), h('p', { class: 'spot-q' }, 'A turma decide a ordem; o apresentador clica na etapa (ou aperta a letra).'),
        h('ol', { class: 'oslots' }, slots), h('div', { class: 'otiles' }, tiles)));
      function tap(o, el) {
        if (el.disabled) return;
        if (o.i === nextI) {
          el.disabled = true; el.classList.add('used'); slots[nextI].classList.add('ok'); slots[nextI].querySelector('span').textContent = o.t; sfx.pop(); nextI++;
          if (nextI === sq.steps.length) { sfx.win(); MG.confetti(100); setTimeout(() => resolveR(), 900); }
        } else { mistakes++; sfx.bad(); el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 500); }
      }
      setBar('Letras A–E escolhem a etapa · Esc menu');
      await new Promise((r) => { resolveR = r; H.kh = (e) => { const k = 'abcde'.indexOf(e.key.toLowerCase()); if (k >= 0 && e.key.length === 1 && tiles[k]) tap(items[k], tiles[k]); }; });
      if (tok !== H.tok) return;
      await awardPicker(Math.max(100, 300 - mistakes * 50), `Ordem completa com ${mistakes} ${mistakes === 1 ? 'erro' : 'erros'}! Quem pontua?`);
      if (tok !== H.tok) return;
    }
    podium();
  }

  /* ---------- 6. roleta ---------- */
  function wheel() {
    const tok = ++H.tok; H.screen = 'wheel';
    let mode = 'cat', angle = 0, spinning = false;
    const cv = h('canvas', { class: 'wheel', width: 640, height: 640 });
    const res = h('div', { class: 'wheel-res' }, 'Aperte ESPAÇO ou clique em GIRAR!');
    const act = h('div', { class: 'wheel-act' });
    const items = () => (mode === 'cat'
      ? MG.CATS.map((c) => ({ t: c.icon + ' ' + c.name, c: c.color, kind: 'cat', cat: c.id })).concat([{ t: '✨ Pergunta DUPLA', c: '#FFFFFF', kind: 'dbl' }, { t: '🎲 Surpresa', c: '#FF9F6B', kind: 'sur' }])
      : H.teams.map((t, i) => ({ t: t.name, c: t.color, kind: 'team', i })));
    function draw() {
      const c = cv.getContext('2d'), its = items(), n = its.length, R = 300;
      c.clearRect(0, 0, 640, 640); c.save(); c.translate(320, 320); c.rotate(angle);
      its.forEach((it, k) => {
        const a0 = (k * 2 * Math.PI) / n, a1 = ((k + 1) * 2 * Math.PI) / n;
        c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath(); c.fillStyle = it.c; c.fill(); c.strokeStyle = '#1B1340'; c.lineWidth = 5; c.stroke();
        c.save(); c.rotate((a0 + a1) / 2); c.fillStyle = '#1B1340'; c.font = 'bold 27px system-ui, sans-serif'; c.textAlign = 'right'; c.fillText(it.t, R - 24, 9); c.restore();
      });
      c.restore(); c.beginPath(); c.arc(320, 320, 38, 0, 6.28); c.fillStyle = '#1B1340'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#F5B73B'; c.stroke();
      c.font = '34px sans-serif'; c.textAlign = 'center'; c.fillText('🐾', 320, 332);
    }
    const idxAt = (a) => { const n = items().length; const t = ((-Math.PI / 2 - a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI); return Math.floor(t / ((2 * Math.PI) / n)); };
    function spin() {
      if (spinning) return; spinning = true; act.replaceChildren(); res.textContent = 'Girando…';
      const start = angle, extra = (5 + Math.random() * 3) * 2 * Math.PI + Math.random() * 2 * Math.PI, dur = 5200, t0 = performance.now(); let lastIdx = idxAt(angle);
      (function f(now) {
        if (tok !== H.tok) return;
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3.2);
        angle = start + extra * e; draw();
        const ix = idxAt(angle); if (ix !== lastIdx) { lastIdx = ix; sfx.tick(); }
        if (p < 1) requestAnimationFrame(f); else { spinning = false; result(items()[idxAt(angle)]); }
      })(t0);
    }
    function result(it) {
      sfx.win(); MG.confetti(70);
      if (it.kind === 'team') {
        const t = H.teams[it.i]; res.innerHTML = ''; res.append(h('span', { style: { color: t.color } }, t.name), ' começa!');
        act.replaceChildren(btn('Girar de novo', spin, 'ghost'), btn('Escolher categoria', () => { mode = 'cat'; sync(); }, 'ghost'));
        return;
      }
      const dbl = it.kind === 'dbl', cat = it.kind === 'cat' ? it.cat : null;
      res.textContent = it.kind === 'cat' ? `${it.t}!` : dbl ? '✨ Pergunta DUPLA: vale o dobro!' : '🎲 Pergunta surpresa!';
      act.replaceChildren(
        btn('Fazer a pergunta  ⏎', async () => { const lv = MG.ri(2, 4), q = takeQ(cat, lv); await ask(q, lv * 100 * (dbl ? 2 : 1), { double: dbl }); if (tok !== H.tok) return; wheel(); }, 'primary'),
        btn('Girar de novo', spin, 'ghost'));
      H.kh = (e) => { if (e.key === 'Enter') act.querySelector('.primary').click(); else if (e.key === ' ') { e.preventDefault(); spin(); } };
    }
    function sync() {
      draw(); res.textContent = 'Aperte ESPAÇO ou clique em GIRAR!'; act.replaceChildren();
      modeBar.querySelectorAll('button').forEach((b) => b.classList.toggle('primary', b.dataset.m === mode));
      H.kh = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); spin(); } };
    }
    const modeBar = h('div', { class: 'mode-bar' },
      h('button', { class: 'btn primary', 'data-m': 'cat', onclick: () => { if (!spinning) { mode = 'cat'; sync(); } } }, 'Categorias'),
      h('button', { class: 'btn', 'data-m': 'team', onclick: () => { if (!spinning) { mode = 'team'; sync(); } } }, 'Equipes'));
    H.main.replaceChildren(h('div', { class: 'wheel-wrap' },
      h('div', { class: 'wheel-box' }, h('div', { class: 'pointer' }), cv),
      h('div', { class: 'wheel-side' }, h('h2', { class: 'host-h' }, 'Roleta da Clínica'), modeBar, res, btn('GIRAR!  (Espaço)', spin, 'primary lg'), act)));
    setBar('Espaço gira · Enter faz a pergunta · Esc menu');
    sync();
  }

  /* ---------- 7. pódio ---------- */
  function podium() {
    H.tok++; MG.clearTimers(); H.screen = 'podium';
    const sorted = H.teams.map((t, i) => ({ ...t, i })).sort((a, b) => b.score - a.score);
    const max = Math.max(1, sorted[0].score);
    const order = sorted.length >= 3 ? [sorted[1], sorted[0], sorted[2], ...sorted.slice(3)] : sorted.length === 2 ? [sorted[1], sorted[0]] : sorted;
    const place = (t) => sorted.findIndex((x) => x.score === t.score) + 1;
    H.main.replaceChildren(h('div', { class: 'podium' },
      h('h1', { class: 'host-h' }, sorted[0].score > 0 ? '🏆 Classificação' : 'Classificação'),
      h('div', { class: 'pod-cols' }, order.map((t) => h('div', { class: 'pod-col' + (place(t) === 1 && t.score > 0 ? ' first' : ''), style: { '--c': t.color } },
        place(t) === 1 && t.score > 0 ? h('div', { class: 'crown' }, '👑') : null,
        h('div', { class: 'pod-name' }, t.name), h('div', { class: 'pod-score' }, t.score + ' pts'),
        h('div', { class: 'pod-bar', style: { '--hh': 18 + (t.score / max) * 62 + '%' } }, h('span', null, place(t) + 'º'))))),
      h('div', { class: 'board-act' }, btn('Voltar ao menu', () => menu(), 'primary'), btn('Compartilhar placar', () => {
        const txt = 'Miado do Gato 🐱 Placar final:\n' + sorted.map((t, k) => `${k + 1}º ${t.name}: ${t.score} pts`).join('\n');
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => MG.toast('Placar copiado!'), () => MG.toast(txt, 5000));
      }, 'ghost'))));
    setBar('Enter volta ao menu · Esc menu');
    H.kh = (e) => { if (e.key === 'Enter') menu(); };
    if (sorted[0].score > 0) { sfx.win(); setTimeout(() => MG.confetti(220), 400); setTimeout(() => MG.confetti(160), 1400); }
  }

  MG.host = { open };
})();
