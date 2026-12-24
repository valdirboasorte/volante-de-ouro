/* Corrida 3D: o que a lataria reflete. Um cubo em volta do carro seguido, uma face por quadro,
   e a mancha escura de contato embaixo de cada carro. */
import * as THREE from 'three';
import { G } from './luz.js';

const FACES = [[1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [0, 1, 0, 0, 0, -1], [0, -1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0], [0, 0, -1, 0, 1, 0]];
export class Espelho {
  constructor(tam){
    this.tam = tam; this.rt = new THREE.WebGLCubeRenderTarget(tam, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
    this.cam = new THREE.PerspectiveCamera(-90, 1, .35, 1400); this.tex = { value: this.rt.texture }; this.lod = { value: Math.log2(tam) - 1 }; this.face = 0; this.cheio = 0; this.vp = new THREE.Matrix4(); this.guarda = new THREE.Vector3(); this.alvo = new THREE.Vector3();
  }
  /* pos: centro do reflexo; esconde: objetos que não podem aparecer (o próprio carro) */
  passo(motor, pos, esconde, tudo){
    const cada = Math.max(this.cada || 1, motor.q.cadaCubo || 1); if(cada > 1 && this.cheio > 0 && !tudo && motor.n % cada) return;
    const r = motor.r, c = this.cam, n = tudo || this.cheio < 1 ? 6 : 1, uc = G.uCam.value, inv = motor.ceu.uni.uInvVP.value; this.guarda.copy(uc); const vivo = this.tex.value, lodV = this.lod.value; this.tex.value = G.uAmb.value; this.lod.value = G.uAmbLod.value; const vis = esconde ? esconde.map(o => o.visible) : null; if(esconde) esconde.forEach(o => { o.visible = false; });
    const antes = r.getRenderTarget(), ig = this.vp.copy(inv), sv = motor.ceu.uni.uSolV.value; motor.ceu.uni.uSolV.value = 0;
    for(let i = 0; i < n; i++){ const f = FACES[this.face]; c.position.copy(pos); c.up.set(f[3], f[4], f[5]); c.lookAt(this.alvo.set(pos.x + f[0], pos.y + f[1], pos.z + f[2])); c.updateMatrixWorld(true); c.updateProjectionMatrix(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); uc.copy(pos); inv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse).invert();
      r.setRenderTarget(this.rt, this.face); r.setClearColor(0, 1); r.clear(true, true, false); this.rt.texture.generateMipmaps = i === n - 1; r.render(motor.cena, c); this.face = (this.face + 1) % 6; }
    this.rt.texture.generateMipmaps = true; this.cheio++; this.tex.value = vivo; this.lod.value = lodV; uc.copy(this.guarda); inv.copy(ig); motor.ceu.uni.uSolV.value = sv; r.setRenderTarget(antes); if(esconde) esconde.forEach((o, i) => { o.visible = vis[i]; });
  }
  fim(){ this.rt.dispose(); }
}

/* mancha de contato: um retângulo macio que escurece o chão embaixo do carro */
let matC = null, geoC = null;
export function mancha(m){
  if(!matC){
    geoC = new THREE.PlaneGeometry(1, 1); geoC.rotateX(-Math.PI / 2);
    matC = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.SrcAlphaFactor,
      vertexShader: 'out vec2 vP; out vec2 vT; void main(){ vT = vec2(length(modelMatrix[0].xyz), length(modelMatrix[2].xyz)); vP = position.xz * vT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `precision highp float; in vec2 vP; in vec2 vT; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
        float cx(vec2 p, vec2 b, float s){ vec2 a = smoothstep(-b - s, -b + s, p) * (1. - smoothstep(b - s, b + s, p)); return a.x * a.y; }
        void main(){ vec2 b = vT * .5 - .42; float k = cx(vP, b - vec2(.10, .02), .34) * .72; float d = 1. - k; o0 = vec4(vec3(d), 1.); o1 = vec4(1.); }` });
  }
  const o = new THREE.Mesh(geoC, matC); o.renderOrder = 5; const L = m.caixa.max.x - m.caixa.min.x, W = Math.max(m.caixa.max.z, -m.caixa.min.z) * 2; o.scale.set(L + .84, 1, W + .84); o.position.set((m.caixa.max.x + m.caixa.min.x) / 2, .012, 0); o.matrixAutoUpdate = true; return o;
}
