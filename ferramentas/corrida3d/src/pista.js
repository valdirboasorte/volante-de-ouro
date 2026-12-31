/* Corrida 3D: o chão. A pista, as zebras, a brita, a grama e o terreno usam um só material:
   cada ponto sabe a que distância está do eixo da pista, e daí saem o asfalto emborrachado na
   trajetória, as linhas, as marcas de freada, os boxes do grid e as emendas, com nitidez em qualquer distância. */
import * as THREE from 'three';
import { material, G } from './luz.js';
import { matSombra } from './sombra.js';
import { rnd, hashTxt } from './terreno.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mod = (a, n) => ((a % n) + n) % n;
export const CAM = { asfalto: 0, escape: 1, velho: 2, grama: 3, gramaseca: 4, brita: 5, areia: 6, terra: 7, concreto: 8, mata: 9, seco: 10, duna: 11 };
const cor = (h, k = 1) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };
/* leva a cor do tema (feita para o desenho visto de cima) ao tom de um material de verdade */
const alvo = (h, lum, sat = 1) => { const c = new THREE.Color(h), y = Math.max(1e-3, c.r * .2126 + c.g * .7152 + c.b * .0722); const f = v => Math.max(.004, (y + (v - y) * sat) / y * lum); return new THREE.Vector3(f(c.r), f(c.g), f(c.b)); };

/* o que muda durante a corrida: as poças (meio, meio comprimento, lado, meia largura) e o chão queimado (x, z, raio, força) */
export const CHAO = { uPocaN: { value: 0 }, uPoca: { value: Array.from({ length: 14 }, () => new THREE.Vector4()) }, uPocaF: { value: new Float32Array(14) }, uQueimado: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) } };

const F_PARS = /* glsl */`
uniform int uPocaN; uniform vec4 uPoca[14], uQueimado[4]; uniform float uPocaF[14];
uniform mediump sampler2DArray tCor, tNor; uniform vec3 uMed[6]; uniform vec2 uFixo; uniform float uMeia, uL, uZebVelha, uLinhas, uVelho, uDetalhe, uTerra, uCidade, uListras, uTijolo; uniform vec3 uAsf, uEsc, uGra, uGra2, uBri, uSolo, uZeb[3], uEscCor[3], uRua; uniform float uZebN; uniform vec4 uCam4, uGrid, uPit; uniform vec2 uPredio; uniform vec2 uEsc2; uniform vec4 uDossel, uMalha;
varying vec4 vT, vU, vV; varying vec2 vP2;
vec3 cN; float cRug, cMolh, cZeb, cGrama; vec3 gN;
vec4 cx(float l, vec2 u, vec2 gx, vec2 gy){ return vec4(textureGrad(tCor, vec3(u, l), gx, gy).rgb / uMed[int(l)], 1.); }
void cam(float l, vec2 p, float e, vec2 gx, vec2 gy, float longe, out vec3 c, out vec3 n){
  c = cx(l, p / e, gx / e, gy / e).rgb; vec3 t = textureGrad(tNor, vec3(p / e, l), gx / e, gy / e).rgb; n = vec3(t.xy * 2. - 1., t.z);
  if(longe > .01){ mat2 R = mat2(.8, .6, -.6, .8); float g = e * 4.7; vec3 c2 = cx(l, R * p / g, R * gx / g, R * gy / g).rgb; c = mix(c, c * .35 + c2 * .65, longe); n.xy *= 1. - .6 * longe; }
}
float faixa(float x, float c, float w, float fw){ return 1. - smoothstep(w - fw, w + fw, abs(x - c)); }
`;
const F_COR = /* glsl */`
{
  #ifdef PONTE
  /* debaixo do viaduto não há grama do trecho de cima: ali é o vão, com muro dos dois lados */
  if(vP2.y < .5 && abs(vT.y) > uMeia + 1.6){ vec2 qv = vec2(vMundo.x, -vMundo.z) - uPonte.xy; float ve2 = abs(mod(vT.x - uPonteS.x + uL * .5, uL) - uL * .5); if(ve2 < 120. && abs(qv.y * uPonte.z - qv.x * uPonte.w) < uPonteS.y && abs(qv.x * uPonte.z + qv.y * uPonte.w) < 62.) discard; }
  #endif
  float s = vT.x, d = vT.y, ad = abs(d), la = d > 0. ? 1. : 0.; vec2 p = vMundo.xz, gx = dFdx(p), gy = dFdy(p); float fd = max(fwidth(d), 1e-4), fs = max(abs(dFdx(s)) + abs(dFdy(s)), 1e-4); if(fs > 60.) fs = .01;
  float dist = length(vMundo - uCam), longe = smoothstep(9., 55., dist);
  float esc = mix(vU.y, vU.x, la), zeb = mix(vU.w, vU.z, la), brita = mix(vV.y, vV.x, la), easf = mix(vV.w, vV.z, la), solto = vP2.y;
  float r1 = ruido(p * 1.7), r2 = ruido(p * .31), r3 = fbm(p * .043), bz = (r1 - .5) * .22 + (r2 - .5) * .3; vec3 c, n; cN = vec3(0.); cRug = .92; cMolh = 0.; cGrama = 0.;
  vec3 out_ = vec3(0.);
  /* o chão natural do lugar, em volta de tudo */
  float ve = ad - uMeia; bool pistaPerto = ve < 1.6 && solto < .5;
  #ifdef LUGAR
  /* o mapa de verdade: asfalto das ruas, planta, areia e água (ali o chão some e aparece o mar) */
  vec2 lv = vec2((vMundo.x - uLug.x) * uLug.z, (-vMundo.z - uLug.y) * uLug.w), lb = smoothstep(vec2(0.), vec2(.02), lv) * smoothstep(vec2(0.), vec2(.02), 1. - lv); float lk = lb.x * lb.y * (solto > .5 ? 1. : smoothstep(esc + .5, esc + 1.6, ve)); vec4 lg = texture2D(tLug, lv); /* (a água vai até a beira do terreno, mesmo onde o mapa pintado já acabou) */ if(lg.a > .5 && (solto > .5 || smoothstep(esc + .5, esc + 1.6, ve) > .5)) discard;
  #endif
  float wAsf = solto > .5 ? 0. : 1. - smoothstep(-fd, fd, ve + bz * (uVelho * .9 + .02));
  float dp = d - vP2.x, pit = (solto > .5 || abs(vP2.x) > 900.) ? 0. : 1. - smoothstep(uPit.w - fd, uPit.w + fd, abs(dp));
  float wZeb = solto > .5 ? 0. : zeb * (1. - smoothstep(1.2 - fd, 1.2 + fd, ve)) * smoothstep(-fd, fd, ve);
  float dentroEsc = solto > .5 ? 0. : 1. - smoothstep(esc - .3, esc + .3, ve + bz);
  if(wAsf < .995 || pit > 0.){
    float mata = solto > .5 ? vV.x : 0., cid = solto > .5 ? vV.y : uCidade;
    #ifdef LUGAR
    cid = mix(cid, clamp(1. - lg.g - lg.b, 0., 1.), lk);
    #endif
    /* grama: duas espécies misturadas, faixas de corte perto da pista, falhas secas longe */
    vec3 ca, na; cam(uCam4.y, p, 2.3, gx, gy, longe, ca, na); float falha = smoothstep(.42, .72, r3 + (r2 - .5) * .35 + (solto > .5 ? .06 : -.1)); vec3 cg = mix(uGra, uGra2, falha) * mix(vec3(1.), ca, .85);
    if(solto < .5) cg *= 1. + .13 * (1. - uVelho * .7) * (smoothstep(-.25, .25, sin(ad * 1.57)) - .5) * smoothstep(0., 2., ve) * (1. - smoothstep(40., 160., dist) * .5);
    cg *= .86 + .3 * r3; out_ = cg; cN = na * vec3(.8, .8, 1.); cGrama = 1.; cRug = .93;
    vec3 cb, nb; float wm = max(mata, uTerra * smoothstep(.35, .6, r3 + r1 * .2));
    if(wm > .01){ cam(uCam4.z, p, 3.1, gx, gy, longe, cb, nb); float w = clamp(wm * 1.5 - .25 + (nb.z - .5) * .6, 0., 1.); vec3 cs = uSolo * mix(vec3(1.), cb, .9) * (.75 + .4 * r2);
      /* de longe não se vê o chão da mata, e sim as copas: mais escuro entre uma e outra, em manchas, e sumindo quando a copa fica menor que um pixel */
      float dl = smoothstep(45., 300., dist) * uDossel.a * mata / wm;
      if(dl > .01){ float px = max(length(gx), length(gy)), q1 = ruido(p * .17), q2 = ruido(p * .052 + 7.), k1 = 1. - smoothstep(1.5, 7., px), k2 = 1. - smoothstep(6., 26., px); vec3 cd = uDossel.rgb * (.92 + (smoothstep(.15, .85, q1) - .55) * 1.05 * k1 + (q2 - .5) * .7 * k2 + (r3 - .5) * .7); cd *= mix(vec3(1.), vec3(1.22, 1.06, .8), smoothstep(.45, .8, q2)); cs = mix(cs, cd, dl); nb = mix(nb, vec3((q1 - ruido(p * .17 + vec2(.3, 0.))) * 2.2 * k1, (q1 - ruido(p * .17 + vec2(0., .3))) * 2.2 * k1, 1.), dl); }
      out_ = mix(out_, cs, w); cN = mix(cN, nb, w); cGrama *= 1. - w; }
    if(cid > .01){ cam(uFixo.y, p, 5.2, gx, gy, longe, cb, nb); vec2 lj = abs(fract(p / 1.6) - .5); float ju = smoothstep(.485, .5, max(lj.x, lj.y)) * (1. - longe); vec3 ck = uRua * mix(vec3(1.), cb, .8) * (1. - .45 * ju) * (.8 + .35 * r3);
      #ifndef LUGAR
      /* as ruas da cidade: a mesma malha dos quarteirões (cenario/montar.js), asfalto com faixa no meio e meio-fio */
      if(solto > .5 && uMalha.z * uMalha.z + uMalha.w * uMalha.w > .5){ vec2 q = vec2(p.x, -p.y) - uMalha.xy, k = vec2(q.x * uMalha.z + q.y * uMalha.w, q.y * uMalha.z - q.x * uMalha.w), b = vec2(91., 59.), e = abs(mod(k - vec2(71.5, 41.5) + b * .5, b) - b * .5); float fk = max(length(gx), length(gy)), ru = min(e.x, e.y), rr = 1. - smoothstep(4.6 - fk, 4.6 + fk, ru);
        vec3 ca2 = vec3(.052, .051, .049) * (.8 + .4 * r2); float eixo = e.x < e.y ? k.y : k.x, ou = max(e.x, e.y), ce = (1. - smoothstep(.09, .09 + fk, ru)) * step(.45, fract(eixo / 6.)) * step(8., ou), gu = (1. - smoothstep(.12, .12 + fk, abs(ru - 4.75))) * step(4.7, ou);
        ck = mix(ck, ca2, rr); ck = mix(ck, vec3(.42, .41, .38), max(ce, gu * .55) / (1. + fk * 2.5)); }
      #endif
      out_ = mix(out_, ck, cid); cN = mix(cN, nb * .6, cid); cGrama *= 1. - cid; cRug = mix(cRug, .8, cid); }
    #ifdef LUGAR
    if(lk > .01){
      float lr = lg.r * lk, la2 = lg.b * lk, fk = max(length(gx), length(gy));
      if(la2 > .02){ cam(uCam4.w, p, 2.1, gx, gy, longe, cb, nb); float w = smoothstep(.3, .7, la2 + (r1 - .5) * .2); out_ = mix(out_, uBri * mix(vec3(1.), cb, .9) * (.8 + .3 * r3), w); cN = mix(cN, nb, w); cGrama *= 1. - w; cRug = mix(cRug, .95, w); }
      if(lr > .02){ cam(uFixo.x, p, 3.4, gx, gy, longe, cb, nb); float ra = smoothstep(.42, .58, lr), mf = smoothstep(.16, .30, lr) * (1. - smoothstep(.42, .54, lr)) * cid / (1. + fk * 2.); vec3 ka = vec3(.066, .065, .062) * mix(vec3(1.), cb, .8) * (.78 + .44 * r3) * (.9 + .2 * r2); out_ = mix(out_, vec3(.34, .33, .31) * (.8 + .35 * r1), mf * .8); out_ = mix(out_, ka, ra); cN = mix(cN, nb * .7, ra); cGrama *= 1. - ra; cRug = mix(cRug, .84, ra); cMolh = max(cMolh, ra * .9); }
      /* onde o terreno é quase em pé: muro de pedra na cidade, rocha fora dela */
      if(solto > .5){ vec3 nq = normalize(inverseTransformDirection(normalize(vNormal), viewMatrix)); float ig = smoothstep(.16, .30, 1. - abs(nq.y) + (r1 - .5) * .10); if(ig > .01){ vec2 bl = vec2(dot(p, normalize(vec2(-nq.z, nq.x) + 1e-4)), vMundo.y) / vec2(1.05, .5); bl.x += .5 * mod(floor(bl.y), 2.); vec2 bf = abs(fract(bl) - .5); float ju = smoothstep(.44, .5, max(bf.x, bf.y)) * (1. - longe), hb = hash12(floor(bl)); vec3 mu = uRua * vec3(1.12, 1.04, .90) * (.62 + .4 * hb * (1. - longe * .7) + .3 * r3) * (1. - .5 * ju), ro = vec3(.21, .195, .17) * (.55 + .6 * r3 + .5 * (r1 - .5) + .5 * (r2 - .5)); vec3 k = mix(ro, mu, cid); out_ = mix(out_, k, ig); cGrama *= 1. - ig; } }
    }
    #endif
    if(solto < .5){
      float bE = dentroEsc * brita * smoothstep(.5, 1.1, ve + bz), aE = dentroEsc * easf;
      if(bE > .01){ cam(uCam4.w, p, 1.9, gx, gy, longe, cb, nb); float sul = sin((ad + r2 * .5) * 10.5) * (1. - longe); out_ = mix(out_, uBri * mix(vec3(1.), cb, .9) * (.86 + .24 * r3) * (1. + .07 * sul), bE); cN = mix(cN, nb * 1.15 + vec3(0., 0., 0.), bE); cGrama *= 1. - bE; cRug = mix(cRug, .95, bE); }
      if(aE > .01){ cam(uFixo.x, p, 3.7, gx, gy, longe, cb, nb); vec3 k = uEsc * mix(vec3(1.), cb, .8) * (.84 + .32 * r3);
        if(uListras > .5){ float q = ad - uMeia - 1.6; vec3 pin = uListras > 1.5 ? (fract((s + d * .6) / 14.) < .5 ? uEscCor[0] : uEscCor[1]) : uEscCor[0]; float w = smoothstep(0., .1, q) * (1. - smoothstep(esc - .7, esc - .6, ve)) * (.72 + .28 * smoothstep(.25, .5, r1)); k = mix(k, pin * (.8 + .3 * cb.g), w * .9); }
        out_ = mix(out_, k, aE); cN = mix(cN, nb * .8, aE); cGrama *= 1. - aE; cRug = mix(cRug, .84, aE); cMolh = max(cMolh, aE); }
      { float lp = abs(vP2.x) < 900. ? step(0., d * sign(vP2.x)) : 0.; if(lp > .5){ float sl2 = s > uL * .5 ? s - uL : s, dn = step(uPredio.x - 14., sl2) * step(sl2, uPredio.y + 14.); float ap = smoothstep(.25, .5, ve) * max(dn, 1. - smoothstep(esc - .4, esc + .4, ve)); cam(uFixo.y, p, 5.6, gx, gy, longe, cb, nb); vec2 lj = abs(fract(vec2(s / 5.2, (abs(d) - uMeia) / 5.2)) - .5); float ju = smoothstep(.494, .5, max(lj.x, lj.y)) * (1. - longe); vec3 k = uEsc * 1.25 * mix(vec3(1.), cb, .7) * (.82 + .34 * r3) * (1. - .4 * ju * (1. - uTerra)); out_ = mix(out_, k, ap); cN = mix(cN, nb * .6, ap); cGrama *= 1. - ap; cRug = mix(cRug, .8, ap); cMolh = max(cMolh, ap); } }
      if(pit > 0.){ cam(uFixo.x, p, 3.1, gx, gy, longe, cb, nb); vec3 k = uEsc * .82 * mix(vec3(1.), cb, .8) * (.85 + .3 * r3); float li = max(faixa(abs(dp), uPit.w - .22, .075, fd), faixa(dp * sign(vP2.x), uPit.w * .12, .06, fd) * step(uPit.x, 1.)); k = mix(k, vec3(.62), li * .9); k *= 1. - .35 * exp(-pow((abs(dp) - .8) / .35, 2.)) * (.5 + .5 * r2); out_ = mix(out_, k, pit); cN = mix(cN, nb * .7, pit); cGrama *= 1. - pit; cRug = mix(cRug, .82, pit); cMolh = max(cMolh, pit); }
      /* tapete de grama sintética depois da zebra */
      float tap = zeb * faixa(ve, 1.75, .5, fd) * (1. - uVelho) * (1. - uCidade) * (1. - uTerra); out_ = mix(out_, vec3(.018, .075, .03) * (.7 + .6 * r1), tap * .95); cGrama *= 1. - tap;
    }
  }
  if(wAsf > .005){
    float dl = d - vT.z, fre = vT.w; vec3 ca, na; cam(uCam4.x, p, uTijolo > .5 ? 2. : 2.9, gx, gy, longe * .7, ca, na);
    vec3 k = uAsf * mix(vec3(1.), ca, .75); k *= .80 + .42 * r3; 
    /* emendas do asfalto: faixas de pavimentação e remendos */
    float ju = faixa(d, uMeia * .02, .018, fd) + faixa(ad, uMeia * .56, .014, fd); k *= 1. - .32 * ju * (.4 + .6 * r2) * (1. - uTerra); float fz = floor((d + uMeia) / (uMeia * .54)); k *= .955 + .09 * hash12(vec2(fz, floor(s / 190.)));
    float rem = step(.93, hash12(vec2(floor(s / 23.) + 3., fz))) * (1. - uTerra); k *= 1. - .16 * rem * (1. - .5 * uVelho);
    /* borracha na trajetória, mais forte nas freadas; sujeira clara fora dela */
    float est = ruido(vec2(d * 7.3, s * .06)) * .6 + ruido(vec2(d * 23., s * .021)) * .4, bo = exp(-pow(dl / 1.55, 2.)) + .45 * exp(-pow(dl / 3.1, 2.)); bo = clamp(bo * (.42 + .6 * fre) * (.55 + .75 * est), 0., 1.) * (1. - uTerra);
    float bf = smoothstep(.60, .78, ruido(vec2((dl + 40.) * 3.1, s * .012 + 9.))) * smoothstep(.25, .6, fre) * exp(-pow(dl / 2.6, 2.)) * (1. - uTerra); k *= 1. - .46 * bo; k *= 1. - .5 * bf;
    k = mix(k, k * 1.28 + .006, smoothstep(2.2, uMeia, abs(dl)) * .55 * (1. - uTerra)); cN = mix(cN, na * mix(1., .55, bo), wAsf);
    vec2 pm = p * 44.; float mar = step(.986, hash12(floor(pm))) * (1. - smoothstep(.22, .46, length(fract(pm) - .5))) * smoothstep(1.8, 3.4, abs(dl)) * fre * (1. - smoothstep(3., 9., dist)); k = mix(k, vec3(.014), mar * .8);
    /* linhas brancas e largada */
    float gas = .66 + .34 * smoothstep(.2, .55, r1 * .6 + r2 * .5), li = faixa(ad, uMeia - .16, .075, fd) * uLinhas; float sl = s > uL * .5 ? s - uL : s; float dg = faixa(sl, 0., .45, fs); float qd = step(.5, fract((d + 40.) / .9)) , qs = step(0., sl); float xad = mix(qd, 1. - qd, qs); 
    float g = 0.; if(uGrid.w > 0. && sl < -uGrid.x + 1.5 && sl > -uGrid.x - uGrid.y * uGrid.w){ float u = (-sl - uGrid.x) / uGrid.y; float q = floor(u + .5); float ds_ = -(sl + uGrid.x + q * uGrid.y); float ld = mod(q, 2.) < .5 ? uGrid.z : -uGrid.z; float xx = abs(d - ld); g = max(faixa(ds_, -.0, .06, fs) * (1. - smoothstep(1.35, 1.35 + fd, xx)), faixa(xx, 1.3, .06, fd) * step(-.05, ds_) * (1. - smoothstep(.9, .9 + fs, ds_))); }
    k = mix(k, vec3(.60, .60, .58), max(li, g) * gas * (1. - .55 * bo)); k = mix(k, mix(vec3(.02), vec3(.66), xad), dg * uLinhas * (.8 - .4 * bo)); if(uTijolo > .5){ vec2 tj = vec2(d / .2, sl / .1); float bw = faixa(sl, 0., .46, fs); vec2 f = fract(vec2(tj.x + .5 * floor(mod(tj.y, 2.)), tj.y)); float ar = step(.06, f.x) * step(.1, f.y); k = mix(k, mix(vec3(.16), vec3(.24, .075, .045) * (.6 + .7 * hash12(floor(vec2(tj.x + .5 * floor(mod(tj.y, 2.)), tj.y)))), ar), bw); }
    out_ = mix(out_, k, wAsf); cRug = mix(cRug, .86 - .2 * bo - .12 * bf, wAsf); cGrama *= 1. - wAsf; cMolh = max(cMolh, wAsf);
  }
  if(wZeb > .005){
    float cs = uZebVelha > .5 ? 1.05 : 1.7; float t = s / cs, q = mod(floor(t), uZebN), f = fract(t); vec3 a = q < .5 ? uZeb[0] : q < 1.5 ? uZeb[1] : uZeb[2]; float q2 = mod(floor(t + 1.), uZebN); vec3 b = q2 < .5 ? uZeb[0] : q2 < 1.5 ? uZeb[1] : uZeb[2]; float ft = max(fs / cs, .001); vec3 k = mix(a, b, smoothstep(1. - ft, 1. + ft * .001, f)); if(ft > .5) k = (uZeb[0] + uZeb[1]) * .5;
    float suj = clamp(.55 * ruido(vec2(ve * 5., s * .13)) + .5 * r2 + .25 * vT.w - .22, 0., 1.); k *= mix(1., .28, suj * .85); k *= .85 + .3 * r1; out_ = mix(out_, k, wZeb); cN = mix(cN, vec3(cN.xy * .4, .5), wZeb); cRug = mix(cRug, .62, wZeb); cGrama *= 1. - wZeb; cMolh = max(cMolh, wZeb * .7); cZeb = wZeb;
  }
  /* onde um carro queimou */
  for(int i = 0; i < 4; i++){ vec4 q = uQueimado[i]; if(q.w <= 0.) continue; float l = length(vMundo.xz - q.xy) / q.z; if(l > 1.5) continue; float m = smoothstep(1.15, .30, l + (r1 - .5) * .35 + (r2 - .5) * .7) * q.w; out_ = mix(out_, vec3(.011, .0105, .010), m * .93); cRug = mix(cRug, .93, m); cGrama *= 1. - m; }
  /* água: o asfalto escurece e espelha; poças nas partes baixas */
  float mo = uMolhado * (1. - smoothstep(.2, .7, cobre(vMundo).x)) * max(cMolh, .25); float po = smoothstep(.62 - .32 * uMolhado, .80 - .28 * uMolhado, r3 * .75 + r2 * .4 + (.5 - cN.z) * .12) * cMolh; if(uPocaN > 0) po *= mix(1., .38, smoothstep(uMeia + .6, uMeia, abs(vT.y))); /* na pista, espelho de verdade é só o das poças que a física sente */ if(mo > .01){ out_ *= mix(1., .46, mo); cRug = mix(cRug, mix(.34, .07, po), mo * clamp(cMolh + .1, 0., 1.)); cN.xy *= mix(1., .16, mo * po); } cMolh = mo * cMolh * mix(.45, 1., po);
  /* as poças fundas, no mesmo lugar em que a física as sente (C2D.Agua): água lisa, com os anéis da chuva */
  if(uPocaN > 0 && uMolhado > .3 && abs(vT.y) < uMeia + 1.5){
    float ch = clamp((uMolhado - .3) / .4, 0., 1.), pf = 0., bo = 0.;
    for(int i = 0; i < 14; i++){ if(i >= uPocaN) break; vec4 q = uPoca[i]; float u = vT.x - q.x; u -= uL * floor(u / uL + .5); if(abs(u) > q.y * 1.1) continue; float e = 1. - length(vec2(u / q.y, (vT.y - q.z) / q.w)) / (.55 + .45 * ch); float z = e + (r2 - .5) * .42 + (r1 - .5) * .10, kf = smoothstep(.0, .3, ch) * min(1., .55 + uPocaF[i] * .6); pf = max(pf, smoothstep(.0, .09, z) * kf); bo = max(bo, smoothstep(-.10, .0, z) * smoothstep(.12, .02, z) * kf); }
    out_ *= 1. - .45 * bo; cRug = mix(cRug, .55, bo * .8); cMolh *= 1. - .7 * bo;
    if(pf > .01){
      pf *= 1. - smoothstep(.2, .7, cobre(vMundo).x); float per = 1. - smoothstep(14., 48., length(vMundo - uCam)); vec2 on = vec2(0.);
      if(uChuva > .02 && per > .01) for(int k = 0; k < 2; k++){ vec2 g = vMundo.xz * (k == 0 ? 2.3 : 3.7) + float(k) * 17.3, ce = floor(g), h = hash22(ce); float t = fract(uTempo * (.9 + .4 * h.x) + h.y); if(hash12(ce + floor(uTempo * (.9 + .4 * h.x) + h.y) * 7.) > uChuva * 1.1) continue; vec2 dl = fract(g) - (.3 + .4 * h); float l = length(dl), an = l - t * .55; on += dl / max(l, .01) * sin(an * 46.) * smoothstep(.11, .0, abs(an)) * (1. - t) * .42; }
      vec2 b = vec2(ruido(vMundo.xz * 2.1 + uTempo * .55), ruido(vMundo.xz * 2.1 - uTempo * .5 + 31.)) - .5;
      out_ = mix(out_, out_ * .22 + vec3(.0016, .0018, .0020), pf); cRug = mix(cRug, .035, pf); cN = mix(cN, vec3(on * per + b * .035 * (.35 + .65 * per), 1.), pf); cMolh = max(cMolh, pf); cGrama *= 1. - pf;
    }
  }
  diffuseColor.rgb = max(out_, vec3(.002));
}
`;
const F_NOR = /* glsl */`
{
  vec3 nW = normalize(inverseTransformDirection(normal, viewMatrix)); float k = uDetalhe * (1. - smoothstep(25., 120., length(vMundo - uCam)) * .7);
  vec3 t = cN; t.x += cZeb * 0.; vec3 q = normalize(vec3(nW.x + t.x * k, nW.y, nW.z - t.y * k)); gN = nW; normal = normalize((viewMatrix * vec4(q, 0.)).xyz);
}
`;
const F_FIM = `{ float bk = pow(max(0., dot(normalize(vMundo - uCam), uSolDir)), 3.); outgoingLight += diffuseColor.rgb * uSolCor * cGrama * bk * .10; }`;

const lugar = (P, T) => ({ velho: T.era === 'antiga' ? 1 : T.era === 'classica' ? .55 : 0, terra: P.terra ? 1 : 0, rua: P.tipo === 'street', areia: T.solo === 'areia' || /deserto|duna/.test(T.bioma), seco: T.solo === 'seco' || /semiarido|cerrado/.test(T.bioma) || T.solo === 'terra' });
/* as texturas de chão que este lugar usa (só elas vão para a placa): pista, grama, mata, brita, escape e concreto */
export function camadasDoChao(P, T){
  const { velho, terra, areia, seco } = lugar(P, T), l = [terra ? CAM.terra : T.concreto ? CAM.concreto : velho ? CAM.velho : CAM.asfalto, areia ? CAM.areia : seco ? CAM.gramaseca : CAM.grama, areia ? CAM.duna : seco ? CAM.seco : CAM.mata, areia ? CAM.areia : CAM.brita, terra ? CAM.terra : CAM.escape, terra ? CAM.terra : CAM.concreto];
  const lista = [...new Set(l)]; return { lista, idx: l.map(q => lista.indexOf(q)) };
}
/* a mata vista de longe, por lugar */
export const DOSSEL = { alpino: [.030, .046, .020], montanha: [.037, .054, .021], nordico: [.029, .045, .020], temperado: [.045, .063, .022], continental: [.045, .061, .022], tropical: [.037, .060, .019], cerrado: [.060, .066, .028], mediterraneo: [.052, .058, .026], semiarido: [.072, .071, .034], pradaria: [.055, .064, .026] };
export function materialChao(P, tema, tex, op){
  const T = tema, { velho, terra, rua, areia, seco } = lugar(P, T); while(tex.media.length < 6) tex.media.push(tex.media[0]);
  const REAL = areia ? [.30, .235, .15] : seco ? [.150, .126, .064] : T.bioma === 'tropical' ? [.054, .072, .026] : T.bioma === 'nordico' || T.bioma === 'alpino' ? [.044, .064, .025] : T.bioma === 'mediterraneo' ? [.084, .088, .038] : [.050, .068, .026]; const REAL2 = areia ? [.26, .20, .125] : seco ? [.19, .152, .085] : [.098, .092, .046];
  const grama = (h, r, k) => { const a = alvo(h, r[0] * .2126 + r[1] * .7152 + r[2] * .0722, .9); return new THREE.Vector3(r[0] + (a.x - r[0]) * k, r[1] + (a.y - r[1]) * k, r[2] + (a.z - r[2]) * k); };
  const Z = (T.zebra || ['#fff', '#c00']).map(c => alvo(c, Math.min(.62, Math.max(.05, lumDe(c) * .72)), 1.05)); while(Z.length < 3) Z.push(Z[Z.length - 2]);
  const esc = T.escape || {}, EC = (esc.listras || (esc.cor ? [esc.cor] : ['#777'])).map(c => alvo(c, Math.max(.04, Math.min(.42, lumDe(c) * .42)), .86)); while(EC.length < 3) EC.push(EC[0]);
  const vg = op.vaga, uni = { ...CHAO,
    tCor: { value: tex.cor }, tNor: { value: tex.nor }, uMed: { value: tex.media.map(m => new THREE.Vector3(...m)) }, uFixo: { value: new THREE.Vector2(tex.idx[4], tex.idx[5]) }, uMeia: { value: P.meia }, uL: { value: P.L }, uZebVelha: { value: velho > .8 ? 1 : 0 }, uLinhas: { value: terra ? 0 : 1 }, uVelho: { value: velho }, uDetalhe: { value: 1 }, uTerra: { value: terra }, uCidade: { value: rua ? 1 : 0 },
    uListras: { value: esc.listras ? 2 : esc.cor ? 1 : 0 }, uTijolo: { value: T.tijolos ? 1 : 0 },
    uAsf: { value: terra ? alvo(T.terra || '#8a5a3a', .13, 1) : T.concreto ? new THREE.Vector3(.25, .245, .23) : alvo(T.asfalto, [.088, .080, .070][velho > .8 ? 0 : velho ? 1 : 2], .12).multiply(new THREE.Vector3(1.03, 1, .955)) }, uEsc: { value: terra ? alvo(T.terra || '#8a5a3a', .165, .82) : new THREE.Vector3(.135, .132, .125) },
    uGra: { value: grama(T.grama[0], REAL, .10) }, uGra2: { value: grama(T.grama[2] || T.grama[1] || T.grama[0], REAL2, .10) }, uBri: { value: alvo(T.brita || '#c9b58c', .30, .8) }, uSolo: { value: areia ? alvo(T.grama[0], .24, .8) : seco ? new THREE.Vector3(.17, .105, .06) : new THREE.Vector3(.085, .062, .036) },
    uZeb: { value: Z.slice(0, 3) }, uZebN: { value: Math.min(3, (T.zebra || [0, 0]).length) }, uEscCor: { value: EC.slice(0, 3) }, uRua: { value: alvo(T.rua || '#8a8a86', .20, .6) }, uCam4: { value: new THREE.Vector4(...tex.idx.slice(0, 4)) },
    uGrid: { value: new THREE.Vector4(vg.s0, vg.passo, vg.d, vg.n) }, uPit: { value: new THREE.Vector4(P.box.ini, P.box.comp, P.box.d, P.box.larg / 2) }, uEsc2: { value: new THREE.Vector2() }, uPredio: { value: new THREE.Vector2(1e6, -1e6) }, uMalha: { value: new THREE.Vector4() }, uDossel: { value: new THREE.Vector4(...(DOSSEL[T.bioma] || DOSSEL.temperado), areia ? 0 : seco ? .7 : 1) }
  };
  const pt = op.ponte; if(pt){ uni.uPonte = { value: new THREE.Vector4(pt.x, pt.y, pt.cb, pt.sb) }; uni.uPonteS = { value: new THREE.Vector2(pt.cima * op.ds, pt.larg) }; }
  if(op.lugar){ const c = op.lugar.cx; uni.tLug = { value: op.lugar.tex }; uni.uLug = { value: new THREE.Vector4(c[0], c[1], 1 / (c[2] - c[0]), 1 / (c[3] - c[1])) }; }
  const M = material({ color: 0xffffff, roughness: .9, metalness: 0 }, { chave: (pt ? 'chaoP' : 'chao') + (op.lugar ? 'L' : ''), uni,
    vPars: 'attribute vec4 aT, aU, aV; attribute vec2 aP; varying vec4 vT, vU, vV; varying vec2 vP2;', vFim: 'vT = aT; vU = aU; vV = aV; vP2 = aP;',
    fPars: '', fCor: F_COR, fRug: 'roughnessFactor = cRug;', fNormal: F_NOR, fFim: F_FIM, reflete: 'cMolh' });
  /* as declarações do chão precisam vir antes do main e depois do ruído */
  const antes = M.onBeforeCompile; M.onBeforeCompile = s => { antes(s); s.fragmentShader = s.fragmentShader.replace('vec3 refletido(', () => (pt ? '#define PONTE\nuniform vec4 uPonte; uniform vec2 uPonteS;\n' : '') + (op.lugar ? '#define LUGAR\nuniform sampler2D tLug; uniform vec4 uLug;\n' : '') + F_PARS + '\nvec3 refletido('); }; M.uni3 = uni; return M;
}
const lumDe = h => { const c = new THREE.Color(h); return c.r * .2126 + c.g * .7152 + c.b * .0722; };

/* deslocamentos das colunas a partir da borda da pista */
const COL = [[-.65], [-.3], [-.3, 1], [0, 1], [.02, 1], [.45, 1], [.95, 1], [1.2, 1], [1.38, 1]];
export class Chao {
  constructor(cena, sombra, P, T, tema, mat, op){
    this.P = P; this.T = T; this.mat = mat; this.grupo = new THREE.Group(); cena.add(this.grupo); this.zeb = tema.era === 'antiga' ? .03 : tema.era === 'classica' ? .075 : .055;
    const n = T.N, F = T.F, L = P.L, meia = P.meia, B = P.box;
    /* freadas: onde a referência perde velocidade */
    const v = P.seco && P.seco.v, fr = this.freio = new Float32Array(n); for(let i = 0; i < n; i++){ if(!v) break; const a = Math.floor(i / F), q = mod(a + 6, P.n), w = mod(a - 1, P.n); const dv = (v[w] * v[w] - v[q] * v[q]) / (2 * 7 * P.ds); fr[i] = lim(dv / 26, 0, 1); }
    for(let q = 0; q < 8; q++){ const c = fr.slice(); for(let i = 0; i < n; i++) fr[i] = Math.max(c[i] * .5 + (c[mod(i - 1, n)] + c[mod(i + 1, n)]) * .25, c[mod(i - 2, n)] * .93); }
    this.dPit = new Float32Array(n).fill(999); if(!P.kart && B.comp > 260) for(let i = 0; i < n; i++){ const d = B.dEm(i * T.ds); if(d != null) this.dPit[i] = d; }
    const z = P.zebra; this.zE = new Float32Array(n); for(let i = 0; i < n; i++){ const a = i / F, i0 = Math.floor(a), f = a - i0; this.zE[i] = z[i0] * (1 - f) + z[(i0 + 1) % P.n] * f; }
    this.escE = this.reamostra(P.escE); this.escD = this.reamostra(P.escD);
    this.bE = this.reamostra(P.pisoE, q => q === C2D.PISO.BRITA ? 1 : 0); this.bD = this.reamostra(P.pisoD, q => q === C2D.PISO.BRITA ? 1 : 0); const pav = tema.escape || P.tipo === 'street' || P.oval;
    this.aE = this.reamostra(P.pisoE, q => q === C2D.PISO.ESC ? 1 : 0); this.aD = this.reamostra(P.pisoD, q => q === C2D.PISO.ESC ? 1 : 0);
    if(tema.escape && !P.oval && P.tipo !== 'street'){ for(const [b, a] of [[this.bE, this.aE], [this.bD, this.aD]]) for(let i = 0; i < n; i++){ a[i] = Math.max(a[i], b[i]); b[i] = 0; } }
    this.linha = this.reamostra(P.linha.e); this.kk = new Float32Array(n); for(let i = 0; i < n; i++){ let a = 0; for(let j = -3; j <= 3; j++) a += T.k[mod(i + j, n)]; this.kk[i] = a / 7; }
    const TAM = 48; this.pedacos = []; for(let i0 = 0; i0 < n; i0 += TAM) this.pedacos.push({ i0, i1: Math.min(n, i0 + TAM), feito: false });
    this.tema = tema; this.cenaS = sombra; this.terreno(op);
  }
  reamostra(a, f){ const n = this.T.N, F = this.T.F, m = this.P.n, o = new Float32Array(n), g = f || (x => x); for(let i = 0; i < n; i++){ const u = i / F, k = Math.floor(u), q = u - k; o[i] = g(a[k]) * (1 - q) + g(a[(k + 1) % m]) * q; } return o; }
  /* por dentro do grampo a faixa não passa do centro da curva (senão ela se dobra por cima de si mesma) */
  dobra(i, l){ const k = this.kk[i] * l; return k > 1e-4 ? Math.max(this.P.meia + 1.5, .985 / k) : 1e9; }
  /* até onde vai o piso plano deste lado (com a pit lane dentro) */
  borda(i, l){ const e = l > 0 ? this.escE[i] : this.escD[i], p = this.dPit[i]; return p < 900 && Math.sign(p) === l ? Math.max(e, Math.abs(p) - this.P.meia + this.P.box.larg / 2 + 3.4) : e; }
  /* a altura do chão pronto num ponto do mundo (x, y do 2D) */
  piso(x, y, porCima){ const T = this.T, q = T.perto(x, y, 70); if(!q) return T.chao(x, y); const l = Math.sign(q.d) || 1; if(T.tun.length && T.tunel(q.i)) return porCima || Math.abs(q.d) > this.P.meia + this.borda(q.i, l) + .5 + T.varanda(q.i, l) ? T.chao(x, y) : T.altura(q.i * T.ds, q.d) - .02; const f = Math.abs(q.d) - this.P.meia - Math.max(1.4, this.borda(q.i, l)), z = T.altura(q.i * T.ds, q.d) - .02; if(f <= 0) return z; const H = T.chao(x, y), t = lim(f / 11, 0, 1), u = t * t * (3 - 2 * t); return z * (1 - u) + (H - .1) * u; }
  fazer(pd){
    const { P, T } = this, n = T.N, meia = P.meia, linhas = pd.i1 - pd.i0 + 1, nc = COL.length + 7, C = nc * 2 + 1, nv = linhas * C, pos = new Float32Array(nv * 3), aT = new Float32Array(nv * 4), aU = new Float32Array(nv * 4), aV = new Float32Array(nv * 4), aP = new Float32Array(nv * 2);
    const m0 = Math.floor((pd.i0 + pd.i1) / 2) % n, cx = T.X[m0], cy = T.Y[m0], cz = T.z[m0]; let v = 0;
    for(let r = 0; r < linhas; r++){
      const ii = pd.i0 + r, i = ii % n, s = ii * T.ds, h = T.hd[i], sn = Math.sin(h), cs = Math.cos(h), ds = [], tn = T.tun.length ? T.tunel(i) : null, sob = tn && tn.f > 2.5;
      for(const l of [-1, 1]){
        const e = this.borda(i, l), dm = this.dobra(i, l), a = []; let u = 0; for(const [q, abs] of COL){ const d = abs ? meia + q : meia * -q; u = Math.max(u + .004, d); a.push([u, 0]); }
        for(const q of [.32, .64, 1]){ u = Math.max(u + .02, Math.min(dm, meia + Math.max(1.4, e * q))); a.push([u, 0]); }
        const eb = u; const va = sob ? .6 + T.varanda(i, l) : 0; for(const q of [1.6, 4.5, 9, 14.5]){ u = Math.max(u + .02, Math.min(dm, eb + (sob ? Math.min(q, va) : q))); a.push([u, sob ? 0 : q]); } ds.push(a);
      }
      const linha = []; for(let c = nc - 1; c >= 0; c--) linha.push([-ds[0][c][0], ds[0][c][1], c]); linha.push([0, 0, -1]); for(let c = 0; c < nc; c++) linha.push([ds[1][c][0], ds[1][c][1], c]);
      const zb = this.zE[i], kerb = [0, 0, 0, 0, .002, .5, .95, 1, .0];
      for(const [d, fora, c] of linha){
        const x = T.X[i] - sn * d, y = T.Y[i] + cs * d, jun = c > 8 ? T.perto2[i * 2 + (d > 0 ? 1 : 0)] : 0; let z = T.altura(s, d); if(c >= 0 && c < 9) z += this.zeb * zb * kerb[c]; if(c === 8) z -= .012; if(c > 8){ z -= .02; if(jun > 0){ const q = T.perto(x, y, Math.abs(d)); if(q){ let di = Math.abs(q.i - i); di = Math.min(di, n - di); if(di > 6 && q.dist < Math.abs(d) - .5) z -= .05 + Math.min(1.1, (Math.abs(d) - q.dist - .5) * .3); } } }
        if(fora > 0){ const H = T.chao(x, y), q = T.perto(x, y, 60), t = lim(fora / 11, 0, 1), u = t * t * (3 - 2 * t) * (1 - jun); z = z * (1 - u) + (H - .1) * u; if(fora > 12) z -= 1.3 * (1 - jun); if(q && jun < .5){ let di = Math.abs(q.i - i); di = Math.min(di, n - di); if(di > 24 && q.dist < Math.abs(d) - 1) z = Math.min(z, H) - 1.2; } }
        pos[v * 3] = x - cx; pos[v * 3 + 1] = z - cz; pos[v * 3 + 2] = -(y - cy); aT.set([s, d, this.linha[i], this.freio[i]], v * 4); aU.set([this.borda(i, 1), this.borda(i, -1), zb, zb], v * 4); aV.set([this.bE[i], this.bD[i], this.aE[i], this.aD[i]], v * 4); aP.set([this.dPit[i], 0], v * 2); v++;
      }
    }
    const idx = new Uint32Array((linhas - 1) * (C - 1) * 6); let k = 0; for(let r = 0; r < linhas - 1; r++) for(let c = 0; c < C - 1; c++){ const a = r * C + c, b = a + C; idx[k++] = a; idx[k++] = b; idx[k++] = a + 1; idx[k++] = a + 1; idx[k++] = b; idx[k++] = b + 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.BufferAttribute(aT, 4)); g.setAttribute('aU', new THREE.BufferAttribute(aU, 4)); g.setAttribute('aV', new THREE.BufferAttribute(aV, 4)); g.setAttribute('aP', new THREE.BufferAttribute(aP, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); suavizaNormais(g, C, linhas); g.computeBoundingSphere();
    const M = new THREE.Mesh(g, this.mat); M.position.set(cx, cz, -cy); M.renderOrder = 5; M.matrixAutoUpdate = false; M.updateMatrix(); this.grupo.add(M); pd.malha = M; pd.feito = true;
  }
  /* constrói os pedaços aos poucos; devolve quanto falta */
  andar(max){ let f = 0; for(const p of this.pedacos){ if(p.feito) continue; if(max-- > 0) this.fazer(p); else f++; } return f; }
  terreno(op){
    const { P, T, tema } = this, W = T.W, A = T.A, c = T.c, S = 40, rua = P.tipo === 'street', R = rnd(hashTxt(P.id) + 5), f1 = R() * 9, f2 = R() * 9; this.mata = op.mata;
    const emT = T.tun.length ? Uint8Array.from({ length: T.N }, (_, i) => T.tunel(i) ? 1 : 0) : null, fura = emT ? new Uint8Array(W * A) : null; if(emT) for(let k = 0; k < W * A; k++){ const q = T.Q[k]; if(!emT[q] || T.D[k] > 70) continue; const x = T.gx + k % W * c - T.X[q], y = T.gy + Math.floor(k / W) * c - T.Y[q], l = -x * Math.sin(T.hd[q]) + y * Math.cos(T.hd[q]) > 0 ? 1 : -1; if(T.D[k] < P.meia + this.borda(q, l) + T.varanda(q, l) + 4) fura[k] = 1; }
    /* onde outra parte da volta passa mais baixo ali do lado (o grampo de Mônaco), o nó desta malha, que é larga, fica abaixo dela: senão o
       barranco cobria o asfalto de baixo. A encosta quem faz é a faixa da própria pista */
    const baixa = new Float32Array(W * A).fill(1e9), alc = P.meia + c * 1.45, nr = Math.ceil(alc / c); for(let i = 0; i < T.N; i++){ if(emT && emT[i]) continue; const a = Math.round((T.X[i] - T.gx) / c), b = Math.round((T.Y[i] - T.gy) / c), z = T.z[i] - Math.abs(T.b[i]) * P.meia; for(let p = -nr; p <= nr; p++) for(let q = -nr; q <= nr; q++){ const u = a + p, v = b + q; if(u < 0 || v < 0 || u >= W || v >= A || Math.hypot(T.gx + u * c - T.X[i], T.gy + v * c - T.Y[i]) > alc) continue; const k = v * W + u; if(z < baixa[k]) baixa[k] = z; } }
    const alturaT = (a, b) => { const k = b * W + a, q = T.Q[k], d = T.D[k]; let h = T.H[k]; if(emT && emT[q]) return h; const x = T.gx + a * c, y = T.gy + b * c; const e = Math.max(this.borda(q, 1), this.borda(q, -1)) + P.meia; if(d < e + 3.5) h -= 2.4; else if(d < e + 6) h -= .3; for(const q of T.pontes){ const u = x - q.x, v = y - q.y, t = u * q.cb + v * q.sb; if(Math.abs(t) < 62 && Math.abs(v * q.cb - u * q.sb) < q.larg + c * 1.05) h = Math.min(h, T.z[mod(q.baixo + Math.round(t / T.ds), T.N)] - 3.2); } if(baixa[k] < T.z[q] - .8 && !T.pontes.some(p => Math.hypot(x - p.x, y - p.y) < 90)) h = Math.min(h, baixa[k] - .5); if(op.agua) h = op.agua.fundo(x, y, h); return h; };
    this.alturaT = alturaT;
    for(let b0 = 0; b0 < A - 1; b0 += S) for(let a0 = 0; a0 < W - 1; a0 += S){
      const a1 = Math.min(W - 1, a0 + S), b1 = Math.min(A - 1, b0 + S), w = a1 - a0 + 1, h = b1 - b0 + 1, nv = w * h, pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), aT = new Float32Array(nv * 4), aU = new Float32Array(nv * 4), aV = new Float32Array(nv * 4), aP = new Float32Array(nv * 2), cx = T.gx + (a0 + a1) / 2 * c, cy = T.gy + (b0 + b1) / 2 * c; let v = 0;
      for(let b = b0; b <= b1; b++) for(let a = a0; a <= a1; a++){
        const x = T.gx + a * c, y = T.gy + b * c, k = b * W + a, z = alturaT(a, b); pos[v * 3] = x - cx; pos[v * 3 + 1] = z; pos[v * 3 + 2] = -(y - cy); const l = T.H[b * W + Math.max(0, a - 1)], r = T.H[b * W + Math.min(W - 1, a + 1)], u = T.H[Math.max(0, b - 1) * W + a], d = T.H[Math.min(A - 1, b + 1) * W + a], nx = (l - r) / (2 * c), ny = (d - u) / (2 * c), q = 1 / Math.hypot(nx, 1, ny); nor[v * 3] = nx * q; nor[v * 3 + 1] = q; nor[v * 3 + 2] = ny * q;
        aT[v * 4 + 1] = 500; aU[v * 4] = aU[v * 4 + 1] = 10; aV[v * 4] = op.mata ? op.mata(x, y, T.D[k]) : 0; aV[v * 4 + 1] = op.lugar ? (op.patio ? op.patio(x, y, k) : 0) : rua ? lim((520 - T.D[k]) / 160, 0, 1) : op.patio ? op.patio(x, y, k) : 0; aP[v * 2] = 999; aP[v * 2 + 1] = 1; v++;
      }
      const lg = op.lugar, molha = lg ? (a, b, u, v) => lg.beira(T.gx + (a0 + a + u) * c, T.gy + (b0 + b + v) * c, 3) > .5 : null; let idx = new Uint32Array((w - 1) * (h - 1) * 6), ids = lg ? new Uint32Array(idx.length) : null, k = 0, ks = 0; for(let b = 0; b < h - 1; b++) for(let a = 0; a < w - 1; a++){ const p = b * w + a; if(fura){ const o = (b0 + b) * W + a0 + a; if(fura[o] || fura[o + 1] || fura[o + W] || fura[o + W + 1]) continue; } if(lg){ const m = molha(a, b, .5, .5); if(!m) for(const q of [p, p + 1, p + w, p + 1, p + w + 1, p + w]) ids[ks++] = q; else if(molha(a, b, 0, 0) && molha(a, b, 1, 0) && molha(a, b, 0, 1) && molha(a, b, 1, 1) && molha(a, b, .5, 0) && molha(a, b, 0, .5) && molha(a, b, 1, .5) && molha(a, b, .5, 1)) continue; } idx[k++] = p; idx[k++] = p + 1; idx[k++] = p + w; idx[k++] = p + 1; idx[k++] = p + w + 1; idx[k++] = p + w; } if(!k) continue; if(k < idx.length) idx = idx.slice(0, k); if(ids) ids = ids.slice(0, ks);
      const g = new THREE.BufferGeometry(); for(const [nm, ar, q] of [['position', pos, 3], ['normal', nor, 3], ['aT', aT, 4], ['aU', aU, 4], ['aV', aV, 4], ['aP', aP, 2]]) g.setAttribute(nm, new THREE.BufferAttribute(ar, q)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
      const M = new THREE.Mesh(g, this.mat); M.position.set(cx, 0, -cy); M.renderOrder = 20; M.matrixAutoUpdate = false; M.updateMatrix(); this.grupo.add(M); if(this.cenaS && !op.semSombraTerreno){ let gs = g; if(ids && ks < k){ if(!ks) continue; gs = new THREE.BufferGeometry(); gs.setAttribute('position', g.attributes.position); gs.setIndex(new THREE.BufferAttribute(ids, 1)); gs.boundingSphere = g.boundingSphere; } const s = new THREE.Mesh(gs, matSombra); s.position.copy(M.position); s.matrixAutoUpdate = false; s.updateMatrix(); this.cenaS.add(s); }
    }
    for(const t of T.tun) this.telhadoTunel(t, op);
  }
  /* o chão que passa por cima do túnel: uma tira que tapa o rasgo da pista e entra por baixo do terreno dos lados */
  telhadoTunel(t, op){
    const { P, T } = this, C = t.b - t.a, n = Math.max(2, Math.ceil(C / 4)), meia = P.meia, cols = [], pos = [], v = T.gx, i0 = mod(Math.round(t.a / T.ds), T.N), cx = T.X[i0], cy = T.Y[i0]; let nc = 0;
    for(let r = 0; r <= n; r++){ const i = mod(Math.round((t.a + C * r / n) / T.ds), T.N), h = T.hd[i], sn = Math.sin(h), cs = Math.cos(h), l = []; for(const s of [-1, 1]){ const w = meia + this.borda(i, s) + T.varanda(mod(Math.round((t.a + lim(C * r / n, 1, C - 1)) / T.ds), T.N), s) + .9, R = w + 3.6 + T.c * 1.5, a = [w * .5, w, w + 1.3, w + 3.5, w + 6.5, (w + 6.5 + R) / 2, R - .8, R].map((d, k) => [d * s, k]); s < 0 ? l.push(...a.reverse(), [0, 0]) : l.push(...a); } nc = l.length; for(const [d, k] of l){ const x = T.X[i] - sn * d, y = T.Y[i] + cs * d, g = T.chao(x, y); pos.push(x - cx, k < 3 ? Math.max(g, T.z[i] + t.alt + 1.1) : k === 7 ? g - 1.5 : g, -(y - cy)); cols.push(x, y); } }
    const nv = pos.length / 3, aT = new Float32Array(nv * 4), aU = new Float32Array(nv * 4), aV = new Float32Array(nv * 4), aP = new Float32Array(nv * 2), idx = []; for(let k = 0; k < nv; k++){ aT[k * 4 + 1] = 500; aU[k * 4] = aU[k * 4 + 1] = 10; aV[k * 4] = op.mata ? op.mata(cols[k * 2], cols[k * 2 + 1], 99) : 0; aP[k * 2] = 999; aP[k * 2 + 1] = 1; } for(let r = 0; r < n; r++) for(let c = 0; c < nc - 1; c++){ const a = r * nc + c, b = a + nc; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); for(const [nm, ar, q] of [['position', new Float32Array(pos), 3], ['aT', aT, 4], ['aU', aU, 4], ['aV', aV, 4], ['aP', aP, 2]]) g.setAttribute(nm, new THREE.BufferAttribute(ar, q)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const M = new THREE.Mesh(g, this.mat); M.position.set(cx, 0, -cy); M.renderOrder = 19; M.matrixAutoUpdate = false; M.updateMatrix(); this.grupo.add(M); if(this.cenaS){ const s = new THREE.Mesh(g, matSombra); s.position.copy(M.position); s.matrixAutoUpdate = false; s.updateMatrix(); this.cenaS.add(s); }
  }
  fim(){ this.grupo.traverse(o => o.geometry && o.geometry.dispose()); this.grupo.removeFromParent(); }
}
/* as bordas entre pedaços ficam lisas: a normal da ponta vem da vizinhança do próprio traçado */
function suavizaNormais(g, C, L){ const n = g.attributes.normal; for(let c = 0; c < C; c++) for(const [a, b] of [[0, 1], [L - 1, L - 2]]){ const i = a * C + c, j = b * C + c; n.setXYZ(i, n.getX(j), n.getY(j), n.getZ(j)); } }
