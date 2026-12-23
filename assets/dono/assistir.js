/* ═══ MODO PROPRIETÁRIO · assistir à corrida ═══
   Na véspera, o dono pode escolher uma das corridas do fim de semana e ver ela acontecer: a pista
   em 3D ou vista de cima (as mesmas da corrida pilotada e do chefe), a torre, os carros da equipe em destaque e a
   velocidade do tempo na mão. É sempre opcional: "Largar" continua resolvendo tudo na hora.

   Como funciona: a corrida escolhida roda no motor da corrida ao vivo (Gp) até a bandeirada, com a
   ordem que o dono deu para o domingo, e é esse o resultado que vale e que fica salvo. A tela repete
   a mesma corrida, com a mesma semente, do apagar das luzes ao fim. Por isso fechar o jogo no meio
   não perde nem muda nada, e o que se vê é exatamente o que aconteceu. */
(function(){
'use strict';
const Q = Dono.Assistir = { alvo: null, pronto: null, vendo: false };
const temTela = typeof requestAnimationFrame === 'function';

/* as divisões com corrida para ver neste fim de semana */
Q.pode = d => typeof Gp !== 'undefined' && !!(Dono.Fds && Dono.Fds.parado() && Dono.Fds.desta().some(x => x.d === d) && Dono.Fds.grid(d).some(c => !c.fora && c.pid));

/* a corrida da divisão escolhida, pelo motor da corrida ao vivo */
Q.simular = function(d){
  const M = Chefe.montar(), sea = C.temporada;
  const ent = Gp.entrada(sea, M, Chefe.sk(), sea.ano, f => f.teamId === 'EU', { gestao: true });
  /* a ordem do domingo vira o ritmo e a ordem de equipe na pista */
  const MODO = { ataque: 'atacar', poupar: 'poupar' }, dec = M.dec || {};
  ent.carros.forEach(c => { const f = sea.field.find(x => x.id === c.id); if(f && f.teamId === 'EU') c.modo = MODO[(dec.estr || {})[f.carro]] || 'normal'; });
  const n1 = dec.ordem === 'n1' && C.n1 ? sea.field.find(f => f.teamId === 'EU' && f.pid === C.n1) : null;
  ent.n1 = n1 ? n1.id : null;
  const copia = JSON.parse(JSON.stringify(ent));
  const R = Gp.criar(ent);
  Gp.terminar(R);
  const res = Gp.resultado(R);
  return { ent: copia, div: d.id, vivo: { montagem: M, finish: Gp.chegada(M, res), flId: res.flId, sc: res.sc, crono: Gp.cronoDe(res), ordem: res.ordemEquipe } };
};
const correr0 = Chefe.correr;
Chefe.correr = function(vivo){
  const d = Dono.op;
  if(vivo || !d || !Q.alvo || Q.alvo !== d.id) return correr0.apply(this, arguments);
  Q.alvo = null;
  const x = Q.simular(d);
  const rec = correr0.call(this, x.vivo);
  Q.pronto = { ent: x.ent, div: x.div };
  return rec;
};

/* a mesma corrida, pronta para passar na tela: a equipe decide tudo sozinha */
Q.repetir = function(ent){
  const R = Gp.criar(ent);
  R.equipeDecide = true; R.largadaJogador = 'auto';
  return R;
};
/* os contratos que estão pintados no carro, o dono do maior espaço na frente */
Q.marcas = function(d){
  if(!window.Marcas || !d) return [];
  return Dono.Patro.ativos(d).slice().sort((a, b) => (b.valor || 0) - (a.valor || 0)).map(c => { const m = Dono.Patro.marca(c.marca); return m && Marcas.daMarca(m); }).filter((x, i, a) => x && a.indexOf(x) === i);
};
Q.abrir = function(x, fim){
  const d = Dono.Div.porId(x.div), marcas = Q.marcas(d);
  /* a vista que o dono usou por último; na primeira vez, 3D no computador e a pista 2D no celular */
  let vista = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? '2d' : '3d'; try { const v = Store.get('vdo_vista'); if(v === 'mapa' || v === '2d' || v === '3d') vista = v; } catch(e){}
  Q.vendo = true;
  const acaba = () => { if(!Q.vendo) return; Q.vendo = false; if(fim) fim(); };
  try {
    AoVivo.abrir(x.ent, { serie: (d && d.cat) || 'Corrida', chefe: true, dono: true, vista, marcas: () => marcas, R: Q.repetir(x.ent) }, acaba);
    const ov = document.getElementById('aovivo'); if(ov) ov.classList.add('av-dono');
  } catch(e){ console.error(e); try { AoVivo.fechar(); } catch(z){} acaba(); }
};

/* ── na transmissão do dono, a equipe responde e comanda; ele só olha ── */
if(typeof AoVivo !== 'undefined'){
  const doDono = () => !!(AoVivo.opc && AoVivo.opc.dono);
  const radio0 = AoVivo.radio, comandar0 = AoVivo.comandar;
  if(radio0) AoVivo.radio = function(){ const R = AoVivo.R; if(doDono()){ if(R && R.pergunta) Gp.responder(R, R.pergunta.padrao); return; } return radio0.apply(this, arguments); };
  if(comandar0) AoVivo.comandar = function(){ if(doDono()) return; return comandar0.apply(this, arguments); };
}

/* ── a tela: o botão do fim de semana e a transmissão antes da bandeirada ── */
const U = Dono.UI;
if(!U) return;
U.assistirHTML = function(d){
  if(!Q.pode(d)) return '';
  return `<div class="dn-fds-linha dn-fds-tv"><span>Corrida na pista</span><div class="dn-bts"><button class="dn-bt" onclick="Dono.UI.a.assistir('${d.id}')">Largar e assistir</button></div>
    <p class="dn-nota">A corrida inteira em 3D, na pista 2D ou no mapa, na velocidade que você quiser. É opcional: em Largar, o resultado sai na hora.</p></div>`;
};
U.a.assistir = function(id){
  const d = Dono.Div.porId(id); if(!d || !Q.pode(d)) return;
  /* a grande corrida com decisões em aberto: o primeiro clique só avisa, como em Largar */
  const muro = U.muroAberto && U.muroAberto();
  if(muro && U._muro !== muro) return U.avancar();
  Q.alvo = temTela ? id : null; Q.pronto = null;
  try { U.avancar(); } finally { Q.alvo = null; }
};
const cer0 = U.cerCorrida;
if(cer0) U.cerCorrida = function(corridas, fim){
  const x = Q.pronto; Q.pronto = null;
  if(!x || !temTela) return cer0.apply(U, arguments);
  /* a bandeirada da corrida assistida fica por último: é a que ganha o destaque */
  const L = (corridas || []).slice().sort((a, b) => (a.div === x.div ? 1 : 0) - (b.div === x.div ? 1 : 0));
  Q.abrir(x, () => { cer0.call(U, L, fim); const T = Q._tarjas || []; Q._tarjas = []; T.forEach(t => U.tarja(t)); });
};
/* nenhum aviso conta o resultado antes da hora */
const tarja0 = U.tarja;
if(tarja0) U.tarja = function(o){ if(Q.vendo){ (Q._tarjas = Q._tarjas || []).push(o); return; } return tarja0.apply(U, arguments); };
})();
