/* As páginas e a navegação entre elas. A janela da página inicial cresce até ocupar
   a tela; o botão vermelho faz o caminho de volta para o mesmo lugar. */
{
const { S, B, A, $, $$, reduce, clamp, esc, h, STAR, LOGO, foto, img, vaga, comOlhos, ligaZap } = APP;
const { CT, el: desenho } = A;
const jan = $('#janela'), corpo = $('#jCorpo'), cont = $('#jConteudo'), casa = $('#casa');
const feitos = S.projetos.filter(p => !p.espaco), projeto = id => feitos.find(p => p.id === id);
const PAG = APP.PAG = {};
const SETA = '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';

/* =====================================================================
   GRADE: cada fileira ganha a altura que faz as artes caberem inteiras
   ===================================================================== */
function justifica(box) {
  const cs = getComputedStyle(box), w = Math.floor(box.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)); if (w <= 0) return;
  const vao = w < 600 ? 8 : 12, base = w < 600 ? 1.2 : w < 1000 ? 2 : 2.5, ritmo = w < 600 ? [1, 1.6, 1.6] : [1, 1.3, .74, 1.12];
  let lin = [], soma = 0, r = 0;
  const fecha = fim => {
    const alvo = base * ritmo[r++ % ritmo.length]; let alt = (w - vao * (lin.length - 1)) / soma; if (fim && soma < alvo * .85) alt = Math.min(alt, w / alvo);
    for (const e of lin) { e.style.width = (e._ar * alt - .05).toFixed(2) + 'px'; e.style.height = alt.toFixed(2) + 'px'; } lin = []; soma = 0;
  };
  for (const e of box.children) { if (e.hidden) continue; e._ar = +e.dataset.ar || 1; lin.push(e); soma += e._ar; if (lin.length === 3 || soma >= base * ritmo[r % ritmo.length]) fecha(); }
  if (lin.length) fecha(true);
}
function grade(box) {
  justifica(box); let w = box.clientWidth; const ro = new ResizeObserver(() => { if (box.clientWidth !== w) { w = box.clientWidth; justifica(box); } }); ro.observe(box);
  /* imagens novas, sem medida conhecida, entram na conta quando carregam */
  $$('img:not([width])', box).forEach(i => { const f = () => { const p = i.closest('[data-ar]'); if (i.naturalWidth) { p.dataset.ar = (i.naturalWidth / i.naturalHeight).toFixed(3); justifica(box); } }; i.complete ? f() : i.addEventListener('load', f, { once: true }); });
  return () => ro.disconnect();
}
const SZ = '(max-width:760px) 70vw, 48vw';
const pecaImg = (v, nome, i) => `<button type="button" class="peca" data-i="${i}" data-ar="${(foto(v).ar || 1).toFixed(3)}" aria-label="Ampliar ${esc(nome)}">${img(v, { alt: nome, sizes: SZ })}<span class="rot">${esc(nome)}</span></button>`;

/* =====================================================================
   ARTE AMPLIADA
   ===================================================================== */
const ver = $('#ver'); let lista = [], onde = 0, origem = null;
function mostra(i, de) {
  onde = i; const a = lista[i], f = foto(a.img), p = a.projeto && projeto(a.projeto);
  ver.innerHTML = `<div class="pal2"><img src="${esc(f.g)}"${f.w ? ` class="med" width="${f.w}" height="${f.h}" style="--ar:${(f.w / f.h).toFixed(4)};--w:${f.w}px;background-image:url('${esc(f.m || f.g)}')"` : ''} alt="${esc(a.nome)}"></div><div class="pe"><span>${esc(a.nome)}<small>${i + 1} de ${lista.length}</small></span>${p && a.link !== false ? `<a href="#projeto-${p.id}">Ver o projeto</a>` : ''}<button data-v="-1" aria-label="Anterior"${i ? '' : ' disabled'}>←</button><button data-v="1" aria-label="Próxima"${i < lista.length - 1 ? '' : ' disabled'}>→</button><button data-v="0">fechar</button></div>`;
  if (!ver.open) { ver.showModal(); }
  const im = $('img', ver);
  if (de && !reduce) { const b = im.getBoundingClientRect(), k = de.width / b.width; if (b.width) im.animate([{ transform: `translate(${de.left + de.width / 2 - b.left - b.width / 2}px,${de.top + de.height / 2 - b.top - b.height / 2}px) scale(${k})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  for (const j of [i - 1, i + 1]) if (lista[j]) new Image().src = foto(lista[j].img).g;
}
function amplia(l, i, el) { lista = l; origem = el; mostra(i, el?.getBoundingClientRect()); }
const passa = d => { const n = onde + d; if (!lista[n]) return; mostra(n); if (!reduce) $('img', ver).animate([{ opacity: 0, transform: `translateX(${d * 50}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' }); $(`[data-v="${d}"]`, ver)?.focus(); };
ver.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { +b.dataset.v ? passa(+b.dataset.v) : ver.close(); } else if (e.target.closest('a') || e.target.matches('.pal2')) ver.close(); });
ver.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') passa(-1); if (e.key === 'ArrowRight') passa(1); });
ver.addEventListener('close', () => { ver.replaceChildren(); origem?.focus?.({ preventScroll: true }); });
let toque = null; ver.addEventListener('pointerdown', e => { toque = e.target.closest('.pal2') ? [e.clientX, e.clientY] : null; });
ver.addEventListener('pointerup', e => { if (!toque) return; const dx = e.clientX - toque[0]; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - toque[1]) * 1.5) { passa(dx < 0 ? 1 : -1); addEventListener('click', x => x.stopPropagation(), { capture: true, once: true }); } toque = null; });

const segue = (href, peq, grande, fundo, texto, extra) => `<a class="segue" href="${href}" style="--fd:${fundo};--tx:${texto}"><div><small>${peq}</small><strong>${esc(grande)}</strong></div>${extra}</a>`;

/* =====================================================================
   PORTFÓLIO
   ===================================================================== */
PAG.portfolio = {
  aba: 'portfólio', titulo: 'Portfólio',
  monta() {
    const med = (S.medicina?.posts || []).filter(a => a.img).map(a => ({ ...a, tipo: ['Posts', 'Medicina'] })), l = [...S.artes.filter(a => a.img || S.mostrarEspacos), ...med], comImg = l.filter(a => a.img), filtros = ['Tudo', ...['Marcas', 'Posts', 'Lettering', 'Telas'].filter(t => l.some(a => a.tipo.includes(t)))];
    let n = 0;
    cont.innerHTML = `<div class="pg"><header class="cab"><h1 tabindex="-1">Portfólio</h1><div class="chips" role="group" aria-label="Filtrar">${filtros.map((f, i) => `<button type="button" data-f="${f}" class="${i ? '' : 'on'}" aria-pressed="${!i}">${f}</button>`).join('')}${S.medicina ? '<a href="#medicina">Medicina</a>' : ''}</div></header><div class="just" id="grade">${l.map(a => a.img ? pecaImg(a.img, a.nome, n++) : `<div class="peca" data-ar="${(a.formato || .8).toFixed(3)}">${vaga(a.nome, { Posts: '1080 x 1350', Telas: 'print da tela', Lettering: 'foto ou vetor' }[a.tipo[0]] || '')}</div>`).join('')}</div>${S.medicina ? segue('#medicina', 'arte para médicos e clínicas', S.medicina.titulo, 'var(--az)', '#fff', desenho('cardio')) : ''}${segue('#ilustracoes', 'também desenho', 'Ilustrações', 'var(--lilas)', '#0D0D10', desenho('lapis'))}</div>`;
    const box = $('#grade'), els = [...box.children], solta = grade(box);
    box.onclick = e => { const p = e.target.closest('button.peca'); if (!p) return; const vis = els.filter(x => !x.hidden && x.matches('button')).map(x => +x.dataset.i); amplia(vis.map(i => comImg[i]), vis.indexOf(+p.dataset.i), p); };
    $('.chips', cont).onclick = e => {
      const b = e.target.closest('[data-f]'); if (!b) return; $$('.chips button', cont).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
      const antes = new Map(els.filter(x => !x.hidden).map(x => [x, x.getBoundingClientRect()]));
      els.forEach((x, i) => x.hidden = b.dataset.f !== 'Tudo' && !l[i].tipo.includes(b.dataset.f)); justifica(box);
      if (reduce) return; els.forEach(x => { if (x.hidden) return; const a = antes.get(x), d = x.getBoundingClientRect(); if (d.top > innerHeight * 1.5) return; x.animate(a ? [{ transformOrigin: '0 0', transform: `translate(${a.left - d.left}px,${a.top - d.top}px) scale(${a.width / d.width},${a.height / d.height})` }, { transformOrigin: '0 0', transform: 'none' }] : [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
    };
    return solta;
  }
};

/* =====================================================================
   MEDICINA: posts, carrosséis e um desenho para cada especialidade
   ===================================================================== */
if (S.medicina) PAG.medicina = {
  aba: 'medicina', titulo: S.medicina.titulo,
  monta() {
    const M = S.medicina, posts = M.posts.filter(p => p.img || S.mostrarEspacos), car = M.carrosseis.filter(c => c.telas.some(Boolean) || S.mostrarEspacos), lista = posts.filter(p => p.img); let n = 0;
    const nomes = M.especialidades.length ? `<ul class="esp">${M.especialidades.map((e, i) => `<li class="e-${e.desenho}" style="${A.cor(e.cor)};--i:${i}">${desenho(e.desenho)}<b>${esc(e.frase)}</b><span>${esc(e.nome)}</span></li>`).join('')}</ul>` : '';
    const grade2 = posts.length ? `<div class="medp">${posts.map(p => p.img ? `<button type="button" class="peca" data-i="${n++}" aria-label="Ampliar ${esc(p.nome)}">${img(p.img, { alt: p.nome, sizes: '(max-width:760px) 48vw, 24vw' })}<span class="rot">${esc(p.nome)}</span></button>` : `<div class="peca">${vaga(p.nome, '1080 x 1350')}</div>`).join('')}</div>` : '';
    const tiras = car.map(c => `<figure class="tira"><figcaption><b>${esc(c.nome)}</b><span>${[c.area, `${c.telas.length} telas`].filter(Boolean).map(esc).join(' · ')}</span></figcaption><div class="telas" tabindex="0" role="group" aria-label="${esc(c.nome)}, ${c.telas.length} telas">${c.telas.map((t, i) => t ? img(t, { alt: `${c.nome}, tela ${i + 1}`, sizes: '(max-width:760px) 74vw, 380px' }) : `<div class="vaga"><b>tela ${i + 1}</b>${i ? '' : '<small>1080 x 1350, uma emenda na outra</small>'}</div>`).join('')}</div></figure>`).join('');
    cont.innerHTML = `<div class="med"><header class="medt"><div class="medh"><svg class="ecg" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="M0 170H470C500 170 506 140 526 140S552 170 576 170H624L650 196 700 26 748 276 780 170H840C866 170 880 122 906 122S944 170 970 170H1600"/></svg><h1 tabindex="-1">${esc(M.titulo)}</h1></div><p>${esc(M.texto)}</p></header>
      ${lista.length ? grade2 + tiras + nomes : nomes + grade2 + tiras}
      ${segue('#contato', 'cuida de gente?', 'Eu cuido da arte', 'var(--lima)', '#0D0D10', desenho('esteto'))}</div>`;
    APP.comOlhos($('.esp', cont) || cont);
    $('.medp', cont)?.addEventListener('click', e => { const b = e.target.closest('button.peca'); if (b) amplia(lista, +b.dataset.i, b); });
  }
};

/* =====================================================================
   PROJETO
   ===================================================================== */
function paginaProjeto(p) {
  return {
    aba: p.nome, titulo: p.nome,
    monta() {
      const prox = feitos[(feitos.indexOf(p) + 1) % feitos.length], fotos = p.fotos || [];
      const trio = [
        p.problema ? `<div class="cx"><b>o problema</b><p>${esc(p.problema)}</p></div>` : vaga('o problema', 'O que o cliente precisava resolver? Duas ou três frases suas.'),
        p.rabisco ? `<figure>${img(p.rabisco, { alt: `Rascunho da ${p.nome}`, sizes: '33vw' })}<figcaption>o rabisco</figcaption></figure>` : vaga('o rabisco', 'Foto do caderno ou o primeiro esboço no computador', { rabisco: 'lampada' }),
        p.fora ? `<figure>${img(p.fora, { alt: `Caminho que ficou de fora da ${p.nome}`, sizes: '33vw' })}<figcaption>o que ficou de fora</figcaption></figure>` : vaga('o que ficou de fora', 'Um caminho que você testou e não escolheu', { rabisco: 'velha' })
      ].filter(Boolean).join('');
      cont.innerHTML = `<article class="proj" style="--fd:${p.fundo};--tx:${p.texto}"><header class="topo"><div><span>${esc(p.tipo)}</span>${p.ano ? `<span>${esc(p.ano)}</span>` : ''}</div><h1 tabindex="-1">${esc(p.nome)}</h1></header>
        <div class="abre">${img(p.abre || p.capa, { alt: `${p.nome}, imagem principal`, sizes: '100vw', ja: true })}</div>
        <div class="conta"><p class="g1">${esc(p.sobre)}</p>${p.decisao ? `<p class="g2">${esc(p.decisao)}</p>` : S.mostrarEspacos ? vaga('por que ficou assim', 'Uma frase sobre a decisão mais importante', { estilo: 'min-height:150px' }) : ''}</div>
        ${trio ? `<div class="trio">${trio}</div>` : ''}
        <div class="just" id="grade">${fotos.map((v, i) => pecaImg(v, p.nome, i)).join('')}</div>
        ${p.paleta ? `<div class="pal" aria-label="Paleta">${p.paleta.map(c => `<div style="background:${c};color:${claro(c) ? '#0D0D10' : '#fff'}">${c}</div>`).join('')}</div>` : ''}
        ${p.link ? `<div class="fora"><a class="pill" href="${esc(p.link)}" target="_blank" rel="noopener">Ver a prancha completa no Behance</a></div>` : ''}
        ${segue(`#projeto-${prox.id}`, 'próximo projeto', prox.nome, prox.fundo, prox.texto, img(prox.capa, { sizes: '26vw' }))}</article>`;
      const l = fotos.map(v => ({ img: v, nome: p.nome })), box = $('#grade'); box.onclick = e => { const b = e.target.closest('.peca'); if (b) amplia(l, +b.dataset.i, b); };
      /* o nome ocupa a largura inteira, seja curto ou comprido */
      const h1 = $('h1', cont), cabe = () => { h1.style.fontSize = ''; const f = parseFloat(getComputedStyle(h1).fontSize), t = h1.parentNode.clientWidth - 2 * parseFloat(getComputedStyle(h1.parentNode).paddingLeft); h1.style.fontSize = Math.min(f * t / h1.offsetWidth * .985, corpo.clientHeight * .5) + 'px'; };
      cabe(); addEventListener('resize', cabe); const solta = grade(box); return () => { removeEventListener('resize', cabe); solta(); };
    }
  };
}
function claro(c) { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 140; }

/* =====================================================================
   ILUSTRAÇÕES: um caderno que abre e vira página
   ===================================================================== */
const TEMAS = ['gato', 'foguete', 'dino', 'planta', 'cachorro', 'cogumelo', 'peixe', 'sorvete', 'robo', 'casa'], TONS = ['lilas', 'coral', 'lima', 'az', 'papel', 'pr'];
PAG.ilustracoes = {
  aba: 'ilustrações', titulo: 'Ilustrações',
  monta() {
    const l = S.ilustracoes.filter(x => x.estudo || x.final || S.mostrarEspacos), P = [];
    const pag = (cls, html, estilo = '') => { const e = h('div', 'folha-p ' + cls); e.innerHTML = html; if (estilo) e.style.cssText = estilo; P.push(e); return e; };
    pag('capa', `<span class="elc" style="left:-8%;top:44%;width:44%;transform:rotate(-14deg)">${desenho('flor')}</span><span class="elc" style="right:-10%;top:52%;width:52%;transform:rotate(18deg)">${desenho('olho')}</span><div class="et1">caderno de ilustrações</div><div class="lgc">${LOGO}</div>`);
    l.forEach((x, i) => {
      const t = TEMAS[i % TEMAS.length], c = TONS[i % TONS.length];
      pag('est', x.estudo ? img(x.estudo, { alt: `Estudo de ${x.nome}`, sizes: '50vw', ja: i < 2 }) : vaga(`estudo ${i + 1}`, 'Aqui entra o rascunho', { rabisco: t }));
      pag('fin', x.final ? img(x.final, { alt: x.nome, sizes: '50vw', ja: i < 2 }) + `<button type="button" class="lupa" data-lupa="${i}">ampliar</button>` : S.mostrarEspacos ? `<div class="vaga">${A.rabisco(t, 'currentColor', 6.5, i + 9)}<b>arte final ${i + 1}</b><small>Aqui entra o desenho pronto, vertical, por volta de 1600 x 2000</small></div>` : '', A.cor(c));
    });
    pag('', `<div class="cen"><b>acabou o caderno?</b><p>Ainda não. Sobrou uma folha em branco.</p></div>`);
    pag('', `<div class="cen"><b>essa é sua</b><p>Pega a caneta e desenha o que vier.</p><a class="pill" href="#caneta">Pegar a caneta</a></div>`);
    cont.innerHTML = `<div class="cad"><div class="pg"><header class="cab"><h1 tabindex="-1">Ilustrações</h1><p>Arrasta a página para virar, ou usa as setas do teclado.</p></header></div>
      <div class="mesa"><div class="livro" id="livro"><div class="miolo"><div class="lado esq"></div><div class="lado dir"></div><div class="folhav"><div class="frente"></div><div class="verso"></div></div></div></div></div>
      <div class="minis" id="minis" role="group" aria-label="Páginas"></div></div>`;
    const livro = $('#livro'), miolo = $('.miolo', livro), esq = $('.esq', livro), dir = $('.dir', livro), fol = $('.folhav', livro), fr = $('.frente', fol), ve = $('.verso', fol), minis = $('#minis');
    const verso = h('div', 'folha-p'); let um = innerWidth <= 900, k = 0, ang = 0, anim = 0, lo = 0, hi = 0, virando = false, mexeu = false;
    const total = () => um ? P.length - 1 : (P.length - 1) / 2;
    minis.innerHTML = `<button type="button" class="va" data-p="-1" aria-label="Página anterior"><svg viewBox="0 0 24 24"><path d="M20 12H5M11 5l-7 7 7 7"/></svg></button><button type="button" data-k="0" aria-label="Capa"><div class="mi cp">${STAR}</div></button>${l.map((x, i) => `<button type="button" data-k="${i + 1}" aria-label="${esc(x.nome)}"><div class="mi">${x.final || x.estudo ? img(x.final || x.estudo) : A.rabisco(TEMAS[i % TEMAS.length], 'currentColor', 5, 3)}</div></button>`).join('')}<button type="button" data-k="${l.length + 1}" aria-label="Última folha"><div class="mi">fim</div></button><button type="button" class="va" data-p="1" aria-label="Próxima página">${SETA}</button>`;
    const poe = (onde2, n) => { const e = typeof n === 'number' ? P[n] : n; if (e) { if (e.parentNode !== onde2) onde2.replaceChildren(e); } else onde2.replaceChildren(); };
    const aberto = () => um ? 0 : k === 0 ? -25 : 0;
    function marca() {
      const m = um ? Math.ceil(k / 2) : k; $$('[data-k]', minis).forEach(b => b.firstChild.setAttribute('aria-current', +b.dataset.k === m)); $('[data-p="-1"]', minis).disabled = k === 0; $('[data-p="1"]', minis).disabled = k === total();
      const a = $(`[data-k="${m}"]`, minis); if (a && minis.scrollWidth > minis.clientWidth) minis.scrollTo({ left: a.offsetLeft - minis.clientWidth / 2 + 23, behavior: reduce ? 'auto' : 'smooth' });
    }
    function parado() { virando = false; fol.style.visibility = 'hidden'; fr.replaceChildren(); ve.replaceChildren(); if (um) { poe(esq, null); poe(dir, k); } else { poe(esq, 2 * k - 1); poe(dir, 2 * k); } dir.style.setProperty('--so', 0); esq.style.setProperty('--so', 0); miolo.style.transform = `translateX(${aberto()}%)`; marca(); }
    function prepara(de, para) {
      lo = Math.min(de, para); hi = Math.max(de, para); virando = true;
      if (um) { poe(fr, lo); poe(ve, verso); poe(dir, hi); } else { poe(fr, 2 * lo); poe(ve, 2 * hi - 1); poe(esq, 2 * lo - 1); poe(dir, 2 * hi); }
      fol.style.visibility = 'visible';
    }
    function gira(a) {
      ang = a; fol.style.transform = `rotateY(${-a}deg)`; const s = Math.sin(a * Math.PI / 180) * .22; fr.style.setProperty('--so', s.toFixed(3)); ve.style.setProperty('--so', (s * .7).toFixed(3)); dir.style.setProperty('--so', (.18 * (1 - a / 180)).toFixed(3)); esq.style.setProperty('--so', (.18 * a / 180).toFixed(3));
      if (!um) miolo.style.transform = `translateX(${lo === 0 ? -25 * (1 - a / 180) : 0}%)`;
    }
    function solta(alvo, ms = 650) {
      cancelAnimationFrame(anim); const a0 = ang, t0 = performance.now(), d = reduce ? 1 : Math.max(180, ms * Math.abs(alvo - a0) / 180);
      const f = t => { const q = clamp((t - t0) / d), e = q < .5 ? 2 * q * q : 1 - (-2 * q + 2) ** 2 / 2; gira(a0 + (alvo - a0) * e); if (q < 1) anim = requestAnimationFrame(f); else { k = alvo ? hi : lo; parado(); } }; anim = requestAnimationFrame(f);
    }
    /* se ainda está virando, a página anterior termina na hora e a nova começa */
    function termina() { if (!virando) return; cancelAnimationFrame(anim); k = ang > 90 ? hi : lo; parado(); }
    function vai(n) { mexeu = true; termina(); n = clamp(n, 0, total()); if (n === k) return; const frente = n > k; prepara(k, n); gira(frente ? 0 : 180); solta(frente ? 180 : 0, 760); }
    minis.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) { termina(); vai(k + +b.dataset.p); } else vai(um ? Math.max(0, +b.dataset.k * 2 - (+b.dataset.k ? 1 : 0)) : +b.dataset.k); };
    let pega = null;
    livro.addEventListener('pointerdown', e => { if (e.button || e.target.closest('a,button')) return; const r = livro.getBoundingClientRect(); pega = { x: e.clientX, y: e.clientY, w: r.width, lado: (e.clientX - r.left) / r.width, id: e.pointerId, ult: e.clientX, v: 0, foi: false }; });
    livro.addEventListener('pointermove', e => {
      if (!pega || e.pointerId !== pega.id) return; const dx = e.clientX - pega.x; pega.v = pega.v * .6 + (e.clientX - pega.ult) * .4; pega.ult = e.clientX;
      if (!pega.foi) { if (Math.abs(dx) < 7) return; termina(); const n = k + (dx < 0 ? 1 : -1); if (n < 0 || n > total()) { pega = null; return; } mexeu = true; pega.foi = true; livro.setPointerCapture(e.pointerId); prepara(k, n); }
      const larg = pega.w * (um ? .9 : .85); gira(clamp(k === lo ? -dx / larg * 180 : 180 - dx / larg * 180, 0, 180));
    });
    const fim = e => { if (!pega || e.pointerId !== pega.id) return; const p = pega; pega = null; if (p.foi) { const frente = k === lo; solta(p.v < -4 ? 180 : p.v > 4 ? 0 : frente ? (ang > 55 ? 180 : 0) : (ang < 125 ? 0 : 180), 520); } else if (e.type === 'pointerup' && Math.abs(e.clientY - p.y) < 8) vai(k + (k === 0 && !um ? 1 : p.lado > (um ? .3 : .5) ? 1 : -1)); };
    livro.addEventListener('pointerup', fim); livro.addEventListener('pointercancel', fim);
    livro.addEventListener('click', e => { const b = e.target.closest('[data-lupa]'); if (!b) return; const f = l.map((x, i) => [x, i]).filter(([x]) => x.final); amplia(f.map(([x]) => ({ img: x.final, nome: x.nome })), f.findIndex(([, i]) => i === +b.dataset.lupa), b.parentNode); });
    livro.dataset.cursor = 'vira';
    const tecla = e => { if (ver.open || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') vai(k + 1); if (e.key === 'ArrowLeft') vai(k - 1); }; addEventListener('keydown', tecla);
    const muda = () => { const n = innerWidth <= 900; if (n === um) return; termina(); k = n ? Math.max(0, 2 * k - 1) : Math.ceil(k / 2); um = n; parado(); }; addEventListener('resize', muda);
    parado(); const abre = setTimeout(() => { if (!mexeu) vai(1); }, reduce ? 0 : 1100);
    return () => { clearTimeout(abre); cancelAnimationFrame(anim); removeEventListener('keydown', tecla); removeEventListener('resize', muda); };
  }
};

/* =====================================================================
   NAVEGAÇÃO
   ===================================================================== */
let atual = null, desmonta = null, lenisJ = null, focoAntes = null, veio = null;
if (APP.lenis) lenisJ = new Lenis({ wrapper: corpo, content: cont, lerp: .12, smoothWheel: true, autoRaf: false });
lenisJ?.stop();
(function anda(t) { requestAnimationFrame(anda); if (APP.aberta) lenisJ?.raf(t); })(0);
addEventListener('pointerdown', e => { veio = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });

const acha = k => k.startsWith('projeto-') ? (projeto(k.slice(8)) ? paginaProjeto(projeto(k.slice(8))) : null) : PAG[k] || null;
const FIXAS = ['portfolio', 'medicina', 'ilustracoes', 'sobre'].filter(k => k !== 'medicina' || S.medicina);
function abas(k, p) {
  const proj = k.startsWith('projeto-');
  $('#jAbas').innerHTML = `<a class="tab" data-volta href="#trabalhos"><span>${STAR}</span>área de trabalho</a>` + FIXAS.map(x => `<a class="tab${x === k ? ' on' : ''}" href="#${x}"${x === k ? ' aria-current="page"' : ''}>${PAG[x].aba}</a>`).join('') + (proj ? `<a class="tab on" href="#${k}" aria-current="page">${esc(p.aba)}</a>` : '');
  const st = $('#jAbas .tab span'); st.style.cssText = 'width:13px;height:13px;color:var(--blue)'; $('#jUrl').textContent = `${S.dominio}/${k}`;
  const on = $('#jAbas .on'); if (on) $('#jAbas').scrollLeft = on.offsetLeft - 60;
}
/* de onde a janela cresce: da moldura, se ela está na tela, ou do ponto clicado */
function ponto() {
  const r = APP.inicio.frame.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  if (r.top < H * .7 && r.bottom > H * .3) return [Math.max(0, r.top), Math.max(0, W - r.right), Math.max(0, H - r.bottom), Math.max(0, r.left)];
  const x = veio?.x ?? W / 2, y = veio?.y ?? H / 2; return [Math.max(0, y - 40), Math.max(0, W - x - 70), Math.max(0, H - y - 40), Math.max(0, x - 70)];
}
/* o Chrome às vezes deixa a página surda a cliques quando o conteúdo troca com uma caixa ampliada
   acabando de fechar. Ligar e desligar o inert faz ele refazer a conta. */
const acorda = () => { cont.inert = true; void cont.offsetWidth; cont.inert = false; };
const recorte = r => `inset(${r.map(v => v.toFixed(0) + 'px').join(' ')} round 22px)`;
let animJ = null;
function abre(k, p) {
  const nova = !APP.aberta; ver.open && ver.close(); $('#menu').open && $('#menu').close(); animJ?.finish();
  desmonta?.(); desmonta = null; cont.innerHTML = ''; jan.hidden = false; atual = k;
  if (nova) {
    focoAntes = document.activeElement; const barra = innerWidth - document.documentElement.clientWidth; document.documentElement.classList.add('travado'); document.body.style.paddingRight = barra ? barra + 'px' : '';
    APP.lenis?.stop(); casa.inert = true;
  }
  APP.aberta = true; abas(k, p); desmonta = p.monta() || null; document.title = `${p.titulo} · Levi`;
  acorda(); requestAnimationFrame(() => { const f = document.activeElement; acorda(); if (cont.contains(f)) f.focus({ preventScroll: true }); });
  corpo.scrollTop = 0; if (lenisJ) { lenisJ.start(); lenisJ.resize(); lenisJ.scrollTo(0, { immediate: true, force: true }); }
  ligaZap(cont); $('h1', cont)?.focus({ preventScroll: true });
  if (reduce) { if (nova) casa.style.visibility = 'hidden'; return; }
  if (nova) {
    animJ = jan.animate([{ clipPath: recorte(ponto()) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)' });
    cont.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 220, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    animJ.onfinish = () => { animJ = null; if (APP.aberta) casa.style.visibility = 'hidden'; };
  } else cont.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
function fecha(depois) {
  if (!APP.aberta) return depois?.(); animJ?.finish(); atual = null; ver.open && ver.close(); lenisJ?.stop();
  casa.style.visibility = ''; casa.inert = false; document.documentElement.classList.remove('travado'); document.body.style.paddingRight = ''; document.title = 'Levi · Designer gráfico';
  const some = () => { animJ = null; jan.hidden = true; desmonta?.(); desmonta = null; cont.replaceChildren(); };
  APP.aberta = false; APP.lenis?.start(); APP.lenis?.resize?.(); if (APP.remedir) { APP.remedir = false; APP.inicio.mede(); }
  depois?.(); focoAntes?.isConnected && focoAntes.focus({ preventScroll: true });
  if (reduce) return some();
  animJ = jan.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }, { opacity: 1, offset: .7 }, { clipPath: recorte(ponto()), opacity: 0 }], { duration: 480, easing: 'cubic-bezier(.6,0,.2,1)' }); animJ.onfinish = some;
}
function rota(clique) {
  const k = decodeURIComponent(location.hash.slice(1)), p = k && acha(k);
  if (p) { if (k !== atual) abre(k, p); return; }
  const alvo = k && document.getElementById(k), secao = alvo && casa.contains(alvo) ? '#' + k : null, estava = APP.aberta;
  fecha(() => { if (secao && (clique || estava)) APP.inicio.irPara(secao, estava); });
}
function ir(hash) { if (location.hash !== hash) { try { history.pushState(null, '', hash); } catch { location.hash = hash; return; } } rota(true); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault(); if ($('#menu').open) $('#menu').close(); if (a.getAttribute('href').length > 1) ir(a.getAttribute('href'));
});
/* fechar volta para onde a pessoa estava na página inicial */
function volta() {
  try { history.pushState(null, '', location.pathname + location.search); } catch { /* endereço fica como está */ }
  fecha();
}
$('#jFecha').onclick = $('#jVolta').onclick = volta;
addEventListener('keydown', e => { if (e.key === 'Escape' && APP.aberta && !$('dialog[open]') && !e.defaultPrevented) volta(); });
addEventListener('popstate', () => rota(false)); addEventListener('hashchange', () => rota(false));

/* menu do celular */
const menu = $('#menu');
menu.innerHTML = `<button class="mx" aria-label="Fechar menu">×</button>${[['#portfolio', 'Portfólio', 'flor', 'az'], ...(S.medicina ? [['#medicina', 'Medicina', 'cardio', 'coral']] : []), ['#ilustracoes', 'Ilustrações', 'lapis', 'az'], ['#sobre', 'Sobre mim', 'sorriso', 'lilas'], ['#trabalhos', 'Trabalhos', 'janela', 'az'], ['#servicos', 'Serviços', 'olho', 'lilas'], ['#processo', 'Processo', 'seta', 'coral']].map(([l, t, k, c]) => `<a href="${l}"><span style="color:${CT[c][0]}">${desenho(k).replace('class="s"', 'class="s" style="--d:var(--bg)"')}</span>${t}</a>`).join('')}<a class="pill" href="#contato">Falar comigo</a>`;
$('#menuBtn').onclick = () => menu.showModal(); $('.mx', menu).onclick = () => menu.close();

APP.rota = rota; APP.volta = volta;
}
