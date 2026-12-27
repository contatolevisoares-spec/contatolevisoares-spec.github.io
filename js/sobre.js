/* Sobre mim: perfil com fotos, experiência e texto.
   O conteúdo vem de conteudo.js. Dentro do Claude, o dono da página também pode editar
   por aqui mesmo: sobe fotos, escreve legendas e experiências, e fica salvo. */
{
const { S, A, $, $$, h, aviso } = APP;
const { CT, el: desenho, cor } = A;
const ALB = [['trabalho', 'lapis', 'az'], ['dia a dia', 'sorriso', 'lima'], ['bastidores', 'olho', 'lilas'], ['rolê', 'onda', 'coral'], ['inspiração', 'broto', 'pr']];
const SUG = ['sua mesa de trabalho', 'um rascunho no caderno', 'um rolê em Fortaleza', 'você trabalhando', 'o café do dia', 'uma parede que te inspirou', 'um trabalho impresso', 'com os amigos'];
const ARTES = [['olho', 'lilas'], ['laco', 'az'], ['flor', 'coral'], ['sorriso', 'lima'], ['onda', 'pr']];
const PADRAO = { bio: S.frase, sobre: S.sobre.join('\n\n') };
let db = null, assets = null, pode = false, pronto = false, edita = false, album = '', textos = {}, fotos = [], xps = [], ligado = false;
const dlg = $('#dlg'), arq = $('#arq'), noAr = () => !!$('#feed');
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- salvar: uma gravação por vez em cada documento ---------- */
const fila = {}, espera = {};
const grava = (path, val) => { if (!db) return Promise.resolve(); return fila[path] = (fila[path] || Promise.resolve()).catch(() => {}).then(() => val ? db.doc(path).set(val) : db.doc(path).delete()).catch(e => { aviso('Não consegui salvar. Tenta de novo.'); throw e; }); };
const depois = (path, fn) => { clearTimeout(espera[path]); espera[path] = setTimeout(() => { delete espera[path]; grava(path, fn()).then(() => db && aviso('Salvo', 1200)).catch(() => {}); }, 700); };
const limpo = ({ id, local, v, fixa, ...r }) => r;
const url = f => f.asset ? '/_blob/' + f.asset : f.local || APP.foto(f.img)?.m;
const urlG = f => f.img ? APP.foto(f.img).g : url(f);
const doAlbum = n => todas().filter(f => f.album === n), vistos = new Set();

/* ---------- partes da página ---------- */
function campo(tag, val, rot, fn, ph) { const l = h('label', '', rot), e = h(tag, 'e'); e.value = val || ''; if (ph) e.placeholder = ph; e.maxLength = tag === 'textarea' ? 4000 : 120; e.oninput = () => fn(e.value); l.append(e); return l; }
function bio() { $('#bio').replaceChildren(edita ? campo('textarea', textos.bio ?? PADRAO.bio, 'Sua frase de apresentação', v => { textos = { ...textos, bio: v }; depois('textos/pagina', () => textos); }) : h('p', 'bio', textos.bio ?? PADRAO.bio)); }
function texto() {
  const c = $('#txt'); c.replaceChildren(edita ? campo('textarea', textos.sobre ?? PADRAO.sobre, 'Seu texto. Escreve como você fala.', v => { textos = { ...textos, sobre: v }; depois('textos/pagina', () => textos); }) : h('p', 't', textos.sobre ?? PADRAO.sobre));
  if (edita) $('textarea', c).style.minHeight = '360px';
}
/* destaque com foto abre como story; vazio mostra o desenho e vira filtro na edição */
function destaques() {
  $('#dest').innerHTML = ALB.map(([n, k, c]) => {
    const l = doAlbum(n); if (!l.length && !edita && !S.mostrarEspacos) return '';
    return `<button type="button" aria-pressed="${album === n}" data-n="${n}"${l.length ? ` class="cheio${vistos.has(n) ? ' visto' : ''}"` : ''}><span style="${cor(c)}">${l.length ? `<img src="${APP.esc(url(l[0]))}" alt="" loading="lazy" decoding="async"${l[0].foco ? ` style="object-position:${APP.esc(l[0].foco)}"` : ''}>` : desenho(k)}</span>${n}</button>`;
  }).join('');
}
const todas = () => {
  const l = [...fotos].sort((a, b) => (b.quando || 0) - (a.quando || 0)).concat(S.fotos.map((f, i) => ({ ...f, id: 'c' + i, fixa: 1 })), [{ id: 'eu', img: 'img/levi.webp', legenda: 'Eu, na mesma cadeira da capa do site.', album: 'trabalho', fixa: 1, capa: 1 }]);
  return l;
};
const visiveis = () => album ? doAlbum(album) : todas().filter(f => !f.soDestaque);
function feed() {
  const v = visiveis(), cheio = !album && !edita && v.length >= 9; let s = 0, a = 0;
  const el = v.map((f, i) => { const b = h('button'); b.type = 'button'; b.setAttribute('aria-label', f.legenda || 'Abrir foto'); const im = h('img'); im.src = url(f); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; if (f.capa) { im.style.objectPosition = '50% 8%'; b.style.background = 'var(--lilas)'; } if (f.foco) im.style.objectPosition = f.foco; b.append(im); b.onclick = () => abre(i); return b; });
  const vagas = Math.max(edita ? 3 : 0, S.mostrarEspacos || edita ? (album ? 6 : 12) - v.length : 0, (3 - v.length % 3) % 3);
  for (let i = 0; i < vagas; i++) {
    const n = v.length + i;
    if (a < ARTES.length && (cheio || !(S.mostrarEspacos || edita) || !album && n % 3 === (Math.floor(n / 3) * 2 + 1) % 3)) { const [k, c] = ARTES[a++], d = h('div'); d.style.cssText = cor(c); d.innerHTML = desenho(k); el.push(d); continue; }
    const b = h(edita ? 'button' : 'div', 'vg'), w = h('span', '', SUG[s++ % SUG.length]); if (edita) { b.type = 'button'; w.append(h('small', '', '+ colocar foto')); b.onclick = () => arq.click(); } b.append(w); el.push(b);
  }
  /* com o feed cheio, os elementos da marca entram no meio das fotos e não no fim */
  if (cheio) { const arte = el.splice(v.length); [4, 11, 16].forEach(p => arte.length && el.splice(p, 0, arte.shift())); }
  $('#feed').replaceChildren(...el);
}
function experiencia() {
  const o = [], SH = [['janela', 'az'], ['balao', 'coral'], ['flor', 'lilas'], ['laco', 'az'], ['sorriso', 'coral']], l = [...xps].sort((a, b) => b.ordem - a.ordem).concat(S.experiencias.map((x, i) => ({ ...x, id: 'c' + i, fixa: 1 })));
  if (edita) { const b = h('button', 'pill', 'Adicionar experiência'); b.onclick = () => { const x = { id: novoId(), ordem: Date.now(), cargo: '', lugar: '', periodo: '', texto: '' }; xps.push(x); experiencia(); grava('experiencias/' + x.id, limpo(x)).catch(() => {}); }; o.push(b); }
  const lista = l.length || edita || !S.mostrarEspacos ? l : [1, 2, 3].map(() => ({ v: 1, cargo: 'Cargo ou função', lugar: 'Empresa ou projeto', periodo: 'de quando até quando', texto: 'O que você fazia e do que se orgulha, em duas frases.' }));
  lista.forEach((x, i) => {
    const r = h('div', 'xp' + (x.v ? ' v' : '')), ico = h('div'), [k, c] = SH[i % SH.length], d = h('div'); ico.innerHTML = desenho(k); ico.style.color = CT[c][0];
    if (edita && !x.fixa) {
      const p = q => v => { x[q] = v; depois('experiencias/' + x.id, () => limpo(x)); };
      d.append(campo('input', x.cargo, 'Cargo ou função', p('cargo')), campo('input', x.lugar, 'Empresa ou projeto', p('lugar')), campo('input', x.periodo, 'Período', p('periodo'), '2024 até hoje'), campo('textarea', x.texto, 'O que você fazia', p('texto')));
      const t = h('button', 'pill ghost', 'remover'); t.onclick = () => { if (!t.dataset.c) { t.dataset.c = 1; t.textContent = 'remover mesmo?'; return; } clearTimeout(espera['experiencias/' + x.id]); xps = xps.filter(y => y.id !== x.id); experiencia(); grava('experiencias/' + x.id, null).catch(() => {}); }; d.append(t);
    } else d.append(h('h3', '', x.cargo || 'Sem título'), h('div', 'on2', [x.lugar, x.periodo].filter(Boolean).join(' · ')), h('p', '', x.texto || ''));
    r.append(ico, d); o.push(r);
  });
  o.push(h('h2', '', 'Formação'), ...S.formacao.map(f => h('p', '', f)), h('h2', '', 'Ferramentas')); const f = h('div', 'fer'); S.ferramentas.forEach(g => g.itens.forEach(t => f.append(h('span', '', t.nome.replace('Adobe ', ''))))); o.push(f);
  $('#xps').replaceChildren(...o);
}
const tudo = () => { if (noAr()) { bio(); texto(); destaques(); feed(); experiencia(); botao(); } };
function botao() { const b = $('#edi'); if (!b) return; b.hidden = !pode; b.disabled = !pronto; b.textContent = !pronto ? 'abrindo…' : edita ? 'terminar edição' : 'editar minha página'; }

/* ---------- destaque aberto: uma foto por vez, como story ---------- */
const sto = $('#sto'); let barra = null;
function historia(n) {
  const l = doAlbum(n); let i = 0, y0 = null, x0 = 0, t0 = 0; if (!l.length) return; vistos.add(n);
  const cx = h('div', 'st'), bar = h('div', 'st-b'), topo = h('div', 'st-t'), fundo = h('img', 'st-f'), im = h('img', 'st-i'), leg = h('p', 'st-l'), x = h('button', 'st-x', '×'); fundo.alt = ''; x.type = 'button'; x.setAttribute('aria-label', 'Fechar');
  l.forEach(() => bar.append(h('i'))); topo.append(h('b', '', n), x);
  const seta = (d, r) => { const b = h('button', 'st-s ' + (d < 0 ? 'a' : 'p')); b.type = 'button'; b.setAttribute('aria-label', r); b.onclick = () => vai(i + d); return b; };
  const vai = k => {
    if (k >= l.length) return sto.close(); i = Math.max(0, k); const f = l[i]; barra?.cancel(); [...bar.children].forEach((e, j) => e.className = j < i ? 'ok' : '');
    im.src = urlG(f); im.alt = f.legenda || 'Foto'; fundo.src = url(f); fundo.hidden = !!f.capa; cx.classList.toggle('cor', !!f.capa); leg.textContent = f.legenda || ''; leg.hidden = !f.legenda;
    if (!APP.reduce) im.animate([{ opacity: .2, transform: 'scale(1.03)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
    const s = bar.children[i]; if (APP.reduce) { s.className = 'ok'; return; }
    barra = s.animate([{ '--p': '0%' }, { '--p': '100%' }], { duration: 4800, fill: 'forwards' }); barra.pause(); const b = barra, ja = () => b === barra && !cx.classList.contains('para') && b.play(); (im.decode?.() || Promise.resolve()).then(ja, ja); b.onfinish = () => b === barra && vai(i + 1);
    if (l[i + 1]) new Image().src = urlG(l[i + 1]);
  };
  cx.append(fundo, im, seta(-1, 'Foto anterior'), seta(1, 'Próxima foto'), bar, topo, leg); sto.replaceChildren(cx); x.onclick = () => sto.close();
  cx.onpointerdown = e => { y0 = e.clientY; x0 = e.clientX; t0 = e.timeStamp; barra?.pause(); cx.classList.add('para'); };
  const solta = e => {
    if (y0 === null) return; const dy = e.clientY - y0, dx = e.clientX - x0, longo = e.timeStamp - t0 > 320; y0 = null; cx.classList.remove('para');
    const arrasto = Math.abs(dx) > 40 || Math.abs(dy) > 40; if (e.type === 'pointerup' && (longo || arrasto)) { const mata = v => { v.stopPropagation(); v.preventDefault(); }; addEventListener('click', mata, { capture: true, once: true }); setTimeout(() => removeEventListener('click', mata, { capture: true }), 60); }
    if (e.type === 'pointerup' && dy > 90 && dy > Math.abs(dx)) return sto.close(); if (e.type === 'pointerup' && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return vai(i + (dx < 0 ? 1 : -1)); barra?.playState === 'paused' && barra.play();
  };
  cx.onpointerup = solta; cx.onpointercancel = solta; cx.onpointerleave = solta;
  sto.onkeydown = e => { if (e.key === 'ArrowRight') vai(i + 1); if (e.key === 'ArrowLeft') vai(i - 1); };
  cx.tabIndex = -1; cx.autofocus = true; if (!sto.open) sto.showModal(); cx.focus({ preventScroll: true }); vai(0);
}
sto.addEventListener('click', e => { if (e.target === sto) sto.close(); });
sto.addEventListener('close', () => { barra?.cancel(); barra = null; sto.replaceChildren(); if (noAr()) destaques(); });

/* ---------- foto aberta ---------- */
function abre(i) {
  const v = visiveis(), f = v[i]; if (!f) return dlg.close(); const g = h('div', 'po'), im = h('img'), l = h('div', 'l'); im.src = urlG(f); im.alt = f.legenda || 'Foto';
  if (edita && !f.fixa) {
    const up = q => x => { const o = fotos.find(y => y.id === f.id) || f; o[q] = x; f[q] = x; depois('fotos/' + f.id, () => limpo(o)); };
    l.append(campo('textarea', f.legenda, 'Legenda', up('legenda'), 'O que tem nessa foto?')); const lb = h('label', '', 'Álbum'), s = h('select', 'e'); ['', ...ALB.map(a => a[0])].forEach(n => { const o = h('option', '', n || 'nenhum'); o.value = n; s.append(o); }); s.value = f.album || ''; s.onchange = () => up('album')(s.value); lb.append(s); l.append(lb);
  } else { l.append(h('p', '', f.legenda || '')); if (f.album) l.append(h('span', 'kicker', f.album)); }
  const bt = h('div', 'bt'), mk = (t, fn, c = 'pill ghost') => { const b = h('button', c, t); b.type = 'button'; b.onclick = () => fn(b); bt.append(b); return b; };
  if (i > 0) mk('anterior', () => abre(i - 1)).dataset.t = 'ArrowLeft'; if (i < v.length - 1) mk('próxima', () => abre(i + 1)).dataset.t = 'ArrowRight';
  if (edita && !f.fixa) mk('apagar foto', b => { if (!b.dataset.c) { b.dataset.c = 1; b.textContent = 'apagar mesmo?'; return; } clearTimeout(espera['fotos/' + f.id]); fotos = fotos.filter(x => x.id !== f.id); dlg.close(); feed(); grava('fotos/' + f.id, null).then(() => f.asset && assets?.delete(f.asset)).catch(() => {}); });
  mk('fechar', () => dlg.close(), 'pill'); l.append(bt); g.append(im, l); dlg.replaceChildren(g); if (!dlg.open) dlg.showModal();
}
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { dlg.replaceChildren(); if (noAr()) feed(); });
dlg.addEventListener('keydown', e => { if (!/TEXTAREA|SELECT/.test(e.target.tagName)) $(`[data-t="${e.key}"]`, dlg)?.click(); });

/* ---------- subir fotos: reduz para 2000 px antes ---------- */
async function reduz(f) { const b = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = h('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return new Promise((r, x) => c.toBlob(o => o ? r(o) : x(new Error('imagem vazia')), 'image/jpeg', .88)); }
arq.onchange = async e => {
  const fs = [...e.target.files]; e.target.value = ''; let ok = 0, mal = 0;
  for (const [n, f] of fs.entries()) {
    aviso(`Subindo foto ${n + 1} de ${fs.length}`, 60000);
    try { const b = await reduz(f), x = { id: novoId(), legenda: '', album, quando: Date.now() + n }; if (assets) x.asset = (await assets.upload(b)).id; else x.local = URL.createObjectURL(b); await grava('fotos/' + x.id, limpo(x)); if (!fotos.some(y => y.id === x.id)) fotos.push(x); ok++; if (noAr()) feed(); } catch { mal++; }
  }
  aviso(mal ? `${ok} no feed. ${mal} não ${mal > 1 ? 'subiram' : 'subiu'}: tenta em JPG ou PNG.` : ok > 1 ? `${ok} fotos no feed. Clica numa para escrever a legenda.` : 'Foto no feed. Clica nela para escrever a legenda.', 5000);
};

/* ---------- a página ---------- */
APP.PAG.sobre = {
  aba: 'sobre-mim', titulo: 'Sobre mim',
  monta() {
    $('#jConteudo').innerHTML = `<div class="sobre"><header class="per"><div class="av"><div style="${cor(S.perfil.cor)}">${desenho(S.perfil.forma)}<img src="${APP.esc(S.perfil.foto)}" alt="Foto do ${APP.esc(S.nome)}"></div></div><div><h1 tabindex="-1">${S.nome}</h1><div id="bio"></div></div><button type="button" class="pill" id="edi" hidden></button></header>
      <div class="dest" id="dest" role="group" aria-label="Álbuns"></div>
      <div class="abas" role="tablist"><button type="button" role="tab" data-a="feed" aria-selected="true">Fotos</button><button type="button" role="tab" data-a="xps" aria-selected="false">Experiência</button><button type="button" role="tab" data-a="txt" aria-selected="false">Sobre mim</button></div>
      <div class="feed" id="feed" role="tabpanel"></div><div class="cx1" id="xps" role="tabpanel" hidden></div><div class="cx1" id="txt" role="tabpanel" hidden></div>
      <a class="segue" href="#caneta" style="--fd:var(--lima);--tx:#0D0D10;margin-left:0;margin-right:0"><div><small>agora você me conhece</small><strong>Sua vez</strong></div>${desenho('sorriso')}</a></div>`;
    const aba = a => { $$('.abas button').forEach(b => b.setAttribute('aria-selected', b.dataset.a === a)); ['feed', 'xps', 'txt'].forEach(k => $('#' + k).hidden = k !== a); };
    $$('.abas button').forEach(b => b.onclick = () => aba(b.dataset.a));
    $('#dest').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (!edita && b.matches('.cheio')) return historia(b.dataset.n); album = album === b.dataset.n ? '' : b.dataset.n; destaques(); feed(); aba('feed'); };
    $('#edi').onclick = () => { edita = !edita; album = ''; tudo(); if (edita) aviso(db ? 'Escreve nos campos e clica nas vagas para subir fotos. Salva sozinho.' : 'Aqui dá para testar, mas nada fica salvo.', 5000); };
    APP.comOlhos($('.sobre')); tudo(); liga();
    return () => { edita = false; };
  }
};

/* ---------- dados salvos (só existem dentro do Claude) ---------- */
const digitando = () => edita && /TEXTAREA|INPUT|SELECT/.test(document.activeElement?.tagName || '') || dlg.open;
async function liga() {
  if (ligado || !window.claude?.use) return; ligado = true;
  const [d, a, user] = await Promise.all(['db', 'assets', 'user'].map(n => claude.use(n).catch(() => null))); db = d; assets = a; if (!db) return;
  pode = user ? !!(await user.isOwner()) : false; botao();
  let falta = 3; const veio = {}, limite = setTimeout(() => { if (falta > 0 && pode) aviso('Os dados salvos estão demorando para abrir. Recarrega a página para editar.', 8000); }, 10000);
  const uma = k => { if (veio[k]) return; veio[k] = 1; if (--falta === 0) { clearTimeout(limite); pronto = true; botao(); } }, erro = () => { if (pode) aviso('Não consegui abrir o que estava salvo.'); };
  db.doc('textos/pagina').onSnapshot(s => { if (s.metadata?.fromCache && !s.exists) return; if (s.exists) textos = { ...s.data() }; if (noAr() && !digitando()) { bio(); texto(); } uma('t'); }, erro);
  db.collection('fotos').onSnapshot(s => { if (s.metadata?.fromCache && !s.docs.length) return; fotos = s.docs.map(x => ({ ...x.data(), id: x.id })); if (noAr() && !dlg.open) feed(); uma('f'); }, erro);
  db.collection('experiencias').onSnapshot(s => { if (s.metadata?.fromCache && !s.docs.length) return; if (digitando()) return uma('x'); xps = s.docs.map(x => ({ ...x.data(), id: x.id })); if (noAr()) experiencia(); uma('x'); }, erro);
}
APP.rota(false);
}
