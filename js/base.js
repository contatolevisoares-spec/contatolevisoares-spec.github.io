/* Peças usadas por todas as partes do site: atalhos, imagens, espaços reservados,
   avisos, links de contato, dia e noite, cursor. */
window.APP = (() => {
const S = window.SITE, B = window.BRAND, A = window.ARTE, MED = window.MEDIDAS || {};
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

/* guarda pequenas lembranças da visita; se o navegador não deixar, segue sem */
const memo = {
  le(k, padrao) { try { return JSON.parse(sessionStorage.getItem('levi-' + k)) ?? padrao; } catch { return padrao; } },
  grava(k, v) { try { sessionStorage.setItem('levi-' + k, JSON.stringify(v)); } catch { /* sem armazenamento */ } }
};

if (fine) document.body.classList.add('fine');
if (root.getAttribute('data-theme') === 'dark' || memo.le('modo') === 'night') root.dataset.mode = 'night';
if (S.cores === 'azul') root.dataset.cor = 'azul';

/* ---------- desenhos ---------- */
A.prepara();
const marca = (sym, path, d, w, alt) => { $(sym).setAttribute('viewBox', `0 0 ${w} ${alt}`); $(path).setAttribute('d', d); };
marca('#sym-logo', '#logoD', B.LOGO_D, B.LOGO_W, B.LOGO_H);
marca('#sym-star', '#starD', B.STAR_D, B.STAR_W, B.STAR_H);
const LOGO = `<svg viewBox="0 0 ${B.LOGO_W} ${B.LOGO_H}" aria-hidden="true"><use href="#sym-logo"/></svg>`;
const STAR = `<svg viewBox="0 0 ${B.STAR_W} ${B.STAR_H}" aria-hidden="true"><use href="#sym-star"/></svg>`;
const marcas = (e = document) => { $$('[data-logo]:empty', e).forEach(n => n.innerHTML = LOGO); $$('[data-star]:empty', e).forEach(n => n.innerHTML = STAR); };
marcas();

/* ---------- imagens ----------
   'zeuszast-logo' usa as duas versões da pasta img (grande e média).
   Um caminho com extensão, como 'img/post.jpg', usa o arquivo direto. */
function foto(v) {
  if (!v) return null;
  const m = MED[v], direto = /[./:]/.test(v);
  return { g: direto ? v : `img/${v}-g.webp`, m: direto ? v : `img/${v}-m.webp`, w: m?.[0], h: m?.[1], ar: m ? m[0] / m[1] : null, direto };
}
function img(v, { alt = '', sizes = '100vw', ja = false } = {}) {
  const f = foto(v); if (!f) return '';
  const src = f.direto ? `src="${esc(f.g)}"` : `src="${f.m}" srcset="${f.m} ${Math.min(820, f.w)}w, ${f.g} ${f.w}w" sizes="${sizes}"`;
  return `<img ${src}${f.w ? ` width="${f.w}" height="${f.h}"` : ''} alt="${esc(alt)}" decoding="async"${ja ? '' : ' loading="lazy"'} draggable="false">`;
}

/* ---------- espaço reservado ---------- */
const vaga = (titulo, detalhe = '', { rabisco = '', estilo = '', cls = '' } = {}) => S.mostrarEspacos
  ? `<div class="vaga ${cls}"${estilo ? ` style="${estilo}"` : ''}>${rabisco ? A.rabisco(rabisco, 'currentColor', 3, titulo.length + 2) : ''}<b>${esc(titulo)}</b>${detalhe ? `<small>${esc(detalhe)}</small>` : ''}</div>` : '';

/* ---------- avisos ---------- */
const msgEl = $('#msg'); let msgT;
const aviso = (t, ms = 3600) => { msgEl.textContent = t; msgEl.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => msgEl.hidden = true, ms); };

/* ---------- contato ---------- */
const temZap = /^\d{12,13}$/.test(String(S.contato.whatsapp || ''));
const wa = m => `https://wa.me/${S.contato.whatsapp}?text=${encodeURIComponent(m)}`;
/* sem número de WhatsApp: com os espaços à mostra, os botões explicam o que falta. Com os espaços
   escondidos (site no ar), eles levam para outro contato que exista, ou saem da página. */
const noAr = !S.mostrarEspacos, C = S.contato, outro = C.email ? 'mailto:' + C.email : C.instagram || C.behance || null;
const ligaZap = (e = document) => $$('[data-wa]', e).forEach(a => {
  const fora = u => { a.href = u; if (!u.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; } };
  if (temZap) return fora(wa(C.mensagem));
  if (!noAr) { a.href = '#contato'; return; }
  if (!outro || a.closest('#redes') || a.matches('.zap')) return a.remove();
  fora(outro); a.lastChild.textContent = 'Falar comigo'; a.removeAttribute('data-wa');
});
ligaZap();
document.addEventListener('click', e => {
  const a = e.target.closest('[data-wa]'); if (!a || temZap) return;
  e.preventDefault(); aviso('Aqui abre a conversa no WhatsApp. Falta só colocar o número em conteudo.js.', 4500);
});

/* ---------- pupilas dos desenhos seguem o mouse ---------- */
let px = 0, py = 0, pend = false;
if (fine && !reduce) addEventListener('pointermove', e => {
  px = (e.clientX / innerWidth * 2 - 1) * 8; py = (e.clientY / innerHeight * 2 - 1) * 6;
  if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; for (const n of olhos) if (n.isConnected) { n.style.setProperty('--px', px.toFixed(1) + 'px'); n.style.setProperty('--py', py.toFixed(1) + 'px'); } }); }
}, { passive: true });
/* só os lugares com olhos recebem a posição, para não recalcular a página toda */
const olhos = new Set(), comOlhos = e => { if (e) olhos.add(e); };

/* ---------- dia e noite: uma estrela cresce a partir do botão ---------- */
function starPoly(cx, cy, R) { const p = []; for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 + i * Math.PI / 10, r = i % 2 ? R * .42 : R; p.push(`${(cx + Math.cos(a) * r).toFixed(1)}px ${(cy + Math.sin(a) * r).toFixed(1)}px`); } return `polygon(${p.join(',')})`; }
function trocaModo(e) {
  const swap = () => { root.dataset.mode = root.dataset.mode === 'night' ? 'day' : 'night'; memo.grava('modo', root.dataset.mode); pintaTopo(); dispatchEvent(new Event('themechange')); };
  if (!document.startViewTransition || reduce) return swap();
  const r = e.currentTarget.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) / .42 * 1.05;
  const vt = document.startViewTransition(swap);
  vt.ready.then(() => root.animate({ clipPath: [starPoly(cx, cy, 1), starPoly(cx, cy, far)] }, { duration: 850, easing: 'cubic-bezier(.6,0,.3,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
const pintaTopo = () => $('meta[name=theme-color]').setAttribute('content', root.dataset.mode === 'night' ? '#050507' : '#DCDCD5');
pintaTopo();
$('#modeBtn').onclick = $('#modeBtn2').onclick = trocaModo;

/* ---------- cursor: estrela, "abrir" e lápis ---------- */
const cur = $('#cur');
if (fine) {
  let ferramenta = null;
  addEventListener('pointermove', e => {
    cur.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    const t = e.target.closest?.('#des,[data-abrir],[data-open],.handle,.peca,.vcard,.livro');
    const rot = t?.dataset.cursor || (t?.matches('.handle') ? 'arrasta' : t?.matches('.livro') ? 'vira' : 'abrir'), des = t?.id === 'des';
    if (ferramenta !== (des ? cur.dataset.tool : null)) { ferramenta = des ? cur.dataset.tool : null; cur.classList.toggle('lapis', des && cur.dataset.tool !== 'star'); cur.classList.toggle('azul', des && cur.dataset.tool === 'blue'); cur.classList.toggle('carimbo', des && cur.dataset.tool === 'star'); }
    cur.classList.toggle('big', !!t && !des); cur.classList.toggle('canto', !!t?.matches('.icon')); cur.classList.toggle('mini', !t && !!e.target.closest?.('a,button,label'));
    if (t && !des) { const b = cur.querySelector('b'); if (b.textContent !== rot) b.textContent = rot; }
  }, { passive: true });
  document.addEventListener('pointerleave', () => document.body.classList.add('semcur'));
  document.addEventListener('pointerenter', () => document.body.classList.remove('semcur'));
}

root.classList.toggle('com-cartaz', S.hero.versao === 'cartaz');

/* no ar e ainda sem nenhuma ilustração: os caminhos para o caderno não aparecem */
root.classList.toggle('sem-caderno', noAr && !S.ilustracoes.some(x => x.estudo || x.final));

return { S, B, A, $, $$, root, reduce, fine, clamp, esc, h, memo, LOGO, STAR, marcas, foto, img, vaga, aviso, temZap, noAr, wa, ligaZap, comOlhos, cur, aberta: false, MED };
})();
