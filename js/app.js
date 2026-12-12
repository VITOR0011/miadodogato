/* Miado do Gato · início e roteador */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h } = MG;

  function heroSVG() {
    const H = 170, W = 34;
    const normal = MG.chrSVG(5, 30, 20, W, H, {}) + MG.chrSVG(5, 76, 20, W, H, {});
    const alt = MG.chrSVG(5, 190, 20, W, H, {}) + MG.chrSVG(5, 236, 20, W, H, { del: 0.7, ghost: true });
    return `<svg viewBox="0 0 320 220" class="hero-svg" role="img" aria-label="Par 5 normal e par 5 com deleção">
      ${normal}${alt}
      <g class="frag"><rect x="238" y="4" width="${W - 4}" height="20" rx="10" fill="#F5B73B"/></g>
      <text x="70" y="212" text-anchor="middle" fill="#C9BDF5" font-size="14" font-weight="700">par 5 normal</text>
      <text x="236" y="212" text-anchor="middle" fill="#F5B73B" font-size="14" font-weight="700">5p− (deleção)</text></svg>`;
  }

  function home() {
    const sp = MG.store.get('prog.solo', {}), sl = MG.store.get('prog.sala', {});
    const cnt = (p) => Object.values(p).reduce((s, x) => s + (x.stars || 0), 0);
    return h('section', { class: 'screen home' },
      h('div', { class: 'home-top' }, MG.soundBtn()),
      h('div', { class: 'home-hero' },
        h('div', { class: 'hh-txt' },
          h('div', { class: 'eyebrow' }, 'Biologia · IFBA Campus Irecê'),
          h('h1', null, 'Miado do ', h('span', { class: 'grad' }, 'Gato')),
          h('p', { class: 'lead' }, 'Aprenda genética jogando. Monte cariótipos, encontre o cromossomo 5 com deleção e enfrente o Dr. Gato.')),
        h('div', { class: 'hh-art' }, h('div', { class: 'hh-mia', html: MG.miaSVG('happy') }), h('div', { html: heroSVG() }))),
      h('div', { class: 'modes' },
        h('a', { class: 'mode solo', href: '#/solo' }, h('div', { class: 'm-i' }, '🎮'), h('h2', null, 'Jogar sozinho'), h('p', null, '8 fases com quiz, mito ou verdade, cariótipo, detetive e chefão.'),
          cnt(sp) ? h('span', { class: 'chip' }, '★ ' + cnt(sp) + ' / 24') : h('span', { class: 'chip' }, 'Individual'), h('span', { class: 'go' }, 'Jogar ▶')),
        h('a', { class: 'mode sala', href: '#/sala' }, h('div', { class: 'm-i' }, '📺'), h('h2', null, 'Modo Apresentador'), h('p', null, 'Para a TV da sala: todos jogam juntos levantando a mão, ficando em pé e falando.'),
          cnt(sl) ? h('span', { class: 'chip' }, '★ ' + cnt(sl) + ' / 30') : h('span', { class: 'chip' }, 'Turma toda'), h('span', { class: 'go' }, 'Abrir ▶'))),
      h('div', { class: 'home-foot' },
        h('button', { class: 'btn ghost sm', onclick: about }, 'Sobre o projeto'),
        h('button', { class: 'btn ghost sm', onclick: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen() }, '⛶ Tela cheia')));
  }
  function about() {
    MG.modal('Sobre', h('div', { class: 'prose' },
      h('p', null, 'Trabalho de Biologia sobre a Síndrome do Miado do Gato (cri-du-chat, 5p−).'),
      h('p', null, 'Ana Beatriz Bastos Martins, Glenda Alecrim de Almeida, Lorrany Nascimento Rocha, Lukayan Neiva Barreto e Vitor da Costa.'),
      h('p', null, 'IFBA · Campus Irecê · Docente: Marilia Mercia Lima Carvalho Carneiro.'),
      h('p', { class: 'dim' }, 'Conteúdo educativo; não substitui orientação médica.')));
  }

  function route() {
    const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean);
    let r = parts[0] || '';
    if (r === 'host' || r === 'apresentador') r = 'sala';
    if (r === 'solo' || r === 'sala') {
      MG.setMode(r);
      return parts[1] ? MG.play(parts[1]) : MG.map();
    }
    MG.setMode('solo');
    MG.mount(home());
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    if (e.key.toLowerCase() === 'm' && !e.ctrlKey) { MG.setMuted(!MG.muted); }
    if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); }
  });

  /* fundo */
  (function bg() {
    const c = document.getElementById('bg'), x = c.getContext('2d');
    let W, H; const P = [];
    const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
    size(); window.addEventListener('resize', size);
    for (let i = 0; i < 28; i++) P.push({ x: Math.random(), y: Math.random(), r: 5 + Math.random() * 10, v: 0.00006 + Math.random() * 0.00012, a: Math.random() * 6, c: ['#F5B73B', '#C9BDF5', '#7FD6C8', '#8F7FE0'][i % 4] });
    (function f() {
      x.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v * 16; p.a += 0.004; if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        x.save(); x.translate(p.x * W, p.y * H); x.rotate(p.a); x.globalAlpha = 0.13; x.fillStyle = p.c;
        x.beginPath(); x.roundRect ? x.roundRect(-p.r / 2, -p.r * 1.4, p.r, p.r * 2.8, p.r / 2) : x.rect(-p.r / 2, -p.r * 1.4, p.r, p.r * 2.8); x.fill(); x.restore();
      }
      if (!MG.reduced()) requestAnimationFrame(f);
    })();
  })();
  route();
})();
