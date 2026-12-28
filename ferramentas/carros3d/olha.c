/* desenho rápido de um carro para conferência (sem placa de vídeo): olha.py compila e chama */
#include <math.h>
static float cl(float x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
static void ceu(const float *r, float *o){ /* estúdio: teto claro, faixa de luz comprida e chão cinza */
  float z = r[2], k; if(z > 0){ k = .30f + .45f * z; if(z > .30f && z < .62f) k += .75f * cl((z - .30f) * 14) * cl((.62f - z) * 14); if(z > .86f) k += .5f; } else k = .20f + .10f * z; if(fabsf(z) < .03f) k *= .6f + 13 * fabsf(z); o[0] = k * .97f; o[1] = k * .99f; o[2] = k * 1.03f;
}
void ras(int W, int H, float *zb, float *im, int nt, const float *P, const float *N, const float *V, const float *C, const float *olho){
  for(int t = 0; t < nt; t++){
    const float *p = P + t * 9, *n = N + t * 9, *v = V + t * 9, *c = C + t * 5; float ax = p[0], ay = p[1], bx = p[3], by = p[4], cx = p[6], cy = p[7], A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if(fabsf(A) < 1e-9f || p[2] <= 0 || p[5] <= 0 || p[8] <= 0) continue;
    int x0 = (int)fmaxf(0, floorf(fminf(ax, fminf(bx, cx)))), x1 = (int)fminf(W - 1, ceilf(fmaxf(ax, fmaxf(bx, cx)))), y0 = (int)fmaxf(0, floorf(fminf(ay, fminf(by, cy)))), y1 = (int)fminf(H - 1, ceilf(fmaxf(ay, fmaxf(by, cy))));
    float gx = (v[4] - v[1]) * (v[8] - v[2]) - (v[5] - v[2]) * (v[7] - v[1]), gy = (v[5] - v[2]) * (v[6] - v[0]) - (v[3] - v[0]) * (v[8] - v[2]), gz = (v[3] - v[0]) * (v[7] - v[1]) - (v[4] - v[1]) * (v[6] - v[0]); int costas = gx * (olho[0] - v[0]) + gy * (olho[1] - v[1]) + gz * (olho[2] - v[2]) < 0;
    for(int y = y0; y <= y1; y++) for(int x = x0; x <= x1; x++){
      float px = x + .5f, py = y + .5f, w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / A, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / A, w2 = 1 - w0 - w1; if(w0 < -1e-4f || w1 < -1e-4f || w2 < -1e-4f) continue;
      float z = w0 * p[2] + w1 * p[5] + w2 * p[8]; int i = y * W + x; if(z <= zb[i]) continue; float al = c[4]; if(al > .99f) zb[i] = z;
      float q[3], m[3], d[3], r[3], e[3], l = 0; for(int k = 0; k < 3; k++){ q[k] = w0 * v[k] + w1 * v[3 + k] + w2 * v[6 + k]; m[k] = w0 * n[k] + w1 * n[3 + k] + w2 * n[6 + k]; l += m[k] * m[k]; } l = sqrtf(l) + 1e-9f; for(int k = 0; k < 3; k++) m[k] /= l; l = 0; for(int k = 0; k < 3; k++){ d[k] = q[k] - olho[k]; l += d[k] * d[k]; } l = sqrtf(l); float dn = 0; for(int k = 0; k < 3; k++){ d[k] /= l; dn += d[k] * m[k]; } if(dn > 0){ for(int k = 0; k < 3; k++) m[k] = -m[k]; dn = -dn; }
      for(int k = 0; k < 3; k++) r[k] = d[k] - 2 * dn * m[k]; ceu(r, e); float f = c[3] * (.05f + .95f * powf(1 + dn, 5)), lz = .42f + .38f * m[2] + .22f * cl(m[0] * .5f + m[1] * .6f + m[2] * .6f); float *o = im + i * 3;
      for(int k = 0; k < 3; k++){ float s = c[k] * lz + f * e[k] * 1.6f + (c[3] > .5f ? .10f * c[3] * e[k] : 0); if(costas && c[3] >= 0 && al > .99f) s = k == 1 ? .1f : .9f; o[k] = o[k] * (1 - al) + s * al; }
    } } }
