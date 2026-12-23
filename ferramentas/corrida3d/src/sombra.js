/* Corrida 3D: a sombra do sol em quatro cascatas, todas num mapa só (2x2).
   Quem faz sombra vive numa cena própria (cenaS), com formas simplificadas. */
import * as THREE from 'three';
import { G } from './luz.js';

export class Sombra {
  constructor(r, tam){
    this.r = r; this.cena = new THREE.Scene(); this.cena.matrixWorldAutoUpdate = true;
    this.cams = Array.from({ length: 4 }, () => new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
    this.raios = [9, 30, 105, 420]; this.n = 0; this.v = new THREE.Vector3(); this.tamanho(tam);
  }
  tamanho(t){
    if(this.rt){ this.rt.depthTexture.dispose(); this.rt.dispose(); }
    this.tam = t; const d = new THREE.DepthTexture(t, t, THREE.UnsignedShortType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
    this.rt = new THREE.WebGLRenderTarget(t, t, { depthTexture: d, format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
    /* sombra só usa a profundidade: solta a imagem de cor, que ocuparia memória à toa */
    { const r = this.r, gl = r.getContext(); r.initRenderTarget(this.rt); const p = r.properties.get(this.rt), q = r.properties.get(this.rt.texture), antes = r.getRenderTarget(); if(p.__webglFramebuffer && q.__webglTexture){ r.setRenderTarget(this.rt); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.deleteTexture(q.__webglTexture); q.__webglTexture = null; r.setRenderTarget(antes); r.state.reset(); } }
    G.uCasT.value = d; this.n = 0;
  }
  /* centro: onde a atenção está (perto do carro/câmera); frente: para onde a câmera olha */
  atualizar(cam, frente, foco, tele){
    const dir = G.uSolDir.value, up = Math.abs(dir.y) > .96 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
    const q = this.tam / 2, r = this.r, antes = r.getRenderTarget(), f = this.n++;
    r.setRenderTarget(this.rt); this.rt.scissorTest = true;
    for(let c = 0; c < 4; c++){
      /* as de longe não precisam de todo quadro */
      if(f > 3 && (this.calma ? (c === 1 && this.calma > 1 && f % 2 === 0) || (c === 2 && f % 4 !== 1) || (c === 3 && f % 24 !== 3) : (c === 2 && f % 2) || (c === 3 && f % 6 !== 1))) continue;
      const R = this.raios[c], C = this.cams[c], no = foco && (c < 1 || tele && c < 3), cen = this.v.copy(no ? foco : cam); if(!no) cen.addScaledVector(frente, R * (c === 1 && foco ? .72 : .8));
      const prof = Math.max(160, R * 2.2); C.left = C.bottom = -R; C.right = C.top = R; C.near = 0; C.far = prof * 2;
      M.lookAt(dir, new THREE.Vector3(), up); C.quaternion.setFromRotationMatrix(M);
      /* anda de texel em texel: a borda da sombra não treme */
      const tx = 2 * R / q, ex = new THREE.Vector3().setFromMatrixColumn(M, 0), ey = new THREE.Vector3().setFromMatrixColumn(M, 1), a = cen.dot(ex), b = cen.dot(ey);
      cen.addScaledVector(ex, Math.round(a / tx) * tx - a).addScaledVector(ey, Math.round(b / tx) * tx - b);
      C.position.copy(cen).addScaledVector(dir, prof); C.updateMatrixWorld(true); C.updateProjectionMatrix(); C.matrixWorldInverse.copy(C.matrixWorld).invert();
      G.uCasM.value[c].multiplyMatrices(bias, C.projectionMatrix).multiply(C.matrixWorldInverse);
      G.uCasE.value[c].set(tx, .5 - 3 / q, 1 / q, [.012, .035, .12, .3][c] / (2 * R));
      const x = (c & 1) * q, y = (c >> 1) * q; this.rt.viewport.set(x, y, q, q); this.rt.scissor.set(x, y, q, q); r.setRenderTarget(this.rt); r.clear(true, true, false);
      this.cascata = c; r.render(this.cena, C);
    }
    r.setRenderTarget(antes);
  }
}
/* material de profundidade simples para quem faz sombra */
export const matSombra = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
