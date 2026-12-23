/* Corrida 3D: texturas em camadas (uma textura-pilha por conjunto, para caber nos 16 espaços da placa). */
import * as THREE from 'three';
import { carregarImagem, naFila, despeja, leve } from './ceu.js';

/* carrega várias imagens numa pilha; cada uma entra assim que chega */
export function pilha(r, urls, lado, op = {}){
  const t = new THREE.DataArrayTexture(null, lado, op.alto || lado, urls.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType;
  t.internalFormat = op.srgb ? 'SRGB8_ALPHA8' : 'RGBA8'; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = op.fixa ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = op.aniso || 8; t.generateMipmaps = false;
  const gl = r.getContext(), st = r.state, alto = op.alto || lado, gt = gl.createTexture(), pr = r.properties.get(t); pr.__webglTexture = gt; pr.__webglInit = true; t.addEventListener('dispose', () => gl.deleteTexture(gt));
  st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D_ARRAY, gt); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, op.srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, lado, alto, urls.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for(const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, e, op.fixa ? gl.CLAMP_TO_EDGE : gl.REPEAT);
  { const an = r.extensions.get('EXT_texture_filter_anisotropic'); if(an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(op.aniso || 8, r.capabilities.getMaxAnisotropy())); }
  const pronto = Promise.all(urls.map((u, i) => naFila(async () => {
    let img; try { img = await carregarImagem(u, { resizeWidth: lado, resizeHeight: op.alto || lado, resizeQuality: 'high' }); } catch(e){ console.warn('corrida3d: textura', u, e.message); return; }
    st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D_ARRAY, gt);
    const px = [gl.UNPACK_FLIP_Y_WEBGL, gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL]; px.forEach(p => gl.pixelStorei(p, false)); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, lado, alto, 1, gl.RGBA, gl.UNSIGNED_BYTE, img); img.close && img.close(); await despeja(r);
  }))).then(() => { st.activeTexture(gl.TEXTURE0); st.bindTexture(gl.TEXTURE_2D_ARRAY, gt); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); return despeja(r); });
  return { t, pronto };
}
export function textura(r, url, op = {}){ return naFila(async () => {
  const img = await carregarImagem(url, op.larg ? { resizeWidth: op.larg, resizeHeight: op.alto, resizeQuality: 'high' } : {});
  const t = leve(new THREE.Texture(img), op.srgb); t.flipY = false; t.colorSpace = op.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = op.repete ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = op.aniso || 8; t.needsUpdate = true; r.initTexture(t); img.close && img.close(); await despeja(r); return t; }); }
