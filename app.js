/* app.js — cardápio, pedido em 2 passos → WhatsApp, horário ao vivo, vídeos e efeito de inclinação nas fotos. */
{
  const L = window.LOJA, C = window.CARDAPIO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = v => 'R$ ' + (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const ICON_ADD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';

  /* ---------- dados ---------- */
  const ITENS = {}, EXTRAS = {};
  C.forEach(cat => cat.itens.forEach(it => { ITENS[it.id] = Object.assign({ cat }, it); }));
  Object.values(window.ADICIONAIS || {}).forEach(lista => lista.forEach(a => { EXTRAS[a.id] = a; }));
  const extrasDe = cat => (cat.adicionais && (window.ADICIONAIS || {})[cat.adicionais]) || [];
  const WA = L.teste ? L.whatsappTeste : L.whatsapp;
  const WA_TXT = L.teste ? L.whatsappTesteTexto : L.whatsappTexto;

  const KEY = 'bifao-pedido-v1';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* sem armazenamento: segue em memória */ } }
  };
  const salvo = store.get();
  let linhas = Array.isArray(salvo.linhas)
    ? salvo.linhas.filter(l => l && ITENS[l.id] && (!l.meio || ITENS[l.meio]) && l.qtd > 0)
      .map(l => Object.assign(l, { extras: (l.extras || []).filter(id => EXTRAS[id]) }))
    : [];
  const antigo = salvo.cli || {};
  const cli = {
    nome: antigo.nome || '', tipo: antigo.tipo === 'retirada' ? 'retirada' : 'entrega',
    end: [antigo.end, antigo.bairro, antigo.comp].filter(Boolean).join(', '), // junta campos da versão anterior
    pag: antigo.pag || '', troco: antigo.troco || ''
  };
  // endereços usados em pedidos anteriores (ficam salvos neste celular/navegador)
  let enderecos = Array.isArray(salvo.enderecos) ? salvo.enderecos.filter(e => typeof e === 'string' && e.trim()).slice(0, 5) : [];
  if (!enderecos.length && cli.end.trim().length >= 8) enderecos = [cli.end.trim()];
  const salvar = () => store.set({ linhas, cli, enderecos });
  const normEnd = e => e.trim().replace(/\s+/g, ' ').toLowerCase();
  function guardaEndereco(e) {
    const v = e.trim().replace(/\s+/g, ' ');
    if (v.length < 8) return;
    enderecos = [v, ...enderecos.filter(x => normEnd(x) !== normEnd(v))].slice(0, 5);
    salvar();
  }

  /* ---------- dias e horário (fuso de São Paulo) ---------- */
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const CURTO = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
  const SEMANA = [1, 2, 3, 4, 5, 6, 0];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const hm = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const fmtH = s => { const [h, m] = s.split(':'); return Number(h) + 'h' + (m !== '00' ? m : ''); };
  function blocos() {
    const out = []; let atual = [];
    SEMANA.forEach(d => { if (L.dias.includes(d)) atual.push(d); else if (atual.length) { out.push(atual); atual = []; } });
    if (atual.length) out.push(atual);
    return out;
  }
  const textoDias = longo => blocos().map(b => b.length === 1
    ? (longo ? cap(DIAS[b[0]]) : CURTO[b[0]])
    : (longo ? `${cap(DIAS[b[0]])} a ${DIAS[b[b.length - 1]]}` : `${CURTO[b[0]]}–${CURTO[b[b.length - 1]]}`)).join(longo ? ' e ' : ', ');
  function textoFechados() {
    const f = SEMANA.filter(d => !L.dias.includes(d)).map(d => DIAS[d]);
    if (!f.length) return 'Aberto todos os dias';
    return cap(f.length === 1 ? f[0] : f.slice(0, -1).join(', ') + ' e ' + f[f.length - 1]) + ': fechado';
  }
  function agoraSP() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const g = t => (parts.find(p => p.type === t) || {}).value;
      const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
      if (wd >= 0) return { wd, min: (Number(g('hour')) % 24) * 60 + Number(g('minute')) };
    } catch (e) { /* navegador sem suporte a fuso: usa a hora local */ }
    const d = new Date();
    return { wd: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
  }
  function status() {
    const { wd, min } = agoraSP(), a = hm(L.abre), f = hm(L.fecha);
    if (L.dias.includes(wd) && min >= a && min < f) return { on: true, txt: `Aberto agora · até ${fmtH(L.fecha)}`, wd };
    for (let d = 0; d < 8; d++) {
      const dia = (wd + d) % 7;
      if (!L.dias.includes(dia)) continue;
      if (d === 0 && min < a) return { on: false, txt: `Fechado · abre hoje às ${fmtH(L.abre)}`, quando: `hoje às ${fmtH(L.abre)}`, wd };
      if (d === 1) return { on: false, txt: `Fechado · abre amanhã às ${fmtH(L.abre)}`, quando: `amanhã às ${fmtH(L.abre)}`, wd };
      if (d > 1) return { on: false, txt: `Fechado · abre ${DIAS[dia]} às ${fmtH(L.abre)}`, quando: `${DIAS[dia]} às ${fmtH(L.abre)}`, wd };
    }
    return { on: false, txt: 'Fechado', wd };
  }
  function pintarStatus() {
    const s = status();
    $$('[data-status]').forEach(el => {
      el.classList.toggle('on', s.on);
      $('span', el).textContent = s.txt;
      $('em', el).innerHTML = (s.on ? 'Aberto' : 'Fechado') + '<span class="ag"> agora</span>';
      el.title = s.txt;
    });
    $('#horas').innerHTML = SEMANA.map(d => {
      const aberto = L.dias.includes(d);
      return `<tr class="${d === s.wd ? 'hoje' : ''}"><td>${cap(DIAS[d])}</td><td>${aberto ? `${fmtH(L.abre)} às ${fmtH(L.fecha)}` : 'Fechado'}</td></tr>`;
    }).join('');
    return s;
  }

  /* ---------- textos e links vindos do cardapio.js ---------- */
  $$('[data-dias]').forEach(el => { el.textContent = textoDias(true); });
  $$('[data-dias-curto]').forEach(el => { el.textContent = textoDias(false); });
  $$('[data-horario]').forEach(el => { el.textContent = `${fmtH(L.abre)} às ${fmtH(L.fecha)}`; });
  $$('[data-horario-curto]').forEach(el => { el.textContent = `${fmtH(L.abre)}–${fmtH(L.fecha)}`; });
  $$('[data-fechados]').forEach(el => { el.textContent = textoFechados(); });
  $$('[data-taxa]').forEach(el => { el.textContent = brl(L.taxaEntrega); });
  $$('[data-wa]').forEach(a => { a.href = `https://wa.me/${WA}`; });
  $$('[data-wa-txt]').forEach(el => { el.textContent = WA_TXT; });
  if (L.teste) {
    const av = document.createElement('p');
    av.className = 'modo-teste';
    av.textContent = `Modo teste · pedidos vão para ${WA_TXT}`;
    document.body.prepend(av);
  }
  $$('[data-mapa]').forEach(a => { a.href = L.mapa; });

  /* ---------- cardápio ---------- */
  function itemHTML(it) {
    return `<li class="item" data-id="${esc(it.id)}">
      <button class="item-btn" type="button" aria-label="${esc(it.nome)}, ${brl(it.preco)}. Adicionar ao pedido">
        <span class="item-txt"><span class="item-nome"><span>${esc(it.nome)}</span>${it.tag ? `<em class="tag">${esc(it.tag)}</em>` : ''}</span>${it.desc ? `<span class="item-desc">${esc(it.desc)}</span>` : ''}</span>
        <span class="item-preco">${brl(it.preco)}</span>
        <span class="add" aria-hidden="true">${ICON_ADD}</span>
        <span class="qtd" aria-hidden="true"></span>
      </button></li>`;
  }
  $('#chips').innerHTML = C.map(c => `<a href="#cat-${esc(c.id)}" data-cat="${esc(c.id)}">${esc(c.nome)}</a>`).join('');
  $('#menu').innerHTML = C.map(c => `
    <section class="cat" id="cat-${esc(c.id)}" aria-labelledby="h-${esc(c.id)}">
      <header class="cat-head">
        ${c.foto ? `<figure class="cat-foto" data-tilt><img src="${esc(c.foto)}" alt="${esc(c.alt || c.nome)}" loading="lazy" width="1000" height="800"><span class="glare" aria-hidden="true"></span></figure>` : ''}
        <h3 id="h-${esc(c.id)}">${esc(c.nome)}</h3>
        ${c.nota ? `<p>${esc(c.nota)}</p>` : ''}
      </header>
      <ul class="itens">${c.itens.map(itemHTML).join('')}</ul>
    </section>`).join('');

  $$('.cat-foto img').forEach(img => {
    const ok = () => img.classList.add('ok');
    if (img.complete) ok(); else { img.addEventListener('load', ok); img.addEventListener('error', ok); }
  });

  /* ---------- preço e nome de cada linha ---------- */
  const somaExtras = extras => (extras || []).reduce((s, id) => s + (EXTRAS[id] ? EXTRAS[id].preco : 0), 0);
  // meio a meio cobra o sabor mais caro; adicionais somam ao valor de cada unidade
  const precoUnit = (it, meio, extras) => (meio ? Math.max(it.preco, ITENS[meio].preco) : it.preco) + somaExtras(extras);
  const precoLinha = l => precoUnit(ITENS[l.id], l.meio, l.extras) * l.qtd;
  const nomesExtras = extras => (extras || []).map(id => EXTRAS[id].nome).join(', ');
  function nomeLinha(l) {
    const it = ITENS[l.id], c = it.cat;
    if (c.pizza) return l.meio ? `Pizza ½ ${it.nome} + ½ ${ITENS[l.meio].nome}` : `Pizza ${it.nome}`;
    return (c.prefixo || '') + it.nome + (l.opc ? ` (${l.opc})` : '');
  }
  function totais() {
    const sub = linhas.reduce((s, l) => s + precoLinha(l), 0);
    const taxa = cli.tipo === 'entrega' && linhas.length ? L.taxaEntrega : 0;
    return { sub, taxa, total: sub + taxa, n: linhas.reduce((s, l) => s + l.qtd, 0) };
  }

  /* ---------- modo embutido ----------
     Quando a página roda dentro de um quadro que cresce com o conteúdo (algumas prévias e apps),
     o "fixo na tela" vira "fixo no fim da página". Aí ancoramos janelas, aviso e barra do pedido
     perto de onde a pessoa tocou. */
  let ancoraY = 0;
  document.addEventListener('pointerdown', e => { ancoraY = e.clientY + scrollY; }, true);
  document.addEventListener('focusin', e => { if (e.target.closest && e.target.closest('.item-btn,#hdrCart,#cartbar')) { const r = e.target.getBoundingClientRect(); if (r.height) ancoraY = r.top + scrollY + r.height / 2; } });
  const telaH = () => Math.max(480, Math.min(screen.height || 800, 1000));
  const embutido = () => innerHeight > telaH() + 120;
  const docH = () => document.documentElement.scrollHeight;
  function ancora(el, alturaDesejada, desloc) {
    if (!embutido()) { el.style.removeProperty('top'); el.style.removeProperty('bottom'); el.classList.remove('ancorado'); return; }
    const h = alturaDesejada;
    const top = Math.min(Math.max(8, ancoraY + desloc), docH() - h - 8);
    el.classList.add('ancorado');
    el.style.top = top + 'px';
    el.style.bottom = 'auto';
  }

  /* ---------- toast ---------- */
  let tt = 0;
  function toast(msg, acao) {
    const el = $('#toast');
    el.innerHTML = `<span>${esc(msg)}</span>${acao ? `<button type="button">${esc(acao.txt)}</button>` : ''}`;
    if (acao) $('button', el).addEventListener('click', () => { el.classList.remove('on'); acao.fn(); });
    ancora(el, 60, 0);
    el.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => el.classList.remove('on'), 3200);
  }

  /* ---------- diálogos ---------- */
  const dItem = $('#dItem'), dCart = $('#dCart'), fItem = $('#fItem'), fP = $('#fPedido');
  // janelas próprias (sem <dialog>), que funcionam igual em qualquer navegador e dentro de apps
  const aberto = d => !d.hidden;
  let focoAntes = null;
  function abrirDlg(d) {
    if (aberto(d)) return;
    focoAntes = document.activeElement;
    d.hidden = false;
    if (embutido()) {
      const h = Math.round(telaH() * 0.86);
      d.classList.add('ancorado');
      d.style.height = h + 'px';
      ancora(d, h, -Math.round(h / 2));
    } else {
      d.classList.remove('ancorado');
      ['top', 'bottom', 'height'].forEach(k => d.style.removeProperty(k));
      document.documentElement.classList.add('lock');
    }
    const alvo = $('h3[tabindex]', d);
    if (alvo) setTimeout(() => alvo.focus({ preventScroll: true }), 30);
  }
  function fecharDlg(d) {
    if (!aberto(d)) return;
    d.hidden = true;
    if (![dItem, dCart].some(aberto)) document.documentElement.classList.remove('lock');
    renderCart();
    if (focoAntes && document.contains(focoAntes) && focoAntes.focus) focoAntes.focus({ preventScroll: true });
  }
  [dItem, dCart].forEach(d => { $$('[data-fechar]', d).forEach(b => b.addEventListener('click', () => fecharDlg(d))); });
  document.addEventListener('keydown', e => {
    const d = [dItem, dCart].find(aberto); if (!d) return;
    if (e.key === 'Escape') { e.preventDefault(); fecharDlg(d); return; }
    if (e.key !== 'Tab') return;
    const fs = $$('a[href],button:not([disabled]),input:not([disabled]),textarea,[tabindex="0"]', d).filter(x => x.offsetParent !== null);
    if (!fs.length) return;
    const a = fs[0], z = fs[fs.length - 1];
    if (e.shiftKey && (document.activeElement === a || !d.contains(document.activeElement))) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && (document.activeElement === z || !d.contains(document.activeElement))) { e.preventDefault(); a.focus(); }
  });

  /* ---------- item: opções, meio a meio, observação, quantidade ---------- */
  let atual = null, qtd = 1;
  const val = n => { const el = fItem.elements[n]; return el ? el.value : ''; };
  function abrirItem(id) {
    const it = ITENS[id]; if (!it) return;
    atual = it; qtd = 1;
    $('#diNome').textContent = (it.cat.pizza ? 'Pizza ' : (it.cat.prefixo || '')) + it.nome;
    $('#diDesc').textContent = it.desc || '';
    const op = $('#diOpc');
    if (it.opcoes) {
      op.hidden = false;
      op.innerHTML = `<p class="lbl">${esc(it.opcoes.titulo)}</p><div class="opcoes">${it.opcoes.lista.map((o, i) =>
        opcaoHTML('opc', o, o, i === 0)).join('')}</div>`;
    } else { op.hidden = true; op.innerHTML = ''; }
    const mm = $('#diMeio');
    if (it.cat.pizza) {
      mm.hidden = false;
      mm.innerHTML = `<p class="lbl">Quer meio a meio?<small>pizza de 35 cm, até 2 sabores</small></p><div class="opcoes">
        ${opcaoHTML('meio', '', `Inteira de ${it.nome}`, true, 'cheia')}
        ${it.cat.itens.filter(o => o.id !== it.id).map(o => opcaoHTML('meio', o.id, `½ ${o.nome}`, false)).join('')}</div>`;
    } else { mm.hidden = true; mm.innerHTML = ''; }
    unidades = [{ extras: [], obs: '', aberto: false }];
    $('#diObs').value = '';
    pintarUnidades();
    atualizarItem();
    abrirDlg(dItem);
    $('.dlg-body', dItem).scrollTop = 0;
  }
  function opcaoHTML(nome, valor, texto, marcado, extra) {
    return `<label class="op${extra ? ' ' + extra : ''}"><input type="radio" name="${nome}" value="${esc(valor)}"${marcado ? ' checked' : ''}><span class="bola" aria-hidden="true"></span><span class="op-txt">${esc(texto)}</span></label>`;
  }

  /* cada lanche da quantidade tem seus próprios adicionais e observação */
  let unidades = [];
  const SETA = '<svg class="eb-seta" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const temExtras = () => extrasDe(atual.cat).length > 0;
  const porUnidade = () => temExtras() && qtd > 1;
  const resumoExtras = ex => ex.length ? `${ex.length} ${ex.length === 1 ? 'escolhido' : 'escolhidos'} · + ${brl(somaExtras(ex))}` : 'opcional';
  function pintarUnidades() {
    const box = $('#diExtras'), lista = extrasDe(atual.cat);
    $('#diObsBox').hidden = porUnidade();
    if (!lista.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    const varios = qtd > 1;
    const nomeUn = atual.cat.pizza ? 'Pizza' : (atual.cat.id === 'baguetes' ? 'Baguete' : 'Lanche');
    box.innerHTML = (varios ? `<p class="lbl">Monte cada ${nomeUn.toLowerCase()} do seu jeito</p>` : '') + unidades.map((u, i) => `
      <div class="un${varios ? ' varios' : ''}" data-un="${i}">
        ${varios ? `<p class="un-tit">${nomeUn} ${i + 1}</p>` : ''}
        <details class="extras-box"${u.aberto ? ' open' : ''}>
          <summary><span class="eb-tit">Adicionais<small class="${u.extras.length ? 'tem' : ''}">${esc(resumoExtras(u.extras))}</small></span><span class="eb-acao"><span class="eb-abrir">Abrir</span><span class="eb-fechar">Fechar</span>${SETA}</span></summary>
          <div class="extras">${lista.map(a => `<label class="extra"><input type="checkbox" data-ex="${esc(a.id)}"${u.extras.includes(a.id) ? ' checked' : ''}><span class="caixa" aria-hidden="true"></span><span class="extra-nome">${esc(a.nome)}</span><span class="extra-preco">+ ${brl(a.preco)}</span></label>`).join('')}</div>
        </details>
        ${varios ? `<textarea class="un-obs" rows="1" maxlength="140" placeholder="Observação deste ${nomeUn.toLowerCase()} (opcional)" aria-label="Observação do ${nomeUn.toLowerCase()} ${i + 1}">${esc(u.obs)}</textarea>` : ''}
      </div>`).join('');
  }
  $('#diExtras').addEventListener('change', e => {
    const cx = e.target.closest('input[data-ex]'); if (!cx) return;
    const un = unidades[+cx.closest('.un').dataset.un];
    un.extras = $$('input[data-ex]:checked', cx.closest('.un')).map(i => i.dataset.ex).sort();
    const sm = $('.eb-tit small', cx.closest('.un'));
    sm.textContent = resumoExtras(un.extras); sm.classList.toggle('tem', un.extras.length > 0);
  });
  $('#diExtras').addEventListener('input', e => {
    const t = e.target.closest('.un-obs'); if (t) unidades[+t.closest('.un').dataset.un].obs = t.value;
  });
  $('#diExtras').addEventListener('toggle', e => {
    const d = e.target.closest && e.target.closest('details'); if (d && d.closest('.un')) unidades[+d.closest('.un').dataset.un].aberto = d.open;
  }, true);
  function mudaQtd(n) {
    n = Math.max(1, Math.min(30, n));
    if (n === qtd) return;
    if (temExtras()) {
      if (n > qtd) { for (let k = qtd; k < n; k++) unidades.push({ extras: [], obs: '', aberto: false }); }
      else unidades = unidades.slice(0, n);
      if (qtd === 1 && n > 1) unidades[0].obs = $('#diObs').value; // leva a observação geral pro lanche 1
      if (n === 1 && qtd > 1) $('#diObs').value = unidades[0].obs || '';
    }
    qtd = n;
    pintarUnidades();
    atualizarItem();
  }
  function atualizarItem() {
    const base = precoUnit(atual, val('meio'), []);
    const extrasTot = temExtras() ? unidades.reduce((t, u) => t + somaExtras(u.extras), 0) : 0;
    $('#diQtd').textContent = qtd;
    $('#diPreco').textContent = brl(base + (qtd === 1 ? extrasTot : 0));
    $('#diAdd').textContent = `Adicionar · ${brl(base * qtd + extrasTot)}`;
  }
  fItem.addEventListener('change', atualizarItem);
  $('#diMenos').addEventListener('click', () => mudaQtd(qtd - 1));
  $('#diMais').addEventListener('click', () => mudaQtd(qtd + 1));
  fItem.addEventListener('submit', e => {
    e.preventDefault();
    const opc = val('opc'), meio = val('meio'), obsGeral = $('#diObs').value.trim().slice(0, 140);
    const poe = (q, ext, obs) => {
      const key = [atual.id, opc, meio, ext.join(','), obs].join('|');
      const ex = linhas.find(l => l.key === key);
      if (ex) ex.qtd += q; else linhas.push({ key, id: atual.id, qtd: q, opc, meio, extras: ext, obs });
    };
    if (porUnidade()) unidades.forEach(u => poe(1, u.extras.slice(), (u.obs || '').trim().slice(0, 140)));
    else poe(qtd, temExtras() ? unidades[0].extras.slice() : [], obsGeral);
    salvar();
    fecharDlg(dItem);
    avisaBarra('Adicionado!');
  });
  $('#menu').addEventListener('click', e => { const li = e.target.closest('.item'); if (li) abrirItem(li.dataset.id); });

  /* ---------- pedido: passo 1 (itens) e passo 2 (dados) ---------- */
  let passo = 1;
  function detalhe(l) {
    const it = ITENS[l.id], partes = [];
    if (it.cat.pizza) partes.push('35 cm');
    if (l.extras && l.extras.length) partes.push(`+ ${nomesExtras(l.extras)}`);
    partes.push(`${brl(precoUnit(it, l.meio, l.extras))} cada`);
    if (l.obs) partes.push(`Obs.: ${l.obs}`);
    return partes.join(' · ');
  }
  function renderLinhas() {
    const box = $('#linhas');
    if (!linhas.length) {
      box.innerHTML = `<div class="vazio"><b>Seu pedido está vazio.</b>Escolha seus lanches no cardápio e eles aparecem aqui.<br><button class="btn ghost" type="button" data-ir-cardapio>Ver cardápio</button></div>`;
      return;
    }
    box.innerHTML = linhas.map((l, i) => `
      <div class="line">
        <div><div class="line-nome">${esc(nomeLinha(l))}</div><div class="line-det">${esc(detalhe(l))}</div></div>
        <div class="line-preco">${brl(precoLinha(l))}</div>
        <div class="stepper" role="group" aria-label="Quantidade de ${esc(nomeLinha(l))}">
          <button type="button" data-menos="${i}" aria-label="Diminuir">−</button><output>${l.qtd}</output><button type="button" data-mais="${i}" aria-label="Aumentar">+</button>
        </div>
        <button type="button" class="rm" data-rm="${i}">Remover</button>
      </div>`).join('');
  }
  let ultimoN = null, flashAte = 0, flashT = 0;
  function avisaBarra(msg) {
    const cb = $('#cartbar'), tx = $('#cbTxt');
    flashAte = Date.now() + 2200;
    tx.innerHTML = `<svg class="ok-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span class="cb-msg"></span>`;
    $('.cb-msg', tx).textContent = msg;
    cb.classList.remove('flash'); void cb.offsetWidth; cb.classList.add('flash');
    clearTimeout(flashT);
    flashT = setTimeout(() => { flashAte = 0; cb.classList.remove('flash'); renderTot(); }, 2300);
  }
  function renderTot() {
    const t = totais(), vazio = !linhas.length, p2 = passo === 2 && !vazio;
    $$('[data-count]').forEach(el => { el.textContent = t.n; });
    if (ultimoN !== null && t.n > ultimoN && !reduce) { const cb = $('#hdrCart'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump'); }
    ultimoN = t.n;
    $('#hdrCart').classList.toggle('has', t.n > 0);
    $('#hdrCart').setAttribute('aria-label', t.n ? `Abrir seu pedido, ${t.n} ${t.n === 1 ? 'item' : 'itens'}` : 'Abrir seu pedido');
    if (Date.now() > flashAte) $('#cbTxt').textContent = `${t.n} ${t.n === 1 ? 'item' : 'itens'} · ${brl(t.sub)}`;
    const cb = $('#cartbar');
    cb.classList.toggle('on', t.n > 0 && !aberto(dCart) && !aberto(dItem));
    ancora(cb, 64, 80);
    // passo
    $('#passo1').hidden = p2;
    $('#maisItens').hidden = vazio;
    fP.hidden = !p2;
    $('#btnVoltar').hidden = !p2;
    $('#cartTit').textContent = p2 ? 'Finalizar pedido' : 'Seu pedido';
    $('#cartFoot').hidden = vazio;
    $('#btnFinalizar').hidden = p2;
    $('#btnWA').hidden = !p2;
    $('#btnLimpar').hidden = p2;
    $('#btnCopiar').hidden = !p2;
    if (!p2) $('#copiaTxt').hidden = true;
    // resumo
    $('#rSub').textContent = brl(t.sub);
    $('#rTaxaRow').hidden = !p2 || !t.taxa;
    $('#rTaxa').textContent = brl(t.taxa);
    $('#rTotRow').hidden = !p2;
    $('#rTotal').textContent = brl(t.total);
    const vT = numero(cli.troco);
    $('#trocoInfo').textContent = cli.pag === 'Dinheiro' && cli.troco.trim() && vT > t.total ? `Seu troco: ${brl(vT - t.total)}` : '';
    $('#btnFinalizar').textContent = `Finalizar pedido · ${brl(t.sub)}`;
    $('#btnWA').href = `https://wa.me/${WA}?text=${encodeURIComponent(mensagem())}`;
    // contadores no cardápio
    const porId = {};
    linhas.forEach(l => { porId[l.id] = (porId[l.id] || 0) + l.qtd; });
    $$('#menu .item').forEach(li => { const q = porId[li.dataset.id] || 0, b = $('.qtd', li); b.textContent = q; b.classList.toggle('on', q > 0); });
  }
  function renderCart() { renderLinhas(); renderTot(); }
  function irPasso(n) {
    passo = n;
    renderCart();
    $('.dlg-body', dCart).scrollTop = 0;
    if (aberto(dCart)) $('#cartTit').focus({ preventScroll: true });
  }

  $('#linhas').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('irCardapio' in b.dataset) return irCardapio();
    let foco = null;
    if ('mais' in b.dataset) { const l = linhas[+b.dataset.mais]; l.qtd = Math.min(30, l.qtd + 1); foco = `[data-mais="${b.dataset.mais}"]`; }
    else if ('menos' in b.dataset) {
      const i = +b.dataset.menos, l = linhas[i];
      if (l.qtd > 1) { l.qtd--; foco = `[data-menos="${i}"]`; } else linhas.splice(i, 1);
    } else if ('rm' in b.dataset) linhas.splice(+b.dataset.rm, 1);
    else return;
    salvar(); renderCart();
    const alvo = foco && $(foco, $('#linhas'));
    (alvo || $('#cartTit')).focus({ preventScroll: true });
  });

  function irCardapio() { fecharDlg(dCart); $('#cardapio').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ir-cardapio]'); if (b && !b.closest('#linhas')) irCardapio(); });
  $('#btnFinalizar').addEventListener('click', () => { preencher(); irPasso(2); });
  $('#btnVoltar').addEventListener('click', () => irPasso(1));

  /* ---------- formulário curto: nome, endereço ou retirada, pagamento ---------- */
  function visCampos() { $('#boxEnd').hidden = cli.tipo !== 'entrega'; $('#boxTroco').hidden = cli.pag !== 'Dinheiro'; }
  const ICO_PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  function pintarEnderecos() {
    const box = $('#endSalvos');
    if (!enderecos.length) { box.hidden = true; box.innerHTML = ''; $('#boxEnd').classList.remove('usando-salvo'); return; }
    box.hidden = false;
    const atualN = normEnd(cli.end || '');
    $('#boxEnd').classList.toggle('usando-salvo', enderecos.some(e => normEnd(e) === atualN));
    box.innerHTML = `<p class="es-tit">Seus endereços</p>` + enderecos.map((e, i) => `
      <div class="es-item${normEnd(e) === atualN ? ' on' : ''}">
        <button type="button" class="es-usar" data-usar="${i}">${ICO_PIN}<span>${esc(e)}</span></button>
        <button type="button" class="es-rm" data-tirar="${i}" aria-label="Apagar este endereço salvo">×</button>
      </div>`).join('') + `<button type="button" class="es-novo" data-novo>+ Usar outro endereço</button>`;
  }
  $('#endSalvos').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const campo = fP.elements.end;
    if ('usar' in b.dataset) { cli.end = enderecos[+b.dataset.usar]; campo.value = cli.end; }
    else if ('tirar' in b.dataset) { enderecos.splice(+b.dataset.tirar, 1); }
    else if ('novo' in b.dataset) { cli.end = ''; campo.value = ''; campo.focus(); }
    const f = campo.closest('.field'); if (f) { f.classList.remove('bad'); $('.err', f).textContent = ''; }
    salvar(); renderTot(); pintarEnderecos();
  });
  function preencher() {
    ['nome', 'end', 'troco'].forEach(n => { fP.elements[n].value = cli[n] || ''; });
    $$('input[name=tipo]', fP).forEach(r => { r.checked = r.value === cli.tipo; });
    $$('input[name=pag]', fP).forEach(r => { r.checked = r.value === cli.pag; });
    $$('.field.bad', fP).forEach(f => { f.classList.remove('bad'); const er = $('.err', f); if (er) er.textContent = ''; });
    visCampos();
    pintarEnderecos();
  }
  function aoEditar(e) {
    const t = e.target;
    if (!t.name || !(t.name in cli)) return;
    cli[t.name] = t.value;
    const f = t.closest('.field');
    if (f && f.classList.contains('bad')) { f.classList.remove('bad'); const er = $('.err', f); if (er) er.textContent = ''; }
    visCampos(); salvar(); renderTot();
  }
  fP.addEventListener('input', aoEditar);
  fP.addEventListener('change', aoEditar);
  fP.addEventListener('submit', e => e.preventDefault());

  const numero = s => { const v = parseFloat(String(s).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return isNaN(v) ? NaN : v; };
  function validar() {
    const erros = [];
    const marca = (nome, ok, msg) => {
      const f = $(`[data-f="${nome}"]`, fP), er = $('.err', f);
      f.classList.toggle('bad', !ok);
      if (er) er.textContent = ok ? '' : msg;
      if (!ok) erros.push(f);
    };
    marca('nome', cli.nome.trim().length >= 2, 'Diga seu nome pra gente te chamar.');
    marca('end', cli.tipo !== 'entrega' || cli.end.trim().length >= 8, 'Informe o endereço completo: rua, número e bairro.');
    marca('pag', !!cli.pag, 'Escolha a forma de pagamento.');
    if (cli.pag === 'Dinheiro' && cli.troco.trim()) {
      const v = numero(cli.troco), total = totais().total;
      marca('troco', v >= total, `O troco precisa ser para ${brl(total)} ou mais.`);
    } else marca('troco', true);
    return erros;
  }
  function mensagem() {
    const t = totais(), out = [];
    out.push('*NOVO PEDIDO · BIFÃO BURGUER*', '');
    out.push(`*Cliente:* ${cli.nome.trim() || '-'}`);
    if (cli.tipo === 'entrega') {
      out.push('*Tipo:* Entrega');
      out.push(`*Endereço:* ${cli.end.trim() || '-'}`);
    } else out.push('*Tipo:* Retirada no balcão');
    out.push('', '*Itens*');
    linhas.forEach(l => {
      out.push(`${l.qtd}x ${nomeLinha(l)}${ITENS[l.id].cat.pizza ? ' (35 cm)' : ''} — ${brl(precoLinha(l))}`);
      if (l.extras && l.extras.length) out.push(`   + ${l.extras.map(id => `${EXTRAS[id].nome} (${brl(EXTRAS[id].preco)})`).join(', ')}`);
      if (l.obs) out.push(`   _Obs.: ${l.obs}_`);
    });
    out.push('', `Subtotal: ${brl(t.sub)}`);
    if (t.taxa) out.push(`Taxa de entrega: ${brl(t.taxa)}`);
    out.push(`*Total: ${brl(t.total)}*`, '');
    let pag = cli.pag || '-';
    if (cli.pag === 'Dinheiro') {
      const v = numero(cli.troco);
      if (cli.troco.trim() && !isNaN(v) && v > t.total) pag += ` — vai pagar com ${brl(v)} (levar ${brl(v - t.total)} de troco)`;
      else if (cli.troco.trim() && !isNaN(v) && Math.abs(v - t.total) < 0.005) pag += ' (valor exato, sem troco)';
      else pag += ' (sem troco)';
    }
    out.push(`*Pagamento:* ${pag}`);
    out.push('', '_Pedido montado pelo site_');
    return out.join('\n');
  }

  $('#btnWA').addEventListener('click', e => {
    if (!linhas.length) { e.preventDefault(); return; }
    const erros = validar();
    if (erros.length) {
      e.preventDefault();
      erros[0].scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      const campo = $('input:not([type=radio]),textarea', erros[0]) || $('input', erros[0]);
      if (campo) campo.focus({ preventScroll: true });
      toast('Falta pouco: confira os campos destacados.');
      return;
    }
    renderTot(); // garante o link com os dados mais recentes
    if (cli.tipo === 'entrega') { guardaEndereco(cli.end); pintarEnderecos(); }
    toast('Abrindo o WhatsApp do Bifão…');
  });
  $('#btnCopiar').addEventListener('click', async () => {
    const txt = mensagem();
    try { await navigator.clipboard.writeText(txt); toast('Pedido copiado. É só colar no WhatsApp.'); }
    catch (err) { const ta = $('#copiaTxt'); ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); toast('Selecione o texto e copie.'); }
  });
  let limparArmado = 0;
  $('#btnLimpar').addEventListener('click', e => {
    const b = e.currentTarget;
    if (!limparArmado) {
      b.textContent = 'Toque de novo para limpar';
      limparArmado = setTimeout(() => { limparArmado = 0; b.textContent = 'Limpar pedido'; }, 3000);
      return;
    }
    clearTimeout(limparArmado); limparArmado = 0; b.textContent = 'Limpar pedido';
    linhas = []; salvar(); renderCart(); toast('Pedido limpo.');
  });

  function abrirCart() {
    const s = status(), av = $('#aviso');
    av.hidden = s.on;
    if (!s.on) av.textContent = `Estamos fechados agora${s.quando ? ` e abrimos ${s.quando}` : ''}. Você pode mandar o pedido mesmo assim: a gente responde assim que abrir.`;
    passo = 1;
    renderCart();
    abrirDlg(dCart);
    renderTot();
    $('.dlg-body', dCart).scrollTop = 0;
  }
  $('#hdrCart').addEventListener('click', abrirCart);
  $('#cartbar').addEventListener('click', abrirCart);

  /* ---------- categorias ativas ---------- */
  const chips = $$('#chips a'), barra = $('#chips');
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const id = e.target.id.replace('cat-', '');
    chips.forEach(a => a.classList.toggle('on', a.dataset.cat === id));
    const a = chips.find(x => x.dataset.cat === id);
    if (a) barra.scrollTo({ left: a.offsetLeft - barra.clientWidth / 2 + a.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('.cat').forEach(s => cio.observe(s));

  /* ---------- vídeos: tocam só quando aparecem ---------- */
  const heroVid = $('#heroVid'), chegVid = $('#chegVid'), bar = $('#heroBar');
  if (reduce) { heroVid.removeAttribute('autoplay'); heroVid.pause(); }
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (reduce) return;
    if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
  }), { threshold: 0.2 });
  [heroVid, chegVid].forEach(v => vio.observe(v));
  heroVid.addEventListener('timeupdate', () => { if (heroVid.duration) bar.style.transform = `scaleX(${heroVid.currentTime / heroVid.duration})`; });

  /* ---------- inclinação 3D nas fotos (mouse) e profundidade no scroll (toque) ---------- */
  if (!reduce) {
    if (desk) {
      $$('[data-tilt]').forEach(el => {
        let raf = 0, rx = 0, ry = 0;
        const set = () => { raf = 0; el.style.setProperty('--rx', rx.toFixed(2) + 'deg'); el.style.setProperty('--ry', ry.toFixed(2) + 'deg'); };
        el.addEventListener('pointermove', e => {
          if (e.pointerType === 'touch') return;
          const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          ry = (x - 0.5) * 16; rx = (0.5 - y) * 12;
          el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
          el.classList.add('on');
          if (!raf) raf = requestAnimationFrame(set);
        });
        el.addEventListener('pointerleave', () => { rx = ry = 0; el.classList.remove('on'); if (!raf) raf = requestAnimationFrame(set); });
      });
    } else {
      const els = $$('[data-tilt]:not([data-tilt=desk])');
      let tick = false;
      const upd = () => {
        tick = false;
        const vh = innerHeight;
        els.forEach(el => {
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) return;
          el.style.setProperty('--rx', (-((r.top + r.height / 2) / vh - 0.5) * 14).toFixed(2) + 'deg');
        });
      };
      addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
      upd();
    }
  }

  /* ---------- início ---------- */
  pintarStatus();
  setInterval(pintarStatus, 60000);
  renderCart();
}
