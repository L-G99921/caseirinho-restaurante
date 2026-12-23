/* Caseirinho Restaurante · cardápio e pedido pelo WhatsApp */
(function () {
  'use strict';

  var T = window.CASEIRINHO;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var money = function (v) { return brl.format(v).replace(/ /g, ' '); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var itemById = function (id) { return T.itens.filter(function (i) { return i.id === id; })[0]; };

  /* ---------- Avisos e textos que vêm de cardapio.js ---------- */
  function hojeISO() { // data em João Pessoa, no formato AAAA-MM-DD
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }
  var hoje = hojeISO();
  $('#aviso').textContent = (T.avisos.filter(function (a) { return a.de <= hoje && hoje <= a.ate; })[0] || { texto: T.avisoPadrao }).texto;
  $('#gratis').textContent = T.entregaGratis.join(' e ');
  $$('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + T.whatsapp; });

  /* ---------- Painéis com foco preso ---------- */
  var overlay = $('#overlay'), stack = [], lastFocus = [];
  function focusables(el) { return $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea', el).filter(function (n) { return n.offsetParent !== null; }); }
  function open(el) {
    lastFocus.push(document.activeElement);
    stack.push(el);
    el.hidden = false; overlay.hidden = false;
    document.body.classList.add('no-scroll');
    void el.offsetWidth;
    overlay.classList.add('is-open'); el.classList.add('is-open');
    overlay.style.zIndex = el.classList.contains('wa-modal') ? 92 : 80;
    var f = focusables(el); if (f.length) f[0].focus();
  }
  function close() {
    var el = stack.pop(); if (!el) return;
    el.classList.remove('is-open');
    setTimeout(function () { if (stack.indexOf(el) < 0) el.hidden = true; }, 300);
    if (!stack.length) {
      overlay.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
      setTimeout(function () { if (!stack.length) overlay.hidden = true; }, 260);
    } else overlay.style.zIndex = 80;
    var lf = lastFocus.pop(); if (lf && lf.focus) lf.focus();
  }
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    var top = stack[stack.length - 1]; if (!top) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {
      var f = focusables(top); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) close(); });

  var toastEl = $('#toast'), toastT;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2200); }

  /* ---------- Pedido (estado) ---------- */
  var CHAVE = 'caseirinho-pedido';
  function load() {
    var p;
    try { p = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
    if (!p || !Array.isArray(p.linhas)) return { linhas: [], bairro: '', dados: {} };
    // Um pedido salvo pode ter preço antigo: recalcula tudo pelo cardápio atual.
    p.linhas = p.linhas.filter(function (l) {
      var it = itemById(l.id); if (!it) return false;
      var ok = true, unit = it.preco;
      l.escolhas.forEach(function (e) {
        var g = it.grupos.filter(function (x) { return x.nome === e.grupo; })[0];
        var o = g && g.opcoes.filter(function (x) { return x[0] === e.nome; })[0];
        if (!o) { ok = false; return; }
        e.preco = o[1]; unit += o[1];
      });
      it.grupos.forEach(function (g) { if (g.obrigatorio && !l.escolhas.some(function (e) { return e.grupo === g.nome; })) ok = false; });
      l.nome = it.nome; l.unit = unit;
      return ok;
    });
    p.dados = p.dados || {};
    return p;
  }
  function save() { try { localStorage.setItem(CHAVE, JSON.stringify(pedido)); } catch (e) {} }
  var pedido = load();
  function subtotal() { return pedido.linhas.reduce(function (s, l) { return s + l.unit * l.qtd; }, 0); }
  function qtdTotal() { return pedido.linhas.reduce(function (s, l) { return s + l.qtd; }, 0); }
  function gratis() { return T.entregaGratis.indexOf(pedido.bairro) > -1; }

  /* ---------- Cardápio ---------- */
  var menuRoot = $('#menu');
  function dishCard(it) {
    var inCart = pedido.linhas.filter(function (l) { return l.id === it.id; }).reduce(function (s, l) { return s + l.qtd; }, 0);
    return '<button type="button" class="dish' + (it.img ? '' : ' sem-foto') + '" data-dish="' + it.id + '" aria-label="' + esc(it.nome) + ', ' + esc(it.porcao) + ', ' + money(it.preco) + '. Escolher">' +
      '<span class="dish-body">' +
        '<span class="dish-name">' + esc(it.nome) + '</span><span class="dish-porcao">' + esc(it.porcao) + '</span><span class="dish-desc">' + esc(it.desc) + '</span>' +
        '<span class="dish-foot"><span class="dish-price money">' + money(it.preco) + '</span>' + (inCart ? '<span class="in-cart">' + inCart + ' no pedido</span>' : '') + '</span>' +
      '</span>' +
      (it.img ? '<span class="dish-img"><img src="img/cardapio/' + it.img + '" alt="" width="132" height="132" loading="lazy"><span class="dish-add" aria-hidden="true">+</span></span>' : '<span class="dish-add" aria-hidden="true">+</span>') +
    '</button>';
  }
  function renderMenu(filtro) {
    var f = (filtro || '').trim().toLowerCase();
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var html = '', total = 0;
    T.categorias.forEach(function (c) {
      var its = T.itens.filter(function (i) { return i.cat === c[0] && (!f || norm(i.nome + ' ' + i.desc).indexOf(norm(f)) > -1); });
      total += its.length;
      if (!its.length) return;
      html += '<section class="menu-cat" id="cat-' + c[0] + '" aria-labelledby="h-' + c[0] + '"><h3 id="h-' + c[0] + '">' + c[1] + '</h3><div class="menu-grid">' + its.map(dishCard).join('') + '</div></section>';
    });
    menuRoot.innerHTML = total ? html : '<p class="no-results">Nada encontrado para “' + esc(filtro) + '”. Tente “frango”, “camarão” ou “mousse”.</p>';
    spy();
  }
  $('#tabs').innerHTML = T.categorias.map(function (c, i) { return '<li><a href="#cat-' + c[0] + '"' + (i === 0 ? ' class="is-active"' : '') + '>' + c[1] + '</a></li>'; }).join('');
  var searchIn = $('#search');
  searchIn.addEventListener('input', function () { renderMenu(searchIn.value); });

  var abaAtiva = '';
  function ativarAba(id) {
    if (id === abaAtiva) return; // só mexe quando a categoria muda de verdade
    abaAtiva = id;
    var ul = $('#tabs'), alvo = null;
    $$('#tabs a').forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) alvo = a;
    });
    // Rola apenas a faixa horizontal de abas. Não usar scrollIntoView aqui:
    // ele também rola a página e trava a rolagem de quem está descendo o cardápio.
    if (alvo && ul.scrollWidth > ul.clientWidth) {
      var left = alvo.offsetLeft - (ul.clientWidth - alvo.offsetWidth) / 2;
      ul.scrollTo({ left: Math.max(0, left), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
  }
  // Descobre a categoria atual pela posição de rolagem: a última seção cujo topo
  // já passou da linha logo abaixo das abas. Um cálculo por quadro, listener passivo.
  var secoes = [], agendado = false;
  function categoriaAtual() {
    agendado = false;
    if (!secoes.length) return;
    var tabs = $('.cat-tabs'), linha = tabs.getBoundingClientRect().bottom + 24, atual = secoes[0].id;
    for (var i = 0; i < secoes.length; i++) { if (secoes[i].getBoundingClientRect().top <= linha) atual = secoes[i].id; else break; }
    ativarAba(atual);
  }
  window.addEventListener('scroll', function () {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(categoriaAtual);
  }, { passive: true });
  function spy() {
    secoes = $$('.menu-cat');
    abaAtiva = '';
    categoriaAtual();
  }
  menuRoot.addEventListener('click', function (e) { var b = e.target.closest('[data-dish]'); if (b) openDish(b.getAttribute('data-dish')); });

  $('#hero-combos').innerHTML = T.itens.filter(function (i) { return i.cat === 'combos'; }).map(function (i) {
    return '<li><button type="button" data-dish="' + i.id + '"><span><strong>' + esc(i.nome) + '</strong><small>' + esc(i.desc) + '</small></span><span class="money">' + money(i.preco) + '</span></button></li>';
  }).join('');
  $('#hero-combos').addEventListener('click', function (e) { var b = e.target.closest('[data-dish]'); if (b) openDish(b.getAttribute('data-dish')); });

  /* ---------- Modal do prato ---------- */
  var dm = $('#dish-modal'), atual = null, qtd = 1;
  function openDish(id) {
    atual = itemById(id); qtd = 1;
    var gid = 0;
    $('#dm-content').innerHTML =
      (atual.img ? '<img class="dm-img" src="img/cardapio/' + atual.img + '" alt="' + esc(atual.nome) + '" width="720" height="405">' : '') +
      '<div class="dm-body"><h2 id="dm-title">' + esc(atual.nome) + '</h2><p class="dm-porcao">' + esc(atual.porcao) + '</p><p>' + esc(atual.desc) + '</p><p class="dm-price money">' + money(atual.preco) + '</p>' +
      atual.grupos.map(function (g) {
        var i = gid++;
        var badge = g.tipo === 'um' && g.obrigatorio ? '<span class="req" data-req="' + i + '">Obrigatório</span>' : '<span class="req opt">Opcional</span>';
        return '<div class="opt-group"><fieldset data-g="' + i + '"><legend><span>' + esc(g.nome) + '</span>' + badge + '</legend>' +
          g.opcoes.map(function (o, j) {
            return '<label class="opt-row"><input type="' + (g.tipo === 'um' ? 'radio' : 'checkbox') + '" name="g' + i + '" value="' + j + '"><span>' + esc(o[0]) + '</span>' +
              (o[1] ? '<span class="opt-price money">+ ' + money(o[1]) + '</span>' : '') + '</label>';
          }).join('') + '</fieldset><p class="opt-error" hidden></p></div>';
      }).join('') +
      '<label class="obs" for="dm-obs">Alguma observação?</label><textarea id="dm-obs" maxlength="140" placeholder="Ex.: sem uva-passa"></textarea></div>';
    updateDishPrice();
    open(dm);
  }
  function escolhas() {
    var out = [];
    atual.grupos.forEach(function (g, i) {
      $$('input[name="g' + i + '"]:checked', dm).forEach(function (inp) { var o = g.opcoes[+inp.value]; out.push({ grupo: g.nome, nome: o[0], preco: o[1] }); });
    });
    return out;
  }
  function unitPrice() { return atual.preco + escolhas().reduce(function (s, e) { return s + e.preco; }, 0); }
  function updateDishPrice() {
    $('#dm-qty').textContent = qtd;
    $('#dm-minus').disabled = qtd <= 1;
    $('#dm-total').textContent = money(unitPrice() * qtd);
    atual.grupos.forEach(function (g, i) {
      var badge = $('[data-req="' + i + '"]', dm);
      if (badge) { var ok = !!$('input[name="g' + i + '"]:checked', dm); badge.classList.toggle('ok', ok); badge.textContent = ok ? 'Escolhido' : 'Obrigatório'; }
    });
  }
  dm.addEventListener('change', function (e) {
    if (e.target.name) { var fs = e.target.closest('fieldset'); var er = fs.parentNode.querySelector('.opt-error'); if (er) er.hidden = true; }
    updateDishPrice();
  });
  $('#dm-minus').addEventListener('click', function () { if (qtd > 1) qtd--; updateDishPrice(); });
  $('#dm-plus').addEventListener('click', function () { if (qtd < 20) qtd++; updateDishPrice(); });
  $('#dm-add').addEventListener('click', function () {
    var falta = null;
    atual.grupos.forEach(function (g, i) {
      if (g.tipo === 'um' && g.obrigatorio && !$('input[name="g' + i + '"]:checked', dm)) {
        var fs = $('fieldset[data-g="' + i + '"]', dm), er = fs.parentNode.querySelector('.opt-error');
        er.textContent = 'Escolha uma opção de ' + g.nome.toLowerCase() + '.'; er.hidden = false;
        if (!falta) falta = fs;
      }
    });
    if (falta) { falta.scrollIntoView({ block: 'center', behavior: 'smooth' }); var r = $('input', falta); if (r) r.focus(); return; }
    var linha = { id: atual.id, nome: atual.nome, qtd: qtd, unit: unitPrice(), escolhas: escolhas(), obs: $('#dm-obs').value.trim() };
    var key = JSON.stringify([linha.id, linha.escolhas, linha.obs]);
    var igual = pedido.linhas.filter(function (l) { return JSON.stringify([l.id, l.escolhas, l.obs]) === key; })[0];
    if (igual) igual.qtd += qtd; else pedido.linhas.push(linha);
    save(); close(); refresh();
    toast(qtd + 'x ' + atual.nome + ' no pedido');
  });

  /* ---------- Sacola ---------- */
  var cart = $('#cart'), view = 'itens';
  function renderCart() {
    var body = $('#cart-body'), foot = $('#cart-foot');
    if (!pedido.linhas.length) view = 'itens';
    $('#cart-back').hidden = view === 'itens';
    $('#cart-title').textContent = view === 'itens' ? 'Seu pedido' : 'Entrega e pagamento';
    if (!pedido.linhas.length) {
      body.innerHTML = '<div class="cart-empty"><strong>Seu pedido está vazio</strong>Escolha um prato no cardápio para começar.<br><button type="button" class="btn btn-outline" data-close>Ver cardápio</button></div>';
      foot.innerHTML = '';
      return;
    }
    if (view === 'itens') {
      body.innerHTML = pedido.linhas.map(function (l, i) {
        var det = l.escolhas.map(function (e) { return '<li>' + esc(e.nome) + (e.preco ? ' (+' + money(e.preco) + ')' : '') + '</li>'; }).join('') + (l.obs ? '<li>Obs.: ' + esc(l.obs) + '</li>' : '');
        return '<div class="cart-item"><div><h3>' + esc(l.nome) + '</h3>' + (det ? '<ul>' + det + '</ul>' : '') + '</div><span class="ci-price money">' + money(l.unit * l.qtd) + '</span>' +
          '<div class="ci-actions"><div class="stepper" role="group" aria-label="Quantidade de ' + esc(l.nome) + '"><button type="button" data-q="-1" data-i="' + i + '" aria-label="Diminuir">−</button><span>' + l.qtd + '</span><button type="button" data-q="1" data-i="' + i + '" aria-label="Aumentar">+</button></div>' +
          '<button type="button" class="link-btn" data-rm="' + i + '">Remover</button></div></div>';
      }).join('');
      foot.innerHTML = summary() + '<button type="button" class="btn btn-primary btn-block btn-lg" id="to-checkout">Continuar</button>';
      return;
    }
    var d = pedido.dados, outro = pedido.bairro === 'outro';
    body.innerHTML =
      '<form id="checkout-form" novalidate>' +
      field('nome', 'Seu nome', 'text', d.nome, 'name') +
      field('fone', 'WhatsApp', 'tel', d.fone, 'tel', '(83) 90000-0000') +
      '<div class="row-half">' + field('data', 'Dia da entrega', 'date', d.data >= hoje ? d.data : '', 'off') + field('hora', 'Horário', 'time', d.hora, 'off') + '</div>' +
      '<div class="field"><label for="f-bairro">Bairro</label><select id="f-bairro" name="bairro"><option value="">Escolha o bairro</option>' +
        T.entregaGratis.map(function (b) { return '<option value="' + esc(b) + '"' + (pedido.bairro === b ? ' selected' : '') + '>' + esc(b) + ' (entrega grátis)</option>'; }).join('') +
        '<option value="outro"' + (outro ? ' selected' : '') + '>Outro bairro (taxa a combinar)</option></select><span class="field-error"></span></div>' +
      '<div id="outro-field"' + (outro ? '' : ' hidden') + '>' + field('outro', 'Qual bairro?', 'text', d.outro, 'off') + '</div>' +
      '<div class="row-2">' + field('rua', 'Rua', 'text', d.rua, 'address-line1') + field('num', 'Número', 'text', d.num, 'off') + '</div>' +
      field('comp', 'Complemento ou referência (opcional)', 'text', d.comp, 'address-line2') +
      '<div class="field"><span class="lbl" id="pay-lbl">Pagamento</span><div class="pay-options" role="radiogroup" aria-labelledby="pay-lbl">' +
        T.pagamentos.map(function (p) { return '<label class="pay"><input type="radio" name="pag" value="' + p[0] + '"' + (d.pag === p[0] ? ' checked' : '') + '><span>' + p[1] + (p[2] ? '<small>' + p[2] + '</small>' : '') + '</span></label>'; }).join('') +
      '</div><span class="field-error" id="pag-err"></span></div></form>';
    $('#f-data').min = hoje;
    foot.innerHTML = summary() + '<button type="button" class="btn btn-primary btn-block btn-lg" id="review">Revisar e enviar pelo WhatsApp</button>';
    var fone = $('#f-fone');
    fone.addEventListener('input', function () {
      var v = fone.value.replace(/\D/g, '').slice(0, 11);
      fone.value = v.length > 2 ? '(' + v.slice(0, 2) + ') ' + (v.length > 7 ? v.slice(2, v.length - 4) + '-' + v.slice(-4) : v.slice(2)) : v;
    });
  }
  function field(name, label, type, val, ac, ph) {
    return '<div class="field"><label for="f-' + name + '">' + label + '</label><input id="f-' + name + '" name="' + name + '" type="' + type + '" autocomplete="' + ac + '"' + (ph ? ' placeholder="' + ph + '"' : '') + ' value="' + esc(val || '') + '"><span class="field-error"></span></div>';
  }
  function summary() {
    return '<div class="sum"><div><span>Entrega</span><span>' + (gratis() ? 'grátis' : pedido.bairro ? 'a combinar' : 'depende do bairro') + '</span></div>' +
      '<div class="total"><span>' + (gratis() ? 'Total' : 'Total sem a entrega') + '</span><span class="money">' + money(subtotal()) + '</span></div></div>';
  }

  cart.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { var i = +q.getAttribute('data-i'), l = pedido.linhas[i]; l.qtd += +q.getAttribute('data-q'); if (l.qtd < 1) pedido.linhas.splice(i, 1); }
    else if (rm) pedido.linhas.splice(+rm.getAttribute('data-rm'), 1);
    else if (e.target.id === 'to-checkout') { view = 'dados'; renderCart(); $('#f-nome').focus(); return; }
    else if (e.target.closest('#cart-back')) { saveDados(); view = 'itens'; renderCart(); return; }
    else if (e.target.id === 'review') { review(); return; }
    else return;
    save(); refresh();
  });
  cart.addEventListener('submit', function (e) { e.preventDefault(); review(); });
  cart.addEventListener('change', function (e) {
    if (!e.target.closest('#checkout-form')) return;
    if (e.target.name === 'pag') $('#pag-err').textContent = '';
    if (e.target.name === 'bairro') {
      pedido.bairro = e.target.value;
      $('#outro-field').hidden = pedido.bairro !== 'outro';
      $('.sum', cart).outerHTML = summary();
    }
    saveDados();
  });

  function saveDados() {
    var f = $('#checkout-form'); if (!f) return;
    var d = {};
    new FormData(f).forEach(function (v, k) { d[k] = String(v).trim(); });
    pedido.dados = d; pedido.bairro = d.bairro; save();
  }
  function setErr(name, msg) {
    var fld = $('#f-' + name).closest('.field');
    fld.classList.toggle('has-error', !!msg);
    $('.field-error', fld).textContent = msg || '';
  }
  function review() {
    saveDados();
    hoje = hojeISO();
    var d = pedido.dados, erro = null;
    var regras = [
      ['nome', !d.nome, 'Informe seu nome.'],
      ['fone', (d.fone || '').replace(/\D/g, '').length < 10, 'Informe um WhatsApp com DDD.'],
      ['data', !d.data || d.data < hoje, d.data ? 'Escolha um dia a partir de hoje.' : 'Escolha o dia da entrega.'],
      ['hora', !d.hora, 'Informe o horário.'],
      ['bairro', !d.bairro, 'Escolha o bairro.'],
      ['outro', d.bairro === 'outro' && !d.outro, 'Informe o bairro.'],
      ['rua', !d.rua, 'Informe a rua.'],
      ['num', !d.num, 'Informe o número.']
    ];
    regras.forEach(function (r) { setErr(r[0], r[1] ? r[2] : ''); if (r[1] && !erro) erro = $('#f-' + r[0]); });
    if (!d.pag) { $('#pag-err').textContent = 'Escolha a forma de pagamento.'; if (!erro) erro = $('input[name="pag"]', cart); }
    if (erro) { erro.focus(); return; }
    var msg = mensagem();
    // Mostra como o WhatsApp exibe: *texto* vira negrito
    $('#wa-text').innerHTML = esc(msg).replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
    $('#wa-send').href = 'https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent(msg);
    open($('#wa-modal'));
  }
  function mensagem() {
    var d = pedido.dados, L = ['*Novo pedido pelo site*', ''], bairro = d.bairro === 'outro' ? d.outro : d.bairro;
    pedido.linhas.forEach(function (l) {
      L.push('*' + l.qtd + 'x ' + l.nome + '* (' + itemById(l.id).porcao + ') · ' + money(l.unit * l.qtd));
      l.escolhas.forEach(function (e) { L.push('   - ' + e.grupo + ': ' + e.nome); });
      if (l.obs) L.push('   - Obs.: ' + l.obs);
    });
    L.push('', 'Entrega: ' + (gratis() ? 'grátis' : 'taxa a combinar'));
    L.push('*' + (gratis() ? 'Total' : 'Total sem a entrega') + ': ' + money(subtotal()) + '*', '');
    L.push('*Para:* ' + d.data.split('-').reverse().join('/') + ' às ' + d.hora);
    L.push('*Endereço:* ' + d.rua + ', ' + d.num + ' · ' + bairro + (d.comp ? ' · ' + d.comp : ''));
    L.push('*Pagamento:* ' + T.pagamentos.filter(function (p) { return p[0] === d.pag; })[0][1]);
    L.push('*Nome:* ' + d.nome + ' · ' + d.fone);
    return L.join('\n');
  }

  function refresh() {
    var n = qtdTotal(), sub = subtotal();
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    $$('[data-cart-word]').forEach(function (el) { el.textContent = n === 1 ? 'item' : 'itens'; });
    $$('[data-cart-total]').forEach(function (el) { el.textContent = money(sub); });
    $('#mobile-cart').hidden = n === 0;
    document.body.classList.toggle('has-cart', n > 0);
    renderCart();
    renderMenu(searchIn.value);
  }
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', function () { view = 'itens'; renderCart(); open(cart); }); });

  $('#year').textContent = new Date().getFullYear();
  refresh();
})();
