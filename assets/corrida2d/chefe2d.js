/* Corrida 2D: o chefe de equipe no volante (opcional).
   A corrida do fim de semana (Gp.entrada com gestão) vira uma corrida pilotada, como a da carreira
   de piloto: você assume um dos seus carros, o companheiro e os rivais são da IA, e a chegada volta
   pelo mesmo caminho da central de corrida (aoFim → Gp.chegada → Chefe.correr).
   - a força do carro de cada equipe vira o fator de tempo de volta; o talento vira a competência da IA;
   - o risco de quebra e de batida que a central aplica volta a volta vira aqui um destino sorteado com
     a semente da etapa (a batida sorteada nunca vale para o carro que você pilota);
   - o piloto daquele carro muda um pouco a aderência e o trato dos pneus, como a ficha na carreira. */
(function(raiz){
  const C2D = raiz.C2D;
  const { lim } = C2D;
  const n75 = x => lim(((x == null ? 70 : x) - 75) / 20, -1.25, 1.25);

  C2D.PilotarChefe = {
    /* só dados: a sessão que a tela vai abrir (testes/corrida-viva.js confere) */
    definir(ent, id, aj){
      const sea = C.temporada;
      const P = C2D.Pista.criar(ent.trkId, ent.ano, { sk: ent.sk, nivel: ent.nivel });
      const wet = !!ent.wet, trk = sea.calendar[sea.round] || { type: P.tipo };
      const W = Chefe.pesosPista ? Chefe.pesosPista(trk.type, wet, sea.isTop) : Engine.trackWeights(trk.type, wet);
      const Ncl = Prova.voltas(ent.sk, ent.nivel, ent.ano, Object.assign({ id: P.id, type: P.tipo }, trk), P.L, P.Tref).N;
      const s1 = Prova.segPorPonto(ent.sk, ent.ano, ent.nivel) / Math.max(1, Ncl);
      const campo = {}; sea.field.forEach(f => campo[f.id] = f);
      const motor = (C.decisao && C.decisao.motor) || 'normal';
      const car = {};
      ent.carros.forEach(c => {
        const f = campo[c.id]; if(!f) return;
        const t = sea.teams.find(x => x.id === f.teamId);
        let v = t ? t.str : 60;
        if(f.teamId === 'EU') v += (motor === 'max' ? 1.1 : motor === 'poupar' ? -.9 : 0) + (typeof Pecas !== 'undefined' ? Pecas.delta(f.carro, trk) : 0);
        car[c.id] = v;
      });
      const top = Math.max(...Object.values(car), 0);
      const N = Math.max(3, Math.round(Ncl * lim(aj.dist || .2, .05, 1)));
      const semente = ent.seed || 7;
      const ent2 = Object.assign({}, ent, { carros: ent.carros.map(c => {
        const o = Object.assign({}, c, { me: c.id === id, ctrl: c.id === id, ritmo: (c.ritmo != null ? c.ritmo : 60) - W.car * (car[c.id] || 0) });
        if(!o.fora && c.risco){
          const rnd = C2D.rng(C2D.semente('azar:' + c.id + ':' + semente));
          const mec = rnd() < lim((c.risco.mec || 0) * Gp.RISCO.mec, 0, .9), bate = rnd() < lim((c.risco.acid || 0) * Gp.RISCO.acid, 0, .9), fr = .08 + rnd() * .88;
          if(mec || bate){ o.fora = bate && !(o.me && !mec) ? 'ACID' : 'MEC'; if(o.me && !mec) o.fora = null; if(o.me && mec) o.fora = 'MEC'; o.fracFora = fr; }
        }
        return o;
      }) });
      const carros = C2D.Corrida.montarGrid(ent2, { nivel: aj.ia, voltas: N }).map(o => {
        const e = ent.carros.find(c => c.id === o.id) || {}, f = campo[o.id] || {};
        o.k = car[o.id] != null ? 1 + W.car * (top - car[o.id]) * s1 / P.Tref : 1;
        if(e.num != null) o.num = e.num;
        if(e.pneuIni) o.pneuIni = e.pneuIni;
        if(e.pneu0) o.pneu0 = e.pneu0;
        if(o.me) o.mods = { ader: 1 + .012 * n75(f.skill), pneu: (e.gastoMult || 1), trac: 1 + .01 * n75(f.skill), C: 1.35 - .07 * n75(e.cons != null ? e.cons : f.cons), chuva: 1 };
        return o;
      });
      const clima = Gp.clima(ent, (typeof TRACKS !== 'undefined' && TRACKS[ent.trkId]) || { id: ent.trkId, type: P.tipo, rainP: .2 }, P.Tref, Ncl, P.oval);
      return { trkId: ent.trkId, ano: ent.ano, sk: ent.sk, nivel: ent.nivel, cat: C.cat || sea.cat || null, voltas: N, carros, semente, w: clima.w0,
        boxes: { sk: ent.sk, ano: ent.ano, nivel: ent.nivel, fracao: N / Ncl, Ncl, wet, pista: clima.pista }, clima, nivelRivais: aj.ia };
    },
    corrida(ent, opc, id, aoFim, aj){
      const def = C2D.PilotarChefe.definir(ent, id, aj || { dist: .2, ia: 'medio' });
      C2D.PilotarChefe.marcas = raiz.CorridaViva ? raiz.CorridaViva.marcasMinhas() : null;
      return C2D.Tela.abrirCorrida(Object.assign(def, { titulo: 'Corrida', gp: ent.gp ? 'GP ' + ent.gp : '', textoConcluir: 'Continuar',
        aoFim: res => { C2D.PilotarChefe.marcas = null; aoFim(res); } }));
    }
  };

  /* os patrocinadores dos seus dois carros são os contratos da sua equipe */
  if(C2D.Marcas2D && C2D.Marcas2D.de){
    const de0 = C2D.Marcas2D.de;
    C2D.Marcas2D.de = function(eq){
      const m = C2D.PilotarChefe.marcas;
      return m && m.length && typeof C !== 'undefined' && C && C.eq && C.eq.nome === eq ? m : de0.apply(this, arguments);
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
