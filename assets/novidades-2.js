/* A janela da versão 2.0: aparece uma vez por aparelho, na primeira vez que a tela
   inicial abre. Conta o que chegou (3D, proprietário, chefe de equipe), agradece a
   comunidade e mostra como apoiar. Os meios de doação vêm de assets/doacao.js, por
   Doacao.config(): nada de chave ou link escrito aqui. Fica fora dos blocos sem
   atributo do index.html (o hash do multiplayer não muda).
   As imagens são capturas do próprio jogo, uma por idioma onde há texto na tela. */
const Novidades2 = {
  CHAVE: 'vdo_novidades_20',
  PASTA: 'assets/novidades/', V: '20270101-1',
  passo: 0,
  PASSOS: [
    { aba: 'Modo 3D', tit: 'Corrida em 3D', img: '3d', foco: '30% 50%',
      alt: 'Carro de Fórmula 1 no grid de Mônaco, na corrida em 3D do jogo',
      tx: 'Agora você corre em 3D, em circuitos reais, com os carros da Fórmula 1 de 1950 a 2026 e de categorias como NASCAR, IndyCar, WEC e Stock Car. Dá para jogar no teclado, no controle ou no volante.' },
    { aba: 'Proprietário', tit: 'Modo Proprietário', img: 'proprietario', idioma: true, foco: '0% 0%',
      alt: 'Tela do Modo Proprietário com o caixa do grupo, o valor da marca e a próxima corrida',
      tx: 'Seja o dono da equipe. Funde uma organização ou compre uma, contrate chefes, negocie com marcas reais e abra divisões em várias categorias.' },
    { aba: 'Chefe', tit: 'Chefe de equipe refeito', img: 'chefe', idioma: true, foco: '100% 50%',
      alt: 'Corrida em 3D vista pelo chefe de equipe, com a classificação e as ordens para os dois pilotos',
      tx: 'As telas foram redesenhadas, e agora você comanda a corrida em 3D: dá ordens do muro, recebe o rádio dos pilotos e acompanha as paradas nos boxes.' },
    { aba: 'Obrigado', tit: 'Obrigado, comunidade' }
  ],

  /* ── quando aparece ── */
  vista(){ return Store.get(Novidades2.CHAVE) === '1'; },
  /* só por cima da tela inicial: quem chega por um link (apoio, sala, pista de teste) vê na próxima visita */
  cabe(){
    if(Novidades2.vista() || document.body.dataset.tela !== 'intro' || UI.aberta()) return false;
    try { if((location.hash || '').length > 1 || /[?&]pista2d=/.test(location.search || '')) return false; } catch(e){}
    return !(typeof MP !== 'undefined' && MP.sala);
  },
  iniciar(){ if(Novidades2.cabe()) Novidades2.abrir(); },
  abrir(){
    Store.set(Novidades2.CHAVE, '1');
    Novidades2.estilo();
    Novidades2.passo = 0;
    UI.modal(Novidades2.html(), true);
    const m = el('modal'); m.classList.add('nv2');
    Novidades2.ir(0);
    const d = el('nv2'); if(d && d.focus) d.focus({ preventScroll: true });
  },

  /* ── o conteúdo ── */
  lingua(){ const l = typeof VDO_I18N !== 'undefined' && VDO_I18N.language; return ['pt', 'en', 'es', 'ja'].includes(l) ? l : 'pt'; },
  src(p){ return Novidades2.PASTA + p.img + (p.idioma ? '-' + Novidades2.lingua() : '') + '.webp?v=' + Novidades2.V; },
  html(){
    const l = Novidades2.lingua();
    const idiomas = [['pt', 'pt-BR', 'PT', 'Português'], ['en', 'en', 'EN', 'English'], ['es', 'es', 'ES', 'Español'], ['ja', 'ja', 'JP', '日本語']];
    return `<div class="nv2-j" id="nv2" role="dialog" aria-modal="true" aria-labelledby="nv2T" tabindex="-1" onkeydown="Novidades2.tecla(event)">
      <div class="mhd"><div class="tx"><h2 id="nv2T">Versão 2.0</h2><div class="sb">Chegou a nova versão do Volante de Ouro.</div></div>
        <select class="language-select" id="nv2Idioma" aria-label="Idioma" title="Idioma" onchange="Novidades2.idioma(this.value)" data-i18n-ignore>${idiomas.map(([v, h, t, n]) =>
          `<option value="${v}" lang="${h}" aria-label="${n}"${v === l ? ' selected' : ''}>${t}</option>`).join('')}</select>
        <button class="mclose" onclick="UI.close()" aria-label="Fechar">${ico('errado')}</button></div>
      <div class="nv2-abas">${Novidades2.PASSOS.map((p, i) => `<button type="button" onclick="Novidades2.ir(${i})"><span>${p.aba}</span></button>`).join('')}</div>
      <div class="mbd"><div class="nv2-palco">${Novidades2.PASSOS.map(p => `<section class="nv2-p">${p.img ? Novidades2.novidade(p) : Novidades2.obrigado(p)}</section>`).join('')}</div></div>
      <div class="mft"><button class="btn btn-ghost" id="nv2Volta" onclick="Novidades2.ir(Novidades2.passo - 1)">Voltar</button><span class="sp"></span>
        <button class="btn btn-primary" id="nv2Segue" onclick="Novidades2.ir(Novidades2.passo + 1)">Continuar</button>
        <button class="btn btn-primary" id="nv2Joga" onclick="UI.close()" hidden>Jogar</button></div>
    </div>`;
  },
  novidade(p){
    return `<img src="${Novidades2.src(p)}" width="1280" height="512" alt="${esc(p.alt)}" style="object-position:${p.foco}">
      <div><h3>${p.tit}</h3><p>${p.tx}</p></div>`;
  },
  obrigado(p){
    const c = Doacao.config();
    const pix = c.pix ? `<div class="nv2-meio nv2-pix"><h4>No Brasil: Pix</h4><div class="nv2-bts">
        <button class="btn btn-gold" id="nv2Copiar" onclick="Novidades2.copiar()">Copiar chave Pix</button>
        <button class="btn btn-ghost" onclick="Novidades2.apoio()">Ver o QR Code</button></div></div>` : '';
    const link = c.link ? `<div class="nv2-meio nv2-link"><h4>${c.link.nome ? `Fora do Brasil: ${esc(c.link.nome)}` : 'Fora do Brasil'}</h4><div class="nv2-bts">
        <a class="btn btn-gold" href="${esc(c.link.url)}" target="_blank" rel="noopener noreferrer">${c.link.nome ? `Doar pelo ${esc(c.link.nome)}` : 'Abrir página de apoio'} <span aria-hidden="true">↗</span></a></div></div>` : '';
    return `<div><h3 class="nv2-obg">${p.tit}</h3>
      <p class="nv2-gr">Obrigado a todo mundo que jogou, divulgou e apoiou o projeto. Nada disso existiria sem vocês.</p>
      <p>O Volante de Ouro é 100% gratuito.${pix || link ? '</p><p>Se você quiser ajudar o projeto a continuar, pode fazer uma doação.' : ''}</p></div>
      ${pix || link ? `<div><div class="nv2-meios">${pix}${link}</div><p class="nv2-nota">Doar é opcional e não dá vantagem no jogo.</p></div>` : ''}`;
  },

  /* ── o que os botões fazem ── */
  ir(n){
    const j = el('nv2'); if(!j || !j.querySelectorAll) return;
    const fim = Novidades2.PASSOS.length - 1, i = Math.max(0, Math.min(fim, n)), foco = document.activeElement;
    Novidades2.passo = i;
    j.querySelectorAll('.nv2-p').forEach((s, k) => s.classList.toggle('on', k === i));
    j.querySelectorAll('.nv2-abas button').forEach((b, k) => { b.classList.toggle('feito', k <= i); if(k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const volta = el('nv2Volta'), segue = el('nv2Segue'), joga = el('nv2Joga');
    volta.hidden = i === 0; segue.hidden = i === fim; joga.hidden = i !== fim;
    const corpo = j.querySelector('.mbd'); if(corpo) corpo.scrollTop = 0;
    /* o botão em que a pessoa estava sumiu: o foco vai para o que ficou no lugar dele */
    if(foco && foco.hidden) (i === fim ? joga : segue).focus({ preventScroll: true });
  },
  tecla(e){
    if(e.target && e.target.tagName === 'SELECT') return;
    if(e.key === 'ArrowRight') Novidades2.ir(Novidades2.passo + 1);
    else if(e.key === 'ArrowLeft') Novidades2.ir(Novidades2.passo - 1);
    else if(e.key === 'Tab'){
      const t = [...el('nv2').querySelectorAll('button,a[href],select')].filter(x => !x.hidden && getComputedStyle(x).visibility !== 'hidden'), a = document.activeElement;
      if(e.shiftKey ? a === t[0] || a === el('nv2') : a === t[t.length - 1]){ e.preventDefault(); t[e.shiftKey ? t.length - 1 : 0].focus(); }
    }
  },
  idioma(l){
    if(typeof VDO_I18N === 'undefined' || !VDO_I18N.setLanguage(l)) return;
    const fotos = el('nv2').querySelectorAll('.nv2-p img');
    Novidades2.PASSOS.filter(p => p.img).forEach((p, i) => { if(p.idioma && fotos[i]) fotos[i].src = Novidades2.src(p); });
  },
  /* a chave vem de assets/doacao.js; se o navegador não deixar copiar, abre a página com a chave e o QR Code */
  copiar(){
    const c = Doacao.config(); if(!c.pix) return;
    const deu = () => { const b = el('nv2Copiar'); if(b) b.textContent = 'Copiado ✓'; UI.toast('Chave Pix copiada.'); };
    const manual = () => {
      let foi = false;
      try {
        const t = document.createElement('textarea'); t.value = c.pix.chave; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed; opacity:0';
        el('nv2').appendChild(t); t.select(); foi = document.execCommand('copy'); t.remove(); el('nv2Copiar').focus({ preventScroll: true });
      } catch(e){}
      if(foi) deu(); else Novidades2.apoio();
    };
    try { navigator.clipboard.writeText(c.pix.chave).then(deu, manual); } catch(e){ manual(); }
  },
  apoio(){ UI.close(); Doacao.pagina(); },

  estilo(){
    if(el('nv2Css')) return;
    const s = document.createElement('style'); s.id = 'nv2Css';
    s.textContent = `
.nv2-j{display:flex; flex-direction:column; min-height:0; flex:1; outline:none}
.nv2 .mhd{align-items:center}
.nv2 .mhd h2{font-size:clamp(30px,2.4vw + 14px,42px); white-space:nowrap}
.nv2 .mhd .sb{margin-top:6px}
.nv2-abas{display:grid; grid-template-columns:repeat(4,1fr); gap:6px; padding:0 26px 4px}
.nv2-abas button{min-height:44px; padding:0; text-align:left; color:var(--soft); font-size:15px; font-weight:600; font-stretch:85%; border-top:3px solid var(--s4); transition:color .15s,border-color .2s}
.nv2-abas button:hover{color:var(--ink)}
.nv2-abas .feito{border-top-color:var(--acao)}
.nv2-abas [aria-current]{color:var(--ink)}
.nv2 .mbd{padding-top:8px; padding-bottom:4px}
.nv2-palco{display:grid}
.nv2-p{grid-area:1/1; visibility:hidden; opacity:0; min-width:0}
.nv2-p.on{visibility:visible; opacity:1}
.mov .nv2-p.on{transition:opacity .22s var(--ease-out)}
.nv2-p img{width:100%; height:auto; aspect-ratio:5/2; object-fit:cover; border-radius:14px; background:var(--s3)}
.nv2-p h3{margin:18px 0 8px; font-size:24px; font-weight:700; font-stretch:85%}
.nv2-p p{margin:0; max-width:68ch; color:var(--soft); font-size:16px}
.nv2-p h3.nv2-obg{margin-top:12px; font-size:clamp(28px,2.4vw + 12px,38px); font-weight:800}
.nv2-p p.nv2-gr{margin-bottom:22px; color:var(--ink); font-size:19px; line-height:1.45; max-width:52ch}
.nv2-meios{display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:14px; margin:20px 0 14px}
.nv2-meio{padding:18px; border-radius:14px; background:var(--s2)}
.nv2-meio h4{margin:0 0 14px; font-size:18px; font-weight:700}
html:not([lang|="pt"]) .nv2-link{order:-1}
.nv2-bts{display:flex; flex-wrap:wrap; gap:8px}
.nv2-bts .btn{padding:0 18px; font-size:15px; text-decoration:none}
.nv2 .nv2-meio .btn-ghost{background:var(--s4)}
.nv2-p p.nv2-nota{font-size:14px}
.nv2 [hidden]{display:none}
/* janela baixa (notebook): a imagem inteira de um lado, o texto do outro */
@media(max-height:740px) and (min-width:761px){
  .nv2-p{display:grid; grid-template-columns:1.9fr 1fr; gap:22px; align-items:start; align-content:start}
  .nv2-p:not(:has(img)){grid-template-columns:1fr 1.05fr}
  .nv2-p h3,.nv2-p h3.nv2-obg{margin-top:0}
  .nv2-p p.nv2-gr{font-size:18px; margin-bottom:14px}
  .nv2-meios{grid-template-columns:1fr; gap:10px; margin:0 0 10px} .nv2-meio{padding:14px 16px} .nv2-meio h4{margin-bottom:10px}
}
@media(max-width:600px){
  .ov:has(.nv2){padding:10px}
  .nv2.wide{height:calc(100vh - 20px); height:calc(100dvh - 20px); max-height:810px}
  .nv2 .mhd{padding:20px 18px 12px} .nv2 .mhd::before{left:18px}
  .nv2-abas{padding:0 18px 4px} .nv2-abas button{font-size:13px}
  .nv2 .mbd{padding:6px 18px 4px} .nv2 .mft{padding:12px 18px 18px}
  [lang|="ja"] .nv2 .mhd h2{font-size:25px}
  .nv2-palco{display:block; height:100%}
  .nv2-p{display:none} .nv2-p.on{display:flex; flex-direction:column; min-height:100%}
  .nv2-p img{aspect-ratio:auto; flex:1 1 0; min-height:150px; max-height:236px}
  .nv2-p h3{font-size:22px; margin-top:14px}
  .nv2-p p.nv2-gr{font-size:17px; margin-bottom:14px}
  .nv2-bts .btn{flex:1 1 auto}
}`;
    document.head.appendChild(s);
  }
};
/* depois do idioma: o runtime das traduções começa no mesmo DOMContentLoaded, antes deste */
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(Novidades2.iniciar, 400));
else setTimeout(Novidades2.iniciar, 400);
