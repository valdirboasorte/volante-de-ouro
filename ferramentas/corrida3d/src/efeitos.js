/* Corrida 3D: o que se mexe em volta dos carros. Fumaça, poeira, água levantada, faíscas, marcas de
   pneu, chuva, destroços e a linha de trajetória pintada no chão. */
import * as THREE from 'three';
import { G, COMUM, material } from './luz.js';
import { matSombra } from './sombra.js';
import { Solta } from './carros/soltas.js';

const PRE = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor };
const CAB = 'precision highp float; precision highp int;', FCAB = CAB + ' precision highp sampler2DShadow; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;\n';

/* ── nuvens e faíscas ── */
const MAXP = 900;
export class Nuvens {
  constructor(cena){
    this.n = 0; this.p = new Float32Array(MAXP * 16); /* x y z vx vy vz t d r cresce cr cg cb a tipo chao */
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const at = (n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAXP * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.aP = at('iP'); this.aC = at('iC'); this.aV = at('iV'); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.m = new THREE.RawShaderMaterial(Object.assign({ glslVersion: THREE.GLSL3, uniforms: Object.assign({}, G), side: THREE.DoubleSide,
      vertexShader: CAB + `in vec3 position; in vec4 iP, iC, iV; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam; out vec2 vU; out vec4 vC, vV; out vec3 vM; flat out float vF; out vec3 vN;
        void main(){ vU = position.xy; vC = iC; vV = iV; vF = iV.w; vN = vec3(0.); vec3 f = normalize(uCam - iP.xyz), d = normalize(cross(vec3(0., 1., 0.), f)), u = cross(f, d), p;
          if(iV.w > 1.5 && iV.w < 2.5){ vec3 v = iV.xyz; float L = length(v); vec3 a = v / max(L, .001), b = normalize(cross(a, f)); p = iP.xyz + a * position.y * min(L * .012, .55) + b * position.x * iP.w; }
          else { float a = iV.w > .5 && iV.w < 1.5 ? (fract(iV.x) - .5) * 1.1 : fract(iV.x) * 6.283, c = cos(a), s = sin(a); p = iP.xyz + (d * (position.x * c - position.y * s) + u * (position.x * s + position.y * c)) * iP.w; vU = position.xy; vN = d * (position.x * c - position.y * s) + u * (position.x * s + position.y * c); }
          vM = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: FCAB + 'in vec2 vU; in vec4 vC, vV; in vec3 vM; flat in float vF; in vec3 vN;\n' + COMUM + `
        void main(){ o1 = vec4(0.); float r = length(vU); if(r > 1.) discard;
          /* a chama tem luz própria: do amarelo no miolo ao vermelho escuro na ponta, com o ruído subindo */
          if(vF > .5 && vF < 1.5){ float u = vV.y; vec2 q = vU * vec2(1.7, 1.05) + vec2(vV.x * 37., vV.x * 91. - u * 2.); float n = fbm(q) * .62 + fbm(q * 2.6 + 9.) * .38, h = smoothstep(1., .16, r * .92 + (n - .5) * 1.55 + u * .32) * smoothstep(-.05, .22, vM.y - vV.z); if(h * vC.a < .004) discard;
            float T = clamp(h * 1.2 - u * .6, 0., 1.); vec3 c = mix(vec3(.30, .022, .002), vec3(1., .22, .018), smoothstep(.04, .42, T)); c = mix(c, vec3(1.15, .60, .16), smoothstep(.48, 1., T)); float a = h * vC.a; o0 = vec4(c * vC.rgb * a * mix(.30, 1., T * T), a * mix(.80, .62, T)); return; }
          if(vF > 1.5 && vF < 2.5){ float k = pow(1. - abs(vU.x), 1.5) * (1. - vU.y * vU.y); o0 = vec4(vC.rgb * vC.a * k, 0.); return; }
          float n = fbm(vU * 1.35 + vV.xy * 37.) * .65 + fbm(vU * 3.6 - vV.yx * 21.) * .35, a = smoothstep(1., .15, r + (n - .5) * 1.15) * vC.a * smoothstep(.0, .28, vM.y - vV.z); if(a < .004) discard;
          vec3 V = normalize(uCam - vM), h = normalize(vec3(vU * .8, 0.) + vec3(0., .35, .65)); vec3 E = irrSH(normalize(V + vec3(0., .6, 0.))); float fr = pow(max(0., dot(-V, uSolDir)), 5.); float so = sombraSol(vM, V, 3.);
          /* a fumaça do fogo: rolos com volume, sol de um lado só e o clarão da chama por baixo */
          if(vF > 2.5){ vec3 N = normalize(vN + V * sqrt(max(.02, 1. - r * r)) + (vec3(n, fbm(vU * 2.2 + vV.y * 50.), n * .5 + .25) - .5) * 1.5); vec3 k = vC.rgb / 3.14159 * (irrSH(N) * .9 + uSolCor * so * (.06 + 1.15 * max(0., dot(N, uSolDir)))) * (.55 + .9 * n); if(uFonte.w > 0.){ vec3 l = uFonte.xyz - vM; k += vC.rgb * uFonteCor * (uFonte.w * uFonte.w * (.35 + max(0., -N.y)) * 2.2 / (dot(l, l) + 1.)); } k = porNevoa(k, vM); a = smoothstep(1., .42, r + (n - .5) * 1.7) * vC.a; o0 = vec4(k * a, a); return; }
          vec3 c = vC.rgb / 3.14159 * (E * 1.05 + uSolCor * so * (.42 + .28 * (n - .5) + fr * 1.8)); for(int i = 0; i < uLampN; i++){ vec3 l = uLamp[i].xyz - vM; float d2 = dot(l, l), q = d2 / (uLamp[i].w * uLamp[i].w); if(q < 1.) c += vC.rgb / 3.14159 * uLampCor * (1. - q) * (1. - q) * 190. / (d2 + 30.) * .6; }
          c = porNevoa(c, vM); o0 = vec4(c * a, a); }` }, PRE)); this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 70; cena.add(this.o);
  }
  /* tipo 0 nuvem, 1 chama, 2 faísca, 3 água (nuvem que pesa e cai), 4 fumaça de incêndio. O sorteio que dá a forma vai junto do tipo */
  solta(x, y, z, vx, vy, vz, d, r, cresce, cor, a, tipo = 0, chao = -1e4){ let i = this.n; if(i >= MAXP){ i = Math.floor(Math.random() * MAXP); } else this.n++; this.p.set([x, y, z, vx, vy, vz, 0, d, r, cresce, cor[0], cor[1], cor[2], a, tipo === 2 ? 2 : tipo === 1 ? 1 + Math.random() * .45 : tipo === 3 ? -.01 - Math.random() * .97 : tipo === 4 ? 3 + Math.random() * .98 : Math.random() * .98, chao], i * 16); }
  limpa(){ this.n = 0; this.g.instanceCount = 0; }
  andar(dt, cam){
    const p = this.p; let n = this.n; const v = G.uVento.value;
    for(let i = n - 1; i >= 0; i--){ const o = i * 16; p[o + 6] += dt; if(p[o + 6] > p[o + 7]){ n--; if(i !== n) p.copyWithin(o, n * 16, n * 16 + 16); continue; } const f = p[o + 14] >= 1.5 && p[o + 14] < 3; if(p[o + 14] >= 3){ const k = Math.exp(-dt * .9); p[o + 3] = p[o + 3] * k + v.x * 1.9 * (1 - k); p[o + 5] = p[o + 5] * k + v.z * 1.9 * (1 - k); p[o + 4] = p[o + 4] * k + 3.1 * (1 - k); } else if(f){ p[o + 4] -= 9.8 * dt; } else if(p[o + 14] < 0){ const k = Math.exp(-dt * 1.5); p[o + 3] *= k; p[o + 5] *= k; p[o + 4] -= 7.5 * dt; if(p[o + 1] < p[o + 15] - .1) p[o + 6] = p[o + 7]; } else if(p[o + 14] >= 1){ const k = Math.exp(-dt * 1.9); p[o + 3] = p[o + 3] * k + v.x * .5 * (1 - k); p[o + 5] = p[o + 5] * k + v.z * .5 * (1 - k); p[o + 4] = p[o + 4] * k + 6.5 * dt; } else { const k = Math.exp(-dt * 2.2); p[o + 3] = p[o + 3] * k + v.x * .9 * (1 - k); p[o + 4] = p[o + 4] * Math.exp(-dt * 1.4) + .25 * dt; p[o + 5] = p[o + 5] * k + v.z * .9 * (1 - k); } p[o] += p[o + 3] * dt; p[o + 1] += p[o + 4] * dt; p[o + 2] += p[o + 5] * dt; if(f && p[o + 1] < p[o + 15] + .01){ p[o + 1] = p[o + 15] + .01; p[o + 4] = Math.abs(p[o + 4]) * .4; } }
    this.n = n; const P = this.aP.array, C = this.aC.array, V = this.aV.array; const ord = this.ord || (this.ord = []); ord.length = n; for(let i = 0; i < n; i++){ const o = i * 16, dx = p[o] - cam.x, dy = p[o + 1] - cam.y, dz = p[o + 2] - cam.z; ord[i] = [dx * dx + dy * dy + dz * dz, o]; } ord.sort((a, b) => b[0] - a[0]);
    let m = 0; for(let i = 0; i < n; i++){ const o = ord[i][1], u = p[o + 6] / p[o + 7], f = p[o + 14] >= 1.5 && p[o + 14] < 3, q = m * 4, R = f ? p[o + 8] : p[o + 8] * (1 + p[o + 9] * (1 - (1 - u) * (1 - u))); const perto = f ? 1 : Math.min(1, Math.max(0, (Math.sqrt(ord[i][0]) - R * .55) / (R * .9 + .4))); if(perto <= .01) continue; P[q] = p[o]; P[q + 1] = p[o + 1] + (f ? 0 : R * .30); P[q + 2] = p[o + 2]; P[q + 3] = R; C[q] = p[o + 10]; C[q + 1] = p[o + 11]; C[q + 2] = p[o + 12]; C[q + 3] = p[o + 13] * (f ? 1 - u * u : p[o + 14] >= 1 && p[o + 14] < 3 ? Math.min(1, u * 14) * Math.pow(1 - u, .7) : Math.min(1, u * 9) * Math.pow(1 - u, 1.35)) * perto; if(f){ V[q] = p[o + 3]; V[q + 1] = p[o + 4]; V[q + 2] = p[o + 5]; V[q + 3] = 2; } else { const s = Math.abs(p[o + 14]), g = p[o + 14] >= 1 && p[o + 14] < 3, h = p[o + 14] >= 3; V[q] = s; V[q + 1] = g ? u : s * 7.13 % 1; V[q + 2] = p[o + 15]; V[q + 3] = h ? 3 : g ? 1 : 0; } m++; }
    this.g.instanceCount = m; for(const a of [this.aP, this.aC, this.aV]){ a.clearUpdateRanges(); a.addUpdateRange(0, m * 4); a.needsUpdate = true; } this.o.visible = m > 0;
  }
  fim(){ this.o.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}

/* ── marcas de borracha ── */
const MAXM = 2600;
export class Marcas {
  constructor(cena){
    this.i = 0; this.n = 0; const g = this.g = new THREE.BufferGeometry(); this.pos = new THREE.BufferAttribute(new Float32Array(MAXM * 12), 3); this.a = new THREE.BufferAttribute(new Float32Array(MAXM * 8), 2); this.pos.setUsage(THREE.DynamicDrawUsage); this.a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.pos); g.setAttribute('aA', this.a); const ix = new Uint16Array(MAXM * 6); for(let i = 0; i < MAXM; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.setDrawRange(0, 0); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: CAB + 'in vec3 position; in vec2 aA; uniform mat4 viewMatrix, projectionMatrix; out vec2 vA; void main(){ vA = aA; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', fragmentShader: FCAB + 'in vec2 vA; void main(){ float b = 1. - pow(abs(vA.y), 4.); o0 = vec4(vec3(1. - vA.x * .62 * b), 1.); o1 = vec4(1.); }' });
    this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 40; cena.add(this.o); this.ult = new Map();
  }
  /* cada roda guarda o último ponto; p: [x, y, z] do chão, l: vetor de lado (x, z) já com meia largura */
  roda(k, x, y, z, lx, lz, f){
    const u = this.ult.get(k); if(!(f > .04)){ if(u) u.f = 0; return; } if(!u){ this.ult.set(k, { x, y, z, lx, lz, f }); return; } const d = Math.hypot(x - u.x, z - u.z); if(d > 6 || !u.f){ Object.assign(u, { x, y, z, lx, lz, f }); return; } if(d < .28) return;
    const i = this.i * 12, j = this.i * 8, P = this.pos.array, A = this.a.array; P.set([u.x - u.lx, u.y, u.z - u.lz, u.x + u.lx, u.y, u.z + u.lz, x + lx, y, z + lz, x - lx, y, z - lz], i); A.set([u.f, -1, u.f, 1, f, 1, f, -1], j); this.i = (this.i + 1) % MAXM; this.n = Math.min(MAXM, this.n + 1); this.sujo = true; Object.assign(u, { x, y, z, lx, lz, f });
  }
  andar(){ if(!this.sujo) return; this.sujo = false; this.pos.needsUpdate = true; this.a.needsUpdate = true; this.g.setDrawRange(0, this.n * 6); }
  fim(){ this.o.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}

/* ── a chuva caindo em volta da câmera ── */
export class Chuva {
  constructor(cena, n = 5200){
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(n * 4); for(let i = 0; i < s.length; i++) s[i] = Math.random(); g.setAttribute('iS', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); this.g = g; this.n = n;
    this.u = { uVelC: { value: new THREE.Vector3() }, uForcaC: { value: 0 }, uDesl: { value: new THREE.Vector3() }, uLarg: { value: 1 } };
    this.m = new THREE.RawShaderMaterial(Object.assign({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: Object.assign({}, G, this.u), vertexShader: CAB + `in vec3 position; in vec4 iS; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uCam, uVelC, uDesl; uniform float uLarg; out float vA; out vec2 vU; out vec3 vM;
      void main(){ vec3 B = vec3(34., 17., 34.), p = mod(iS.xyz * B + uDesl - uCam, B) - B * .5 + uCam; vec3 q = vec3(1.6, -9.5 - iS.w * 2., .8) - uVelC; float L = length(q); vec3 a = q / L, f = normalize(uCam - p), b = normalize(cross(a, f)); float e = min(L * .014, .9) * mix(.35, 1., uLarg); float d = length(p - uCam); p += a * (position.y - .5) * e + b * position.x * (.0035 + d * .00055) * uLarg; vA = smoothstep(1.2 + 6. * (1. - uLarg), 4. + 9. * (1. - uLarg), d) * (1. - smoothstep(11., 17., d)) * (.35 + .65 * iS.w) * min(1., 5. / L + .35); vU = position.xy; vM = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: FCAB + 'in float vA; in vec2 vU; in vec3 vM; uniform float uForcaC;\n' + COMUM + 'void main(){ o1 = vec4(0.); float a = vA * uForcaC * (1. - vU.x * vU.x) * smoothstep(0., .25, vU.y) * smoothstep(1., .6, vU.y) * .42; vec3 c = irrSH(vec3(0., 1., 0.)) * .36 + corNevoa(normalize(vM - uCam)) * .55; for(int i = 0; i < uLampN; i++){ vec3 l = uLamp[i].xyz - vM; float d2 = dot(l, l); c += uLampCor * 60. / (d2 + 40.) * .25; } o0 = vec4(c * a, a); }' }, PRE)); this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 90; this.o.visible = false; cena.add(this.o);
  }
  andar(dt, vel, forca, fov = 60){ this.u.uLarg.value = Math.min(1, Math.max(.1, Math.tan(fov * .00873) / .577)); this.o.visible = forca > .03; if(!this.o.visible) return; this.u.uForcaC.value = Math.min(1, forca * 1.2); this.g.instanceCount = Math.round(this.n * Math.min(1, .25 + forca)); this.u.uVelC.value.lerp(vel, .2); const d = this.u.uDesl.value; d.x = (d.x + 1.6 * dt) % 3400; d.y = (d.y - 10.5 * dt) % 1700; d.z = (d.z + .8 * dt) % 3400; }
  fim(){ this.o.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}

/* ── a linha de trajetória: setas no asfalto, verde acelera, amarela alivia, vermelha freia ── */
const SEG = 110;
export class Linha {
  constructor(cena){
    const g = this.g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(new Float32Array(SEG * 6), 3); this.c = new THREE.BufferAttribute(new Float32Array(SEG * 8), 4); this.u = new THREE.BufferAttribute(new Float32Array(SEG * 4), 2); for(const a of [this.p, this.c, this.u]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.p); g.setAttribute('aC', this.c); g.setAttribute('aU', this.u); const ix = []; for(let i = 0; i < SEG - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.m = new THREE.RawShaderMaterial(Object.assign({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, uniforms: Object.assign({}, G), polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -12, vertexShader: CAB + 'in vec3 position; in vec4 aC; in vec2 aU; uniform mat4 viewMatrix, projectionMatrix; out vec4 vC; out vec2 vU; void main(){ vC = aC; vU = aU; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: FCAB + 'in vec4 vC; in vec2 vU;\n' + COMUM + 'void main(){ o1 = vec4(0.); float v = vU.y / 3.1 - (1. - abs(vU.x)) * .30, f = fract(v), w = clamp(fwidth(v) * 1.2, .02, .5); float k = smoothstep(0., w, f) * smoothstep(.52, .52 - w, f); k = mix(k, .52, smoothstep(.25, .5, w)); float b = smoothstep(1., .86, abs(vU.x)); float a = k * b * vC.a; vec3 L = irrSH(vec3(0., 1., 0.)) + uSolCor * max(uSolDir.y, .2) * .55 + uLampCor * uNoite * 1.6; o0 = vec4(vC.rgb * L * .42 * a, a * .82); }' }, PRE)); this.o = new THREE.Mesh(g, this.m); this.o.frustumCulled = false; this.o.renderOrder = 41; this.o.visible = false; cena.add(this.o);
  }
  /* T: terreno; S: sessão; c: carro */
  andar(T, S, c, x0, y0){
    if(!C2D.Assist || !c || c.estado === 'fora' || c.box){ this.o.visible = false; return; } const P = T.P, n = P.n, alc = Math.min(SEG - 1, n - 2, Math.round(Math.max(110, (c.v || 0) * 4.2) / P.ds)), cor = C2D.Assist.cores(S, c, alc + 1), L = P.linha, C = [[.10, .82, .30], [1, .72, .05], [1, .10, .05]], pp = this.p.array, pc = this.c.array, pu = this.u.array; let m = 0; const w = .46;
    for(let q = 0; q <= alc; q++){ const i = (c.i + q) % n, a = (i + n - 1) % n, b = (i + 1) % n, tx = L.x[b] - L.x[a], ty = L.y[b] - L.y[a], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl, x = L.x[i], y = L.y[i], e = L.e[i], s = i * P.ds, d0 = Math.hypot(x - x0, y - y0), al = Math.min(1, Math.max(0, (d0 - 5) / 9)) * Math.min(1, (alc - q) / 10); let k = C[cor[Math.min(cor.length - 1, q)] || 0]; for(const l of [1, -1]){ const o = m * 3, h = T.altura(s, e + l * w) + .022; pp[o] = x + nx * w * l; pp[o + 1] = h; pp[o + 2] = -(y + ny * w * l); pc.set([k[0], k[1], k[2], al * .85], m * 4); pu[m * 2] = l; pu[m * 2 + 1] = i * P.ds; m++; } }
    this.g.setDrawRange(0, Math.max(0, (m / 2 - 1) * 6)); this.p.needsUpdate = this.c.needsUpdate = this.u.needsUpdate = true; this.o.visible = true;
  }
  fim(){ this.o.removeFromParent(); this.g.dispose(); this.m.dispose(); }
}

/* um caco de carbono: chapa fina de cinco pontas, num cubo de lado 1 */
function caco(){ const c = [[-.5, -.22], [-.06, -.5], [.5, -.30], [.24, .5], [-.34, .30]], v = [], n = c.length, t = (a, b, d) => v.push(...a, ...b, ...d); for(let i = 1; i + 1 < n; i++){ const A = c[0], B = c[i], C = c[i + 1]; t([A[0], .5, A[1]], [C[0], .5, C[1]], [B[0], .5, B[1]]); t([A[0], -.5, A[1]], [B[0], -.5, B[1]], [C[0], -.5, C[1]]); } for(let i = 0; i < n; i++){ const A = c[i], B = c[(i + 1) % n], p = [A[0], -.5, A[1]], q = [B[0], -.5, B[1]], r = [B[0], .5, B[1]], s = [A[0], .5, A[1]]; t(p, r, q); t(p, s, r); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals(); return g; }
/* ── destroços: asas, painéis, lascas e rodas soltas ── */
export class Destrocos {
  constructor(cena, cenaS){
    this.cena = cena; this.cenaS = cenaS; this.soltas = new Map(); const cx = caco(), ro = new THREE.CylinderGeometry(.5, .5, 1, 22); ro.rotateX(Math.PI / 2); const mat = this.mat = material({ color: 0xffffff, roughness: .55, metalness: .05 }, { chave: 'detrito' }); this.cx = new THREE.InstancedMesh(cx, mat, 110); this.ro = new THREE.InstancedMesh(ro, mat, 24); this.sx = new THREE.InstancedMesh(cx, matSombra, 110); this.sr = new THREE.InstancedMesh(ro, matSombra, 24);
    for(const m of [this.cx, this.ro]){ m.setColorAt(0, new THREE.Color()); cena.add(m); } for(const m of [this.sx, this.sr]) cenaS.add(m); for(const m of this.l = [this.cx, this.ro, this.sx, this.sr]){ m.frustumCulled = false; m.count = 0; } this.M = new THREE.Matrix4(); this.E = new THREE.Euler(); this.Q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.k = new THREE.Color();
  }
  /* dono(id): o carro 3D de onde a peça saiu, ou nada */
  andar(lista, piso, dono){
    const L = this.soltas; if(L.size) for(const [p, s] of L) if(!lista || lista.indexOf(p) < 0){ if(s) s.fim(); L.delete(p); }
    let a = 0, b = 0; if(lista) for(const p of lista){ if(p.grande && p.parte && dono){ let s = L.get(p); if(s === undefined && L.size < 26){ const k = dono(p.dono); if(k){ s = new Solta(this.cena, this.cenaS, k, p); if(!s.ok){ s.fim(); s = null; } L.set(p, s); } } if(s){ s.andar(piso); continue; } } const f = !p.grande && p.t > 26 ? Math.max(0, 1 - (p.t - 26) / 6) : 1; if(f <= 0) continue; const y = piso(p.x, p.y); const roda = p.tipo === 'roda', H = roda ? 0 : p.tipo === 'asa' ? .05 : p.tipo === 'lasca' ? .02 : .06; if(roda){ if(b >= 24) continue; const mov = Math.hypot(p.vx, p.vy) > 1.2 || p.z > .05; this.v.set(p.x, y + p.z + (mov ? p.L / 2 : p.W / 2), -p.y); this.E.set(mov ? 0 : Math.PI / 2, mov ? Math.atan2(p.vy, p.vx) : p.a, 0, 'YXZ'); this.s.set(p.L, p.L, p.W); } else { if(a >= 110) continue; const ar = p.z > .02 ? p.t * p.w * .6 : 0; this.v.set(p.x, y + p.z + H / 2 + .01, -p.y); this.E.set(ar, p.a, ar * .7 + (p.sem - .5) * .1, 'YXZ'); this.s.set((p.ao === 'y' ? p.W : p.L) * f, H, (p.ao === 'y' ? p.L : p.W) * f); }
      this.Q.setFromEuler(this.E); this.M.compose(this.v, this.Q, this.s); if(roda){ this.ro.setMatrixAt(b, this.M); this.sr.setMatrixAt(b, this.M); this.ro.setColorAt(b, this.k.set('#17181a')); b++; } else { this.cx.setMatrixAt(a, this.M); this.sx.setMatrixAt(a, this.M); this.cx.setColorAt(a, this.k.set(p.tipo === 'asa' ? '#1b1d20' : p.cor || '#888')); a++; } }
    this.cx.count = this.sx.count = a; this.ro.count = this.sr.count = b; if(a || b || this.tinha) for(const m of this.l){ m.instanceMatrix.needsUpdate = true; if(m.instanceColor) m.instanceColor.needsUpdate = true; } this.tinha = a + b > 0;
  }
  fim(){ for(const s of this.soltas.values()) if(s) s.fim(); this.soltas.clear(); this.l.forEach(m => { m.removeFromParent(); m.dispose(); }); this.cx.geometry.dispose(); this.ro.geometry.dispose(); this.mat.dispose(); }
}
