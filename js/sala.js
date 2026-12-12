/* Miado do Gato · fases exclusivas do modo apresentador (falar, mexer o corpo) */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h, shuffle, pick, sfx, sleep } = MG;
  const add = (o) => MG.levels.push(Object.assign({ solo: false, sala: true }, o));

  /* 9 · EXPLIQUE */
  add({
    id: 'fale', icon: '🎤', name: 'Explique com suas palavras', color: '#7FD6C8', desc: 'Um aluno sorteado explica o termo para a turma.',
    how: ['Sorteie um aluno (o número da chamada).', 'Ele tem 30 segundos para explicar o termo sem ler.', 'A turma decide se entendeu: 👍 ou 🤔.'],
    async run(S) {
      const terms = shuffle(MG.MEM).slice(0, 5); let yes = 0;
      for (let i = 0; i < terms.length; i++) {
        S.progress(i, terms.length);
        const [term, def] = terms[i];
        const who = h('div', { class: 'draw-n sm' }, '?'), clock = h('div', { class: 'big-clock' }, '30'), defEl = h('p', { class: 'def hidden' }, def);
        const go = h('button', { class: 'btn primary lg' }, '▶ Começar (30s)');
        let tm = null;
        const verdict = h('div', { class: 'verdict hidden' },
          h('button', { class: 'btn good-b lg', onclick: () => end(true) }, '👍 Entendemos!'), h('button', { class: 'btn bad-b lg', onclick: () => end(false) }, '🤔 Faltou algo'));
        let end; const done = new Promise((r) => { end = r; });
        const draw = h('button', { class: 'btn', onclick: async () => {
          const n = MG.store.get('sala.n', 30);
          for (let k = 0; k < 14; k++) { who.textContent = MG.ri(1, n); sfx.tick(); await sleep(60 + k * 14); }
          who.textContent = 'Nº ' + who.textContent; sfx.pop();
        } }, '🎲 Sortear aluno');
        go.onclick = () => {
          go.classList.add('hidden'); draw.classList.add('hidden');
          tm = MG.timer(30, (l) => { clock.textContent = Math.ceil(l); clock.classList.toggle('low', l < 8); }, () => { sfx.buzz(); stop(); }).start();
          const stop = () => { tm && tm.stop(); verdict.classList.remove('hidden'); defEl.classList.remove('hidden'); };
          const finishBtn = h('button', { class: 'btn', onclick: () => { stop(); finishBtn.remove(); } }, '✔ Terminei');
          go.after(finishBtn);
        };
        S.show(h('div', { class: 'fale' }, h('div', { class: 'sub' }, `Termo ${i + 1} de ${terms.length}`), h('div', { class: 'term' }, term), who, clock, h('div', { class: 'fale-act' }, draw, go), defEl, verdict));
        const ok = await done; tm && tm.stop();
        if (ok) { yes++; S.good(); S.add(150); sfx.ok(); } else { S.bad(); sfx.bad(); }
        await S.feedback(ok, `${term}: ${def}`, i === terms.length - 1 ? 'Ver resultado ▶' : 'Próximo ▶', ok ? 'Boa explicação!' : 'Vamos reforçar');
      }
      S.finish(yes >= 4 ? 3 : yes >= 3 ? 2 : yes >= 1 ? 1 : 0, [`${yes} de ${terms.length} explicações entendidas`]);
    },
  });

  /* 10 · DESAFIOS DA SALA */
  const CH = [
    { i: '👏', t: '46 palmas', d: 'Todos batem palmas contando juntos em voz alta até 46: o número de cromossomos humanos.', s: 25 },
    { i: '😺', t: 'Miado sincronizado', d: 'A turma inteira faz o miado mais agudo possível ao mesmo tempo, por 3 segundos. Agora: imagine um bebê com esse choro.', s: 10 },
    { i: '🧍', t: 'Cromossomo humano', d: 'Dois alunos ficam de pé lado a lado (um par). Um deles dobra o braço (perdeu a ponta do braço curto). A turma explica o que aconteceu.', s: 45 },
    { i: '🎤', t: 'Sorteado explica', d: 'Sorteie um aluno para explicar em 20 segundos o que é deleção.', s: 20 },
    { i: '🎭', t: 'Mímica: hipotonia', d: 'Um voluntário faz mímica de "músculos moles" (hipotonia) sem falar. A turma adivinha o termo.', s: 40 },
    { i: '🙋', t: 'Mão ao alto', d: 'Levante a mão quem sabe dizer em qual cromossomo e em qual braço fica a deleção. Sorteie um para responder: 5p.', s: 20 },
    { i: '🔗', t: 'Fila das etapas', d: 'Cinco alunos viram as etapas de "Como o cariótipo é feito" e se organizam na ordem certa. Coletar sangue → cultivar → colchicina → corar → fotografar.', s: 60 },
    { i: '🤝', t: 'Acolhimento', d: 'Em duplas, 30 segundos: o que a escola pode fazer para acolher uma criança com a síndrome?', s: 30 },
  ];
  add({
    id: 'desafio', icon: '🎁', name: 'Desafios da Sala', color: '#F08FA8', desc: 'Cartas com missões para toda a turma fazer junta.',
    how: ['Clique em uma carta para virar.', 'A turma faz a missão (tem cronômetro).', 'Conclua pelo menos 4 cartas para 3 estrelas.'],
    async run(S) {
      const cards = shuffle(CH).slice(0, 8); let done = 0; const used = new Set();
      const grid = h('div', { class: 'dgrid' });
      const fin = h('button', { class: 'btn primary lg', onclick: () => { end(); } }, 'Concluir fase ▶');
      let end; const over = new Promise((r) => { end = r; });
      cards.forEach((c, i) => {
        const el = h('button', { class: 'dcard' }, h('div', { class: 'df' }, '🎁'), h('b', null, 'Carta ' + (i + 1)));
        el.onclick = () => {
          if (used.has(i)) return; sfx.flip();
          const clock = h('div', { class: 'big-clock' }, c.s + '');
          let tm = null;
          const start = h('button', { class: 'btn', onclick: () => { start.disabled = true; tm = MG.timer(c.s, (l) => { clock.textContent = Math.ceil(l); }, () => sfx.buzz()).start(); } }, '⏱ Cronômetro');
          MG.modal(c.i + ' ' + c.t, h('div', { class: 'dmodal' }, h('p', { class: 'dtext' }, c.d), clock, start),
            [{ label: 'Pular', cls: 'ghost', fn: () => tm && tm.stop() }, { label: '✔ Cumprimos!', fn: () => { tm && tm.stop(); used.add(i); done++; el.classList.add('done'); el.querySelector('.df').textContent = c.i; S.add(150, el); S.good(); sfx.win(); MG.confetti(60); S.progress(done, 4); if (used.size === cards.length) end(); } }]);
        };
        grid.append(el);
      });
      S.show(h('div', { class: 'desafio' }, h('p', { class: 'sub' }, 'Escolha uma carta. A turma toda participa!'), grid, h('div', { class: 'center' }, fin)));
      await over;
      S.finish(done >= 4 ? 3 : done >= 2 ? 2 : done >= 1 ? 1 : 0, [`${done} missões cumpridas`]);
    },
  });
})();
