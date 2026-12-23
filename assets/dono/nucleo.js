/* ═══════════════════════════════════════════════════════════════════════
   VOLANTE DE OURO — MODO PROPRIETÁRIO · o núcleo
   ───────────────────────────────────────────────────────────────────────
   O jogador é dono de uma organização: não pilota e não comanda o muro.
   Cada divisão esportiva da organização é uma equipe completa do modo
   chefe (o mesmo motor de temporada, grid real, mercado e corrida), operada
   pelo chefe de equipe que o dono contratou. Este arquivo guarda o estado
   da campanha (P), o tempo, o acaso com semente e o save.

   Nada aqui muda os scripts do index.html (o hash do multiplayer fica igual):
   tudo entra por arquivos externos e por ganchos que só agem quando uma
   divisão do Modo Proprietário está sendo operada.
   ═══════════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

const Dono = window.Dono = window.Dono || {};

/* ── versão do save ──
   1: primeira versão do Modo Proprietário. Cada versão nova acrescenta só o
   que falta, com o valor neutro (Dono.migrar). */
Dono.V = 1;
Dono.p = null;            /* a campanha aberta */
Dono.op = null;           /* a divisão em operação (o C do modo chefe está trocado) */

/* ── utilidades ── */
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
Dono.clamp = clampN;
Dono.fnv = function(str){ let h = 2166136261; for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
Dono.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
Dono.id = function(pref){ const p = Dono.p; p.seq = (p.seq || 0) + 1; return (pref || 'x') + p.seq.toString(36); };
/* corridas com nome próprio não levam "GP" na frente */
Dono.nomeGP = gp => /\d{2,}|Horas|Milhas/.test(String(gp || '')) ? String(gp) : 'GP ' + gp;
Dono.arred = (v, passo) => Math.round(v / (passo || 1000)) * (passo || 1000);

/* ═══ O ACASO COM SEMENTE ═══
   Toda decisão do mundo do dono sai de um gerador fixo, derivado da semente
   da campanha e de uma chave (ano, semana, divisão, negociação...). A mesma
   campanha, salva no mesmo ponto, com as mesmas decisões, dá o mesmo
   resultado; e o resultado de uma corrida é gravado: carregar o save nunca
   corre a mesma prova de novo. */
Dono.gerador = function(chave){
  let t = (Dono.fnv(String((Dono.p && Dono.p.semente) || 1) + '|' + chave) >>> 0) || 1;
  return function(){
    t = (t + 0x6D2B79F5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};
/* um sorteio isolado e reproduzível: [0,1) para esta chave */
Dono.sorte = chave => Dono.gerador(chave)();
/* roda fn com o Math.random do jogo trocado pelo gerador da chave (o motor do
   modo chefe usa R, que usa Math.random): a simulação da divisão fica fixa */
Dono.comSemente = function(chave, fn){
  const antes = Math.random, g = Dono.gerador(chave);
  Math.random = g;
  try { return fn(); } finally { Math.random = antes; }
};
/* uma pequena caixa de ferramentas sobre um gerador */
Dono.rnd = function(chave){
  const g = Dono.gerador(chave);
  return {
    f: g,
    entre: (a, b) => a + g() * (b - a),
    int: (a, b) => Math.floor(a + g() * (b - a + 1)),
    chance: p => g() < p,
    pick: a => a[Math.floor(g() * a.length)],
    gauss(){ let u = 0, v = 0; while(!u) u = g(); while(!v) v = g(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
    pesado(itens, peso){ const w = itens.map(peso), t = w.reduce((a, b) => a + Math.max(0, b), 0); if(!(t > 0)) return null; let r = g() * t; for(let i = 0; i < itens.length; i++){ r -= Math.max(0, w[i]); if(r <= 0) return itens[i]; } return itens[itens.length - 1]; }
  };
};

/* ═══ O TEMPO ═══
   O ano do dono tem 52 semanas. Janeiro e fevereiro são o inverno (semanas
   1 a 9): contratos, orçamento, obras. As corridas de cada divisão se
   espalham da semana 10 à 48, na ordem do calendário real da categoria (as
   datas são aproximadas: o banco do jogo tem a ordem das etapas, não o dia).
   Dezembro fecha o balanço. */
Dono.SEM_INI = 10;
Dono.SEM_FIM = 48;
Dono.SEM_BALANCO = 50;
Dono.MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
Dono.MESES_C = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
Dono.dataDaSemana = function(ano, sem){
  const d = new Date(Date.UTC(ano, 0, 1 + (Math.max(1, sem) - 1) * 7));
  return { dia: d.getUTCDate(), mes: d.getUTCMonth() + 1, ano: d.getUTCFullYear() };
};
Dono.mesDaSemana = (ano, sem) => Dono.dataDaSemana(ano, sem).mes;
Dono.idioma = () => (typeof VDO_I18N !== 'undefined' && VDO_I18N.language) || 'pt';
Dono.LOCALES = { pt: 'pt-BR', en: 'en-GB', es: 'es-ES', ja: 'ja-JP' };
/* a data na língua do jogador (o tradutor só cuida de frases; datas saem prontas) */
Dono.txData = function(ano, sem, curta){
  const d = Dono.dataDaSemana(ano, sem), lg = Dono.idioma();
  if(lg !== 'pt' && typeof Intl !== 'undefined'){
    const dt = new Date(Date.UTC(d.ano, d.mes - 1, d.dia));
    return new Intl.DateTimeFormat(Dono.LOCALES[lg] || 'en-GB', curta ? { day: 'numeric', month: 'short', timeZone: 'UTC' } : { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(dt);
  }
  return curta ? d.dia + ' ' + Dono.MESES_C[d.mes - 1] : d.dia + ' de ' + Dono.MESES[d.mes - 1] + ' de ' + d.ano;
};
/* data curta com o ano: "26 fev 2026" / "26 Feb 2026" */
Dono.txDataAno = function(ano, sem){
  const d = Dono.dataDaSemana(ano, sem), lg = Dono.idioma();
  if(lg !== 'pt' && typeof Intl !== 'undefined')
    return new Intl.DateTimeFormat(Dono.LOCALES[lg] || 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(d.ano, d.mes - 1, d.dia)));
  return d.dia + ' ' + Dono.MESES_C[d.mes - 1] + ' ' + d.ano;
};
Dono.nomeMes = function(m, curto){
  const lg = Dono.idioma();
  if(lg !== 'pt' && typeof Intl !== 'undefined') return new Intl.DateTimeFormat(Dono.LOCALES[lg] || 'en-GB', { month: curto ? 'short' : 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2020, m - 1, 15)));
  return curto ? Dono.MESES_C[m - 1] : Dono.MESES[m - 1];
};
/* a semana de cada etapa de uma temporada com n corridas */
Dono.semanaDaEtapa = function(i, n){
  if(n <= 1) return Dono.SEM_INI + 8;
  return Dono.SEM_INI + Math.round(i * (Dono.SEM_FIM - Dono.SEM_INI) / (n - 1));
};

/* ═══ COMPRESSÃO DO SAVE ═══
   Uma campanha guarda o estado completo de cada divisão (o mesmo do modo
   chefe, perto de 150 KB cada). Para caber no espaço do navegador (perto de
   5 MB por site), o save vai comprimido: LZW com o dicionário crescendo nos
   dois lados, 15 bits por caractere UTF-16 (nunca um substituto inválido). */
const LZ = Dono.LZ = {
  bits(n){ let b = 1; while((1 << b) <= n) b++; return b; },
  comprimir(s){
    s = String(s);
    const out = [], dic = new Map();
    let buf = 0, nb = 0, prox = 3, dec = 3, primeiro = true, w = '';
    const put = (v, wd) => { for(let i = 0; i < wd; i++){ buf = (buf << 1) | ((v >> i) & 1); if(++nb === 15){ out.push(String.fromCharCode(buf + 32)); buf = 0; nb = 0; } } };
    const pendentes = new Set();
    const emitir = x => {
      const wd = LZ.bits(dec);
      if(pendentes.has(x)){
        const c = x.charCodeAt(0);
        if(c < 256){ put(0, wd); put(c, 8); } else { put(1, wd); put(c, 16); }
        pendentes.delete(x); dec++;
      } else put(dic.get(x), wd);
      if(!primeiro) dec++;
      primeiro = false;
    };
    for(let i = 0; i < s.length; i++){
      const c = s.charAt(i);
      if(!dic.has(c)){ dic.set(c, prox++); pendentes.add(c); }
      const wc = w + c;
      if(dic.has(wc)) w = wc;
      else { emitir(w); dic.set(wc, prox++); w = c; }
    }
    if(w !== '') emitir(w);
    put(2, LZ.bits(dec));
    if(nb > 0){ buf <<= (15 - nb); out.push(String.fromCharCode(buf + 32)); }
    return out.join('');
  },
  descomprimir(z){
    z = String(z);
    let pos = 0, bit = 0, cur = 0;
    const get = wd => { let v = 0; for(let i = 0; i < wd; i++){ if(bit === 0){ if(pos >= z.length) throw new Error('save truncado'); cur = z.charCodeAt(pos++) - 32; bit = 15; } bit--; v |= ((cur >> bit) & 1) << i; } return v; };
    const dic = [], out = [];
    let tam = 3, w = null;
    for(;;){
      const cod = get(LZ.bits(tam));
      let e;
      if(cod === 2) break;
      if(cod === 0 || cod === 1){ e = String.fromCharCode(get(cod === 0 ? 8 : 16)); dic[tam++] = e; }
      else if(cod < tam && dic[cod] != null) e = dic[cod];
      else if(cod === tam && w != null) e = w + w.charAt(0);
      else throw new Error('save corrompido');
      if(w != null) dic[tam++] = w + e.charAt(0);
      out.push(e); w = e;
    }
    return out.join('');
  }
};

/* ═══ O SAVE ═══
   Cada campanha mora numa chave (vdo_dono_<id>), e a lista delas em
   vdo_dono_idx. O save leva versão, tamanho e soma de verificação; antes de
   gravar, o texto comprimido é aberto de novo e comparado (um save que não
   abre nunca substitui um bom). No começo de cada ano fica um ponto de
   restauração (vdo_dono_<id>_rest), para voltar se algo der errado. Os modos
   piloto e chefe não são tocados: vdo_save e vdo_chefe continuam como sempre. */
Dono.CHAVE_IDX = 'vdo_dono_idx';
Dono.chave = id => 'vdo_dono_' + id;
Dono.chaveRest = id => 'vdo_dono_' + id + '_rest';
const ls = {
  get(k){ try { return (typeof Store !== 'undefined' ? Store.get(k) : localStorage.getItem(k)); } catch(e){ return null; } },
  set(k, v){
    try { localStorage.setItem(k, v); if(typeof Store !== 'undefined') delete Store.mem[k]; return true; }
    catch(e){ return false; }
  },
  del(k){ try { localStorage.removeItem(k); if(typeof Store !== 'undefined') delete Store.mem[k]; } catch(e){} }
};
Dono.ls = ls;
Dono.indice = function(){
  let d = null;
  try { d = JSON.parse(ls.get(Dono.CHAVE_IDX) || 'null'); } catch(e){ d = null; }
  if(!d || typeof d !== 'object' || !Array.isArray(d.lista)) d = { v: 1, ativa: null, lista: [] };
  /* uma campanha cuja chave sumiu sai da lista */
  d.lista = d.lista.filter(x => x && x.id && ls.get(Dono.chave(x.id)) != null);
  if(d.ativa && !d.lista.some(x => x.id === d.ativa)) d.ativa = null;
  return d;
};
Dono.gravarIndice = d => ls.set(Dono.CHAVE_IDX, JSON.stringify(d));
Dono.empacotar = function(p){
  const json = JSON.stringify(p);
  const z = LZ.comprimir(json);
  return { txt: 'VDOP1:' + JSON.stringify({ v: p.v, ck: Dono.fnv(json), n: json.length }) + '\n' + z, json, z };
};
Dono.desempacotar = function(txt){
  if(!txt) throw new Error('vazio');
  if(txt.charAt(0) === '{') return JSON.parse(txt);          /* save sem compressão (teste ou importação) */
  if(txt.slice(0, 6) !== 'VDOP1:') throw new Error('formato desconhecido');
  const q = txt.indexOf('\n');
  const cab = JSON.parse(txt.slice(6, q));
  const json = LZ.descomprimir(txt.slice(q + 1));
  if(json.length !== cab.n || Dono.fnv(json) !== cab.ck) throw new Error('soma de verificação não confere');
  return JSON.parse(json);
};
Dono.resumo = function(p){
  const divs = (p.divs || []).filter(d => d.status === 'ativa');
  const princ = divs.find(d => d.id === p.principal) || divs[0];
  return { nome: p.org.nome, desc: (princ ? princ.cat + ' · ' : '') + p.ano + ' · ' + divs.length + (divs.length === 1 ? ' divisão' : ' divisões') };
};
/* grava a campanha aberta. Devolve true, ou false se faltou espaço ou o save não abriu de volta */
Dono.salvar = function(opts){
  const p = Dono.p; if(!p || p.fim) return false;
  opts = opts || {};
  p.salvo = Date.now();
  let pk;
  try { pk = Dono.empacotar(p); } catch(e){ console.error(e); return false; }
  /* conferência: o que vai para o disco abre de volta igual */
  try { if(LZ.descomprimir(pk.z) !== pk.json) throw new Error('compressão divergente'); }
  catch(e){ console.error(e); Dono.avisar && Dono.avisar('O save não passou na conferência e não foi gravado. O jogo continua aberto.'); return false; }
  if(opts.restauracao) ls.set(Dono.chaveRest(p.id), pk.txt);
  if(!ls.set(Dono.chave(p.id), pk.txt)){
    Dono.avisar && Dono.avisar('Não há espaço no aparelho para salvar esta campanha. Apague um jogo em "Jogos salvos" ou uma campanha antiga.');
    return false;
  }
  const d = Dono.indice();
  let x = d.lista.find(y => y.id === p.id);
  if(!x){ x = { id: p.id }; d.lista.push(x); }
  Object.assign(x, Dono.resumo(p), { data: p.salvo, tam: pk.txt.length });
  d.ativa = p.id;
  Dono.gravarIndice(d);
  Dono._sujo = false;
  return true;
};
/* abre uma campanha; se o save principal não abrir, tenta o ponto de restauração */
Dono.carregar = function(id){
  let p = null, origem = 'principal';
  try { p = Dono.desempacotar(ls.get(Dono.chave(id))); }
  catch(e){
    console.warn('Modo Proprietário: save principal com problema', e);
    try { p = Dono.desempacotar(ls.get(Dono.chaveRest(id))); origem = 'restauracao'; }
    catch(e2){ return { ok: false, erro: 'Não consegui abrir esta campanha, nem o ponto de restauração do começo do ano.' }; }
  }
  p = Dono.migrar(p);
  const v = Dono.verificar(p);
  Dono.p = p;
  const d = Dono.indice(); d.ativa = id; Dono.gravarIndice(d);
  return { ok: true, origem, problemas: v };
};
Dono.apagar = function(id){
  ls.del(Dono.chave(id)); ls.del(Dono.chaveRest(id));
  const d = Dono.indice(); d.lista = d.lista.filter(x => x.id !== id); if(d.ativa === id) d.ativa = null; Dono.gravarIndice(d);
  if(Dono.p && Dono.p.id === id) Dono.p = null;
};
/* uma cópia da campanha numa campanha nova (para experimentar um caminho sem perder o outro) */
Dono.duplicar = function(){
  const p = Dono.p; if(!p) return null;
  Dono.salvar();
  const q = JSON.parse(JSON.stringify(p));
  q.id = Dono.novoIdCampanha(); q.org.nome = q.org.nome; q.copiaDe = p.id;
  const ant = Dono.p; Dono.p = q;
  const ok = Dono.salvar();
  Dono.p = ant;
  return ok ? q.id : null;
};
Dono.novoIdCampanha = () => 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);

/* ── migração: cada passo acrescenta só o que falta ── */
Dono.migrar = function(p){
  if(!p || typeof p !== 'object') return p;
  const v = +p.v || 1;
  /* v1 é a primeira versão; os próximos passos entram aqui, sempre do mais antigo ao mais novo */
  p.divs = p.divs || [];
  p.pessoas = p.pessoas || {};
  p.contratos = p.contratos || [];
  p.agenda = p.agenda || [];
  p.caixaEntrada = p.caixaEntrada || [];
  p.noticias = p.noticias || [];
  p.fin = p.fin || {};
  p.v = Math.max(v, Dono.V);
  /* divisões guardam o estado do modo chefe: ele também se migra */
  p.divs.forEach(d => { if(d.C && typeof Chefe !== 'undefined' && Chefe.migrar) d.C = Chefe.migrar(d.C); });
  (Dono.migracoes || []).forEach(f => { try { f(p, v); } catch(e){ console.error(e); } });
  return p;
};
Dono.migracoes = [
  /* metas de piloto gravadas com o texto quebrado ([object Object]) antes de 2026-12-17 */
  function(p){ (p.contratos || []).concat(p.ofertas || []).forEach(c => (c.metas || []).forEach(mt => { if(mt.k === 'piloto' && /object Object/.test(mt.n || '') && Dono.Patro) mt.n = Dono.Patro.metaPiloto(mt.v); })); }
];

/* ── integridade: nada duplicado, nada sem dono ── */
Dono.verificar = function(p){
  p = p || Dono.p;
  const prob = [];
  if(!p) return prob;
  /* uma pessoa não pode ter dois contratos ativos de trabalho com a organização */
  const vistos = {};
  Object.values(p.pessoas).forEach(x => {
    if(x.status !== 'ativo') return;
    const k = (x.ref || x.nome) + '|' + x.cargo + '|' + (x.div || '');
    if(vistos[k]) prob.push('pessoa duplicada: ' + x.nome);
    vistos[k] = 1;
  });
  /* um piloto não pode estar em duas divisões */
  const pil = {};
  p.divs.filter(d => d.status === 'ativa' && d.C).forEach(d => (d.C.pilotos || []).forEach(q => {
    if(q.papel === 'fora' || q.papel === 'emprestado') return;
    if(pil[q.nome] && pil[q.nome] !== d.id) prob.push('piloto em duas divisões: ' + q.nome);
    pil[q.nome] = d.id;
  }));
  /* contratos de patrocínio: um espaço do carro, uma marca */
  const slots = {};
  p.contratos.filter(c => c.tipo === 'patro' && c.status === 'ativo').forEach(c => {
    const k = c.div + '|' + c.espaco;
    if(slots[k]) prob.push('espaço com duas marcas: ' + c.espaco);
    slots[k] = 1;
  });
  ['caixa'].forEach(k => { if(!Number.isFinite(p.fin[k])) { prob.push('caixa inválido'); p.fin[k] = 0; } });
  p.divs.forEach(d => { if(d.C && !Number.isFinite(d.C.caixa)){ prob.push('caixa inválido na divisão ' + d.nome); d.C.caixa = 0; } });
  return prob;
};

/* ═══ OPERAR UMA DIVISÃO ═══
   O motor do modo chefe trabalha sobre o C global. Para operar uma divisão,
   o C da tela (que pode ser uma carreira de chefe em andamento) é guardado,
   o da divisão entra, e no fim tudo volta — inclusive se der erro. Tudo o
   que a divisão lança no livro dela passa pelo diário do grupo (financas.js). */
Dono.em = function(div, fn){
  if(!div || !div.C) throw new Error('divisão sem estado');
  /* eslint-disable no-global-assign */
  const C0 = C, op0 = Dono.op;
  C = div.C; Dono.op = div;
  /* nenhum piloto pode correr por duas divisões do grupo */
  const outros = [];
  (Dono.p ? Dono.p.divs : []).forEach(d => { if(d !== div && d.status === 'ativa' && d.C) (d.C.pilotos || []).forEach(q => { if(q.papel !== 'fora') outros.push(q.nome); }); });
  C.mpOutras = outros.length ? [{ fora: true, nome: '__grupo', reservados: outros }] : undefined;
  try { return fn(C); }
  finally {
    if(C) delete C.mpOutras;
    div.C = C;
    C = C0; Dono.op = op0;
  }
};

/* ── notícias e avisos do grupo ── */
Dono.noticia = function(txt, tipo, extra){
  const p = Dono.p; if(!p) return;
  p.noticias.unshift(Object.assign({ id: Dono.id('n'), ano: p.ano, sem: p.sem, txt, tipo: tipo || '' }, extra || {}));
  if(p.noticias.length > 160) p.noticias.length = 160;
};
/* ── o que as escolhas do dono deram ── a tarja some em segundos; isto fica na visão geral por três semanas */
Dono.desfecho = function(tit, op, txt, tom){
  const p = Dono.p; if(!p || !txt) return;
  p.desfechos = p.desfechos || [];
  p.desfechos.unshift({ ano: p.ano, sem: p.sem, tit: tit || '', op: op || '', txt, tom: tom || '' });
  if(p.desfechos.length > 12) p.desfechos.length = 12;
};
Dono.desfechos = semanas => { const p = Dono.p; return ((p && p.desfechos) || []).filter(x => (p.ano - x.ano) * 52 + p.sem - x.sem <= (semanas == null ? 3 : semanas)); };
Dono.avisar = function(msg){ if(typeof UI !== 'undefined' && UI.toast) UI.toast(msg); else console.log(msg); };

})();
