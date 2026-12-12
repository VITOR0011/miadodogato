/* Miado do Gato · início, roteador, fundo */
(function () {
  const MG = (window.MG = window.MG || {});
  const { h } = MG;

  function home() {
    const st = MG.solo.totalStars();
    const root = h('section', { class: 'screen home' },
      h('div', { class: 'home-top' }, MG.soundBtn()),
      h('div', { class: 'home-hero' },
        h('div', { class: 'home-mia', html: MG.miaSVG('happy') }),
        h('div', { class: 'home-txt' },
          h('div', { class: 'eyebrow' }, 'Biologia · 2º ano · IFBA Irecê'),
          h('h1', null, 'Miado do ', h('span', { class: 'grad' }, 'Gato')),
          h('p', { class: 'lead' }, 'Síndrome de cri-du-chat (5p−): descubra, jogue e vire especialista em cariótipos.'),
          h('div', { class: 'home-act' },
            h('a', { class: 'btn primary lg', href: '#/solo' }, '▶ Jogar sozinho'),
            h('a', { class: 'btn lg host-btn', href: '#/host' }, '📺 Modo Apresentador')),
          h('div', { class: 'home-sub' },
            h('button', { class: 'btn ghost sm', onclick: howto }, 'Como jogar'),
            h('button', { class: 'btn ghost sm', onclick: about }, 'Sobre'),
            st ? h('span', { class: 'chip' }, '★ ' + st + ' · ' + MG.solo.rankOf(st)) : null))),
      h('div', { class: 'home-cards' },
        card('🎮', 'Individual', '8 desafios: quiz, mito ou verdade, cariótipo, detetive e chefão.'),
        card('📺', 'Apresentador', 'Para a TV da sala: equipes, painel de pistas, buzzer, roleta e pódio.'),
        card('🧬', 'Conteúdo', 'Cromossomos, cariótipo, deleção do 5p, meiose e consequências.')));
    return root;
  }
  const card = (i, t, d) => h('div', { class: 'hcard' }, h('div', { class: 'hc-i' }, i), h('h3', null, t), h('p', null, d));

  function howto() {
    MG.modal('Como jogar', h('div', { class: 'prose' },
      h('p', null, h('b', null, 'Individual:'), ' passe pelos 8 desafios do mapa e ganhe até 3 estrelas em cada. Os títulos sobem conforme as estrelas.'),
      h('p', null, h('b', null, 'Apresentador:'), ' abra na TV, monte 2 a 5 equipes e escolha uma atividade. O professor ou um aluno conduz.'),
      h('p', null, h('b', null, 'Teclas (apresentador):'), ' ', h('kbd', null, '1'), '–', h('kbd', null, '5'), ' buzzer · ', h('kbd', null, 'A'), '–', h('kbd', null, 'D'), ' responder · ', h('kbd', null, 'Espaço'), ' revelar · ', h('kbd', null, 'Enter'), ' continuar · ', h('kbd', null, 'F'), ' tela cheia · ', h('kbd', null, 'M'), ' som · ', h('kbd', null, 'Esc'), ' menu.')));
  }
  function about() {
    MG.modal('Sobre', h('div', { class: 'prose' },
      h('p', null, 'Trabalho de Biologia sobre a Síndrome do Miado do Gato.'),
      h('p', null, 'Ana Beatriz Bastos Martins, Glenda Alecrim de Almeida, Lorrany Nascimento Rocha, Lukayan Neiva Barreto e Vitor da Costa.'),
      h('p', null, 'IFBA · Campus Irecê'), h('p', null, 'Docente: Marilia Mercia Lima Carvalho Carneiro.'),
      h('p', { class: 'dim' }, 'Conteúdo educativo; não substitui orientação médica.')));
  }

  function route() {
    const parts = (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean);
    MG.sfx && 0;
    document.body.classList.remove('host-mode');
    const r = parts[0] || '';
    if (r === 'solo') return parts[1] ? MG.solo.play(parts[1]) : MG.solo.map();
    if (r === 'host') return MG.host.open();
    MG.mount(home());
  }
  window.addEventListener('hashchange', route);

  /* fundo de partículas (cromossomos flutuando) */
  function bg() {
    const c = document.getElementById('bg'), x = c.getContext('2d');
    let W, H, P = [];
    const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; };
    size(); window.addEventListener('resize', size);
    for (let i = 0; i < 26; i++) P.push({ x: Math.random(), y: Math.random(), r: 4 + Math.random() * 10, v: 0.00005 + Math.random() * 0.0001, a: Math.random() * 6, c: ['#F5B73B', '#C9BDF5', '#7FD6C8', '#8F7FE0'][i % 4] });
    function f() {
      x.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v * 16; p.a += 0.004; if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        x.save(); x.translate(p.x * W, p.y * H); x.rotate(p.a); x.globalAlpha = 0.12; x.fillStyle = p.c;
        x.beginPath(); x.roundRect ? x.roundRect(-p.r / 2, -p.r * 1.4, p.r, p.r * 2.8, p.r / 2) : x.rect(-p.r / 2, -p.r * 1.4, p.r, p.r * 2.8); x.fill();
        x.restore();
      }
      requestAnimationFrame(f);
    }
    if (!MG.reduced()) f();
  }
  bg();
  route();
})();
