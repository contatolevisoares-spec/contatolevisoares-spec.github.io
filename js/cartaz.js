/* Capa em cartazes: a mesma pessoa, impressa de um jeito diferente a cada troca.
   Cada cartaz tem uma cor, um elemento da marca, uma foto e um rabisco por cima.
   As fotos e as frases ficam em conteudo.js, em hero.cartazes. */
{
const { S, A, B, $, $$, root, reduce, fine, esc, LOGO, temZap } = APP, { CT, el: desenho, handmade } = A;
if (S.hero.versao === 'cartaz') {
const LISTA = S.hero.cartazes, secao = $('#inicio');
/* fundo, elemento atrás, lettering e texto */
const CORES = {
  lilas: ['var(--lilas)', 'var(--az)', '#fff', '#0D0D10'],
  coral: ['var(--coral)', 'var(--lima)', '#fff', '#0D0D10'],
  azul: ['var(--az)', 'var(--lilas)', 'var(--lima)', '#fff'],
  lima: ['var(--lima)', 'var(--coral)', 'var(--az)', '#0D0D10'],
  noite: ['#0D0D10', 'var(--az)', 'var(--coral)', '#fff'],
  papel: ['#ECECE5', 'var(--coral)', 'var(--az)', '#0D0D10']
};
/* Rabiscos na cabeça: o centro do rosto é 0,0 e a cabeça tem 100 de largura. [traço, preenchido] */
const R = {
  coroa: [['M-42 -34L-54 -74 -28 -57 -12 -94 8 -64 36 -90 38 -50 -42 -34', 1], ['M-40 -25L40 -41', 0], ['M-12 -62L-13 -52M12 -58L11 -50M-30 -50L-29 -44', 0]],
  fone: [['M46 -6C52 -86 -62 -90 -56 6', 0], ['M38 -10C42 -72 -52 -76 -47 2', 0], ['M36 -10C50 -14 60 -4 59 12S50 36 37 31 29 8 36 -10', 1], ['M-56 4C-66 6 -67 22 -62 30 -57 35 -51 32 -50 26', 0], ['M74 -34L76 -62 96 -70 95 -42M74 -34A6 5 0 1 0 62 -32 6 5 0 1 0 74 -34M95 -42A6 5 0 1 0 83 -39 6 5 0 1 0 95 -42', 0]],
  oculos: [['M-43 4C-41 -5 -19 -9 -14 -4 -11 11 -18 18 -27 19S-43 15 -43 4', 1], ['M-8 -7C-6 -15 18 -21 23 -14 25 2 18 9 7 10S-8 4 -8 -7', 1], ['M-14 -2C-13 -7 -10 -9 -8 -6M23 -13L39 -5', 0], ['M-36 7L-29 1M-1 -5L6 -11', 0]],
  ideia: [['M44 -62C28 -78 34 -106 56 -110S92 -92 82 -72C78 -64 76 -60 74 -52M46 -51L74 -53M48 -43L73 -45M54 -35L67 -36M52 -72C55 -84 60 -66 64 -80S70 -68 74 -80', 0], ['M24 -66L14 -62M22 -92L11 -96M36 -114L30 -124M94 -106L102 -114M102 -84L113 -82', 0]],
  raios: [['M-64 -22L-88 -30M-58 -48L-78 -66M-40 -68L-52 -92M-14 -78L-18 -104M14 -78L22 -104M38 -66L54 -88M56 -44L78 -60M62 -18L88 -24', 0]],
  /* os de baixo foram feitos para uma foto específica: o flash do celular, as curtidas saindo da tela e o brilho do fim de tarde */
  clique: [['M133 -88C136 -70 140 -65 158 -62 140 -59 136 -54 133 -36 130 -54 126 -59 108 -62 126 -65 130 -70 133 -88', 1], ['M133 -104L133 -120M162 -90L173 -102M174 -61L192 -60M160 -35L171 -23M106 -90L95 -102', 0]],
  curtidas: [['M-78 -44C-92 -54 -100 -62 -98 -71 -96 -80 -83 -80 -79 -71 -76 -80 -63 -81 -60 -72 -58 -62 -66 -54 -78 -44', 1], ['M-50 -86C-68 -98 -78 -109 -75 -120 -72 -132 -56 -131 -51 -119 -47 -132 -30 -132 -27 -121 -25 -109 -34 -98 -50 -86', 1], ['M-101 -104C-109 -110 -114 -115 -112 -120 -111 -126 -103 -126 -101 -120 -99 -126 -91 -126 -90 -121 -89 -115 -94 -110 -101 -104', 1], ['M-88 -36L-91 -28M-68 -40L-66 -31', 0]],
  brilhos: [['M-66 -98C-63 -80 -58 -75 -40 -72 -58 -69 -63 -64 -66 -46 -69 -64 -74 -69 -92 -72 -74 -75 -69 -80 -66 -98', 1], ['M76 -86C78 -74 82 -70 94 -68 82 -66 78 -62 76 -50 74 -62 70 -66 58 -68 70 -70 74 -74 76 -86', 1], ['M112 -36C113 -28 116 -25 124 -24 116 -23 113 -20 112 -12 111 -20 108 -23 100 -24 108 -25 111 -28 112 -36', 1], ['M-28 -84L-22 -92M8 -92L10 -104M40 -84L46 -94', 0]]
};
const risco = (k, larg = 4.2, [dx = 0, dy = 0, gira = 0, tam = 1] = []) => `<svg class="cz-risco" viewBox="-120 -130 240 240" aria-hidden="true"><g class="aj" transform="translate(${dx} ${dy}) rotate(${gira}) scale(${tam})">${[0, 1, 2].map(q => `<g class="q${q}">${(R[k] || []).map(([d, cheio], i) => `<path pathLength="1" class="${cheio ? 'ch' : ''}" stroke-width="${(larg / tam).toFixed(2)}" d="${handmade(d, 11 + i * 7 + q * 31, 1.5)}"/>`).join('')}</g>`).join('')}</g></svg>`;

const cz = document.createElement('div'); cz.className = 'cz';
const papel = p => {
  const c = CORES[p.cor] || CORES.lilas, [x, y, l] = p.rosto, e = document.createElement('div'); e.className = `cz-folha ${p.firme ? 'firme' : ''}`;
  e.style.cssText = `--cb:${c[0]};--cf:${p.corForma ? CT[p.corForma][0] : c[1]};--cl:${p.corLetra || c[2]};--ct:${c[3]};--cr:${p.corRabisco ? CT[p.corRabisco]?.[0] || p.corRabisco : c[3]};--rx:${x / 100};--ry:${y / 100};--rl:${l / 100};--ar:${p.medida[1] / p.medida[0]};--gl:${p.giro || 0}deg;--ge:${p.inclina || 0}deg;--hz:${p.tamanho || 1};--hd:${p.desvio || 0};--hzm:${p.tamanhoCel || 1};--hdm:${p.desvioCel || 0}${p.lugarNota ? `;--nx:${p.lugarNota[0]};--ny:${p.lugarNota[1]}` : ''}`;
  const rab = p.rabisco ? risco(p.rabisco, 4.2, p.ajuste) : '', atras = p.rabisco === 'raios';
  e.innerHTML = `<div class="cz-forma">${desenho(p.forma)}</div>${atras ? rab : ''}${p.copias ? [1, 2].map(n => `<img class="cz-foto cz-copia c${n}" src="${esc(p.foto)}" alt="" draggable="false">`).join('') : ''}<img class="cz-foto principal" src="${esc(p.foto)}" width="${p.medida[0]}" height="${p.medida[1]}" alt="${esc(p.descricao || 'Foto do ' + S.nome)}" decoding="async" draggable="false">${atras ? '' : rab}<p class="cz-nota">${esc(p.nota || '')}</p><div class="cz-bloco"></div><div class="cz-letra${p.adesivo ? ' adesivo' : ''}">${LOGO}</div>`;
  return e;
};
cz.innerHTML = `<div class="cz-pilha" id="czPilha"></div><div class="cz-texto"><p class="cz-olho">${esc(S.hero.eyebrow)}</p><h1>${esc(S.hero.titulo)}</h1><div class="cz-acao"><a class="pill" href="#trabalhos">Ver trabalhos ↓</a>${temZap || S.mostrarEspacos ? '<a class="pill ghost so-pc" data-wa href="#contato">Falar no WhatsApp</a>' : ''}</div></div>
  <div class="cz-troca" role="group" aria-label="Trocar o cartaz">${LISTA.map((p, i) => `<button type="button" data-i="${i}" aria-label="Cartaz ${i + 1} de ${LISTA.length}" aria-pressed="false">${desenho(p.forma)}</button>`).join('')}</div>`;
secao.append(cz); if (temZap) APP.ligaZap(cz);
const pilha = $('#czPilha'), bts = $$('.cz-troca button', cz); let atual = -1, trocando = false, auto = !reduce, relogio = 0, visivel = true;

/* a mesma estrela que vira dia em noite abre o próximo cartaz */
const estrela = (cx, cy, r) => { const p = []; for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 + i * Math.PI / 10 + r / 2600, q = i % 2 ? r * .5 : r; p.push(`${(cx + Math.cos(a) * q).toFixed(1)}px ${(cy + Math.sin(a) * q).toFixed(1)}px`); } return `polygon(${p.join(',')})`; };
async function vai(i, de) {
  i = (i + LISTA.length) % LISTA.length; if (trocando || i === atual) return; trocando = true;
  const p = LISTA[i], nova = papel(p), im = $('.principal', nova), velha = pilha.lastElementChild;
  await im.decode?.().catch(() => {});
  atual = i; bts.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  for (const v of ['--cb', '--ct', '--cl']) cz.style.setProperty(v, nova.style.getPropertyValue(v));
  root.style.setProperty('--czt', nova.style.getPropertyValue('--ct')); root.style.setProperty('--czb', nova.style.getPropertyValue('--cb'));
  pilha.append(nova); nova.classList.add('entra'); if (paralaxe) paralaxe(true);
  if (velha && !reduce) {
    const r = cz.getBoundingClientRect(), [cx, cy] = de || [r.width / 2, r.height * .4], longe = Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy)) / .47;
    await nova.animate({ clipPath: [estrela(cx, cy, 1), estrela(cx, cy, longe)] }, { duration: 760, easing: 'cubic-bezier(.55,0,.25,1)' }).finished.catch(() => {});
  }
  velha?.remove(); trocando = false; marca();
}
const marca = () => { clearTimeout(relogio); if (auto && visivel && !document.hidden) relogio = setTimeout(() => APP.aberta ? marca() : vai(atual + 1), S.hero.tempo || 5200); };
const pronto = i => { const im = new Image(); im.src = LISTA[(i + LISTA.length) % LISTA.length].foto; };

/* toque, arrasto e botões. Depois que a pessoa escolhe, para de trocar sozinho */
let x0 = null, y0 = 0; pilha.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
pilha.addEventListener('pointerup', e => {
  if (x0 === null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) return;
  const r = cz.getBoundingClientRect(); auto = false; vai(atual + (dx > 30 ? -1 : 1), [e.clientX - r.left, e.clientY - r.top]);
});
pilha.addEventListener('pointercancel', () => x0 = null);
$('.cz-troca', cz).onclick = e => { const b = e.target.closest('button'); if (!b) return; const r = cz.getBoundingClientRect(), q = b.getBoundingClientRect(); auto = false; vai(+b.dataset.i, [q.left + q.width / 2 - r.left, q.top + q.height / 2 - r.top]); };

/* profundidade: o mouse no computador, a rolagem no celular */
let paralaxe = null;
if (!reduce) {
  let mx = 0, my = 0, ax = 0, ay = 0, ys = -1, vivo = false;
  const passo = () => {
    if (!visivel || APP.aberta) { vivo = false; return; }
    ax += (mx - ax) * .08; ay += (my - ay) * .08; const y = Math.min(scrollY, innerHeight), mexe = Math.abs(mx - ax) + Math.abs(my - ay) > .002 || y !== ys; ys = y;
    cz.style.setProperty('--ax', ax.toFixed(4)); cz.style.setProperty('--ay', ay.toFixed(4)); cz.style.setProperty('--sy', y.toFixed(1));
    if (mexe) requestAnimationFrame(passo); else vivo = false;
  };
  paralaxe = () => { if (!vivo) { vivo = true; requestAnimationFrame(passo); } };
  if (fine) secao.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; paralaxe(); }, { passive: true });
  addEventListener('scroll', () => { if (visivel) paralaxe(); }, { passive: true });
}
new IntersectionObserver(es => { visivel = es[0].isIntersecting; cz.classList.toggle('viva', visivel); marca(); if (visivel && paralaxe) paralaxe(); }).observe(cz);
document.addEventListener('visibilitychange', marca);
const inicio = root.dataset.mode === 'night' ? Math.max(0, LISTA.findIndex(p => p.cor === 'noite')) : 0;
vai(inicio).then(() => { cz.classList.add('pronta'); (window.requestIdleCallback || (f => setTimeout(f, 900)))(() => LISTA.forEach((_, i) => pronto(i))); });
addEventListener('themechange', () => { const n = LISTA.findIndex(p => p.cor === 'noite'); if (n < 0) return; if (root.dataset.mode === 'night') vai(n); else if (atual === n) vai(0); });
APP.cartaz = { vai: i => { auto = false; return vai(i); }, get atual() { return atual; } };
}
}
