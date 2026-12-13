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
    const P = MG.store.get('prog.solo', {});
    const st = Object.values(P).reduce((x, y) => x + (y.stars || 0), 0), n = MG.levels.length;
    const learn = [
      ['Cromossomos e cariótipo', 'O que são cromossomos, pares e como o cariótipo é montado.'],
      ['A síndrome 5p−', 'Deleção do braço curto do cromossomo 5 e o choro que lembra um miado.'],
      ['Deleção e meiose', 'Como o pedaço se perde na divisão celular e por que isso acontece.'],
      ['Diagnóstico e vida', 'Exames, nomenclatura 46,XX,del(5p) e cuidados ao longo da vida.'],
    ];
    return h('div', { class: 'site' },
      h('nav', { class: 'nav' },
        h('a', { class: 'logo', href: '#/' }, h('img', { src: 'assets/favicon.svg', alt: '', width: 34, height: 34 }), h('span', null, 'Miado do Gato')),
        h('div', { class: 'nav-r' }, h('a', { href: '#fases', class: 'nl', onclick: (e) => { e.preventDefault(); document.getElementById('fases').scrollIntoView({ behavior: 'smooth' }); } }, 'Fases'),
          h('a', { href: '#sobre', class: 'nl', onclick: (e) => { e.preventDefault(); about(); } }, 'Sobre'), MG.soundBtn())),
      h('section', { class: 'hero' },
        h('div', { class: 'hero-txt' },
          h('span', { class: 'badge' }, 'Jogo educativo de Biologia'),
          h('h1', null, 'Descubra a Síndrome do ', h('span', { class: 'grad' }, 'Miado do Gato')),
          h('p', { class: 'lead' }, 'Monte cariótipos, encontre o cromossomo 5 com deleção e enfrente o Dr. Gato. Aprenda genética de verdade, jogando.'),
          h('div', { class: 'hero-cta' },
            h('a', { class: 'btn primary xl', href: '#/solo' }, st ? 'Continuar jogando' : 'Jogar agora', h('span', { html: MG.icon('play') })),
            h('button', { class: 'btn ghost xl', onclick: () => document.getElementById('fases').scrollIntoView({ behavior: 'smooth' }) }, 'Ver as fases')),
          h('div', { class: 'stats' },
            stat(n, 'fases'), stat(MG.Q.length + MG.TF.length, 'perguntas e afirmações'), stat(n * 3, 'estrelas para ganhar'))),
        h('div', { class: 'hero-card' },
          h('div', { class: 'hc-mia', html: MG.miaSVG('happy') }),
          h('div', { html: heroSVG() }),
          h('p', { class: 'hc-cap' }, 'A síndrome acontece quando o cromossomo 5 perde a ponta do braço curto (5p).'))),
      h('section', { class: 'sec', id: 'fases' },
        h('h2', null, 'Fases do jogo'), h('p', { class: 'sec-d' }, 'Oito desafios diferentes: do quiz ao chefão final.'),
        h('div', { class: 'feat' }, MG.levels.map((l, i) => h('a', { class: 'fcard', href: '#/solo/' + l.id, style: { '--c': l.color } },
          h('div', { class: 'lc-ico', html: MG.icon(l.icon) }), h('b', null, l.name), h('span', null, l.desc))))),
      h('section', { class: 'sec' },
        h('h2', null, 'O que você vai aprender'),
        h('div', { class: 'learn' }, learn.map((x, i) => h('div', { class: 'lrn' }, h('span', { class: 'lrn-n' }, i + 1), h('div', null, h('b', null, x[0]), h('p', null, x[1])))))),
      h('footer', { class: 'footer' },
        h('div', null, h('b', null, 'Miado do Gato'), h('p', null, 'Trabalho de Biologia · IFBA Campus Irecê')),
        h('div', { class: 'foot-r' }, h('p', null, 'Ana Beatriz Bastos Martins · Glenda Alecrim de Almeida · Lorrany Nascimento Rocha · Lukayan Neiva Barreto · Vitor da Costa'), h('p', { class: 'dim' }, 'Docente: Marilia Mercia Lima Carvalho Carneiro. Conteúdo educativo; não substitui orientação médica.'))));
  }
  const stat = (v, l) => h('div', { class: 'stat' }, h('b', null, String(v)), h('span', null, l));
  function about() {
    MG.modal('Sobre', h('div', { class: 'prose' },
      h('p', null, 'Trabalho de Biologia sobre a Síndrome do Miado do Gato (cri-du-chat, 5p−).'),
      h('p', null, 'Ana Beatriz Bastos Martins, Glenda Alecrim de Almeida, Lorrany Nascimento Rocha, Lukayan Neiva Barreto e Vitor da Costa.'),
      h('p', null, 'IFBA · Campus Irecê · Docente: Marilia Mercia Lima Carvalho Carneiro.'),
      h('p', { class: 'dim' }, 'Conteúdo educativo; não substitui orientação médica.')));
  }

  function route() {
    const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean);
    const r = parts[0] || '';
    if (['solo', 'sala', 'host', 'apresentador', 'jogar'].includes(r)) return parts[1] ? MG.play(parts[1]) : MG.map();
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
