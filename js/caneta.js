/* A folha do final. Os rabiscos que passam atrás são cenário, desenhados para o site.
   O que a pessoa desenha fica só na tela dela: nada é enviado nem guardado. */
{
const { S, B, A, $, $$, reduce, cur, temZap, noAr, wa, aviso } = APP;
const { DOODLES, ESCRITOS, handmade, smooth } = A, NS = 'http://www.w3.org/2000/svg';
const secao = $('#caneta'), fundo = $('#fundo'), des = $('#des'), dica = $('#cnDica'), recado = $('#cnAviso');

/* ---------- fundo: cada fileira é uma faixa só, repetida duas vezes, que anda sem parar ---------- */
const CORES = ['color-mix(in srgb,var(--ink) 24%,var(--bg))', 'color-mix(in srgb,var(--blue) 40%,var(--bg))', 'color-mix(in srgb,var(--ink) 34%,var(--bg))'], LARG = [2, 4.6, 2.8];
let filas = [], W = 0, H = 0;
function peca(k, j, tam) {
  const e = document.createElement('div'), lado = tam * (.82 + ((k * 37) % 30) / 100); e.className = 'cn-r';
  if (k % 8 === 5) { const b = document.createElement('b'), n = (k >> 3) % ESCRITOS.length; b.textContent = ESCRITOS[n]; b.style.cssText = `font-size:${tam * .3}px;color:${CORES[n % 2 ? 1 : 2]}`; e.append(b); return [e, tam * 1.2, j]; }
  const [, m, d] = DOODLES[(j * 7) % DOODLES.length];
  e.innerHTML = `<svg viewBox="0 0 120 120"><path stroke="${CORES[m]}" stroke-width="${LARG[m]}" d="${handmade(d, k + 1, 2.6)}"/></svg>`; e.style.width = e.style.height = lado + 'px'; return [e, lado, j + 1];
}
function monta() {
  const w = fundo.clientWidth, hh = fundo.clientHeight; if (!w || (w === W && Math.abs(hh - H) < 120)) return; W = w; H = hh;
  const seus = $$('.seu', fundo).filter((_, i) => i % 2 === 0); fundo.replaceChildren(); filas = [];
  /* no celular a primeira fileira passa livre acima do título, abaixo do menu */
  const topo = W <= 900 ? 58 : 0, n = Math.max(4, Math.round(H / 190)), alt = (H - topo) / n; let k = 0, j = 0;
  for (let r = 0; r < n; r++) {
    const tam = Math.min(alt * .72, 135), vao = tam * 1.75, q = Math.ceil((W + vao) / vao), larg = q * vao, v = 13 + (r * 7) % 11, el = document.createElement('div');
    el.className = 'cn-fila' + (r % 2 ? ' volta' : ''); el.style.cssText = `top:${topo + alt * r + (topo ? 6 : alt * .14)}px;width:${larg * 2}px;height:${tam}px;--t:${(larg / v).toFixed(1)}s`;
    const itens = [];
    for (let i = 0; i < q; i++, k++) {
      const [e, lado, j2] = peca(k, j, tam); j = j2; const x = i * vao, y = (k * 53) % 26 - 13; e.style.cssText += `;left:${x}px;top:${y}px;transform:rotate(${(k * 29) % 26 - 13}deg)`;
      const c = e.cloneNode(true); c.style.left = x + larg + 'px'; el.append(e, c); itens.push({ x, w: lado, els: [e, c] });
    }
    fundo.append(el); filas.push({ el, larg, tam, itens, sentido: r % 2 ? -1 : 1, v });
  }
  seus.forEach((e, i) => { const f = filas[i % filas.length], w2 = parseFloat(e.style.width); poe(f, e, Math.max(0, (W * .5 + i * 260) % (f.larg - w2)), w2); });
}
/* coloca um desenho na fileira, nas duas cópias, e tira o vizinho que ficaria embaixo */
function poe(f, el, x, w) {
  f.itens = f.itens.filter(o => { const bate = [0, f.larg, -f.larg].some(d => o.x + d < x + w + 12 && o.x + d + o.w > x - 12); if (bate) o.els.forEach(e => { if (reduce) return e.remove(); e.animate({ opacity: [1, 0] }, 400).onfinish = () => e.remove(); }); return !bate; });
  el.style.left = x + 'px'; const c = el.cloneNode(true); c.style.left = x + f.larg + 'px'; f.el.append(el, c); f.itens.push({ x, w, els: [el, c] });
}
/* só monta quando a pessoa está chegando perto, e só anda enquanto aparece */
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); monta(); new ResizeObserver(monta).observe(fundo); } }, { rootMargin: '120% 0px' }).observe(secao);
new IntersectionObserver(es => secao.classList.toggle('viva', es[0].isIntersecting)).observe(secao);

/* ---------- folha: cada traço é um vetor medido direto na tela, então não sai do lugar ---------- */
let tool = 'ink', at = null, feitos = []; cur.dataset.tool = tool;
const pt = e => { const r = des.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const estado = () => { const v = !feitos.length; dica.style.opacity = v ? 1 : 0; ['desf', 'limp', 'solta'].forEach(i => $('#' + i).disabled = v); };
des.addEventListener('pointerdown', e => {
  if (e.button || at) return; e.preventDefault(); const p = document.createElementNS(NS, 'path'), q = pt(e);
  if (tool === 'star') { const s = .075 + Math.random() * .05; p.setAttribute('d', B.STAR_D); p.setAttribute('transform', `translate(${q[0] - 452 * s} ${q[1] - 431 * s}) scale(${s})`); p.style.fill = 'var(--blue)'; }
  else { p.style.cssText = `stroke:var(--${tool});stroke-width:7`; at = { p, pts: [q], id: e.pointerId }; p.setAttribute('d', smooth(at.pts)); des.setPointerCapture(e.pointerId); }
  des.append(p); feitos.push(p); recado.textContent = ''; estado();
});
des.addEventListener('pointermove', e => {
  if (!at || e.pointerId !== at.id) return;
  const l = e.getCoalescedEvents?.() ?? []; for (const c of l.length ? l : [e]) { const q = pt(c), u = at.pts.at(-1); if (Math.hypot(q[0] - u[0], q[1] - u[1]) > 2) at.pts.push(q); }
  at.p.setAttribute('d', smooth(at.pts));
});
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) des.addEventListener(n, e => { if (at && e.pointerId === at.id) at = null; });
$$('.cn-cor').forEach(b => b.onclick = () => { tool = cur.dataset.tool = b.dataset.t; $$('.cn-cor').forEach(x => x.setAttribute('aria-pressed', x === b)); });
$('#desf').onclick = () => { feitos.pop()?.remove(); estado(); };
$('#limp').onclick = () => { feitos.forEach(p => p.remove()); feitos = []; recado.textContent = ''; estado(); };
secao.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && feitos.length) { e.preventDefault(); $('#desf').click(); } });

/* ---------- soltar: o desenho encolhe e entra na primeira fileira ---------- */
$('#solta').onclick = () => {
  if (!filas.length) monta();
  const bb = des.getBBox(), m = 10, r = des.getBoundingClientRect(), b0 = fundo.getBoundingClientRect(), f = filas[0];
  const s = Math.min(f.tam * 1.15 / (bb.height + 2 * m), f.tam * 1.7 / (bb.width + 2 * m), 1), w = (bb.width + 2 * m) * s, hh = (bb.height + 2 * m) * s;
  const svg = `<svg viewBox="${bb.x - m} ${bb.y - m} ${bb.width + 2 * m} ${bb.height + 2 * m}">${feitos.map(p => p.outerHTML).join('')}</svg>`;
  feitos.forEach(p => p.remove()); feitos = []; estado();
  /* onde a fileira vai estar quando o desenho chegar */
  const ms = reduce ? 0 : 1100, tela = W > 900 ? W * .34 : Math.max(8, W * .5 - w / 2), desl = f.el.getBoundingClientRect().left - b0.left + f.sentido * f.v * ms / 1000, x = ((tela - desl) % f.larg + f.larg) % f.larg, xf = Math.min(x, f.larg - w);
  const fica = document.createElement('div'); fica.className = 'cn-r seu'; fica.style.cssText = `width:${w}px;height:${hh}px;top:${(f.tam - hh) / 2}px`; fica.innerHTML = svg;
  const chega = () => { poe(f, fica, xf, w); recado.textContent = 'Pronto, seu rabisco entrou no fundo. Só você vê.'; };
  if (W <= 900 && b0.top < -40) APP.inicio.rolar(b0.top + scrollY, .9);
  if (reduce) return chega();
  const voa = document.createElement('div'); voa.className = 'cn-voa seu'; voa.style.cssText = `width:${w}px;height:${hh}px`; voa.innerHTML = svg; secao.append(voa);
  const x0 = r.left - b0.left + (bb.x - m), y0 = r.top - b0.top + (bb.y - m), topo = parseFloat(f.el.style.top) + (f.tam - hh) / 2, x1 = tela + (xf - x);
  voa.animate([{ transform: `translate(${x0}px,${y0}px) scale(${1 / s})` }, { transform: `translate(${x1}px,${topo}px) scale(1)` }], { duration: ms, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).onfinish = () => { chega(); voa.remove(); };
};

/* ---------- mandar: vira uma imagem que a pessoa leva para a conversa ---------- */
async function imagem() {
  const r = des.getBoundingClientRect(), k = Math.min(3, 1600 / r.width), cs = getComputedStyle(document.documentElement), c = document.createElement('canvas'); c.width = r.width * k; c.height = r.height * k;
  const x = c.getContext('2d'), cor = v => cs.getPropertyValue(v).trim(); x.fillStyle = getComputedStyle($('#folha')).backgroundColor; x.fillRect(0, 0, c.width, c.height); x.lineCap = x.lineJoin = 'round';
  for (const p of feitos) {
    const d = new Path2D(p.getAttribute('d')), t = p.getAttribute('transform')?.match(/-?[\d.]+(?:e-?\d+)?/g)?.map(Number); x.setTransform(k, 0, 0, k, 0, 0);
    if (t) { x.translate(t[0], t[1]); x.scale(t[2], t[2]); x.fillStyle = cor('--blue'); x.fill(d); } else { x.strokeStyle = cor(p.style.stroke.includes('ink') ? '--ink' : '--blue'); x.lineWidth = 7; x.stroke(d); }
  }
  return new Promise((ok, erro) => c.toBlob(b => b ? ok(b) : erro(new Error('imagem vazia')), 'image/png'));
}
const FRASE = `Oi, ${S.nome}! Fiz um rabisco no seu site e quero transformar numa ideia de verdade.`;
if (noAr && !temZap) $('#cnEnvia').hidden = true;
$('#cnEnvia').onclick = async () => {
  if (!feitos.length) { recado.textContent = 'Faz um rabisco primeiro. Vale qualquer coisa.'; return; }
  if (!temZap) { recado.textContent = 'Aqui o desenho vai para o seu WhatsApp. Falta só o número em conteudo.js.'; return; }
  const link = document.createElement('a'); link.href = wa(FRASE); link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Abrir a conversa';
  const png = imagem();
  try {
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare) {
      const arq = new File([await png], 'rabisco.png', { type: 'image/png' });
      if (navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq], text: FRASE }); recado.textContent = 'Boa. Agora é comigo.'; return; }
    }
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
    recado.replaceChildren('Copiei seu desenho. Cola na conversa: ', link);
  } catch (e) {
    if (e?.name === 'AbortError') return;
    recado.replaceChildren('Tira um print do desenho e manda por aqui: ', link);
  }
};
estado();
}
