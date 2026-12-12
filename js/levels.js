/* Miado do Gato · as 8 fases (funcionam sozinho e no modo apresentador) */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h, shuffle, pick, sfx, sleep } = MG;
  const sala = () => MG.mode === 'sala';
  const add = (o) => MG.levels.push(Object.assign({ solo: true, sala: true }, o));
  const starsBy = (v, a, b) => (v >= a ? 3 : v >= b ? 2 : v > 0 ? 1 : 0);

  const pickQ = (levels, minLv) => {
    const used = new Set();
    return levels.map((lv) => {
      let pool = MG.Q.filter((q) => q.lv === lv && !used.has(q.id));
      if (!pool.length) pool = MG.Q.filter((q) => q.lv >= (minLv || 1) && !used.has(q.id));
      const q = pick(pool); used.add(q.id); return q;
    });
  };
  const optsOf = (q) => shuffle([{ t: q.a, right: true }, ...q.w.map((t) => ({ t, right: false }))]);

  /* 1 · QUIZ */
  add({
    id: 'quiz', icon: '⚡', name: 'Quiz Relâmpago', color: '#F5B73B', desc: 'Perguntas que ficam mais difíceis a cada rodada.',
    rules: ['10 perguntas, da mais fácil à mais difícil.', 'Responder rápido vale mais pontos.', 'Tem 50/50 e +10 segundos (uma vez cada).'],
    how: ['8 perguntas. Cada pessoa levanta a mão na opção que escolhe.', 'Quem controla o computador clica uma vez para cada mão.', 'Se mais da metade acertar, a sala ganha os pontos.'],
    async run(S) {
      const qs = pickQ(sala() ? [1, 1, 2, 2, 3, 3, 4, 5] : [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
      let ok = 0;
      for (let i = 0; i < qs.length; i++) {
        S.progress(i, qs.length);
        const q = qs[i];
        const r = await MG.ask(S, { cat: q.cat, lv: q.lv, text: q.q, opts: optsOf(q), secs: sala() ? 0 : 20, life: !sala() });
        if (r.ok) { ok++; S.good(); S.add(100 + Math.round((r.left || 0) * 5) + Math.min(S.streak, 5) * 10 + (r.pct >= 80 ? 50 : 0)); } else S.bad();
        await S.feedback(r.ok, (r.timeout ? 'O tempo acabou. ' : '') + q.why, i === qs.length - 1 ? 'Ver resultado ▶' : 'Próxima ▶');
      }
      S.finish(starsBy(ok / qs.length, 0.9, 0.7), [`${ok} de ${qs.length} acertos`]);
    },
  });

  /* 2 · MITO OU VERDADE */
  add({
    id: 'tf', icon: '🃏', name: 'Mito ou Verdade', color: '#F08FA8', desc: 'Afirmações sobre a síndrome. Cuidado com as pegadinhas!',
    rules: ['Leia a frase e decida: mito ou verdade.', 'Você tem 3 vidas.', 'Atalhos: ← mito · → verdade.'],
    how: ['A turma decide junta, sem conversar alto.', '🧍 Em pé = VERDADE · 🪑 Sentados = MITO.', 'Quem controla o computador conta as mãos (ou só revela).'],
    async run(S) {
      const cards = shuffle(MG.TF).slice(0, sala() ? 8 : 12);
      if (!sala()) S.setLives(3);
      let ok = 0, i = 0;
      for (; i < cards.length; i++) {
        S.progress(i, cards.length);
        const c = cards[i];
        const r = await MG.ask(S, { cat: 2, lv: 2, kind: 'tf', text: c.t, opts: [{ t: 'MITO', right: !c.a }, { t: 'VERDADE', right: c.a }] });
        if (r.ok) { ok++; S.good(); S.add(100 + Math.min(S.streak, 5) * 10); } else S.bad();
        const dead = !r.ok && !sala() && S.hurt();
        await S.feedback(r.ok, c.why, dead || i === cards.length - 1 ? 'Ver resultado ▶' : 'Próxima ▶', (r.ok ? 'Isso mesmo: ' : 'Na verdade, era ') + (c.a ? 'VERDADE' : 'MITO'));
        if (dead) { i++; break; }
      }
      S.finish(starsBy(ok / cards.length, 0.9, 0.7), [`${ok} de ${cards.length} acertos`]);
    },
  });

  /* 3 · CARIÓTIPO EXPRESS */
  function pickSet(n) {
    for (;;) {
      const ks = shuffle(Array.from({ length: 22 }, (_, i) => i + 1)).slice(0, n);
      const hs = ks.map((k) => MG.LEN[k]).sort((a, b) => b - a);
      if (hs.every((v, i) => i === 0 || hs[i - 1] - v >= 12)) return ks;
    }
  }
  add({
    id: 'sort', icon: '📸', name: 'Cariótipo Express', color: '#B79CFF', desc: 'Organize os pares de cromossomos do maior para o menor.',
    rules: ['Toque sempre no MAIOR par que sobrou.', 'Acertou? Ele vai para a fila.', '3 rodadas, cada uma com mais pares.'],
    how: ['A turma grita qual é o maior par.', 'Quem controla clica no par escolhido.', 'Dica: o maior de todos é o par 1.'],
    async run(S) {
      const sizes = [5, 6, 8], times = [40, 50, 60];
      let tot = 0;
      for (let r = 0; r < 3; r++) {
        S.progress(r, 3);
        const ks = pickSet(sizes[r]), order = ks.slice().sort((a, b) => MG.LEN[b] - MG.LEN[a]);
        let step = 0, miss = 0, over = false;
        const clock = h('b', null, times[r] + 's'), tb = h('i');
        const slots = order.map((_, i) => h('div', { class: 'slot' }, h('span', { class: 'slot-n' }, i + 1 + 'º'), h('div', { class: 'slot-in' })));
        const pairs = shuffle(ks).map((k) => h('button', { class: 'pair', 'aria-label': 'Par de cromossomos', html: MG.pairSVG(k, 1.5, 130), onclick: () => pickPair(k, pairs.find((p) => p.dataset.k == k)) , 'data-k': k }));
        const done = new Promise((res) => {
          function end() { if (over) return; over = true; tm.stop(); res(); }
          S._end = end;
          S._pick = null;
        });
        const tm = MG.timer(times[r], (l) => { clock.textContent = Math.ceil(l) + 's'; tb.style.width = (l / times[r]) * 100 + '%'; tb.classList.toggle('low', l < 10); }, () => S._end()).start();
        function pickPair(k, el) {
          if (over || el.classList.contains('used')) return;
          if (k === order[step]) {
            el.classList.add('used'); slots[step].classList.add('ok');
            slots[step].querySelector('.slot-in').innerHTML = MG.pairSVG(k, 1.5, 130) + `<span class="slot-k">par ${k}</span>`;
            step++; sfx.ok(); S.good(); S.add(50, el);
            if (step === order.length) { sfx.win(); S._end(); }
          } else { miss++; S.bad(); sfx.bad(); S.add(-20, el); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
        }
        S.show(h('div', { class: 'sort' },
          h('div', { class: 'sub-h' }, h('h2', null, `Rodada ${r + 1} de 3`), h('div', { class: 'clock' }, '⏱ ', clock)),
          h('div', { class: 'tbar' }, tb),
          h('p', { class: 'sub' }, 'Do MAIOR para o MENOR: toque no maior par que ainda está na bandeja.'),
          h('div', { class: 'slots' }, slots), h('div', { class: 'tray' }, pairs)));
        await done;
        const left = Math.ceil(tm.left());
        S.add(left * 3);
        tot += miss + (order.length - step) * 2;
        if (step < order.length) { sfx.lose(); }
        await S.feedback(step === order.length, step === order.length ? `Rodada completa com ${miss} erro(s). Sobraram ${left}s.` : 'O tempo acabou. O cariótipo certo vai do par maior (1) ao menor (22).', r === 2 ? 'Ver resultado ▶' : 'Próxima rodada ▶', step === order.length ? 'Cariótipo montado!' : 'Tempo esgotado');
      }
      S.finish(tot <= 1 ? 3 : tot <= 4 ? 2 : tot <= 9 ? 1 : 0, [`${tot} erro(s) no total`, 'No cariótipo, os pares vão do maior (1) ao menor (22).']);
    },
  });

  /* 4 · DETETIVE */
  add({
    id: 'spot', icon: '🔍', name: 'Detetive de Cariótipo', color: '#7FD6C8', desc: 'Ache o par 5 alterado e escreva o diagnóstico.',
    rules: ['Procure o par 5 com um cromossomo mais curto.', 'Depois escolha como se escreve o cariótipo.', 'Às vezes o cariótipo é normal!'],
    how: ['A turma aponta para a TV e discute em voz alta.', 'Quem controla clica no par que a sala escolheu.', 'Depois a sala vota no código do cariótipo.'],
    async run(S) {
      const rounds = shuffle([{ f: 0.85 }, { f: 0.65 }, { f: 0.5 }, { f: 0.4 }, null]).map((r) => ({ r, sex: pick(['XX', 'XY']) }));
      let good = 0;
      for (let i = 0; i < rounds.length; i++) {
        S.progress(i, rounds.length);
        const { r, sex } = rounds[i];
        const svgWrap = h('div', { class: 'karyo-wrap', html: MG.karyo({ pairs: Array.from({ length: 22 }, (_, j) => j + 1), sex, del: r ? { k: 5, side: 1, frac: r.f } : null, cols: 8, scale: 1.1 }) });
        const info = h('div', { class: 'spot-info' }, `Caso ${i + 1} de ${rounds.length} · Paciente ${sex === 'XX' ? 'menina' : 'menino'}. Qual par tem um cromossomo mais curto que o parceiro?`);
        const normal = h('button', { class: 'btn lg', onclick: () => choose(null) }, '✔ Está normal');
        let hints = 0;
        const hint = h('button', { class: 'btn ghost', onclick: () => { hints++; S.add(-30, hint); svgWrap.innerHTML = MG.karyo({ pairs: Array.from({ length: 22 }, (_, j) => j + 1), sex, del: r ? { k: 5, side: 1, frac: r.f } : null, cols: 8, scale: 1.1, hl: 5 }); wire(); } }, '💡 Dica (−30)');
        S.show(h('div', { class: 'spot' }, info, svgWrap, h('div', { class: 'spot-act' }, hint, normal)));
        const picked = await new Promise((res) => { choose = res; wire(); });
        function wire() {
          svgWrap.querySelectorAll('.chr').forEach((g) => { g.addEventListener('click', () => choose(g.dataset.k)); });
          svgWrap.querySelectorAll('.chr').forEach((g) => g.style.cursor = 'pointer');
        }
        let ok1 = r ? picked === '5' : picked === null;
        if (!ok1) {
          S.bad(); sfx.bad(); S.add(-30);
          await S.feedback(false, r ? 'O par 5 é o que perdeu a pontinha do braço curto (5p). Repare no cromossomo mais curto.' : 'Todos os pares estão com tamanho igual: o cariótipo é normal.', 'Continuar ▶', 'Não foi esse');
          if (r) { svgWrap.innerHTML = MG.karyo({ pairs: Array.from({ length: 22 }, (_, j) => j + 1), sex, del: { k: 5, side: 1, frac: r.f }, cols: 8, scale: 1.1, hl: 5, ghost: true }); }
          continue;
        }
        sfx.ok();
        if (!r) { good++; S.good(); S.add(150); await S.feedback(true, 'Sem alterações: 46,' + sex, 'Próximo ▶'); continue; }
        // passo 2: nomenclatura
        const right = `46,${sex},del(5p)`, other = sex === 'XX' ? 'XY' : 'XX';
        const op = shuffle([{ t: right, right: true }, { t: `46,${sex},del(5q)`, right: false }, { t: `47,${sex},+5`, right: false }, { t: `46,${other},del(5p)`, right: false }]);
        const r2 = await MG.ask(S, { cat: 1, lv: 4, text: `Achou! Como se escreve o cariótipo ${sex === 'XX' ? 'dessa menina' : 'desse menino'}?`, opts: op });
        if (r2.ok) { good++; S.good(); S.add(200 - hints * 0); } else S.bad();
        await S.feedback(r2.ok, `${right}: 46 cromossomos, sexo ${sex}, del = deleção, 5p = braço curto do cromossomo 5.`, i === rounds.length - 1 ? 'Ver resultado ▶' : 'Próximo caso ▶');
      }
      S.finish(starsBy(good / rounds.length, 1, 0.6), [`${good} de ${rounds.length} casos resolvidos`]);
    },
  });
  let choose = null;

  /* 5 · ORDEM CERTA */
  add({
    id: 'order', icon: '🧩', name: 'Ordem Certa', color: '#7FB5F5', desc: 'Coloque as etapas na sequência correta.',
    rules: ['Toque nas etapas na ordem em que acontecem.', 'Erro de ordem conta como falha.', '2 sequências.'],
    how: ['A turma diz em voz alta qual vem primeiro.', 'Quem controla clica na etapa escolhida.', 'Discutam: dá para justificar cada passo?'],
    async run(S) {
      const sets = shuffle(MG.SEQ).slice(0, 2);
      let miss = 0;
      for (let s = 0; s < sets.length; s++) {
        S.progress(s, sets.length);
        const set = sets[s], steps = set.steps; let step = 0;
        const slots = steps.map((_, i) => h('div', { class: 'oslot' }, h('span', { class: 'onum' }, i + 1), h('span', { class: 'ox' }, '')));
        const tiles = shuffle(steps.map((t, i) => ({ t, i }))).map((o) => h('button', { class: 'otile', onclick: () => {
          if (o.i === step) { tiles.includes(this); slots[step].classList.add('ok'); slots[step].querySelector('.ox').textContent = o.t; btn(o).classList.add('used'); step++; sfx.ok(); S.good(); S.add(60, slots[step - 1]); if (step === steps.length) fin(); }
          else { miss++; S.bad(); sfx.bad(); const b = btn(o); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); S.add(-15, b); }
        } }, o.t));
        const btn = (o) => tiles.find((b) => b.textContent === o.t);
        let fin; const done = new Promise((r) => { fin = r; });
        S.show(h('div', { class: 'order' }, h('h2', null, `${s + 1}/${sets.length} · ${set.title}`), h('p', { class: 'sub' }, 'Toque nas etapas na ordem correta, da primeira à última.'), h('div', { class: 'oslots' }, slots), h('div', { class: 'otiles' }, tiles)));
        await done;
        await S.feedback(true, 'Sequência completa!', s === sets.length - 1 ? 'Ver resultado ▶' : 'Próxima ▶', 'Na ordem certa!');
      }
      S.finish(miss <= 1 ? 3 : miss <= 4 ? 2 : 1, [`${miss} erro(s) de ordem`]);
    },
  });

  /* 6 · MEMÓRIA */
  add({
    id: 'memory', icon: '🧠', name: 'Memória Genética', color: '#F5B73B', desc: 'Combine cada termo com o seu significado.',
    rules: ['Vire duas cartas por vez.', 'Combine o termo com a definição.', 'Menos jogadas = mais estrelas.'],
    how: ['Sorteie um aluno (🎲) para escolher as cartas.', 'A turma ajuda a lembrar onde estava cada uma.', 'Menos jogadas = mais estrelas.'],
    async run(S) {
      const pairs = shuffle(MG.MEM).slice(0, 8);
      const cards = shuffle(pairs.flatMap((p, i) => [{ i, t: p[0], term: true }, { i, t: p[1], term: false }]));
      let first = null, lock = false, moves = 0, found = 0;
      const info = h('div', { class: 'mem-info' }, 'Vire uma carta.');
      const stat = h('div', { class: 'mem-stat' });
      const upd = () => { stat.textContent = `Jogadas: ${moves} · Pares: ${found}/${pairs.length}`; S.progress(found, pairs.length); };
      const els = cards.map((c) => {
        const el = h('button', { class: 'mcard', 'aria-label': 'Carta' }, h('div', { class: 'mf front' }, '🐾'), h('div', { class: 'mf back' + (c.term ? ' term' : '') }, c.t));
        el.onclick = async () => {
          if (lock || el.classList.contains('flipped')) return;
          el.classList.add('flipped'); sfx.flip();
          if (!first) { first = { c, el }; return; }
          moves++; lock = true; const a = first; first = null;
          await sleep(c.i === a.c.i ? 350 : 1100);
          if (c.i === a.c.i && c !== a.c) {
            a.el.classList.add('done'); el.classList.add('done'); found++; sfx.ok(); S.good(); S.add(100, el);
            info.textContent = `${pairs[c.i][0]}: ${pairs[c.i][1]}`;
          } else { a.el.classList.remove('flipped'); el.classList.remove('flipped'); S.bad(); }
          upd(); lock = false;
          if (found === pairs.length) fin();
        };
        return el;
      });
      let fin; const done = new Promise((r) => { fin = r; });
      S.show(h('div', { class: 'memory' }, stat, h('div', { class: 'mgrid' }, els), info));
      upd();
      await done; await sleep(500);
      S.add(Math.max(0, (24 - moves) * 10));
      S.finish(moves <= 14 ? 3 : moves <= 20 ? 2 : 1, [`${moves} jogadas`]);
    },
  });

  /* 7 · NOMENCLATURA */
  add({
    id: 'nome', icon: '✍️', name: 'Nomenclatura', color: '#B79CFF', desc: 'Monte o código do cariótipo com as peças.',
    rules: ['Leia o caso e monte o código.', 'Exemplo: 46,XY é um menino sem alterações.', 'Use a dica se precisar.'],
    how: ['A turma dita as peças, uma de cada vez.', 'Quem controla clica nas peças.', 'Todos conferem juntos antes de "Conferir".'],
    async run(S) {
      const star = MG.NOMEN.filter((x) => x.star), rest = shuffle(MG.NOMEN.filter((x) => !x.star));
      const cases = shuffle([...star, ...rest.slice(0, 3)]);
      let ok = 0;
      for (let i = 0; i < cases.length; i++) {
        S.progress(i, cases.length);
        const c = cases[i], ans = c.a.replace(/\s/g, ''); let built = [], hint = false, tries = 0, solved = false;
        const out = h('div', { class: 'built' }), msg = h('p', { class: 'how' }, 'Toque nas peças para montar o código.');
        const draw = () => { out.replaceChildren(...(built.length ? built.map((t) => h('span', { class: 'tk' }, t)) : [h('span', { class: 'ph' }, 'toque nas peças…')])); };
        const toks = MG.NOMEN_TOKENS.map((t) => h('button', { class: 'tok', onclick: () => { built.push(t); sfx.pop(); draw(); } }, t));
        const check = h('button', { class: 'btn primary lg', onclick: () => {
          if (built.join('') === ans) { solved = true; fin(); }
          else { tries++; S.bad(); sfx.bad(); out.classList.remove('shake'); void out.offsetWidth; out.classList.add('shake'); msg.textContent = tries > 1 ? 'Ainda não. Use a dica ou "Como ler".' : 'Quase! Confira a ordem das peças.'; }
        } }, 'Conferir ✔');
        let fin; const done = new Promise((r) => { fin = r; });
        S.show(h('div', { class: 'nome' }, h('h2', null, `Caso ${i + 1} de ${cases.length}`), h('div', { class: 'case' }, c.t), out, h('div', { class: 'toks' }, toks),
          h('div', { class: 'nome-act' }, h('button', { class: 'btn', onclick: () => { built.pop(); draw(); } }, '⌫ Apagar'), h('button', { class: 'btn', onclick: () => { built = []; draw(); } }, 'Limpar'),
            h('button', { class: 'btn ghost', onclick: (e) => { if (!hint) { hint = true; S.add(-30, e.target); } msg.textContent = 'Dica: ' + ans.split('').map((ch, j) => (j % 2 ? '_' : ch)).join(' '); } }, '💡 Dica'), check),
          msg, h('details', { class: 'how' }, h('summary', null, 'Como ler a nomenclatura?'), h('p', null, '46 = total de cromossomos · XX/XY = sexo · del = deleção · (5p) = braço curto (p) do cromossomo 5 · +21 = um 21 a mais.'))));
        draw();
        await done;
        if (tries === 0 && !hint) { ok++; S.good(); S.add(200); } else if (tries <= 1) { ok += 0.5; S.add(100); } else S.add(50);
        sfx.ok();
        await S.feedback(true, `${c.a}`, i === cases.length - 1 ? 'Ver resultado ▶' : 'Próximo ▶', 'Código certo!');
      }
      S.finish(starsBy(ok / cases.length, 0.85, 0.5), [`${Math.floor(ok)} códigos de primeira`]);
    },
  });

  /* 8 · CHEFÃO */
  add({
    id: 'boss', icon: '😼', name: 'Chefão: Dr. Gato', color: '#ff6b81', desc: 'Perguntas difíceis. Derrote o Dr. Gato!',
    rules: ['Cada acerto tira vida do Dr. Gato.', 'Cada erro tira um coração seu.', 'Tem 3 corações. Boa sorte!'],
    how: ['A sala inteira enfrenta o Dr. Gato.', 'Votem com a mão: mais da metade acerta, o chefão perde vida.', 'A sala tem 5 corações.'],
    async run(S) {
      const hp0 = sala() ? 7 : 6; let hp = hp0;
      S.setLives(sala() ? 5 : 3);
      const pool = shuffle(MG.Q.filter((q) => q.lv >= 3)).sort((a, b) => a.lv - b.lv);
      let bossEl, hpEl, say;
      let i = 0;
      while (hp > 0 && S.lives > 0) {
        S.progress(hp0 - hp, hp0);
        const q = pool[i++ % pool.length];
        const head = h('div', { class: 'boss-top' }, bossEl = h('div', { class: 'boss-img', html: MG.miaSVG(hp < 3 ? 'sad' : 'idle', true) }),
          h('div', { class: 'boss-col' }, say = h('div', { class: 'boss-say' }, i === 1 ? 'Miau-ha-ha! Ninguém passa por mim!' : pick(['Hmm… vamos ver se você sabe essa.', 'Essa é difícil!', 'Eu estudei genética por anos!'])),
            h('div', { class: 'hp-t' }, 'Dr. Gato'), h('div', { class: 'hp' }, hpEl = h('i', { style: { width: (hp / hp0) * 100 + '%' } }))));
        const r = await MG.ask(S, { cat: q.cat, lv: q.lv, text: q.q, opts: optsOf(q), secs: sala() ? 0 : 25 });
        // cabeçalho do chefão fica acima da pergunta
        const qc = S.stage.firstChild; S.stage.replaceChildren(head, qc);
        if (r.ok) { hp--; S.good(); S.add(150); hpEl.style.width = (hp / hp0) * 100 + '%'; bossEl.classList.add('hit'); say.textContent = 'AI! Isso doeu!'; sfx.meow(); }
        else { S.bad(); S.hurt(); bossEl.classList.add('laugh'); say.textContent = 'Miau-ha-ha-ha!'; }
        await S.feedback(r.ok, q.why, hp <= 0 || S.lives <= 0 ? 'Continuar ▶' : 'Próxima ▶');
      }
      const win = hp <= 0;
      S.add(win ? S.lives * 100 : 0);
      const frac = S.lives / S.maxLives;
      S.finish(!win ? 0 : frac >= 0.8 ? 3 : frac >= 0.4 ? 2 : 1, [win ? 'Dr. Gato derrotado!' : 'O Dr. Gato venceu desta vez.', `${S.lives} coração(ões) restante(s)`]);
    },
  });
})();
