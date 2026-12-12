/* Miado do Gato · desenho de cromossomos, cariótipo e a mascote Mia (SVG) */
(function () {
  const MG = (window.MG = window.MG || {});
  let uid = 0;

  // tamanhos relativos (Mb) e posição do centrômero (fração do braço curto)
  MG.LEN = { 1: 249, 2: 243, 3: 198, 4: 191, 5: 181, 6: 171, 7: 159, 8: 146, 9: 141, 10: 136, 11: 135, 12: 134, 13: 115, 14: 107, 15: 102, 16: 90, 17: 83, 18: 80, 19: 59, 20: 64, 21: 47, 22: 51, X: 156, Y: 57 };
  MG.PF = { 1: .48, 2: .38, 3: .47, 4: .27, 5: .27, 6: .36, 7: .38, 8: .31, 9: .34, 10: .30, 11: .39, 12: .27, 13: .12, 14: .15, 15: .18, 16: .45, 17: .33, 18: .31, 19: .46, 20: .47, 21: .22, 22: .22, X: .40, Y: .28 };
  MG.chrH = (k, s = 1.5) => (24 + (MG.LEN[k] - 47) * 0.22) * s;

  function rng(seed) {
    let a = (seed * 2654435761) >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const seedOf = (k) => (typeof k === 'number' ? k : k.charCodeAt(0) * 7) + 3;

  /* Um cromossomo: x,y = canto superior ORIGINAL; h = comprimento total; o.del = fração do braço p perdida */
  MG.chrSVG = function (k, x, y, w, h, o = {}) {
    const id = 'cp' + (++uid);
    const pf = MG.PF[k] || 0.4;
    const col = o.col || '#C9BDF5';
    const dark = o.dark || 'rgba(70,50,150,.42)';
    const del = o.del || 0;
    const pFull = h * pf, removed = pFull * del;
    const pArm = Math.max(6, pFull - removed), qArm = h * (1 - pf);
    const top = y + (pFull - pArm);
    const r = w / 2, nh = w * 0.42, nw = w * 0.58;
    const ph = Math.max(2, pArm - nh / 2), qh = Math.max(2, qArm - nh / 2);
    const shapes =
      `<rect x="${x}" y="${top}" width="${w}" height="${ph}" rx="${Math.min(r, ph / 2)}"/>` +
      `<rect x="${x}" y="${top + pArm + nh / 2}" width="${w}" height="${qh}" rx="${Math.min(r, qh / 2)}"/>` +
      `<rect x="${x + (w - nw) / 2}" y="${top + pArm - nh / 2 - 3}" width="${nw}" height="${nh + 6}"/>`;
    const rnd = rng(seedOf(k));
    const tot = pArm + qArm;
    let bands = '';
    for (let i = 0; i < 9; i++) {
      const by = top + ((i + rnd() * 0.5) / 9) * tot;
      const bh = (0.03 + rnd() * 0.05) * tot;
      bands += `<rect x="${x - 1}" y="${by}" width="${w + 2}" height="${bh}"/>`;
    }
    const ghost = o.ghost && removed > 0
      ? `<rect x="${x}" y="${y}" width="${w}" height="${removed}" rx="${Math.min(r, removed / 2)}" fill="none" stroke="#F5B73B" stroke-width="2" stroke-dasharray="5 4" class="ghost"/>`
      : '';
    return `<g class="chr ${o.cls || ''}" data-k="${k}" ${o.side != null ? `data-side="${o.side}"` : ''}>` +
      `<clipPath id="${id}">${shapes}</clipPath>` +
      `<g fill="${col}">${shapes}</g><g clip-path="url(#${id})" fill="${dark}">${bands}</g>${ghost}` +
      `<rect class="hit" x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" fill="transparent"/></g>`;
  };

  /* Cariótipo completo em SVG.
     o = { pairs:[1..22], sex:'XX'|'XY'|null, del:{k,side,frac}|null, labels:bool, cols, scale, ghost, hl } */
  MG.karyo = function (o) {
    const W = o.w || 18, G = 5, S = o.scale || 1.5, cols = o.cols || 7, PAD = 24;
    const slotW = 2 * W + G + PAD;
    const items = o.pairs.map((k) => ({ ch: [k, k], label: String(k), k }));
    if (o.sex) items.push({ ch: o.sex === 'XY' ? ['X', 'Y'] : ['X', 'X'], label: o.sex, sex: true, k: 'sex' });
    const rows = [];
    for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
    let y0 = 10, body = '', maxCols = 0;
    rows.forEach((row) => {
      maxCols = Math.max(maxCols, row.length);
      const maxP = Math.max(...row.map((it) => Math.max(...it.ch.map((c) => MG.chrH(c, S) * MG.PF[c]))));
      const maxQ = Math.max(...row.map((it) => Math.max(...it.ch.map((c) => MG.chrH(c, S) * (1 - MG.PF[c])))));
      const yc = y0 + maxP;
      row.forEach((it, i) => {
        const sx = 8 + i * slotW + PAD / 2;
        if (o.hl != null && it.k === o.hl) {
          body += `<rect class="hl" x="${sx - 8}" y="${yc - maxP - 8}" width="${2 * W + G + 16}" height="${maxP + maxQ + 16}" rx="12" fill="rgba(245,183,59,.12)" stroke="#F5B73B" stroke-width="2.5"/>`;
        }
        it.ch.forEach((c, side) => {
          const h = MG.chrH(c, S);
          const isDel = o.del && it.k === o.del.k && side === o.del.side;
          body += MG.chrSVG(c, sx + side * (W + G), yc - h * MG.PF[c], W, h, {
            side, cls: 'p' + it.k, del: isDel ? o.del.frac : 0, ghost: isDel && o.ghost,
            col: it.sex ? '#7FD6C8' : '#C9BDF5',
          });
        });
        if (o.labels !== false) {
          body += `<text x="${sx + W + G / 2}" y="${yc + maxQ + 22}" text-anchor="middle" font-size="15" font-weight="700" fill="${o.hl != null && it.k === o.hl ? '#F5B73B' : '#C9BDF5'}">${it.label}</text>`;
        }
      });
      y0 = yc + maxQ + (o.labels !== false ? 34 : 18);
    });
    const vbW = 16 + maxCols * slotW, vbH = y0 + 4;
    return `<svg class="karyo" viewBox="0 0 ${vbW} ${vbH}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Cariótipo humano">${body}</svg>`;
  };

  /* Par de cromossomos solto (para bandejas) */
  MG.pairSVG = function (k, s = 1.5, boxH = 120) {
    const W = 16, G = 4, h = MG.chrH(k, s), y = boxH - 6 - h;
    return `<svg viewBox="0 0 ${2 * W + G + 8} ${boxH}" xmlns="http://www.w3.org/2000/svg">` +
      MG.chrSVG(k, 4, y, W, h) + MG.chrSVG(k, 4 + W + G, y, W, h) + `</svg>`;
  };

  /* ---------- Mia, a mascote ---------- */
  MG.miaSVG = function (mood = 'idle', boss = false) {
    const body = boss ? '#CDBBFF' : '#E9E3FF';
    const ink = '#1B1340';
    let eyes = '', mouth = '', extra = '';
    if (mood === 'happy') {
      eyes = `<path d="M28 56q7-12 14 0M58 56q7-12 14 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M42 71q8 9 16 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      extra = `<circle cx="26" cy="66" r="6" fill="#F3B7C8" opacity=".7"/><circle cx="74" cy="66" r="6" fill="#F3B7C8" opacity=".7"/>`;
    } else if (mood === 'sad') {
      eyes = `<ellipse cx="35" cy="56" rx="5" ry="7" fill="${ink}"/><ellipse cx="65" cy="56" rx="5" ry="7" fill="${ink}"/><path d="M26 44l16 5M74 44l-16 5" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<path d="M42 76q8-8 16 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      extra = `<path d="M70 62q4 7 0 10q-4-3 0-10z" fill="#7FB5F5"/>`;
    } else if (mood === 'wow') {
      eyes = `<circle cx="35" cy="54" r="8" fill="#fff"/><circle cx="65" cy="54" r="8" fill="#fff"/><circle cx="35" cy="54" r="4.5" fill="${ink}"/><circle cx="65" cy="54" r="4.5" fill="${ink}"/>`;
      mouth = `<ellipse cx="50" cy="75" rx="5" ry="6" fill="${ink}"/>`;
    } else if (mood === 'think') {
      eyes = `<ellipse cx="35" cy="54" rx="4.5" ry="6.5" fill="${ink}"/><path d="M58 55h14" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>`;
      mouth = `<path d="M44 74q6-3 12 1" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else {
      eyes = `<ellipse cx="35" cy="54" rx="4.5" ry="6.5" fill="${ink}"/><ellipse cx="65" cy="54" rx="4.5" ry="6.5" fill="${ink}"/><circle cx="36.5" cy="51.5" r="1.6" fill="#fff"/><circle cx="66.5" cy="51.5" r="1.6" fill="#fff"/>`;
      mouth = `<path d="M43 71q3 4 7 0q4 4 7 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }
    const glasses = boss
      ? `<circle cx="35" cy="54" r="11" fill="none" stroke="#F5B73B" stroke-width="3"/><circle cx="65" cy="54" r="11" fill="none" stroke="#F5B73B" stroke-width="3"/><path d="M46 54h8" stroke="#F5B73B" stroke-width="3"/>`
      : '';
    const coat = boss ? `<path d="M22 92l16-10 12 10 12-10 16 10v10H22z" fill="#fff"/><path d="M50 92l-6 10h12z" fill="#F5B73B"/>` : '';
    return `<svg viewBox="0 0 100 104" xmlns="http://www.w3.org/2000/svg" class="mia-svg mood-${mood}" role="img" aria-label="Mia, a gata">` +
      coat +
      `<path d="M14 40L20 10 40 26Z M86 40L80 10 60 26Z" fill="${body}"/><path d="M21 32l3-13 11 9Z M79 32l-3-13-11 9Z" fill="#F3B7C8"/>` +
      `<ellipse cx="50" cy="60" rx="38" ry="33" fill="${body}"/>` + extra + eyes + glasses +
      `<path d="M46 63h8l-4 5z" fill="#F08FA8"/>` + mouth +
      `<path d="M10 58l17 3M10 67l17-1M90 58L73 61M90 67L73 66" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" opacity=".55"/></svg>`;
  };
})();
