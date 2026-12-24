/* Corrida 3D: oclusão assada na hora. O carro é "fotografado" de muitas direções e cada vértice
   guarda quanto céu enxerga: é o que dá peso às frestas, ao cockpit e à parte de baixo. */
import * as THREE from 'three';
const CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
/* o que não muda de um cálculo para o outro fica guardado: os programas, as cenas e a imagem de profundidade */
let FX = null;
function fixos(r){
  if(FX && FX.r === r) return FX; const uni = { uM: { value: new THREE.Matrix4() }, tP: { value: null }, uD: { value: new THREE.Vector3() }, uW: { value: new THREE.Vector4() } };
  const mP = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: uni, vertexShader: 'precision highp float; in vec3 position; uniform mat4 uM; void main(){ gl_Position = uM * vec4(position, 1.); }', fragmentShader: 'precision highp float; void main(){}', colorWrite: false, side: THREE.DoubleSide });
  const mA = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: uni, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: `precision highp float; precision highp int; in vec3 position, normal; uniform mat4 uM; uniform vec3 uD; uniform vec4 uW; uniform highp sampler2D tP; out vec2 vR;
    void main(){ float i = float(gl_VertexID); vec2 t = vec2(mod(i, uW.x), floor(i / uW.x)); gl_Position = vec4((t + .5) / uW.xy * 2. - 1., 0., 1.); gl_PointSize = 1.; vec4 q = uM * vec4(position + normal * .012 + uD * .010, 1.); vec3 p = q.xyz * .5 + .5; float d = texture(tP, p.xy).r; float k = max(dot(normal, uD), 0.); float g = uD.y < 0. ? .42 * smoothstep(-.02, .45, position.y) : 1.; vR = vec2(k * (p.z <= d + .0012 ? 1. : 0.) * g, k); }`, fragmentShader: 'precision highp float; in vec2 vR; out vec4 o; void main(){ o = vec4(vR, 0., 1.); }' });
  return FX = { r, uni, mP, mA, fundo: new Map() };
}
/* calcula o quanto de céu cada vértice enxerga e escreve no atributo aAO quando a placa de vídeo terminar;
   devolve a promessa. Enquanto a conta não chega, a peça aparece sem o escurecido dos cantos */
export function assarAO(r, geo, op = {}){
  const N = op.dirs || 56, T = op.tam || 512, X = fixos(r), { uni, mP, mA } = X, oc = [geo].concat(op.mais || []), n = geo.attributes.position.count, W = 512, H = Math.ceil(n / W); if(!geo.boundingSphere) geo.computeBoundingSphere(); const c = geo.boundingSphere.center.clone(), R = geo.boundingSphere.radius * 1.05;
  let alvoP = X.fundo.get(T); if(!alvoP) X.fundo.set(T, alvoP = new THREE.WebGLRenderTarget(T, T, { type: THREE.UnsignedByteType, depthTexture: new THREE.DepthTexture(T, T, THREE.UnsignedIntType), generateMipmaps: false }));
  const alvoA = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false }), mv = uni.uM.value; uni.tP.value = alvoP.depthTexture; uni.uW.value.set(W, H, 1, 0);
  const cP = new THREE.Scene(); for(const g of oc){ const m = new THREE.Mesh(g.geo || g, mP); m.frustumCulled = false; cP.add(m); } const cA = new THREE.Scene(), pt = new THREE.Points(geo, mA); pt.frustumCulled = false; cA.add(pt);
  const rt0 = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false; r.setRenderTarget(alvoA); r.setClearColor(0, 0); r.clear(true, false, false); const V = new THREE.Matrix4(), O = new THREE.Matrix4();
  for(let i = 0; i < N; i++){ const y = 1 - 2 * (i + .5) / N, s = Math.sqrt(1 - y * y), a = i * 2.39996323; uni.uD.value.set(Math.cos(a) * s, y, Math.sin(a) * s); const D = uni.uD.value; V.lookAt(D, new THREE.Vector3(), Math.abs(D.y) > .95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)); V.setPosition(c.x + D.x * R, c.y + D.y * R, c.z + D.z * R); V.invert(); O.makeOrthographic(-R, R, R, -R, 0, 2 * R); mv.multiplyMatrices(O, V);
    r.setRenderTarget(alvoP); r.clear(true, true, false); r.render(cP, CAM); r.setRenderTarget(alvoA); r.render(cA, CAM); }
  r.setRenderTarget(rt0); r.autoClear = ac; const px = new Float32Array(W * H * 4), poe = () => { const t = geo.attributes.aAO; if(t){ const ao = t.array; for(let i = 0; i < n; i++) ao[i] = Math.min(1, px[i * 4] / Math.max(1e-3, px[i * 4 + 1])); t.needsUpdate = true; } alvoA.dispose(); };
  if(!r.readRenderTargetPixelsAsync){ r.readRenderTargetPixels(alvoA, 0, 0, W, H, px); poe(); return Promise.resolve(); }
  return r.readRenderTargetPixelsAsync(alvoA, 0, 0, W, H, px).then(poe, () => { try { r.readRenderTargetPixels(alvoA, 0, 0, W, H, px); poe(); } catch(e){ alvoA.dispose(); } });
}
export function soltarAO(){ if(!FX) return; FX.mP.dispose(); FX.mA.dispose(); for(const t of FX.fundo.values()){ t.depthTexture.dispose(); t.dispose(); } FX = null; }
/* pede o programa das contas antes de todos os outros, para não ficar atrás deles na fila da placa de vídeo */
export function aquecerAO(r){ const X = fixos(r), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3)); const c = new THREE.Scene(); c.add(new THREE.Mesh(g, X.mP), new THREE.Points(g, X.mA)); r.compile(c, CAM); }
