/* Corrida 3D: o que vem depois do desenho. Oclusão ambiente, feixes de luz, antisserrilhado
   temporal com aumento de resolução, borrão de movimento por velocidade, desfoque de lente,
   brilho, exposição automática, curva de filme e acabamento. */
import * as THREE from 'three';
import { G, COMUM } from './luz.js';

const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
const cam0 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const VS = 'out vec2 vu; void main(){ vu = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export class Passe {
  constructor(fs, uni, op = {}){
    this.m = new THREE.ShaderMaterial(Object.assign({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: 'precision highp float; precision highp int; precision highp sampler2DShadow; in vec2 vu;\n#define uv vu\nlayout(location = 0) out vec4 o0;\n' + fs, uniforms: uni, depthTest: false, depthWrite: false }, op));
    this.u = uni; this.c = new THREE.Scene(); const q = new THREE.Mesh(tri, this.m); q.frustumCulled = false; this.c.add(q);
  }
  rodar(r, alvo){ r.setRenderTarget(alvo || null); r.render(this.c, cam0); }
}
const alvo = (w, h, op) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), Object.assign({ type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false }, op || {}));
const T = v => ({ value: v === undefined ? null : v });

const PROF = /* glsl */`
uniform sampler2D tProf; uniform vec4 uPj; uniform vec2 uPx;
float lin(float z){ return uPj.x * uPj.y / (uPj.y - z * (uPj.y - uPj.x)); }
uniform vec2 uTan; uniform vec2 uJitN;
vec3 vista(vec2 u, float z){ return vec3(((u * 2. - 1.) - uJitN) * uTan * z, -z); }
`;

export class Pos {
  constructor(r){
    this.r = r; this.i = 0; this.hist = null; this.expo = null;
    const pj = { tProf: T(), uPj: T(new THREE.Vector4(.1, 1000)), uPx: T(new THREE.Vector2()), uTan: T(new THREE.Vector2()), uJitN: T(new THREE.Vector2()) }; this.pj = pj;
    /* oclusão ambiente (GTAO, meia resolução) */
    this.pAO = new Passe(PROF + `uniform float uQuadro, uRaio;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      float ac(float x){ x = clamp(x, -1., 1.); float r = (-.156583 * abs(x) + 1.5707963) * sqrt(1. - abs(x)); return x >= 0. ? r : 3.14159265 - r; }
      void main(){
        float d = texture(tProf, uv).r; if(d >= .99999){ o0 = vec4(1.); return; }
        float z = lin(d); vec3 p = vista(uv, z), v = normalize(-p);
        vec2 e = uPx; float zl = lin(texture(tProf, uv - vec2(e.x, 0)).r), zr = lin(texture(tProf, uv + vec2(e.x, 0)).r), zb = lin(texture(tProf, uv - vec2(0, e.y)).r), zt = lin(texture(tProf, uv + vec2(0, e.y)).r);
        vec3 dx = abs(zl - z) < abs(zr - z) ? p - vista(uv - vec2(e.x, 0), zl) : vista(uv + vec2(e.x, 0), zr) - p, dy = abs(zb - z) < abs(zt - z) ? p - vista(uv - vec2(0, e.y), zb) : vista(uv + vec2(0, e.y), zt) - p;
        vec3 n = normalize(cross(dx, dy));
        float raioT = min(uRaio * .5 / (uTan.y * z), .22), g = ign(gl_FragCoord.xy + 5.588238 * mod(uQuadro, 64.)), g2 = fract(g * 7.31 + .37 * mod(uQuadro, 8.)), soma = 0.;
        if(raioT < 2. * uPx.y){ o0 = vec4(1.); return; }
        for(int s = 0; s < 2; s++){
          float a = (float(s) + g) * 1.5707963; vec2 w = vec2(cos(a), sin(a)); vec3 dir = vec3(w, 0.), od = dir - dot(dir, v) * v, ax = normalize(cross(od, v)), np = n - ax * dot(n, ax);
          float ln = length(np), cn = clamp(dot(np, v) / max(ln, 1e-4), 0., 1.), sn = sign(dot(od, np)), nn = sn * ac(cn); float h0 = -1., h1 = -1.;
          for(int k = 0; k < 4; k++){
            float t = (float(k) + g2) / 4.; t = t * t + .012; vec2 o = w * raioT * t * vec2(uTan.y / uTan.x, 1.);
            vec3 a1 = vista(uv + o, lin(texture(tProf, uv + o).r)) - p, a0 = vista(uv - o, lin(texture(tProf, uv - o).r)) - p;
            float l1 = length(a1), l0 = length(a0); h1 = max(h1, mix(-1., dot(a1 / l1, v), clamp(1.35 - l1 / uRaio, 0., 1.))); h0 = max(h0, mix(-1., dot(a0 / l0, v), clamp(1.35 - l0 / uRaio, 0., 1.)));
          }
          float a0 = nn + clamp(-ac(h0) - nn, -1.5707963, 1.5707963), a1 = nn + clamp(ac(h1) - nn, -1.5707963, 1.5707963);
          soma += ln * .25 * ((cn + 2. * a0 * sin(nn) - cos(2. * a0 - nn)) + (cn + 2. * a1 * sin(nn) - cos(2. * a1 - nn)));
        }
        o0 = vec4(clamp(soma * .5, 0., 1.), 0., 0., 1.);
      }`, Object.assign({ uQuadro: G.uQuadro, uRaio: T(1.1) }, pj));
    this.pBorra = new Passe(PROF + `uniform sampler2D tA; uniform vec2 uDir;
      void main(){ float z = lin(texture(tProf, uv).r); vec4 s = texture(tA, uv) * .3; float w = .3;
        for(int i = 1; i <= 3; i++) for(int k = -1; k <= 1; k += 2){ vec2 q = uv + uDir * float(i * k); float p = exp(-float(i * i) * .14) * .25 * exp(-abs(lin(texture(tProf, q).r) - z) / (z * .02 + .02)); s += texture(tA, q) * p; w += p; }
        o0 = s / w; }`, Object.assign({ tA: T(), uDir: T(new THREE.Vector2()) }, pj));
    /* feixes: o sol passando entre as árvores e arquibancadas, marchando pelo mapa de sombra */
    this.pFeixe = new Passe(PROF + COMUM.replace('uVento;', 'uVento; uniform vec3 uEixo[3];').replace('uCam,', 'uCam,') + `uniform mat4 uVista; uniform float uFeixe;
      float luzEm(vec3 p){ for(int c = 1; c < 4; c++){ vec3 q = (uCasM[c] * vec4(p, 1.)).xyz; vec2 m = abs(q.xy - .5); if(max(m.x, m.y) < .497 && q.z < 1.) return texture(uCasT, vec3(vec2(c == 1 || c == 3 ? .5 : 0., c >= 2 ? .5 : 0.) + q.xy * .5, q.z)); } return 1.; }
      void main(){ float z = min(lin(texture(tProf, uv).r), 260.); vec3 a = vista(uv, z), dir = (uVista * vec4(a, 0.)).xyz; float L = length(dir); dir /= L;
        float g = ign(gl_FragCoord.xy + 5.588238 * mod(uQuadro, 64.)), s = 0., ant = 0.;
        for(int i = 0; i < 18; i++){ float t = (float(i) + g) / 18.; t = t * t * L; vec3 p = uCam + dir * t; float w = t - ant; ant = t; s += luzEm(p) * w * exp(-max(p.y - uNevoa.z, 0.) * .03); }
        float c = dot(dir, uSolDir), h = .09 + .55 * pow(max(c, 0.), 5.) + 1.2 * pow(max(c, 0.), 40.); o0 = vec4(uSolCor * s * h * uFeixe, 1.); }`,
      Object.assign({}, G, pj, { uVista: T(new THREE.Matrix4()), uFeixe: T(.0006) }));
    /* junta: oclusão só na luz ambiente, feixes, e os reflexos no molhado */
    this.pJunta = new Passe(PROF + `uniform sampler2D tCor, tVel, tAO, tFeixe; uniform float uMolhado, uQuadro, uAoF; uniform mat4 uProj;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      void main(){
        vec4 c = texture(tCor, uv), v = texture(tVel, uv); float ao = mix(1., texture(tAO, uv).r, uAoF); vec3 al = clamp(c.rgb / (max(c.r, max(c.g, c.b)) + 1e-3), 0., 1.);
        vec3 m = max(vec3(ao), ((ao * (2.04 * al - .33) - (4.79 * al - .64)) * ao + (2.76 * al + .69)) * ao); vec3 cor = c.rgb * mix(vec3(1.), m, c.a); cor *= mix(1., .55 + .45 * ao, 1. - c.a);
        if(v.z > .02){
          float d = texture(tProf, uv).r, z = lin(d); vec3 p = vista(uv, z), dx = dFdx(p), dy = dFdy(p), n = normalize(cross(dx, dy)); vec3 vi = normalize(p); vec3 r = reflect(vi, n);
          float g = ign(gl_FragCoord.xy + 5.588 * mod(uQuadro, 64.)); r = normalize(r + vec3(g - .5, fract(g * 9.7) * .9, fract(g * 5.3) - .5) * .045 * (1.2 - v.z)); float t = z * .012 + .05, ok = 0.; vec2 hu = uv;
          for(int i = 0; i < 22; i++){ vec3 q = p + r * t * (1. + g * .35); vec4 pc = uProj * vec4(q, 1.); vec2 u = pc.xy / pc.w * .5 + .5; if(u.x < 0. || u.x > 1. || u.y > 1. || u.y < 0. || pc.w < 0.) break; float zs = lin(texture(tProf, u).r); if(zs < -q.z && -q.z - zs < t * .55 + .3){ ok = 1.; hu = u; break; } t *= 1.32; }
          if(ok > 0.){ vec2 b = smoothstep(vec2(0.), vec2(.08), hu) * smoothstep(vec2(0.), vec2(.08), 1. - hu); float f = .03 + .97 * pow(1. - max(0., dot(-vi, n)), 5.); cor = mix(cor, min(texture(tCor, hu).rgb, vec3(24.)), b.x * b.y * clamp(f * 1.5 * v.z, 0., .92)); }
        }
        cor += texture(tFeixe, uv).rgb; o0 = vec4(min(max(cor, 0.), vec3(400.)), 1.); }`, Object.assign({ tCor: T(), tVel: T(), tAO: T(), tFeixe: T(), uMolhado: G.uMolhado, uQuadro: G.uQuadro, uProj: T(new THREE.Matrix4()), uAoF: T(1) }, pj));
    /* TAA com subida de resolução */
    this.pTAA = new Passe(PROF + `uniform sampler2D tCor, tVel, tHist; uniform vec2 uJit, uTamE, uTamS; uniform float uZera;
      vec3 tm(vec3 c){ return c / (1. + max(c.r, max(c.g, c.b))); } vec3 itm(vec3 c){ return c / max(1e-3, 1. - max(c.r, max(c.g, c.b))); }
      vec3 yc(vec3 c){ return vec3(dot(c, vec3(.25, .5, .25)), dot(c, vec3(.5, 0., -.5)), dot(c, vec3(-.25, .5, -.25))); } vec3 cy(vec3 c){ float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
      vec3 hist(vec2 u){ vec2 p = u * uTamS, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, t0 = (c - 1.) / uTamS, t3 = (c + 2.) / uTamS, t12 = (c + w2 / w12) / uTamS;
        vec4 r = vec4(texture(tHist, vec2(t12.x, t0.y)).rgb, 1.) * (w12.x * w0.y) + vec4(texture(tHist, vec2(t0.x, t12.y)).rgb, 1.) * (w0.x * w12.y) + vec4(texture(tHist, t12).rgb, 1.) * (w12.x * w12.y) + vec4(texture(tHist, vec2(t3.x, t12.y)).rgb, 1.) * (w3.x * w12.y) + vec4(texture(tHist, vec2(t12.x, t3.y)).rgb, 1.) * (w12.x * w3.y); return max(r.rgb / r.a, 0.); }
      void main(){
        vec2 pe = uv * uTamE, cen = floor(pe - uJit) + .5 ; ivec2 b = ivec2(clamp(floor(pe), vec2(0.), uTamE - 1.)); vec3 m1 = vec3(0.), m2 = vec3(0.), mn = vec3(1e9), mx = vec3(-1e9), soma = vec3(0.); float w = 0., zp = 1e9; ivec2 ip = b; ivec2 lim = ivec2(uTamE) - 1;
        for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){
          ivec2 q = clamp(b + ivec2(x, y), ivec2(0), lim); vec3 c = yc(tm(texelFetch(tCor, q, 0).rgb)); m1 += c; m2 += c * c; mn = min(mn, c); mx = max(mx, c); float z = texelFetch(tProf, q, 0).r; if(z < zp){ zp = z; ip = q; }
          vec2 dd = (vec2(q) + .5 - uJit) - pe; float k = exp(-2.4 * dot(dd, dd)); soma += c * k; w += k; }
        vec3 at = soma / max(w, 1e-4); m1 /= 9.; vec3 dp = sqrt(max(m2 / 9. - m1 * m1, 0.));
        vec2 vel = texelFetch(tVel, ip, 0).xy, u0 = uv - vel; bool fora = any(lessThan(u0, vec2(0.))) || any(greaterThan(u0, vec2(1.)));
        vec3 h = yc(tm(hist(u0))); float vp = length(vel * uTamS); vec3 a = max(mn, m1 - dp * mix(1.35, 1., clamp(vp * .06, 0., 1.))), z = min(mx, m1 + dp * mix(1.35, 1., clamp(vp * .06, 0., 1.)));
        vec3 hc = clamp(h, a, z); float razao = uTamE.x / uTamS.x, al = mix(.055, .16, clamp(vp * .05, 0., 1.)) * mix(1., clamp(w * 1.1, .25, 1.), step(razao, .97)); al = mix(al, .30, clamp(abs(h.x - hc.x) / max(.05, hc.x) * .35, 0., 1.)); if(fora || uZera > .5) al = 1.;
        o0 = vec4(itm(clamp(cy(mix(hc, at, al)), 0., .9985)), 1.); }`,
      Object.assign({ tCor: T(), tVel: T(), tHist: T(), uJit: T(new THREE.Vector2()), uTamE: T(new THREE.Vector2()), uTamS: T(new THREE.Vector2()), uZera: T(1) }, pj));
    /* borrão de movimento */
    this.pMov = new Passe(PROF + `uniform sampler2D tCor, tVel; uniform float uForca, uQuadro; uniform vec2 uTamS;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      void main(){ vec2 v = texture(tVel, uv).xy; vec2 vm = v; float z0 = lin(texture(tProf, uv).r);
        for(int i = 0; i < 4; i++){ vec2 o = vec2(i == 0 ? 1 : i == 1 ? -1 : 0, i == 2 ? 1 : i == 3 ? -1 : 0) * 14. / uTamS; vec2 q = texture(tVel, uv + o).xy; if(dot(q, q) > dot(vm, vm) && lin(texture(tProf, uv + o).r) < z0) vm = q; }
        v = vm * uForca; float L = length(v * uTamS); vec3 c = texture(tCor, uv).rgb; if(L < 1.2){ o0 = vec4(c, 1.); return; } v *= min(1., 64. / L); float g = ign(gl_FragCoord.xy + 3.7 * mod(uQuadro, 32.)) - .5, w = 1.; int N = L > 18. ? 13 : 7;
        for(int i = 0; i < N; i++){ float t = (float(i) + g + .5) / float(N) - .5; vec2 q = uv + v * t; vec2 vq = texture(tVel, q).xy * uForca; float zq = lin(texture(tProf, q).r), k = zq < z0 * .97 ? clamp(length(vq * uTamS) / max(1., L * abs(t) * 2.), 0., 1.) : 1.; if(zq > z0 * 1.03) k *= clamp(length(texture(tVel, uv).xy * uForca * uTamS) / L * 1.5, 0., 1.); c += min(texture(tCor, q).rgb, vec3(60.)) * k; w += k; }
        o0 = vec4(c / w, 1.); }`, Object.assign({ tCor: T(), tVel: T(), uForca: T(.55), uQuadro: G.uQuadro, uTamS: T(new THREE.Vector2()) }, pj));
    /* desfoque de lente (câmeras de TV) */
    this.pFoco = new Passe(PROF + `uniform sampler2D tCor; uniform vec4 uFoco; uniform vec2 uTamS; uniform float uQuadro; uniform int uAmos;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
      float coc(float z){ return clamp((1. - uFoco.x / z) * uFoco.y, -uFoco.z, uFoco.z); }
      void main(){ float z = lin(texture(tProf, uv).r), r0 = coc(z); vec3 c = texture(tCor, uv).rgb; float w = 1., g = ign(gl_FragCoord.xy + 5.1 * mod(uQuadro, 32.)) * 6.283, R = max(abs(r0), uFoco.z * .5);
        if(uFoco.z < .5){ o0 = vec4(c, 1.); return; }
        for(int i = 0; i < uAmos; i++){ float r = sqrt((float(i) + .5) / float(uAmos)) * R, a = float(i) * 2.39996 + g; vec2 q = uv + vec2(cos(a), sin(a)) * r / uTamS; float zq = lin(texture(tProf, q).r), rq = coc(zq), k = smoothstep(r - 1.5, r + .5, zq > z ? min(abs(rq), abs(r0) + .5) : abs(rq)); vec3 s = min(texture(tCor, q).rgb, vec3(40.)); c += s * k; w += k; }
        o0 = vec4(c / w, 1.); }`, Object.assign({ tCor: T(), uFoco: T(new THREE.Vector4(20, 10, 0, 0)), uAmos: T(26), uTamS: T(new THREE.Vector2()), uQuadro: G.uQuadro }, pj));
    /* brilho em cadeia */
    this.pDesce = new Passe(`uniform sampler2D tCor; uniform vec2 uT; uniform float uPrim;
      void main(){ vec3 s = vec3(0.); vec2 o[4] = vec2[4](vec2(-1, -1), vec2(1, -1), vec2(-1, 1), vec2(1, 1)); vec3 c = texture(tCor, uv).rgb * .125; vec3 q = vec3(0.);
        for(int i = 0; i < 4; i++){ vec3 a = texture(tCor, uv + o[i] * uT).rgb, b = texture(tCor, uv + o[i] * uT * 2.).rgb; if(uPrim > .5){ a /= 1. + dot(a, vec3(.05)); b /= 1. + dot(b, vec3(.05)); } s += a * .125 + b * .03125; q += texture(tCor, uv + vec2(o[i].x, 0.) * (i < 2 ? 2. : 0.) * uT + vec2(0., o[i].y) * (i < 2 ? 0. : 2.) * uT).rgb * .0625; } o0 = vec4(max(c + s + q, 0.), 1.); }`, { tCor: T(), uT: T(new THREE.Vector2()), uPrim: T(0) });
    this.pSobe = new Passe(`uniform sampler2D tCor, tMais; uniform vec2 uT; uniform float uP;
      void main(){ vec3 s = texture(tCor, uv).rgb * 4.; for(int x = -1; x <= 1; x++) for(int y = -1; y <= 1; y++) if(x != 0 || y != 0) s += texture(tCor, uv + vec2(x, y) * uT).rgb * (x == 0 || y == 0 ? 2. : 1.); o0 = vec4(mix(texture(tMais, uv).rgb, s / 16., uP), 1.); }`, { tCor: T(), tMais: T(), uT: T(new THREE.Vector2()), uP: T(.6) });
    /* exposição automática (1 ponto) */
    this.pLum = new Passe(`uniform sampler2D tCor, tAnt; uniform float uDt, uZera; void main(){ float s = 0., w = 0.; for(int x = 0; x < 9; x++) for(int y = 0; y < 7; y++){ vec2 u = (vec2(x, y) + .5) / vec2(9., 7.); float p = 1. - .55 * length((u - vec2(.5, .42)) * vec2(1.2, 1.5)); p = max(p, .1); s += log2(max(1e-4, dot(texture(tCor, u).rgb, vec3(.2126, .7152, .0722)))) * p; w += p; } float l = s / w, a = texture(tAnt, vec2(.5)).r; o0 = vec4(uZera > .5 ? l : a + (l - a) * (1. - exp(-uDt * (l > a ? 2.6 : 1.5))), 0., 0., 1.); }`, { tCor: T(), tAnt: T(), uDt: T(.016), uZera: T(1) });
    /* o filme */
    this.pFinal = new Passe(`uniform sampler2D tCor, tBrilho, tLum, tGota; uniform vec2 uTamS; uniform float uExp, uAuto, uTempo, uNit, uVin, uGrao, uQuadro, uSat, uCon, uLente, uGotas; uniform vec3 uTomA, uTomB; uniform vec4 uSolT; uniform vec3 uSolCor; uniform float uVis, uFade;
      float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      /* curva AgX (Troy Sobotka), aproximação polinomial, com o realce de cor de transmissão */
      /* curva de filme por canal com um pouco de mistura entre canais: cor viva sem estourar para o rosa */
      vec3 filme(vec3 c){ c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, .93) * .62; c = clamp(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0., 1.); return pow(c, vec3(1. / 2.2)); }
      vec3 agx(vec3 c){ const mat3 a = mat3(.842479062253094, .0423282422610123, .0423756549057051, .0784335999999992, .878468636469772, .0784336, .0792237451477643, .0791661274605434, .879142973793104); c = a * c; c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.); vec3 x2 = c * c, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232; }
      vec3 agxFim(vec3 c){ const mat3 a = mat3(1.19687900512017, -.0528968517574562, -.0529716355144438, -.0980208811401368, 1.15190312990417, -.0980434501171241, -.0990297440797205, -.0989611768448433, 1.15107367264116); return a * c; }
      vec3 le(vec2 u){ return texture(tCor, u).rgb; }
      void main(){
        vec2 u = uv, px = 1. / uTamS;
        if(uGotas > .01){ vec2 g = texture(tGota, uv).xy; u += g * .05 * uGotas; }
        vec2 cd = (u - .5); float r2 = dot(cd, cd); vec3 c;
        c.r = le(u + cd * r2 * .0022 * uLente).r; c.g = le(u).g; c.b = le(u - cd * r2 * .0022 * uLente).b;
        /* nitidez que não estoura as bordas */
        vec3 n = le(u + vec2(0, px.y)), s = le(u - vec2(0, px.y)), l = le(u + vec2(px.x, 0)), o = le(u - vec2(px.x, 0)); vec3 mn = min(c, min(min(n, s), min(l, o))), mx = max(c, max(max(n, s), max(l, o))); vec3 amp = sqrt(clamp(min(mn, 4. - mx) / max(mx, 1e-3), 0., 1.)) * -.125 * uNit; c = max((c + (n + s + l + o) * amp) / (1. + 4. * amp), 0.);
        vec3 b = texture(tBrilho, u).rgb; c = mix(c, b, .045) + b * .012;
        /* reflexos de lente quando o sol aparece */
        if(uSolT.w > 0.){ vec2 sp = uSolT.xy; float asp = uTamS.x / uTamS.y; vec3 f = vec3(0.); vec2 d = u - sp, e = .5 - sp; for(int i = 0; i < 5; i++){ float k = float(i); vec2 q = sp + e * (1.15 + k * .42) - u; q.x *= asp; float R = .016 + .018 * fract(k * .618 + .3); f += smoothstep(R, R * .82, length(q)) * vec3(.5 + .5 * cos(k * 2.1), .55, .5 + .5 * sin(k * 1.7 + 1.)) * .012; } vec2 da = d * vec2(asp, 1.); f += vec3(1., .85, .7) * (.0035 / (dot(da, da) + .012)) * .32; f += vec3(.6, .75, 1.) * exp(-abs(d.y) * 190.) * exp(-abs(d.x) * 2.6) * .05; c += f * uSolCor * .1 * uSolT.w * uLente; }
        float lum = texture(tLum, vec2(.5)).r, ex = uExp * mix(1., clamp(.18 / exp2(lum), .45, 2.6) , uAuto); c *= ex;
        c *= 1. - uVin * smoothstep(.08, .62, r2 * 1.35);
        { float vv = smoothstep(.55, .88, (c.r - max(c.g, c.b)) / max(c.r, .001)) * smoothstep(.18, .9, c.r); vec3 cv = c * .74; cv.gb *= .86; c = mix(c, cv, vv); } /* vermelho forte ao sol continua vermelho, sem virar salmão */
        c = filme(c); { float vm = smoothstep(.40, .68, (c.r - max(c.g, c.b)) / max(c.r, .001)); c.b = mix(c.b, min(c.b, c.g * 1.10 + .004), vm * .85); } /* o reflexo do céu não deixa o vermelho virar rosa */ float y = dot(c, vec3(.2126, .7152, .0722)); c = pow(max(c, 0.), vec3(uCon)); c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, uSat); c *= mix(uTomA, uTomB, smoothstep(.12, .75, y));
        c = clamp(c, 0., 1.); float g = h12(gl_FragCoord.xy + fract(uQuadro * .618) * 517.) + h12(gl_FragCoord.xy * 1.31 + fract(uQuadro * .381) * 331.) - 1.; c += g * (uGrao * (1. - .6 * y) + .5 / 255.); o0 = vec4(c * uFade, 1.); }`,
      { tCor: T(), tBrilho: T(), tLum: T(), tGota: T(), uTamS: T(new THREE.Vector2()), uExp: T(1.55), uAuto: T(.55), uTempo: G.uTempo, uQuadro: G.uQuadro, uNit: T(.8), uVin: T(.32), uGrao: T(.012), uSat: T(1.06), uCon: T(1.0), uLente: T(1), uGotas: T(0), uTomA: T(new THREE.Color(.985, 1, 1.03)), uTomB: T(new THREE.Color(1.02, 1.0, .975)), uSolT: T(new THREE.Vector4()), uSolCor: G.uSolCor, uVis: T(1), uFade: T(1) });
    this.pCopia = new Passe('uniform sampler2D tCor; void main(){ o0 = texture(tCor, uv); }', { tCor: T() });
    this.exp = [0, 1].map(() => alvo(1, 1)); this.uSolT = this.pFinal.u.uSolT.value;
  }
  /* we,he: resolução do desenho; ws,hs: a da tela */
  tamanho(we, he, ws, hs, q){
    const some = a => a && (a.dispose ? a.dispose() : a.forEach && a.forEach(x => x && x.dispose())); [this.hist, this.ao, this.fx, this.junto, this.mov, this.foc, this.br, this.sb].forEach(some);
    this.we = we; this.he = he; this.ws = ws; this.hs = hs; this.q = q;
    this.hist = [alvo(ws, hs), alvo(ws, hs)]; this.junto = alvo(we, he); this.ao = [alvo(we / 2, he / 2, { type: THREE.UnsignedByteType }), alvo(we / 2, he / 2, { type: THREE.UnsignedByteType })]; this.fx = [alvo(we / 4, he / 4), alvo(we / 4, he / 4)];
    this.mov = alvo(ws, hs); this.foc = alvo(ws, hs); this.br = []; this.sb = []; for(let i = 0, w = ws / 2, h = hs / 2; i < 6 && h > 8; i++, w /= 2, h /= 2){ this.br.push(alvo(w, h)); this.sb.push(alvo(w, h)); } this.zera = true;
  }
  /* rt: o desenho {cor, vel, prof}; cam; o: { jit, dt, movimento, foco:[dist, força, max], feixe } */
  rodar(rt, cam, o){
    const r = this.r, q = this.q, pj = this.pj, U = (p, x) => { for(const k in x) p.u[k].value = x[k]; };
    pj.tProf.value = rt.depthTexture; pj.uPj.value.set(cam.near, cam.far, 0, 0); pj.uPx.value.set(1 / this.we, 1 / this.he); const ty = Math.tan(cam.fov * Math.PI / 360); pj.uTan.value.set(ty * cam.aspect, ty); pj.uJitN.value.set(o.jit.x * 2 / this.we, o.jit.y * 2 / this.he);
    const cor = rt.textures[0], vel = rt.textures[1];
    if(q.ao){ this.pAO.rodar(r, this.ao[0]); U(this.pBorra, { tA: this.ao[0].texture }); this.pBorra.u.uDir.value.set(2 / this.we, 0); this.pBorra.rodar(r, this.ao[1]); this.pBorra.u.tA.value = this.ao[1].texture; this.pBorra.u.uDir.value.set(0, 2 / this.he); this.pBorra.rodar(r, this.ao[0]); }
    if(q.feixe && o.feixe > 0){ this.pFeixe.u.uVista.value.copy(cam.matrixWorld).setPosition(0, 0, 0); this.pFeixe.u.uFeixe.value = o.feixe; this.pFeixe.rodar(r, this.fx[0]); U(this.pBorra, { tA: this.fx[0].texture }); this.pBorra.u.uDir.value.set(4 / this.we, 0); this.pBorra.rodar(r, this.fx[1]); this.pBorra.u.tA.value = this.fx[1].texture; this.pBorra.u.uDir.value.set(0, 4 / this.he); this.pBorra.rodar(r, this.fx[0]); }
    else { r.setRenderTarget(this.fx[0]); r.setClearColor(0, 0); r.clear(true, false, false); }
    U(this.pJunta, { tCor: cor, tVel: vel, tAO: this.ao[0].texture, tFeixe: this.fx[0].texture, uAoF: q.ao ? 1 : 0 }); this.pJunta.u.uProj.value.copy(cam.projectionMatrix); this.pJunta.rodar(r, this.junto);
    const a = this.hist[this.i & 1], b = this.hist[(this.i + 1) & 1]; this.i++;
    U(this.pTAA, { tCor: this.junto.texture, tVel: vel, tHist: a.texture, uZera: this.zera || o.corte ? 1 : 0 }); this.pTAA.u.uJit.value.copy(o.jit); this.pTAA.u.uTamE.value.set(this.we, this.he); this.pTAA.u.uTamS.value.set(this.ws, this.hs); this.pTAA.rodar(r, b);
    let t = b.texture;
    if(o.foco && o.foco[2] > .5){ U(this.pFoco, { tCor: t }); this.pFoco.u.uFoco.value.set(...o.foco, 0); this.pFoco.u.uAmos.value = q.cadaCubo > 1 ? 16 : 26; this.pFoco.u.uTamS.value.set(this.ws, this.hs); this.pFoco.rodar(r, this.foc); t = this.foc.texture; }
    if(o.movimento > .01){ U(this.pMov, { tCor: t, tVel: vel, uForca: o.movimento }); this.pMov.u.uTamS.value.set(this.ws, this.hs); this.pMov.rodar(r, this.mov); t = this.mov.texture; }
    let s = t, w = this.ws, h = this.hs; const n = this.br.length;
    for(let i = 0; i < n; i++){ U(this.pDesce, { tCor: s, uPrim: i ? 0 : 1 }); this.pDesce.u.uT.value.set(1 / w, 1 / h); this.pDesce.rodar(r, this.br[i]); s = this.br[i].texture; w = this.br[i].width; h = this.br[i].height; }
    for(let i = n - 2; i >= 0; i--){ U(this.pSobe, { tCor: i === n - 2 ? this.br[n - 1].texture : this.sb[i + 1].texture, tMais: this.br[i].texture, uP: .62 }); this.pSobe.u.uT.value.set(1 / this.br[i + 1].width, 1 / this.br[i + 1].height); this.pSobe.rodar(r, this.sb[i]); }
    const e0 = this.exp[this.i & 1], e1 = this.exp[(this.i + 1) & 1]; U(this.pLum, { tCor: this.br[Math.min(3, n - 1)].texture, tAnt: e0.texture, uDt: o.dt, uZera: this.zera || o.corte ? 1 : 0 }); this.pLum.rodar(r, e1);
    U(this.pFinal, { tCor: t, tBrilho: this.sb[0].texture, tLum: e1.texture }); this.pFinal.u.uTamS.value.set(this.ws, this.hs); this.pFinal.rodar(r, null); this.zera = false;
  }
}
