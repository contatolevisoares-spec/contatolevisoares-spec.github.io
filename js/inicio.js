/* Página inicial: capa (texto e versão sem WebGL), letreiro, janela com as pastas,
   projetos em destaque, serviços ao vivo, processo, comparação e contato. */
{
const { S, B, A, $, $$, root, reduce, fine, clamp, esc, memo, LOGO, STAR, marcas, foto, img, vaga, aviso, temZap, noAr, wa, comOlhos } = APP;
const { CT, NOMES, el: desenho } = A;

/* ---------- textos ---------- */
const mes = new Date().toLocaleDateString('pt-BR', { month: 'long' });
const AGENDA = S.agenda.replace('{mes}', mes);
$('#hEyebrow').textContent = S.hero.eyebrow; $('#hTitle').textContent = S.hero.titulo; $('#hSub').textContent = S.hero.sub; $('#porTras').textContent = S.hero.porTras;
$('#url').textContent = `${S.dominio}/area-de-trabalho`;
$('#fName').textContent = `${S.nome} · ${S.cidade}`; $('#fYear').textContent = `© ${new Date().getFullYear()}`;

/* =====================================================================
   CAPA
   ===================================================================== */
const logoPath = new Path2D(B.LOGO_D), starPath2D = new Path2D(B.STAR_D);
function heroLayout(W, H) {
  const small = W < 760;
  const mx = small ? 12 : Math.max(24, W * .06), mtop = small ? 72 : Math.max(86, H * .1), mbot = small ? 20 : Math.max(56, H * .09);
  const PW = W - 2 * mx, PH = H - mtop - mbot;
  let lt, star, me, ui;
  if (small) {
    lt = { x: PW * .07, y: PH * .07, w: PW * .7 };
    star = { cx: PW * .6, cy: PH * .8, R: PW * .46 };
    me = { h: PH * .46 };
    ui = { x: PW * .07, w: PW * .9 };
  } else {
    lt = { x: PW * .05, y: PH * .11, w: Math.min(PW * .4, 600, PH * .3 * B.LOGO_W / B.LOGO_H) };
    star = { cx: PW * .66, cy: PH * .5, R: Math.min(PH * .47, PW * .28) };
    me = { h: PH * .94 };
    ui = { x: PW * .05, w: Math.min(PW * .42, 560) };
  }
  lt.h = lt.w * B.LOGO_H / B.LOGO_W;
  ui.y = lt.y + lt.h + (small ? 18 : 30);
  me.w = me.h * 824 / 1500; me.x = star.cx - me.w / 2; me.y = PH - me.h;
  return { W, H, small, mx, mtop, mbot, PW, PH, star, let: lt, me, ui, compact: !small && (PH < 640 || H > W * 1.05) };
}
function themeColors() { const n = root.dataset.mode === 'night'; return { night: n, ink: n ? '#F2F2EE' : '#0D0D10', inv: n ? '#17171B' : '#F1F1EC', soft: n ? '#9D9DA4' : '#5A5A61', face: n ? '#141417' : '#F3F3EF' }; }
function starXform(ctx, s, base) { const k = 2 * s.R / B.STAR_W; ctx.setTransform(base[0] * k, 0, 0, base[0] * k, base[0] * (s.cx - B.STAR_W / 2 * k) + base[1], base[0] * (s.cy - B.STAR_H / 2 * k) + base[2]); }
function letterXform(ctx, g, base) { const k = g.w / B.LOGO_W; ctx.setTransform(base[0] * k, 0, 0, base[0] * k, base[0] * g.x + base[1], base[0] * g.y + base[2]); }
/* desenha o pôster num contexto 2D já escalado por dpr */
function drawArt(ctx, L, dpr, opaque, ox = 0, oy = 0) {
  const { PW, PH } = L, c = themeColors(), base = [dpr, ox * dpr, oy * dpr], s = L.star;
  ctx.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
  if (opaque) { ctx.fillStyle = c.face; ctx.fillRect(0, 0, PW, PH); }
  // estrela com grão
  const sc = document.createElement('canvas'); sc.width = Math.ceil(PW * dpr); sc.height = Math.ceil(PH * dpr);
  const sx = sc.getContext('2d', { willReadFrequently: true }); starXform(sx, s, [dpr, 0, 0]); sx.fillStyle = '#2552FF'; sx.fill(starPath2D);
  const bx = Math.max(0, (s.cx - s.R * 1.1) * dpr | 0), by = Math.max(0, (s.cy - s.R * 1.1) * dpr | 0), bw = Math.min(sc.width - bx, s.R * 2.2 * dpr | 0), bh = Math.min(sc.height - by, s.R * 2.2 * dpr | 0);
  if (bw > 0 && bh > 0) { const d = sx.getImageData(bx, by, bw, bh), a = d.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3]) { const n = (Math.random() - .5) * 56; a[i] += n * .6; a[i + 1] += n * .8; a[i + 2] += n; } sx.putImageData(d, bx, by); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(sc, ox * dpr, oy * dpr);
  letterXform(ctx, L.let, base); ctx.fillStyle = c.ink; ctx.fill(logoPath, 'evenodd');
  // onde o traço cruza a estrela ele vira a cor do vidro
  ctx.save(); starXform(ctx, s, base); ctx.clip(starPath2D); letterXform(ctx, L.let, base); ctx.fillStyle = c.inv; ctx.fill(logoPath, 'evenodd'); ctx.restore();
  ctx.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
  ctx.fillStyle = c.soft; ctx.font = '800 12px Urbanist, sans-serif'; if ('letterSpacing' in ctx) ctx.letterSpacing = '1.4px';
  const p = 22, up = t => t.toUpperCase();
  ctx.textAlign = 'left'; ctx.fillText(up(`${S.nome} · designer gráfico`), p, p + 10);
  if (!L.small) { ctx.textAlign = 'right'; ctx.fillText(up(S.cidade), PW - p, p + 10); ctx.fillStyle = '#2552FF'; 
    /* em telas mais quadradas a cadeira cobriria a agenda, então ela sobe para baixo da cidade */
    const cobre = PW - p - ctx.measureText(up(AGENDA)).width < L.me.x + L.me.w * .97;
    ctx.fillText(up(AGENDA), PW - p, cobre ? p + 30 : PH - p);
  }
}

/* a capa tem a altura da tela com as barras do navegador à mostra */
const cpin = $('.cpin'), altoCapa = () => cpin.clientHeight || innerHeight;
/* as quatro artes que ficam atrás do vidro, em volta do Levi */
const behind = $('#behind'), behindT = $('#behindT'), hartes = $('#heroArtes');
hartes.innerHTML = S.hero.artes.map(v => `<div class="hart">${img(v, { sizes: '(max-width:760px) 34vw, 22vw' })}</div>`).join('');
const HA = $$('.hart', hartes);
function posArtes() {
  const W = innerWidth, H = altoCapa(), small = W < 760;
  /* [centro x, centro y, largura] em fração da tela, e o giro */
  const lugar = small ? [[.17, .55, .27, -7], [.83, .47, .30, 6], [.15, .80, .25, 5], [.87, .76, .26, -6]]
                      : [[.875, .30, .155, 5], [.485, .175, .185, -5], [.885, .765, .165, -4], [.47, .855, .20, 4]];
  HA.forEach((n, i) => {
    const [x, y, l, g] = lugar[i % 4], ar = Math.max(.72, Math.min(1.75, foto(S.hero.artes[i]).ar || 1)), w = Math.min(l * W, (small ? .2 : .36) * H * ar);
    Object.assign(n.style, { width: w + 'px', height: w / ar + 'px', left: x * W - w / 2 + 'px', top: y * H - w / ar / 2 + 'px' }); n.dataset.g = g; n.dataset.dx = (x - .64) * 60;
  });
}
let ultimoB = -1;
/* q: 0 = vidro inteiro, 1 = vidro no chão. resto: quanto ainda se rola depois disso */
function atras(q, resto = 0) {
  const chave = q * 1000 + resto; if (Math.abs(chave - ultimoB) < .5) return; ultimoB = chave;
  behind.style.visibility = q > .12 ? 'visible' : 'hidden';
  const t = clamp((q - .45) / .4); behindT.style.opacity = t; behindT.style.translate = `0 ${(1 - t) * 30 - resto * 40}px`;
  HA.forEach((n, i) => {
    const p = clamp((q - .16 - i * .07) / .42), e = 1 - (1 - p) ** 3;
    n.style.opacity = clamp(p * 2.4); n.style.transform = `translate3d(${(n.dataset.dx * (1 - e) * -2).toFixed(1)}px,${((1 - e) * 130 - resto * (30 + i * 26)).toFixed(1)}px,0) rotate(${(n.dataset.g * (1.6 - .6 * e)).toFixed(2)}deg) scale(${(.72 + .28 * e).toFixed(3)})`;
  });
}

function placeHeroCopy() {
  const L = heroLayout(innerWidth, altoCapa()), ui = $('#heroUI'), c = $('#hcopy'), me = $('#heroMe');
  ui.style.width = L.PW + 'px'; ui.style.height = L.PH + 'px';
  Object.assign(c.style, { left: L.ui.x + 'px', top: L.ui.y + 'px', width: L.ui.w + 'px' });
  $('#hSub').style.display = L.compact ? 'none' : ''; $('#heroNote').style.display = L.compact ? 'none' : '';
  me.style.width = L.me.w + 'px'; me.style.height = L.me.h + 'px'; posArtes(); ultimoB = -1;
  if (!window.__gl) { ui.style.transform = `translate(${L.mx}px,${L.mtop}px)`; me.style.transform = `translate(${L.mx + L.me.x}px,${L.mtop + L.me.y}px)`; }
  return L;
}
const ready = document.fonts ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
window.HERO = { heroLayout, drawArt, themeColors, atras, ready };
placeHeroCopy();
const meImg = $('#heroMe'), showMe = () => meImg.classList.add('on'); if (meImg.complete) showMe(); else meImg.onload = showMe;

/* sem WebGL: o mesmo pôster em 2D, que sobe e some ao rolar */
const fb = $('#fallback');
function fallback() {
  if (window.__gl) return;
  const L = placeHeroCopy(), d = Math.min(2, devicePixelRatio || 1); fb.style.display = 'block'; fb.width = innerWidth * d; fb.height = altoCapa() * d;
  const x = fb.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.save(); x.beginPath();
  if (x.roundRect) x.roundRect(L.mx, L.mtop, L.PW, L.PH, 22); else x.rect(L.mx, L.mtop, L.PW, L.PH);
  x.clip(); drawArt(x, L, d, true, L.mx, L.mtop); x.restore();
}
window.HERO.semWebGL = () => ready.then(fallback);
addEventListener('themechange', () => { if (fb.style.display === 'block') fallback(); });

/* =====================================================================
   LETREIRO, MANIFESTO, REVEALS, PROVA
   ===================================================================== */
const EXTRA = ['flor', 'olho', 'laco', 'lapis', 'sorriso', 'broto'];
const tk = (t, i, alt) => `<span>${esc(t.toUpperCase())}${alt || i % 2 ? `<i style="color:var(--${['lima', 'coral', 'lilas'][i % 3]});display:contents">${desenho(EXTRA[(i + (alt ? 3 : 0)) % 6])}</i>` : '<i data-star></i>'}</span>`;
$('#t1').innerHTML = S.letreiro1.map((t, i) => tk(t, i)).join('').repeat(4);
$('#t2').innerHTML = S.letreiro2.map((t, i) => tk(t, i, i % 2)).join('').repeat(4);
$$('.trow [data-star]').forEach(n => n.innerHTML = STAR);
$('#words').innerHTML = S.manifesto.split(' ').map(w => w.startsWith('*') ? `<span class="hl">${esc(w.slice(1))}</span>` : `<span>${esc(w)}</span>`).join(' ');
const wordEls = $$('#words span');

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); if (e.target.querySelector('#count')) countUp(); } }), { threshold: .2 });
function countUp() { const c = $('#count'), to = +S.marcasAtendidas || 0; if (reduce) { c.textContent = '+' + to; return; } const t0 = performance.now(); const f = t => { const k = clamp((t - t0) / 1500); c.textContent = '+' + Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

const TROCA = ['estrela', 'flor', 'sorriso', 'laco', 'olho', 'broto'];
let mrow = []; while (mrow.length < 10) mrow = mrow.concat(S.marcas);
const uma = mrow.map((b, i) => `<span>${esc(b)}</span>${desenho(TROCA[i % 6])}`).join('');
$('#mrow').innerHTML = uma + uma;
new IntersectionObserver(es => $('#mrow').classList.toggle('anda', es[0].isIntersecting)).observe($('#mrow'));
const DQ = S.depoimentos || [];
$('#quotes').innerHTML = DQ.length
  ? DQ.map((d, i) => `<figure class="quote" data-reveal style="--d2:${.1 + i * .08}s"><p>${esc(d.texto)}</p><figcaption class="who">${d.foto ? img(d.foto) : ''}<span><b>${esc(d.nome)}</b>${esc([d.cargo, d.empresa].filter(Boolean).join(', '))}</span></figcaption></figure>`).join('')
  : vaga('aqui entra o que um cliente disse', 'Uma ou duas frases, com nome e marca') + vaga('e aqui, outro cliente', 'Vale print de conversa, eu passo para texto');
if (!$('#quotes').children.length) { $('#quotes').remove(); $('.proof').classList.add('so'); }
$$('[data-reveal]').forEach(n => io.observe(n));

/* =====================================================================
   A JANELA: ÁREA DE TRABALHO
   ===================================================================== */
/* pasta desenhada com um elemento recortado dentro */
const pasta = (k, c) => `<svg viewBox="0 0 64 60" style="color:${CT[c][0]};--d:${CT[c][0]}"><path fill="currentColor" d="M3 13C3 8 5 5 10 5H23C26 5 27 6 29 8L33 12H54C59 12 61 14 61 19V49C61 54 59 57 54 57H10C5 57 3 54 3 49Z"/><path fill="#fff" opacity=".28" d="M3 21H61V19C61 14 59 12 54 12H33L29 8C27 6 26 5 23 5H10C5 5 3 8 3 13Z"/><svg x="17" y="22" width="30" height="30" viewBox="0 0 100 100" style="color:${CT[c][1]}" overflow="visible"><use href="#s-${k}"/></svg></svg>`;
const papel = k => `<svg viewBox="0 0 64 60" style="color:var(--ink);--d:var(--card)"><path fill="var(--card)" stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M13 3H40L53 16V57H13Z"/><path fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" d="M40 3V16H53"/><svg x="21" y="24" width="24" height="24" viewBox="0 0 100 100" style="color:var(--blue)" overflow="visible"><use href="#s-${k}"/></svg></svg>`;
const lixo = '<svg viewBox="0 0 64 60" fill="none" stroke="var(--ink)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path fill="var(--card)" d="M14 17L18 56H46L50 17"/><path d="M8 16L56 15M24 15L25 6H39L40 15"/><path stroke="var(--blue)" d="M25 26L27 47M39 26L37 47"/></svg>';
const APPS = {
  identidade: { t: 'Identidade Visual', ic: pasta('laco', 'az'), w: 780, h: 570 },
  criativos: { t: 'Criativos', ic: pasta('flor', 'lilas'), w: 640, h: 640 },
  vetores: { t: 'Vetores', ic: pasta('lapis', 'coral'), w: 560, h: 620 },
  uiux: { t: 'UI/UX', ic: pasta('janela', 'lima'), w: 580, h: 480 },
  sobre: { t: 'sobre-mim.txt', ic: papel('sorriso'), w: 520, h: 560 },
  fora: { t: 'fora-do-expediente', ic: papel('coracao'), w: 440, h: 460 },
  lixeira: { t: 'Lixeira', ic: lixo, w: 520, h: 640 },
  secreto: { t: 'orcamento_final_v7', ic: papel('estrela'), w: 520, h: 520 }
};
const ORDER = ['identidade', 'criativos', 'vetores', 'uiux', 'sobre', 'fora'];
const screen = $('#screen'), desk = $('.page[data-page="desk"]');
const casa = $('#casa'), vistos = new Set(memo.le('vistos', []));
const botao = (k, d = 0) => `<button class="icon${vistos.has(k) ? ' visto' : ''}" data-open="${k}" style="--d2:${d}s">${APPS[k].ic}<span>${APPS[k].t.replace(/([_-])/g, '$1<wbr>')}</span></button>`;
$('#icons').innerHTML = ORDER.map((k, i) => botao(k, .15 + i * .06)).join('');
const lixoBtn = document.createRange().createContextualFragment(botao('lixeira', .55)).firstChild; lixoBtn.classList.add('trash');
const placeTrash = () => { (innerWidth <= 760 ? $('#icons') : desk).appendChild(lixoBtn); }; placeTrash();
const segredo = () => { if ($('[data-open=secreto]', screen)) return; $('#icons').insertAdjacentHTML('beforeend', botao('secreto')); $('[data-open=secreto]', screen).classList.add('secreto'); };
const TODOS = [...ORDER, 'lixeira'], achou = () => TODOS.every(k => vistos.has(k));
if (achou()) segredo();

const feitos = S.projetos.filter(p => !p.espaco);
const caseView = i => {
  const p = feitos[i];
  return `<a class="mock" href="#projeto-${p.id}" data-abrir style="--fd:${p.fundo}">${img(p.abre || p.capa, { alt: p.nome, sizes: '540px' })}</a><p>${esc(p.sobre)}</p><div class="acoes"><a class="pill" href="#projeto-${p.id}">Abrir o projeto</a>${p.link ? `<a class="blink" href="${esc(p.link)}" target="_blank" rel="noopener">Ver no Behance</a>` : ''}</div>`;
};
const artesDe = t => S.artes.filter(a => a.tipo.includes(t));
const grade = (l, texto) => { const c = l.map(a => a.img ? img(a.img, { alt: a.nome, sizes: '220px' }) : vaga(a.nome, a.tipo[0] === 'Telas' ? 'print da tela' : '1080 x 1350')).join(''); return c ? `<div class="grid3">${c}</div>` : `<p>${texto}</p>`; };
const RENDER = {
  identidade: () => `<div class="case"><div class="clist">${feitos.map((p, i) => `<button data-case="${i}" class="${i ? '' : 'on'}">${esc(p.nome)}<small>${esc(p.tipo)}</small></button>`).join('')}</div><div class="cview">${caseView(0)}</div></div>`,
  criativos: () => grade(artesDe('Posts'), 'Os posts chegam em breve. Enquanto isso, o portfólio tem bastante coisa.') + '<div class="acoes" style="margin-top:18px"><a class="pill" href="#portfolio">Ver o portfólio inteiro</a></div>',
  vetores: () => `<div class="vgrid">${S.logos.filter(v => v.img || S.mostrarEspacos).map(v => v.img ? `<figure style="background:${esc(v.fundo || '#fff')}">${img(v.img, { alt: v.nome })}</figure>` : vaga(v.nome, 'logo em SVG')).join('')}</div>`,
  uiux: () => grade(artesDe('Telas'), 'As telas chegam em breve.') + '<p style="margin-top:16px">Este site, por exemplo, também conta.</p>',
  sobre: () => `<div class="fanta" style="width:88px">${A.rabisco('cafe', 'currentColor', 3, 4)}</div><p class="wtxt">${esc(S.sobre.join('\n\n'))}</p><div class="acoes"><a class="pill" href="#sobre">Ver a página inteira</a></div>`,
  fora: () => S.foraDoExpediente ? `<p>${esc(S.foraDoExpediente)}</p>` : vaga('o que você faz quando não está desenhando marca', 'Música, filme, bola, praia. Duas frases bastam.', { rabisco: 'oculos', estilo: 'min-height:230px' }) || '<p>Por enquanto, desenhando também.</p>',
  lixeira: () => `<div class="fanta">${A.rabisco('fantasma', 'currentColor', 3.4, 5)}</div><p class="trash-h">Erros que eu nunca vou cometer</p><ul class="lista erro">${S.lixeiraErros.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="trash-h">Frases que todo designer já ouviu</p><ul class="lista">${S.lixeiraFrases.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`,
  secreto: () => `<p class="trash-h">Você abriu tudo. Este arquivo não devia estar aqui.</p><ul class="lista conta">${S.orcamentoSecreto.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('')}</ul><div class="acoes"><a class="pill" href="#contato">Pedir um de verdade</a></div>`
};
const recadoEl = $('#recado'), ditos = new Set(memo.le('recados', [])); let recT;
/* cada recado aparece uma vez por visita e some sozinho */
function recado(id, t) { if (ditos.has(id)) return; ditos.add(id); memo.grava('recados', [...ditos]); recadoEl.textContent = t; recadoEl.classList.add('v'); clearTimeout(recT); recT = setTimeout(() => recadoEl.classList.remove('v'), 4200); }

const isMobile = () => innerWidth <= 760;
const wins = new Map(); let z = 10, cas = 0;
const front = w => { wins.delete(w.id); wins.set(w.id, w); w.el.style.zIndex = ++z; };
function closeWin(id, foco) {
  const w = wins.get(id); if (!w) return; wins.delete(id); barra();
  const a = w.el.animate(w.fundo ? [{ transform: 'translateY(100%)' }] : [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.92)' }], { duration: reduce ? 1 : 220, easing: 'ease-in', fill: 'forwards' });
  if (w.fundo) { root.classList.remove('travado'); w.fundo.style.pointerEvents = 'none'; w.fundo.animate({ opacity: [1, 0] }, { duration: reduce ? 1 : 220, fill: 'forwards' }).onfinish = () => w.fundo.remove(); }
  a.onfinish = () => w.el.remove(); if (foco) $(`[data-open="${id}"]`, screen)?.focus({ preventScroll: true });
}
/* no celular a pasta abre como uma folha que sobe de baixo: fecha no ×, no fundo ou puxando */
function sobeFolha(w) {
  const { el, id } = w; el.classList.add('sobe'); w.fundo = document.createElement('div'); w.fundo.className = 'cobre'; casa.append(w.fundo, el); root.classList.add('travado');
  w.fundo.onclick = () => closeWin(id, true); if (!reduce) w.fundo.animate({ opacity: [0, 1] }, 300);
  for (const n of [w.fundo, el]) n.addEventListener('touchmove', e => { const b = e.target.closest('.wbody'); if (!b || b.scrollHeight <= b.clientHeight + 1 && !e.target.closest('.clist')) e.preventDefault(); }, { passive: false });
  let y0 = null, dy = 0; const alca = [$('.grab', el), $('.wbar', el)];
  alca.forEach(n => n.addEventListener('pointerdown', e => { if (e.target.closest('.x')) return; y0 = e.clientY; dy = 0; n.setPointerCapture(e.pointerId); }));
  alca.forEach(n => n.addEventListener('pointermove', e => { if (y0 === null) return; dy = Math.max(0, e.clientY - y0); el.style.transform = `translateY(${dy}px)`; }));
  const solta = () => { if (y0 === null) return; y0 = null; if (dy > 80) closeWin(id, true); else { el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' }); el.style.transform = ''; } };
  alca.forEach(n => ['pointerup', 'pointercancel'].forEach(t => n.addEventListener(t, solta)));
  el.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) closeWin(id); });
}
function openApp(id, from, sozinha) {
  const P = APPS[id]; if (!P) return;
  if (!sozinha) {
    vistos.add(id); memo.grava('vistos', [...vistos]); $(`[data-open="${id}"]`, screen)?.classList.add('visto');
    if (id !== 'secreto' && achou() && !$('[data-open=secreto]', screen)) { segredo(); recado('segredo', 'opa, apareceu um arquivo novo aí'); }
  }
  if (wins.has(id)) { front(wins.get(id)); return; }
  const mob = isMobile();
  if (mob) [...wins.keys()].forEach(k => closeWin(k)); else if (wins.size >= 3) closeWin(wins.keys().next().value);
  if (wins.size === 2) recado('tres', 'três janelas abertas, já parece o meu computador');
  const SW = screen.clientWidth, SH = screen.clientHeight, w = Math.min(P.w, SW - 40), hh = Math.min(P.h, SH - 40);
  const x = clamp((SW - w) / 2 + 60 + (cas % 3) * 34, 20, Math.max(20, SW - w - 20)), y = clamp((SH - hh) / 2 - 10 + (cas % 3) * 26, 20, Math.max(20, SH - hh - 20)); cas++;
  const el = document.createElement('section'); el.className = 'win'; el.setAttribute('aria-label', P.t);
  el.innerHTML = `<div class="grab"></div><div class="wbar">${P.ic}${P.t}<button class="x" aria-label="Fechar ${P.t}">×</button></div><div class="wbody" data-lenis-prevent>${RENDER[id]()}</div>`;
  if (!mob) Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', maxHeight: hh + 'px' });
  const W0 = { id, el }; if (mob) sobeFolha(W0); else desk.appendChild(el); wins.set(id, W0); front(W0); barra();
  if (mob) el.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: reduce ? 1 : 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
  else {
    let ox = '50%', oy = '50%'; if (from) { const r = from.getBoundingClientRect(), s = screen.getBoundingClientRect(); ox = (r.left + r.width / 2 - s.left - x) + 'px'; oy = (r.top + r.height / 2 - s.top - y) + 'px'; }
    el.style.transformOrigin = `${ox} ${oy}`;
    el.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }], { duration: reduce ? 1 : 400, easing: 'cubic-bezier(.2,1.25,.4,1)' });
  }
  if (from) $('.x', el).focus({ preventScroll: true });
  el.addEventListener('pointerdown', () => front(W0));
  el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeWin(id, true); } });
  $('.x', el).onclick = e => { e.stopPropagation(); closeWin(id, true); };
  const bar = $('.wbar', el);
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('.x') || W0.fundo) return;
    const sx = e.clientX, sy = e.clientY, bx = el.offsetLeft, by = el.offsetTop; bar.setPointerCapture(e.pointerId);
    const mv = ev => { el.style.left = clamp(bx + ev.clientX - sx, -w + 90, screen.clientWidth - 90) + 'px'; el.style.top = clamp(by + ev.clientY - sy, 0, screen.clientHeight - 50) + 'px'; };
    const up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); };
    bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  });
  el.addEventListener('click', e => {
    const cb = e.target.closest('[data-case]'); if (!cb) return;
    $$('[data-case]', el).forEach(b => b.classList.toggle('on', b === cb)); const v = $('.cview', el); v.innerHTML = caseView(+cb.dataset.case);
    if (!reduce) v.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
  });
}
screen.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openApp(b.dataset.open, b); });
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); screen.classList.add('live'); if (!isMobile()) setTimeout(() => { if (!wins.size) openApp('identidade', null, true); }, 900); } }, { threshold: .3 }).observe(screen);

/* aba ferramentas */
$('#toolsPage').innerHTML = `<h3>As ferramentas da casa</h3><p class="sample">Os programas e as IAs que uso no dia a dia.</p>` + S.ferramentas.map(g => `<p class="cat">${esc(g.categoria)}</p><div class="tgrid">${g.itens.map(t => `<div class="tcard"><b>${esc(t.nome)}</b><span>${esc(t.uso)}</span></div>`).join('')}</div>`).join('');
const URLS = { desk: 'area-de-trabalho', tools: 'ferramentas' };
$$('.tab[data-page]').forEach(t => t.addEventListener('click', () => {
  const p = t.dataset.page;
  $$('.tab[data-page]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
  $$('.page', screen).forEach(x => x.classList.toggle('on', x.dataset.page === p));
  $('#url').textContent = `${S.dominio}/${URLS[p]}`;
}));

/* =====================================================================
   PROJETOS EM DESTAQUE
   ===================================================================== */
const seta = '<i><svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7"/></svg></i>';
const DEST = feitos.filter(p => p.destaque);
$('#vitrine').innerHTML = DEST.map((p, i) => `<a class="vcard" href="#projeto-${p.id}" data-cursor="abrir" style="--fd:${p.fundo};--tx:${p.texto};--i:${i}"><div class="vt"><p class="vk">${esc(p.tipo)}</p><h3>${esc(p.nome)}</h3><p class="vs">${esc(p.sobre)}</p><span class="va">${seta}Abrir o projeto</span></div><div class="vi">${img(p.abre || p.capa, { alt: '', sizes: '(max-width:900px) 96vw, 58vw' })}</div></a>`).join('')
  + `<div class="vtodos"><a class="pill" href="#portfolio">Ver o portfólio inteiro</a>${S.medicina ? '<a class="pill ghost" href="#medicina">Arte para medicina</a>' : ''}<a class="pill ghost" href="#ilustracoes">Abrir o caderno de ilustrações</a></div>`;
const vcards = $$('.vcard');

/* =====================================================================
   SERVIÇOS
   ===================================================================== */
const palco = $('#palco');
const poeS = k => $$('use', palco).forEach(u => u.setAttribute('href', '#s-' + k));
const poeC = c => { const [a, b] = CT[c], s = palco.style; s.setProperty('--mc', a); s.setProperty('--mt', b); s.setProperty('--mc2', c === 'lima' || c === 'lilas' ? '#0D0D10' : a); s.setProperty('--mc3', c === 'pr' ? '#fff' : c === 'az' ? '#5B86FF' : a); };
const grupo = (el, itens, cls, fn) => { el.innerHTML = itens.map(([k, x, n], i) => `<button type="button" class="${cls}" data-k="${k}" aria-label="${n}" aria-pressed="${!i}">${x}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', el).forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.k); }; fn(itens[0][0]); };
grupo($('#osim'), ['olho', 'flor', 'sorriso', 'laco', 'broto'].map(k => [k, desenho(k), NOMES[k] || k]), '', poeS);
grupo($('#ocor'), [['az', 'azul'], ['coral', 'coral'], ['lilas', 'lilás'], ['lima', 'lima'], ['pr', 'preto']].map(([k, n]) => [k, `<i style="--c:${CT[k][0]}"></i>`, n]), 'c', poeC);
const nomeI = $('#nomeMarca'), nome = () => { const v = nomeI.value.trim() || 'Sua Marca'; $$('[data-n]').forEach(e => e.textContent = v); };
nomeI.oninput = nome; nomeI.onfocus = () => nomeI.select(); nome();
comOlhos($('.palco')); comOlhos($('#osim'));

/* =====================================================================
   PROCESSO
   ===================================================================== */
const LG = B.LOGO_D;
const PASSOS = [['Conversa', 'balao', 'Você me conta a ideia e o que precisa. Sem compromisso e sem jargão.', '30 minutos', 'var(--bg)', 'var(--ink)'], ['Proposta', 'seta', 'Escopo, prazo e investimento num documento simples de entender.', 'em até 2 dias', 'var(--lilas)', '#0D0D10'], ['Criação', 'lapis', 'Pesquisa, referências, experimentação e ajustes com você no meio do caminho.', 'a parte divertida', 'var(--lima)', '#0D0D10'], ['Entrega', 'estrela', 'Marca, arquivos e criativos prontos pra usar desde o primeiro dia.', 'e a gente comemora', 'var(--az)', '#fff']];
$('#tx').innerHTML = PASSOS.map(p => `<div><h3>${p[0]}</h3><i class="pn">${desenho(p[1])}</i><p>${p[2]}</p><em>${p[3]}</em></div>`).join('');
[$('#tx'), $('#quadro')].forEach(l => [...l.children].forEach((e, i) => { e.style.setProperty('--pf', PASSOS[i][4]); e.style.setProperty('--pt', PASSOS[i][5]); }));
$('#passos').innerHTML = PASSOS.map((p, i) => `<button type="button" data-i="${i}" aria-label="${p[0]}">${desenho(p[1])}<span>${p[0]}</span></button>`).join('');
const subs = LG.split(/(?=M)/).filter(Boolean);
/* a versão torta do logo, como se o cliente tivesse desenhado */
const { tosco, nos: NOS } = window.TRACOS;
$('#tosco').innerHTML = `<path data-tr=".42,.8" pathLength="1" d="${tosco}"/>`; $('#tosco2').innerHTML = `<path d="${tosco}"/>`;
$('#linhas').innerHTML = ['O que entra', 'Prazo', 'Investimento'].map((t, i) => `<div class="lin"><svg class="risco" viewBox="0 0 46 46" stroke-width="5"><rect x="4" y="4" width="38" height="38" rx="10" stroke="#0D0D1033" stroke-width="3"/><path data-tr="${.12 + i * .18},${.28 + i * .18}" pathLength="1" stroke="#004BED" d="M12 24L21 34 42 4"/></svg><div><b>${t}</b><i style="width:${[92, 56, 70][i]}%"></i></div></div>`).join('');
const mini = (id, x) => $(id).innerHTML = `<svg viewBox="-150 -260 1842 1184" class="risco">${x}<path data-tr=".5,.6" pathLength="1" stroke="#FF6F50" stroke-width="46" d="M60 700C500 420 900 260 1500 -40"/></svg>`;
mini('#v1', `<path d="${LG}" fill="#0D0D10" transform="skewX(-22) translate(120 0)"/>`); mini('#v2', `<path d="${LG}" stroke="#0D0D10" stroke-width="14"/>`); mini('#v3', `<path d="${tosco}" fill="#0D0D10" fill-rule="evenodd"/>`);
const nos = NOS.map(([x, y]) => `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" fill="#fff" stroke="#004BED" stroke-width="6"/>`).join('');
$('#cons').innerHTML = `<g stroke="#004BED" stroke-width="3" stroke-dasharray="14 12" opacity=".55"><path d="M-160 0H1702M-160 332H1702M-160 664H1702M0 -170V890M771 -170V890M1542 -170V890"/><circle cx="480" cy="332" r="332"/><circle cx="1130" cy="332" r="332"/></g>${subs.map(d => `<path data-tr=".05,.7" pathLength="1" stroke="#0D0D10" stroke-width="9" d="${d}"/>`).join('')}<g data-op=".6,.75">${nos}</g><path data-op=".8,.98" d="${LG}" fill="#0D0D10" fill-rule="evenodd"/>`;
$('#entrega').innerHTML = `<svg class="lgo" viewBox="0 0 1542 664"><path fill="#fff" fill-rule="evenodd" d="${LG}"/></svg><div class="arqs">` + [['logo.svg', 'laco', '#004BED', -5], ['manual.pdf', 'olho', '#0D0D10', 3], ['posts.fig', 'janela', 'var(--coral)', -3], ['papelaria.pdf', 'flor', '#004BED', 5]].map(([n, k, c, r], i) => `<div class="arqv" data-cai="${.1 + i * .13}" style="--r:${r}deg"><span style="color:${c}">${desenho(k)}</span>${n}</div>`).join('') + '</div>' + [['sorriso', 'lima', 'left:0;top:-3%', 72], ['coracao', 'coral', 'right:3%;top:0', 60], ['broto', 'lilas', 'left:46%;top:-7%', 62]].map(([k, c, onde, w], i) => `<div class="enf" data-cai="${.55 + i * .1}" style="${onde};width:${w}px;height:${w}px;color:var(--${c});--r:${i * 9 - 9}deg">${desenho(k)}</div>`).join('');
$$('#processo [data-tr]').forEach(p => p.style.strokeDasharray = '1');
const ppin = $('#ppin'), quadro = $('#quadro'), tx = [...$('#tx').children], qs = [...quadro.children], pb = [...$('#passos').children];
/* guarda os alvos de cada quadro uma vez só */
const alvos = qs.map(q => ({ tr: $$('[data-tr]', q).map(e => [e, ...e.dataset.tr.split(',').map(Number)]), op: $$('[data-op]', q).map(e => [e, ...e.dataset.op.split(',').map(Number)]), fala: $$('.fala', q), cai: $$('[data-cai]', q).map(e => [e, +e.dataset.cai]) }));
let passo = -1, procAntes = -1;
function rolaProcesso(P) {
  if (Math.abs(P - procAntes) < .0002) return; procAntes = P;
  const p = P * 3.999, i = Math.floor(p), t = clamp((p - i) * 1.35 + (i ? 0 : .12)), q = alvos[i];
  if (i !== passo) { passo = i; ppin.style.setProperty('--pf', PASSOS[i][4]); ppin.style.setProperty('--pt', PASSOS[i][5]); [tx, qs, pb].forEach(l => l.forEach((e, k) => e.classList.toggle('on', k === i))); pb.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); }
  pb.forEach((b, k) => b.style.setProperty('--f', k < i ? 1 : k === i ? clamp(p - i).toFixed(3) : 0));
  anima(q, t);
}
/* desenha um quadro do processo no ponto t, de 0 a 1 */
function anima(q, t) {
  const f = (a, b) => clamp((t - a) / (b - a));
  q.tr.forEach(([e, a, b]) => { const v = f(a, b); e.style.strokeDashoffset = 1 - v; e.style.opacity = v ? 1 : 0; });
  q.op.forEach(([e, a, b]) => e.style.opacity = f(a, b));
  q.fala.forEach((e, k) => e.classList.toggle('v', t > [.05, .24, .4, .84][k]));
  q.cai.forEach(([e, a]) => e.style.transform = t > a ? 'rotate(var(--r))' : 'translateY(-70px) scale(0)');
}
/* no celular e no tablet em pé não há tela presa: cada quadro anda conforme aparece */
const emFila = () => innerWidth <= 900;
const medeQ = () => { if (!emFila() && quadro.clientWidth) quadro.style.setProperty('--z', Math.min(1.25, quadro.clientWidth / 630, quadro.clientHeight / 520).toFixed(3)); };
new ResizeObserver(medeQ).observe(quadro);
$('#passos').onclick = e => { const b = e.target.closest('button'); if (b) rolar(M.proc.t + (M.proc.h - M.H) * (+b.dataset.i + .72) / 4); };
comOlhos($('#passos')); comOlhos($('#entrega'));

$('#faixa').innerHTML = [['estrela', 'papel'], ['olho', 'lilas'], ['flor', 'az'], ['laco', 'lima'], ['balao', 'pr'], ['lapis', 'coral'], ['sorriso', 'lima'], ['onda', 'coral'], ['seta', 'papel'], ['coracao', 'pr'], ['janela', 'az'], ['broto', 'lilas']].map(([k, c]) => `<div style="${A.cor(c)}">${desenho(k)}</div>`).join('');
comOlhos($('#faixa'));

/* =====================================================================
   DO RABISCO À MARCA
   ===================================================================== */
const BA = S.antesDepois.filter(x => S.mostrarEspacos || (x.antes && x.depois));
const ba = $('#ba'), hb = $('#handle button'); let baX = 50, baTouched = false;
const OUTLINE = `<div class="lg"><svg viewBox="0 0 ${B.LOGO_W} ${B.LOGO_H}"><path d="${LG}" fill-rule="evenodd"/></svg></div>`;
function baSide(v, nomeM, lado) {
  const lbl = `<span class="lbl">${lado === 'antes' ? 'o rabisco' : 'a marca'}</span>`;
  if (v === 'levi-contorno') return lbl + OUTLINE;
  if (v === 'levi-azul') return `${lbl}<div class="lg">${LOGO}</div>`;
  if (v) return lbl + img(v, { alt: `${nomeM}, ${lado}`, sizes: '(max-width:760px) 96vw, 1240px' });
  return lbl + vaga(lado === 'antes' ? `o rabisco da ${nomeM}` : `a marca da ${nomeM}`, 'Foto do caderno ou o primeiro esboço', { rabisco: 'lampada' });
}
function showBA(i) {
  const it = BA[i]; $('#baBefore').innerHTML = baSide(it.antes, it.nome, 'antes'); $('#baAfter').innerHTML = baSide(it.depois, it.nome, 'depois');
  $$('#baChips button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
}
$('#baChips').innerHTML = BA.length > 1 ? BA.map((a, i) => `<button type="button" data-ba="${i}">${esc(a.nome)}</button>`).join('') : '';
$('#baChips').addEventListener('click', e => { const b = e.target.closest('[data-ba]'); if (b) { showBA(+b.dataset.ba); if (!reduce) ba.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 300 }); } });
const setBA = v => { baX = clamp(v, 2, 98); ba.style.setProperty('--x', baX + '%'); hb.setAttribute('aria-valuenow', Math.round(baX)); };
const baMove = e => { const r = ba.getBoundingClientRect(); setBA((e.clientX - r.left) / r.width * 100); };
if (BA.length) showBA(0); else $('#antesdepois').hidden = true;
ba.addEventListener('pointerdown', e => {
  if (e.button) return; const daAlca = !!e.target.closest('.handle'), x0 = e.clientX; let vai = daAlca; baTouched = true;
  const mv = ev => { if (!vai && Math.abs(ev.clientX - x0) > 6) { vai = true; try { ba.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ } } if (vai) baMove(ev); };
  const fim = () => ['pointermove', 'pointerup', 'pointercancel'].forEach((n, k) => ba.removeEventListener(n, k ? fim : mv));
  ba.addEventListener('pointermove', mv); ba.addEventListener('pointerup', fim); ba.addEventListener('pointercancel', fim); if (daAlca) ba.setPointerCapture(e.pointerId);
});
ba.addEventListener('click', e => { if (!e.target.closest('.handle')) baMove(e); });
hb.addEventListener('keydown', e => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { baTouched = true; setBA(baX + d); e.preventDefault(); } });
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); if (reduce) return; const t0 = performance.now(); const f = t => { if (baTouched) return; const k = clamp((t - t0) / 2400); setBA(50 + Math.sin(k * Math.PI * 2) * 28); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } }, { threshold: .5 }).observe(ba);

/* =====================================================================
   CONTATO
   ===================================================================== */
const rede = (n, u) => u ? `<a class="pill ghost" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>` : S.mostrarEspacos ? `<button type="button" class="pill ghost" data-falta="${n}">${n}</button>` : '';
$('#redes').insertAdjacentHTML('beforeend', rede('Instagram', S.contato.instagram) + rede('Behance', S.contato.behance) + (S.contato.email ? `<a class="pill ghost" href="mailto:${esc(S.contato.email)}">E-mail</a>` : ''));
$('#redes').addEventListener('click', e => { const b = e.target.closest('[data-falta]'); if (b) aviso(`Aqui abre o seu ${b.dataset.falta}. Falta só o endereço em conteudo.js.`, 4500); });
if (noAr && !temZap && !S.contato.email) $('#qform').hidden = true;
$('#qform').addEventListener('submit', e => {
  e.preventDefault(); const d = new FormData(e.target), o = $('#qout');
  const m = `Oi, ${S.nome}! Sou ${String(d.get('nome')).trim()}. Preciso de: ${d.get('tipo')}. Investimento: ${d.get('faixa')}.`; o.textContent = '';
  if (temZap) { const a = document.createElement('a'); a.href = wa(m); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir conversa no WhatsApp'; o.append(a, document.createElement('br')); }
  else if (S.contato.email) { const a = document.createElement('a'); a.href = `mailto:${S.contato.email}?subject=${encodeURIComponent('Quero conversar sobre a minha marca')}&body=${encodeURIComponent(m)}`; a.textContent = 'Mandar por e-mail'; o.append(a, document.createElement('br')); }
  o.append(m); if (!temZap && !noAr) o.append(document.createElement('br'), 'A mensagem está pronta. Falta só o número do WhatsApp em conteudo.js.');
});
$('#bigletter').innerHTML = `<svg viewBox="0 0 ${B.LOGO_W} ${B.LOGO_H}"><path class="o" pathLength="1" d="${LG}" fill-rule="evenodd"/><path class="s" d="${LG}" fill-rule="evenodd" style="opacity:0"/></svg>`;
const bigO = $('#bigletter .o'), bigS = $('#bigletter .s'); bigO.style.strokeDasharray = 1;

/* =====================================================================
   LINHA CONTÍNUA: nasce no manifesto e termina dentro da folha
   ===================================================================== */
const flow = $('#flow'), line = $('#line'), lineP = $('#lineP'); let lineLen = 0;
/* curva suave pelos pontos; a força da curva acompanha a distância até o vizinho, para não dar laço */
function catmull(p) {
  const d2 = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), dir = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = d2(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, n = v => +v.toFixed(1);
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], t = d2(a, b) / 3, u = dir(i), v = dir(i + 1); d += `C${n(a[0] + u[0] * t)} ${n(a[1] + u[1] * t)} ${n(b[0] - v[0] * t)} ${n(b[1] - v[1] * t)} ${n(b[0])} ${n(b[1])}`; }
  return d;
}
function buildLine() {
  if (emFila()) { lineLen = 0; return; }
  const W = flow.clientWidth, Hf = flow.offsetHeight, small = W < 760, L = small ? 5 : Math.max(20, W * .022), amp = small ? 6 : 46;
  line.setAttribute('viewBox', `0 0 ${W} ${Hf}`); line.style.height = Hf + 'px';
  const pts = [[L, 0]];
  $$(':scope > section', flow).slice(1, -2).forEach((s, i) => { if (s.hidden) return; const y = s.offsetTop; pts.push([L, y - 220], [L + amp * (i % 2 ? .7 : 1), y], [L, y + 220]); });
  const ct = $('#contato'), big = $('#bigletter'), cn = $('#caneta'), fo = $('#folha'), fx = cn.offsetLeft + fo.offsetLeft, fy = cn.offsetTop + fo.offsetTop, bx = Math.max(L, (W - big.offsetWidth) / 2 - 40);
  pts.push([L, ct.offsetTop], [L + (bx - L) * .5, ct.offsetTop + big.offsetTop + big.offsetHeight * .7], [L, ct.offsetTop + big.offsetTop + big.offsetHeight + 160], [L, cn.offsetTop - 60]);
  if (small) pts.push([L, fy - 60], [fx + 30, fy + 40]);
  else pts.push([L + 20, cn.offsetTop + cn.offsetHeight * .86], [fx - 90, fy + fo.offsetHeight * .92], [fx + 60, fy + fo.offsetHeight * .62]);
  lineP.setAttribute('d', catmull(pts)); lineLen = lineP.getTotalLength(); lineP.style.strokeDasharray = lineLen; antes.line = -1;
  /* a ponta da linha reaparece do lado de dentro da folha, na altura em que entrou */
  if (!small) { let a = lineLen - 700, b = lineLen; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; lineP.getPointAtLength(m).x < fx ? a = m : b = m; } $('#cauda').style.top = lineP.getPointAtLength(b).y - fy - 118 + 'px'; }
}

/* =====================================================================
   ROLAGEM E ANIMAÇÕES
   As posições são medidas quando a página muda de tamanho, não a cada quadro.
   ===================================================================== */
let lenis = null;
if (window.Lenis && !reduce) lenis = new Lenis({ lerp: .1, smoothWheel: true, wheelMultiplier: 1 });
APP.lenis = lenis;
const M = { H: innerHeight }, antes = {}, sm = { frame: 0, proc: 0, big: 0, line: 0 };
const nav = $('#nav'), t1 = $('#t1'), t2 = $('#t2'), frame = $('#frame');
const doc = e => { let t = 0; for (let n = e; n; n = n.offsetParent) t += n.offsetTop; return { t, h: e.offsetHeight }; };
function mede() {
  M.H = innerHeight; M.ticker = doc($('#ticker')); M.man = doc($('#manifesto')); M.frame = doc(frame); M.vit = doc($('#vitrine')); M.vtop = vcards.map(c => c.offsetHeight);
  M.heroi = $('#inicio').offsetHeight; M.proc = doc($('#processo')); M.quad = qs.map(q => emFila() ? doc(q) : null); alvos.forEach(a => a.t = -1); M.big = doc($('#bigletter')); M.flow = doc(flow); M.can = doc($('#caneta')); M.w1 = t1.scrollWidth / 4; M.w2 = t2.scrollWidth / 4;
  Object.keys(antes).forEach(k => delete antes[k]); procAntes = -1;
}
function rolar(y, ms = 1.2) { if (lenis) lenis.scrollTo(y, { duration: ms, force: true }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }
function irPara(id, direto) {
  const t = $(id); if (!t) return; const y = id === '#inicio' ? 0 : doc(t).t - (id === '#trabalhos' ? 10 : 0);
  if (direto) { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); } else rolar(y, 1.4);
}
/* o botão de conversa sai da frente na capa, na caneta e com uma pasta aberta */
function barra() { casa.classList.toggle('some-zap', !!(antes.capa || antes.folha || (isMobile() && wins.size))); }
let lastY = scrollY, vel = 0, off1 = 0, off2 = 0, prevT = performance.now();
const perto = (m, y, folga = 0) => y + M.H > m.t - folga && y < m.t + m.h + folga;
const muda = (k, v, passo = .0008) => { if (antes[k] !== undefined && Math.abs(antes[k] - v) < passo) return false; antes[k] = v; return true; };
function loop(t) {
  requestAnimationFrame(loop);
  if (APP.aberta || !M.proc) { prevT = t; return; }
  if (lenis) lenis.raf(t);
  const dt = Math.min(.05, (t - prevT) / 1000), H = M.H, y = scrollY, k = reduce ? 1 : 1 - Math.exp(-dt * 9); prevT = t;
  vel += ((y - lastY) / Math.max(dt, .001) - vel) * .1; lastY = y;
  const solido = y > (emFila() ? 24 : M.heroi - 70); if (antes.nav !== solido) { antes.nav = solido; nav.classList.toggle('solid', solido); }
  const naCapa = y < M.heroi * .6; if (antes.capa !== naCapa) { antes.capa = naCapa; barra(); }
  const naFolha = y + H > M.can.t + H * .35; if (antes.folha !== naFolha) { antes.folha = naFolha; barra(); }
  if (!reduce && perto(M.ticker, y, 60)) {
    const sp = 55 + Math.min(900, Math.abs(vel)) * .45; off1 -= sp * dt; off2 += sp * dt;
    if (M.w1) t1.style.transform = `translate3d(${(off1 % M.w1).toFixed(1)}px,0,0)`; if (M.w2) t2.style.transform = `translate3d(${((off2 % M.w2) - M.w2).toFixed(1)}px,0,0)`;
  }
  // manifesto: acende palavra por palavra
  if (perto(M.man, y)) { const mp = emFila() ? clamp((y + H * .78 - M.man.t - H * .22) / (M.man.h - H * .3)) : clamp((y - M.man.t) / (M.man.h - H)), n = wordEls.length; if (muda('man', mp)) wordEls.forEach((s, i) => s.style.opacity = (reduce ? 1 : .12 + .88 * clamp(mp * 1.2 * n - i)).toFixed(3)); }
  // a janela cresce ao entrar
  if (!emFila() && perto(M.frame, y, H)) { sm.frame += (clamp(1 - (M.frame.t - y - H * .1) / (H * .8)) - sm.frame) * k; if (muda('frame', sm.frame)) frame.style.transform = sm.frame > .999 ? 'none' : `scale(${(.9 + .1 * sm.frame).toFixed(4)})`; }
  // cartões empilhados: o de trás encolhe quando o próximo chega
  if (!reduce && !emFila() && perto(M.vit, y)) { const g = H * .14; let acum = M.vit.t + 20; vcards.forEach((c, i) => { const hc = M.vtop[i], prox = acum + hc + g; const q = i === vcards.length - 1 ? 0 : clamp(1 - (prox - y - 90) / (hc * .9)); acum = prox; if (muda('v' + i, q, .002)) c.style.scale = q ? (1 - q * .055).toFixed(4) : 'none'; }); }
  if (emFila()) { if (perto(M.proc, y)) M.quad.forEach((m, i) => { if (!m || !perto(m, y)) return; const a = alvos[i], v = reduce ? 1 : clamp((y + H * .92 - m.t) / Math.max(H * .62, m.h * .95)); if (Math.abs(a.t - v) > .001) { a.t = v; anima(a, v); } }); }
  else if (perto(M.proc, y, H * .5)) { sm.proc += (clamp((y - M.proc.t) / (M.proc.h - H)) - sm.proc) * k; rolaProcesso(sm.proc); }
  // lettering do contato se desenha e depois preenche
  if (perto(M.big, y, H * .4)) { sm.big += (clamp((y + H - M.big.t) / (H * .8)) - sm.big) * k; if (muda('big', sm.big)) { bigO.style.strokeDashoffset = 1 - clamp(sm.big / .8); bigS.style.opacity = clamp((sm.big - .75) / .25); } }
  if (lineLen) { sm.line += (clamp((y + H * .72 - M.flow.t) / M.flow.h) - sm.line) * k; if (muda('line', sm.line, .00004)) lineP.style.strokeDashoffset = (lineLen * (1 - sm.line)).toFixed(1); const fim = sm.line > .994; if (antes.cauda !== fim) { antes.cauda = fim; $('#folha').classList.toggle('chegou', fim); } }
}
let rt; const remede = () => { clearTimeout(rt); rt = setTimeout(() => { if (APP.aberta) { APP.remedir = true; return; } buildLine(); mede(); }, 120); };
ready.then(() => { buildLine(); mede(); new ResizeObserver(remede).observe(flow); requestAnimationFrame(loop); });
let rz, larg = innerWidth; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (innerWidth !== larg || !isMobile()) { larg = innerWidth; if (emFila()) { frame.style.transform = 'none'; vcards.forEach(c => c.style.scale = 'none'); } passo = -1; placeHeroCopy(); placeTrash(); if (fb.style.display === 'block') fallback(); } remede(); }, 150); });
APP.inicio = { irPara, mede: () => { buildLine(); mede(); }, frame, rolar };
}
