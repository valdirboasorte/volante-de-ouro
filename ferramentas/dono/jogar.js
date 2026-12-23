#!/usr/bin/env node
/* Jogar o Modo Proprietário em texto, pelos mesmos botões e campos da tela.
   Serve para testes de jogo (pessoas ou agentes): cada comando abre a campanha,
   faz uma coisa e mostra a tela seguinte em texto, com os controles numerados.

   Uso:  node ferramentas/dono/jogar.js <sessão> <comando> [...]
     novo                  abre o assistente de fundação (o mesmo da tela)
     fundar <tipo> <ano> <série> [país] [história] [modo]   atalho: funda direto
                           (tipo: garagem privada empresa montadora fabricante grupo;
                           série: f1 indy nascar wec stock dtm fe; modo: fundar base comprar)
     tela                  mostra a tela atual
     clicar <n> [valor]    aperta o controle n; num campo ou lista, muda para o valor
     clicar <n> 2x         dois cliques seguidos (botões que pedem confirmação)
     ir <área> [argJSON]   abre uma área (visao, organizacao, divisoes, pessoal, pilotos,
                           patrocinio, financas, engenharia, infra, mercado, expansao,
                           calendario, resultados, historia)
     avancar [vezes]       o botão Avançar da tela (até 30 vezes seguidas)
     noticias [n]          as últimas notícias do grupo
   As sessões ficam em .playtest/<sessão>.json, fora do git. No máximo três execuções
   rodam ao mesmo tempo; as outras esperam a vez sozinhas. */
'use strict';
const fs = require('fs');
const path = require('path');
const RAIZ = path.join(__dirname, '..', '..');
const D = require(path.join(RAIZ, 'testes', 'dono-base.js'));
const PASTA = path.join(RAIZ, '.playtest');
fs.mkdirSync(PASTA, { recursive: true });

const [sessao, cmd, ...resto] = process.argv.slice(2);
if(!sessao || !cmd){ console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 21).join('\n').replace(/^\/\* ?| ?\*\/$/gm, '')); process.exit(0); }
if(!/^[\w-]{1,40}$/.test(sessao)){ console.log('Nome de sessão inválido (use letras, números, - e _).'); process.exit(1); }

/* ── até três execuções por vez (perto de 190 MB cada) ── */
const VAGAS = 3;
let TRAVA = path.join(PASTA, '.trava0');
const dormir = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
for(let t = 0; ; t++){
  TRAVA = path.join(PASTA, '.trava' + (t % VAGAS));
  try { fs.writeFileSync(TRAVA, String(process.pid), { flag: 'wx' }); break; }
  catch(e){
    try { if(Date.now() - fs.statSync(TRAVA).mtimeMs > 90000) fs.unlinkSync(TRAVA); } catch(e2){}
    if(t > 900 * VAGAS){ console.log('O jogo ficou ocupado por tempo demais. Tente de novo.'); process.exit(1); }
    if(t % VAGAS === VAGAS - 1) dormir(200);
  }
}
const soltar = () => { try { fs.unlinkSync(TRAVA); } catch(e){} };
process.on('exit', soltar);

const ARQ = path.join(PASTA, sessao + '.json');
const S = fs.existsSync(ARQ) ? JSON.parse(fs.readFileSync(ARQ, 'utf8')) : { store: {}, passo: 0, tela: 'intro', controles: [] };
S.passo = (S.passo || 0) + 1;

/* ── o jogo, com a página falsa ── */
let semente = 0; for(const ch of sessao + '|' + S.passo) semente = (semente * 31 + ch.charCodeAt(0)) >>> 0;
const J = D.carregar({ seed: semente, ui: true, store: S.store });
const ctx = J.ctx;
const fila = [];
ctx.setTimeout = (fn, ms) => { if(typeof fn === 'function' && !(ms > 100)) fila.push(fn); return 0; };
ctx.__toasts = [];
ctx.__tela = S.tela;
J.run(`UI.toast = m => { __toasts.push(String(m)); };
  (function(){ const U = Dono.UI;
    const r0 = U.render, w0 = U.wiz, s0 = UI.show;
    U.render = function(){ __tela = 'dono'; return r0.apply(U, arguments); };
    U.wiz = function(){ __tela = 'novo'; return w0.apply(U, arguments); };
    UI.show = function(t){ if(t === 'intro') __tela = 'intro'; return s0 ? s0.apply(UI, arguments) : undefined; };
  })();`);
const esvaziar = () => { for(let i = 0; i < 50 && fila.length; i++){ const f = fila.shift(); try { f(); } catch(e){ console.log('(erro: ' + e.message + ')'); } } };

/* ── retomar onde parou ── */
if(S.tela === 'novo' && S.rasc){ ctx.__rasc = S.rasc; J.run('Dono.UI.rasc = __rasc; Dono.UI.wiz()'); }
else if(S.id){
  const r = JSON.parse(J.run(`JSON.stringify(Dono.carregar(${JSON.stringify(S.id)}))`));
  if(!r.ok){ console.log('Não abriu a campanha: ' + r.erro); process.exit(1); }
  ctx.__pag = S.pag || 'visao'; ctx.__arg = S.arg == null ? null : S.arg;
  J.run('Dono.UI.pag = __pag; Dono.UI.arg = __arg; Dono.UI.render()');
}
const noticiasAntes = new Set(JSON.parse(J.run('JSON.stringify(Dono.p ? Dono.p.noticias.map(n => n.id) : [])')));

/* ── o comando ── */
const agir = codigo => { try { J.run(codigo); } catch(e){ console.log('(a ação falhou: ' + e.message + ')'); } esvaziar(); };
let aviso = '';
const corridas = [];
if(cmd === 'novo') agir('Dono.UI.novo()');
/* atalho para testes: fundar direto, sem o assistente (os mesmos dados que o assistente monta) */
else if(cmd === 'fundar'){
  const [tipo, ano, sk, cc, historia, modo] = resto;
  ctx.__f = { tipo: tipo || 'grupo', ano: +ano || 2026, sk: sk || 'f1', cc: (cc || 'BR').toUpperCase(), historia: historia || 'milionario', modo: modo || 'fundar' };
  agir(`(function(){ const o = __f, U = Dono.UI;
    if(!Dono.Org.TIPOS[o.tipo]) throw new Error('tipo inválido: ' + Object.keys(Dono.Org.TIPOS).join(', '));
    if(!Dono.Org.HISTORIAS[o.historia]) throw new Error('história inválida: ' + Object.keys(Dono.Org.HISTORIAS).join(', '));
    U.novo(); Object.assign(U.rasc, { tipo: o.tipo, historia: o.historia, ano: o.ano });
    U.rasc.org.cc = o.cc; U.rasc.dono.cc = o.cc; if(!U.rasc.dono.nome) U.rasc.dono.nome = 'Dono de Teste';
    const cats = Dono.Div.categorias(o.ano, o.cc).filter(c => c.sk === o.sk);
    if(!cats.length) throw new Error('série sem categoria em ' + o.ano + ': ' + o.sk);
    if(o.modo === 'comprar'){
      const v = Dono.Div.aVenda(o.sk, o.ano).sort((a, b) => a.preco - b.preco)[0];
      if(!v) throw new Error('nenhuma equipe à venda');
      U.rasc.entrada = { modo: 'comprar', sk: o.sk, idx: v.idx, preco: v.preco, nome: v.nome };
    } else {
      const c = o.modo === 'base' ? (cats.find(x => !x.topo) || cats[0]) : (cats.find(x => x.topo) || cats[0]);
      U.rasc.entrada = { modo: 'fundar', sk: o.sk, cat: c.cat };
    }
    const f = U.validar(); if(f.length) throw new Error(f.join(' '));
    U.fundar();
  })()`);
}
else if(cmd === 'tela'){ /* só mostrar */ }
else if(cmd === 'ir'){
  if(ctx.__tela !== 'dono') aviso = 'Abra ou funde uma organização primeiro.';
  else { ctx.__pag = resto[0]; ctx.__arg = resto[1] ? JSON.parse(resto[1]) : null; agir('Dono.UI.ir(__pag, __arg)'); }
}
else if(cmd === 'avancar'){
  const vezes = Math.max(1, Math.min(30, parseInt(resto[0] || '1', 10) || 1));
  for(let i = 0; i < vezes; i++){
    if(J.run('!Dono.p || !!Dono.p.fim')) break;
    const antes = J.run('Dono.Eventos.abertos().length');
    agir('Dono.UI.avancar()');
    corridas.push(...JSON.parse(J.run('JSON.stringify(Dono.UI.ultimo && Dono.UI.ultimo.corridas || [])')));
    if(J.run('!Dono.p || !!Dono.p.fim')) break;
    if(vezes > 1 && J.run('Dono.Eventos.abertos().length') > antes){ aviso = 'Parou: chegou uma decisão nova para o dono.'; break; }
    if(vezes > 1 && J.run('Dono.p.fase') === 'balanco'){ aviso = 'Parou: o ano fechou (balanço).'; break; }
    if(vezes > 1 && J.run('!!(Dono.UI.ultimo && Dono.UI.ultimo.fds)')){ aviso = 'Parou: fim de semana de corrida. Veja o grid, dê a ordem para o domingo e avance para largar.'; break; }
  }
}
else if(cmd === 'clicar'){
  const n = parseInt(resto[0], 10), c = S.controles[n - 1];
  if(!c) aviso = 'Não há controle ' + resto[0] + ' na última tela.';
  else if(c.off) aviso = 'Esse controle está indisponível' + (c.dica ? ': ' + c.dica : '.');
  else {
    /* "clicar <n> 2x": dois cliques seguidos (os botões que pedem confirmação) */
    const duplo = resto[1] === '2x';
    const valor = duplo ? '' : resto.slice(1).join(' ');
    if((c.tipo === 'campo' || c.tipo === 'lista') && resto.length < 2) aviso = 'Diga o valor: clicar ' + n + ' <valor>.';
    else {
      const falso = () => ({ textContent: '', value: '', style: { setProperty(){} }, classList: { add(){}, remove(){}, contains(){ return false; }, toggle(){} }, setAttribute(){}, getAttribute(){ return null; }, querySelector: () => falso(), querySelectorAll: () => [] });
      ctx.__el = { value: valor, checked: valor === 'true' || valor === 'sim', dataset: {}, closest: () => falso(), previousElementSibling: falso(), nextElementSibling: falso(), parentNode: falso(), getAttribute(){ return null; }, setAttribute(){}, classList: { add(){}, remove(){}, contains(){ return false; }, toggle(){} }, style: { setProperty(){} } };
      ctx.__ev = { stopPropagation(){}, preventDefault(){}, target: ctx.__el, currentTarget: ctx.__el, key: 'Enter' };
      agir(`(function(event){ ${c.js} }).call(__el, __ev)`);
      if(duplo) agir(`(function(event){ ${c.js} }).call(__el, __ev)`);
    }
  }
}
else if(cmd === 'noticias'){ /* abaixo */ }
else aviso = 'Comando desconhecido: ' + cmd;

/* ── HTML → texto com controles numerados ── */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', mdash: '—', ndash: '–', hellip: '…', times: '×', euro: '€', rarr: '→', larr: '←', deg: '°', ordm: 'º', ordf: 'ª' };
const des = s => String(s).replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, k) => k[0] === '#' ? String.fromCodePoint(k[1] === 'x' || k[1] === 'X' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10)) : (ENT[k] != null ? ENT[k] : m));
const atributos = t => { const a = {}; t.replace(/([\w:-]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g, (m, k, v, a1, a2, a3) => { a[k.toLowerCase()] = des(a1 != null ? a1 : a2 != null ? a2 : a3 != null ? a3 : ''); }); return a; };
const BLOCO = new Set(['div', 'p', 'section', 'article', 'header', 'footer', 'li', 'tr', 'ul', 'ol', 'table', 'thead', 'tbody', 'aside', 'nav', 'figure', 'figcaption', 'dl', 'dt', 'dd', 'main', 'fieldset', 'legend', 'blockquote', 'details', 'summary', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']);
const VAZIO = new Set(['br', 'img', 'input', 'hr', 'meta', 'link', 'source', 'wbr']);
function textoDe(html){
  const controles = [];
  let out = '', ultimoTexto = '';
  const pilha = [];
  let pular = 0, cap = null, sel = null;
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
  let m;
  const escrever = s => { if(cap) cap.txt += s; else if(sel) {} else out += s; };
  while((m = re.exec(html))){
    if(m[4] != null){
      if(pular) continue;
      const t = des(m[4]).replace(/\s+/g, ' ');
      if(sel && sel.opt){ sel.opt.txt += t; continue; }
      if(t.trim()) ultimoTexto = t.trim();
      escrever(t);
      continue;
    }
    if(!m[2]) continue;
    const fecha = m[1] === '/', tag = m[2].toLowerCase(), a = fecha ? {} : atributos(m[3] || '');
    if(fecha){
      const i = pilha.lastIndexOf(tag);
      if(i < 0) continue;
      const saiu = pilha.splice(i);
      saiu.forEach(() => {});
      if(pular && pular >= pilha.length + 1){ pular = 0; }
      if(tag === 'option' && sel && sel.opt){ sel.ops.push(sel.opt); sel.opt = null; continue; }
      if(tag === 'select' && sel){
        const c = sel.c;
        c.ops = sel.ops.map(o => ({ v: o.v, t: o.txt.trim(), s: o.s }));
        const atual = c.ops.find(o => o.s) || c.ops[0];
        out += ` [${c.n}: lista${c.rot ? ' "' + c.rot + '"' : ''} = ${atual ? atual.t : ''} · opções: ${(L => L.length > 25 ? L.slice(0, 10).join(' | ') + ' | … mais ' + (L.length - 10) + ' (para países, use o código ISO: BR, GB, US, IT…)' : L.join(' | '))(c.ops.map(o => (o.v === '' ? '' : o.v + '=') + o.t).filter(x => x))}]${c.off ? ' (indisponível)' : ''} `;
        sel = null; continue;
      }
      if(cap && cap.tag === tag && cap.prof === pilha.length){
        const c = cap.c; c.rot = cap.txt.replace(/\s+/g, ' ').trim().slice(0, 140) || c.dica || c.rot || '(sem texto)';
        out += ` [${c.n}${c.off ? ' indisponível' : ''}] ${c.rot}${c.dica && c.dica !== c.rot ? ' {' + c.dica + '}' : ''} `;
        cap = null; continue;
      }
      if(/^h[1-6]$/.test(tag) || BLOCO.has(tag)) escrever('\n');
      if(tag === 'td' || tag === 'th') escrever(' | ');
      continue;
    }
    if(pular){ if(!VAZIO.has(tag)) pilha.push(tag); continue; }
    if(tag === 'option' && sel){ sel.opt = { v: a.value != null ? a.value : '', txt: '', s: 'selected' in a }; if(!VAZIO.has(tag)) pilha.push(tag); continue; }
    const escondido = a['aria-hidden'] === 'true' || tag === 'style' || tag === 'script' || tag === 'template' || (a.class || '').split(/\s+/).includes('dn-sr') && false;
    if(tag === 'svg'){ if(a['aria-label']) escrever(' [gráfico: ' + a['aria-label'] + '] '); pilha.push(tag); pular = pilha.length; continue; }
    if(escondido){ pilha.push(tag); pular = pilha.length; continue; }
    const acao = a.onclick || a.oninput || a.onchange;
    if(tag === 'img'){ continue; }
    if(tag === 'br'){ escrever('\n'); continue; }
    if(/^(span|small|b|i|em|strong|label|time|abbr|output|var|kbd|code|q|cite|mark|sup|sub)$/.test(tag)) escrever(' ');
    if(/^h[1-6]$/.test(tag)) escrever('\n' + '#'.repeat(Math.min(3, +tag[1])) + ' ');
    else if(tag === 'li') escrever('\n• ');
    else if(BLOCO.has(tag)) escrever('\n');
    if(tag === 'td' || tag === 'th') escrever(' ');
    if(tag === 'input'){
      const tipo = (a.type || 'text').toLowerCase();
      if(tipo === 'hidden') continue;
      /* num campo, o navegador dispara a digitação (oninput) e depois a alteração (onchange): os dois rodam */
      const c = { n: controles.length + 1, tipo: tipo === 'checkbox' || tipo === 'radio' ? 'botao' : 'campo', js: [a.oninput, a.onchange].filter(Boolean).join(';\n') || acao || '', off: 'disabled' in a };
      c.rot = a['aria-label'] || a.title || a.placeholder || ultimoTexto || a.name || '';
      if(!c.js) continue;
      controles.push(c);
      const faixa = a.min != null || a.max != null ? ` (${a.min || ''}..${a.max || ''}${a.step ? ' passo ' + a.step : ''})` : '';
      if(c.tipo === 'botao') out += ` [${c.n}: ${tipo === 'checkbox' ? 'caixa' : 'opção'} "${c.rot}" ${'checked' in a ? 'marcada' : 'desmarcada'}] `;
      else out += ` [${c.n}: campo ${tipo} "${c.rot}" = ${a.value != null ? a.value : ''}${faixa}]${c.off ? ' (indisponível)' : ''} `;
      continue;
    }
    if(!VAZIO.has(tag)) pilha.push(tag);
    if(tag === 'select'){
      const c = { n: controles.length + 1, tipo: 'lista', js: acao || '', off: 'disabled' in a, rot: a['aria-label'] || ultimoTexto || '' };
      if(c.js){ controles.push(c); sel = { c, ops: [], opt: null }; }
      continue;
    }
    if(acao && !cap){
      const c = { n: controles.length + 1, tipo: 'botao', js: acao, off: 'disabled' in a || a['aria-disabled'] === 'true', dica: a.title || a['aria-label'] || '', atual: a['aria-current'] || a['aria-pressed'] === 'true' };
      controles.push(c);
      if(tag === 'button' || tag === 'a'){ cap = { tag, prof: pilha.length - 1, txt: '', c }; }
      else out += ` [${c.n}▸${c.off ? ' indisponível' : ''}] `;
    }
  }
  out = out.split('\n').map(l => l.replace(/[ \t]+/g, ' ').replace(/ \| \|/g, ' |').trim()).filter((l, i, L) => l || (L[i - 1] && L[i - 1].trim())).join('\n');
  /* linhas curtas seguidas (meses, rodadas, números soltos) viram uma linha só */
  const L2 = [], curta = l => l && l.length <= 6;
  out.split('\n').forEach(l => {
    if(curta(l)){
      let k = L2.length - 1; while(k >= 0 && L2[k] === '') k--;
      if(k >= 0 && (curta(L2[k]) || L2[k]._curta)){ L2.length = k + 1; const j = new String(L2[k] + '  ' + l); j._curta = true; L2[k] = j; return; }
    }
    L2.push(l);
  });
  out = L2.map(String).join('\n');
  return { txt: out.trim(), controles };
}

/* ── mostrar ── */
const tela = ctx.__tela;
let html = '';
if(tela === 'dono') html = J.run('document.getElementById("scr-dono").innerHTML');
else if(tela === 'novo') html = J.run('document.getElementById("scr-dono-novo").innerHTML');
const R = html ? textoDe(html) : { txt: 'Você está na abertura do jogo. Use o comando "novo" para fundar uma organização.', controles: [] };
const linhas = [];
linhas.push('═'.repeat(72));
if(ctx.__toasts.length) linhas.push('AVISOS: ' + ctx.__toasts.join(' / '));
if(aviso) linhas.push('>> ' + aviso);
if(cmd === 'avancar' || cmd === 'clicar'){
  const novas = JSON.parse(J.run('JSON.stringify(Dono.p ? Dono.p.noticias.slice(0, 40) : [])')).filter(n => !noticiasAntes.has(n.id)).reverse();
  if(novas.length) linhas.push('NOTÍCIAS NOVAS:\n' + novas.map(n => '  - ' + n.txt).join('\n'));
  if(cmd === 'avancar'){
    corridas.forEach(x => {
      const rr = x.r || {};
      const nossos = (rr.nossos || []).map(n => n.nome + ': ' + (n.pos ? n.pos + 'º' : 'abandono') + (n.larg ? ' (largou ' + n.larg + 'º)' : '')).join(', ');
      linhas.push('CORRIDA: GP ' + rr.gp + (rr.vencedor ? ' — vencedor ' + rr.vencedor : '') + (nossos ? ' — nossos: ' + nossos : '') + (rr.carta ? ' — CARTA (' + rr.carta.titulo + ' · ' + rr.carta.op + '): ' + rr.carta.txt : ''));
    });
  }
}
if(cmd === 'noticias'){
  const k = Math.max(1, Math.min(60, parseInt(resto[0] || '15', 10) || 15));
  const ns = JSON.parse(J.run(`JSON.stringify(Dono.p ? Dono.p.noticias.slice(0, ${k}) : [])`));
  linhas.push('ÚLTIMAS NOTÍCIAS:\n' + ns.map(n => '  - [' + n.ano + ' sem ' + n.sem + '] ' + n.txt).join('\n'));
}
linhas.push(R.txt);
linhas.push('─'.repeat(72));
linhas.push('Controles: clicar <n> (campo/lista: clicar <n> <valor>; confirmar: clicar <n> 2x) · ir <área> · avancar [vezes] · noticias · tela');
console.log(linhas.join('\n'));

/* ── guardar a sessão ── */
S.tela = tela;
S.controles = R.controles.map(c => ({ tipo: c.tipo, js: c.js, off: c.off, dica: c.dica }));
if(tela === 'novo') S.rasc = JSON.parse(J.run('JSON.stringify(Dono.UI.rasc)'));
else delete S.rasc;
if(J.run('!!Dono.p')){
  J.run('if(!Dono.p.fim) Dono.salvar(); else { try { Dono.ls.set(Dono.chave(Dono.p.id), Dono.empacotar(Dono.p).txt); } catch(e){} }');
  S.id = J.run('Dono.p.id');
  S.pag = J.run('Dono.UI.pag || "visao"');
  S.arg = JSON.parse(J.run('JSON.stringify(Dono.UI.arg == null ? null : Dono.UI.arg)'));
}
S.store = J.store;
fs.writeFileSync(ARQ, JSON.stringify(S));
