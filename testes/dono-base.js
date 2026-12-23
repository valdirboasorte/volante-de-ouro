/* Carrega o jogo inteiro no Node (testes/base.js) e, por cima, o Modo
   Proprietário: os dados (dados/dono-*.js) e os módulos (assets/dono/*.js),
   na mesma ordem da página. Usado pelos testes testes/dono*.js. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const B = require('./base.js');

const DADOS = ['dono-pessoas.js', 'dono-marcas.js'];
const MODULOS = ['nucleo.js', 'financas.js', 'org.js', 'pessoal.js', 'divisoes.js', 'patrocinio.js', 'engenharia.js', 'mundo.js', 'jogo.js', 'temporada.js', 'mercado.js', 'cartas.js', 'decisoes.js', 'grande.js', 'rival.js', 'pintura.js'];

function carregar(opts){
  opts = opts || {};
  const J = B.carregar(Object.assign({ silencioso: true }, opts));
  DADOS.forEach(a => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'dados', a), 'utf8'), J.ctx, { filename: a }));
  MODULOS.forEach(a => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'dono', a), 'utf8'), J.ctx, { filename: 'dono/' + a }));
  if(opts.ui) ['ui.js', 'ui-paginas.js', 'ui-mercado.js', 'fotos.js', 'palco.js', 'ui-assistente.js', 'cerimonia.js', 'assistir.js'].forEach(a => { const f = path.join(__dirname, '..', 'assets', 'dono', a); if(fs.existsSync(f)) vm.runInContext(fs.readFileSync(f, 'utf8'), J.ctx, { filename: 'dono/' + a }); });
  J.run('Dono.Jogo.ligar()');
  return J;
}

/* uma campanha padrão para os testes */
function campanha(J, o){
  o = Object.assign({ tipo: 'garagem', historia: 'milionario', ano: 2026, sk: 'stock', cat: null, modo: 'fundar', nome: 'Aurora Racing', cc: 'BR', semente: 12345 }, o || {});
  J.ctx.__o = o;
  J.run(`(function(){
    const o = __o;
    let cat = o.cat;
    if(!cat){ const cs = Dono.Div.categorias(o.ano, o.cc).filter(c => c.sk === o.sk); cat = (o.base ? cs.find(c => !c.topo) : cs.find(c => c.topo)).cat; }
    Dono.Jogo.criar({ id: 'teste', semente: o.semente, tipo: o.tipo, historia: o.historia, ano: o.ano, investir: o.investir,
      org: { nome: o.nome, comercial: o.nome.split(' ')[0], abrev: Dono.Org.sigla(o.nome), cc: o.cc, cidade: 'São Paulo', cores: { p: '#0a3d91', s: '#f0c12e' }, logo: { forma: 'escudo', simbolo: 'estrela' }, filosofia: o.filosofia || 'vencer' },
      dono: { nome: 'Dono Teste', cc: o.cc }, segmento: o.segmento, entrada: o.entrada || { modo: o.modo, sk: o.sk, cat } });
  })()`);
  return J.run('Dono.p');
}

/* um ano inteiro, com o dono deixando tudo com o chefe e aceitando as melhores propostas */
function ano(J, politica){
  return J.run(`(function(){
    const p = Dono.p, out = { ano: p.ano };
    let g = 0;
    while(p.fase === 'inverno' && g++ < 20){
      ${politica === 'patrocinio' ? `Dono.Patro.mesa().slice().sort((a, b) => b.valor - a.valor).forEach(o => Dono.Patro.aceitar(o.id));` : ''}
      Dono.Jogo.semana();
    }
    g = 0;
    while(p.fase === 'temporada' && g++ < 80){
      ${politica === 'patrocinio' ? `if(p.sem % 4 === 0) Dono.Patro.mesa().slice().sort((a, b) => b.valor - a.valor).forEach(o => Dono.Patro.aceitar(o.id));` : ''}
      Dono.Eventos.abertos().forEach(e => Dono.Eventos.resolver(e.id, e.padrao));
      Dono.Jogo.semana();
      if(p.fim) break;
    }
    out.balanco = p.balanco;
    out.fim = p.fim || null;
    if(p.fase === 'balanco') Dono.Jogo.novoAno();
    return out;
  })()`);
}

module.exports = { carregar, campanha, ano, B };
