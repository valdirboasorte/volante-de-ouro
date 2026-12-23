/* Corrida 3D: o céu fotografado. Uma imagem com o detalhe e uma base suave em ponto flutuante
   (juntas dão o céu em alta faixa sem listras), o sol por cima, e dele saem a luz difusa e o reflexo. */
import * as THREE from 'three';
import { G, harmonicos } from './luz.js';
import { CEUS } from './ceus-dados.js';

const LER = /* glsl */`
uniform sampler2D tCeu, tBase; uniform vec4 uCeu; uniform vec2 uBase; uniform vec3 uCeuTinta;
vec4 cub(float v){ vec4 n = vec4(1., 2., 3., 4.) - v, s = n * n * n; float x = s.x, y = s.y - 4. * s.x, z = s.z - 4. * s.y + 6. * s.x; return vec4(x, y, z, 6. - x - y - z) / 6.; }
vec3 bic(sampler2D t, vec2 uv, vec2 tam){
  vec2 p = uv * tam - .5, f = fract(p); p -= f; vec4 xc = cub(f.x), yc = cub(f.y), c = p.xxyy + vec2(-.5, 1.5).xyxy, s = vec4(xc.xz + xc.yw, yc.xz + yc.yw), o = c + vec4(xc.yw, yc.yw) / s; o *= (1. / tam).xxyy;
  float sx = s.x / (s.x + s.y), sy = s.z / (s.z + s.w);
  return mix(mix(textureLod(t, o.yw, 0.).rgb, textureLod(t, o.xw, 0.).rgb, sx), mix(textureLod(t, o.yz, 0.).rgb, textureLod(t, o.xz, 0.).rgb, sx), sy);
}
/* uCeu: giro, R, fração de linhas (90+baixo)/180, ganho */
vec3 lerCeu(vec3 d, float fino){
  float az = atan(d.z, d.x) + uCeu.x, el = asin(clamp(d.y, -1., 1.)); vec2 uv = vec2(fract(az / 6.2831853), clamp((1.5707963 - el) / 3.14159265 / uCeu.z, 0., 1.));
  vec3 b = bic(tBase, vec2(uv.x, clamp(uv.y, .5 / uBase.y, 1. - .5 / uBase.y)), uBase);
  vec3 r = fino > .5 ? bic(tCeu, uv, vec2(textureSize(tCeu, 0))) : textureLod(tCeu, uv, 3.).rgb;
  return exp2(b + (r - .5) * 2. * uCeu.y) * uCeu.w * uCeuTinta;
}
`;

function base64f16(b){
  const s = atob(b), n = s.length / 2, o = new Float32Array(n);
  for(let i = 0; i < n; i++) o[i] = THREE.DataUtils.fromHalfFloat(s.charCodeAt(i * 2) | (s.charCodeAt(i * 2 + 1) << 8));
  return o;
}

export class Ceu {
  constructor(renderer, pasta){
    this.r = renderer; this.pasta = pasta;
    this.uni = { tCeu: { value: null }, tBase: { value: null }, uCeu: { value: new THREE.Vector4(0, 3, .54, 1) }, uBase: { value: new THREE.Vector2(64, 26) }, uCeuTinta: { value: new THREE.Color(1, 1, 1) },
      uChaoCor: { value: new THREE.Color(.2, .2, .15) }, uSolV: { value: 1 }, uInvVP: { value: new THREE.Matrix4() } };
    const u = Object.assign({}, G, this.uni);
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); tri.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthWrite: false, depthTest: true, depthFunc: THREE.LessEqualDepth,
      vertexShader: `out vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 1., 1.); }`,
      fragmentShader: `precision highp float; precision highp sampler2DShadow; in vec2 vP; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1; uniform mat4 uInvVP, uVPant; uniform float uSolV;
        uniform vec3 uSolDir, uCam, uSolCor, uNevoaSol; uniform vec4 uNevoa; uniform samplerCube uAmb; uniform float uAmbLod, uNoite; ${LER}
        void main(){
          vec4 q = uInvVP * vec4(vP, 1., 1.); vec3 d = normalize(q.xyz / q.w - uCam);
          vec3 c = lerCeu(d, 1.); float s = dot(d, uSolDir);
          c += uSolCor * uSolV * (smoothstep(.99994, .99998, s) * 60. + .16 * pow(max(s, 0.), 900.) + .035 * pow(max(s, 0.), 90.));
          /* perto do horizonte o ar puxa para a cor da névoa */
          float h = exp(-max(d.y, 0.) * 22.) * clamp(uNevoa.x * 1800., 0., 1.) * .85; vec3 n = textureLod(uAmb, normalize(vec3(d.x, max(d.y, .035), d.z)), uAmbLod - 2.).rgb + uNevoaSol * (pow(max(s, 0.), 6.) * .45);
          c = mix(c, n, h);
          vec4 a = uVPant * vec4(uCam + d * 5e4, 1.);
          o0 = vec4(c, 0.); o1 = vec4((vP - a.xy / a.w) * .5, 0., 0.);
        }` });
    this.malha = new THREE.Mesh(tri, this.mat); this.malha.frustumCulled = false; this.malha.renderOrder = 900;
    /* o cubo de reflexo: céu em cima, chão embaixo */
    this.cubo = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    this.matCubo = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: false,
      vertexShader: `out vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `precision highp float; in vec3 vD; layout(location = 0) out vec4 o0; uniform vec3 uSolDir, uSolCor, uChaoCor; uniform float uSolV; ${LER}
        void main(){ vec3 d = normalize(vD); vec3 c = lerCeu(vec3(d.x, max(d.y, .004), d.z), 0.); float s = max(0., dot(d, uSolDir));
          c += uSolCor * uSolV * (.22 * pow(s, 400.) + .05 * pow(s, 60.));
          if(d.y < 0.){ vec3 hz = lerCeu(normalize(vec3(d.x, .03, d.z)), 0.); c = mix(uChaoCor, mix(hz, uChaoCor, .55), exp(d.y * 9.)); }
          o0 = vec4(c, 1.); }` });
    this.cenaCubo = new THREE.Scene(); this.cenaCubo.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), this.matCubo));
    this.camCubo = new THREE.CubeCamera(.1, 10, this.cubo);
    G.uAmb.value = this.cubo.texture; G.uAmbLod.value = 7;
  }
  /* amb: { ceu, giro (rad), ganho, tinta, solE:[r,g,b], solEl (graus), chao:[r,g,b], disco, nevoa:[dens, queda, max], nevoaSol } */
  async usar(amb){
    const D = CEUS[amb.ceu] || CEUS.limpo;
    const img = await carregarImagem(this.pasta + 'ceu/' + amb.ceu + '.webp');
    if(this.uni.tCeu.value) this.uni.tCeu.value.dispose();
    const t = leve(new THREE.Texture(img), false); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.flipY = false; t.needsUpdate = true; t.colorSpace = THREE.NoColorSpace;
    const f = base64f16(D.base), rgba = new Float32Array(D.bw * D.bh * 4); for(let i = 0; i < D.bw * D.bh; i++){ rgba[i * 4] = f[i * 3]; rgba[i * 4 + 1] = f[i * 3 + 1]; rgba[i * 4 + 2] = f[i * 3 + 2]; rgba[i * 4 + 3] = 1; }
    const h = new Uint16Array(rgba.length); for(let i = 0; i < h.length; i++) h[i] = THREE.DataUtils.toHalfFloat(rgba[i]);
    const b = new THREE.DataTexture(h, D.bw, D.bh, THREE.RGBAFormat, THREE.HalfFloatType); b.minFilter = b.magFilter = THREE.LinearFilter; b.wrapS = THREE.RepeatWrapping; b.wrapT = THREE.ClampToEdgeWrapping; b.needsUpdate = true;
    const U = this.uni; U.tCeu.value = t; U.tBase.value = b; U.uBase.value.set(D.bw, D.bh);
    /* o sol da foto vai para o azimute pedido: gira a foto */
    const azFoto = D.sol ? D.sol.az * Math.PI / 180 : 0, az = amb.solAz || 0, el = (amb.solEl != null ? amb.solEl : D.sol ? D.sol.el : 45) * Math.PI / 180;
    const giro = azFoto - az; U.uCeu.value.set(giro, D.R, (90 + D.baixo) / 180, (amb.ganho || 1) / D.med * 1.2);
    G.uSolDir.value.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    G.uSolCor.value.setRGB(...amb.solE); U.uSolV.value = amb.disco != null ? amb.disco : 1;
    U.uCeuTinta.value.setRGB(...(amb.tinta || [1, 1, 1]));
    const ti = amb.tinta || [1, 1, 1], gan = U.uCeu.value.w;
    const cor = (d, o) => { const a = Math.atan2(d[2], d[0]) + giro, e = Math.asin(Math.max(-1, Math.min(1, d[1]))); let u = a / (2 * Math.PI); u = (u - Math.floor(u)) * D.bw - .5; const v = Math.min(D.bh - 1, Math.max(0, (Math.PI / 2 - e) / Math.PI / U.uCeu.value.z * D.bh - .5));
      const x0 = ((Math.floor(u) % D.bw) + D.bw) % D.bw, x1 = (x0 + 1) % D.bw, y0 = Math.floor(v), y1 = Math.min(D.bh - 1, y0 + 1), fx = u - Math.floor(u), fy = v - y0;
      for(let q = 0; q < 3; q++) o[q] = Math.pow(2, (f[(y0 * D.bw + x0) * 3 + q] * (1 - fx) + f[(y0 * D.bw + x1) * 3 + q] * fx) * (1 - fy) + (f[(y1 * D.bw + x0) * 3 + q] * (1 - fx) + f[(y1 * D.bw + x1) * 3 + q] * fx) * fy) * gan * ti[q]; };
    /* a luz que o chão devolve */
    const E = [0, 0, 0], tmp = [0, 0, 0]; let n = 0;
    for(let i = 0; i < 12; i++) for(let j = 0; j < 24; j++){ const y = (i + .5) / 12, r = Math.sqrt(1 - y * y), a = j / 24 * 2 * Math.PI; cor([r * Math.cos(a), y, r * Math.sin(a)], tmp); for(let q = 0; q < 3; q++) E[q] += tmp[q] * y; n++; }
    const ch = amb.chao || [.09, .095, .055], sy = Math.max(0, G.uSolDir.value.y), Ec = E.map((v, q) => v / n * 2 * Math.PI);
    const rad = ch.map((c, q) => c * (Ec[q] + amb.solE[q] * sy * .8) / Math.PI); U.uChaoCor.value.setRGB(...rad);
    harmonicos((d, o) => { if(d[1] >= 0) cor(d, o); else { o[0] = rad[0]; o[1] = rad[1]; o[2] = rad[2]; } }, G.uSH.value);
    const nv = amb.nevoa || [.00035, .012, 1]; G.uNevoa.value.set(nv[0], nv[1], 0, nv[2] == null ? 1 : nv[2]);
    G.uNevoaSol.value.setRGB(...(amb.nevoaSol || amb.solE.map(v => v * .035)));
    this.Ec = Ec;
    this.camCubo.update(this.r, this.cenaCubo); img.close && img.close(); await despeja(this.r);
  }
}
/* textura criada já com os dados (sem reservar antes): nas placas AMD custa menos da metade da memória */
export function leve(t, srgb){ t.isVideoTexture = true; t.update = () => {}; t.internalFormat = srgb ? 'SRGB8_ALPHA8' : 'RGBA8'; return t; }
/* espera a placa engolir o que recebeu: mandar tudo de uma vez faz o driver guardar cópias e triplica a memória */
export async function despeja(r){
  const gl = r.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); if(!f) return; const t = performance.now();
  while(performance.now() - t < 900){ const e = gl.getSyncParameter(f, gl.SYNC_STATUS); if(e === gl.SIGNALED || gl.isContextLost()) break; await new Promise(ok => setTimeout(ok, 4)); } gl.deleteSync(f);
}
/* uma imagem de cada vez: decodificar tudo junto estoura a memória de máquinas modestas */
let fila = Promise.resolve();
export function naFila(f){ const p = fila.then(f, f); fila = p.catch(() => {}); return p; }
export async function carregarImagem(url, op){
  const espera = ms => new Promise(f => setTimeout(f, ms)); let erro;
  for(let k = 0; k < 5; k++){
    try {
      const r = await fetch(url); if(!r.ok) throw new Error('não veio ' + url); const b = await r.blob(), tipo = /avif$/.test(url) ? 'image/avif' : /webp$/.test(url) ? 'image/webp' : b.type;
      return await createImageBitmap(b.type === tipo ? b : new Blob([b], { type: tipo }), Object.assign({ colorSpaceConversion: 'none', premultiplyAlpha: 'none' }, op || {}));
    } catch(e){ erro = e; await espera(120 * Math.pow(2.2, k)); }
  }
  throw erro;
}
