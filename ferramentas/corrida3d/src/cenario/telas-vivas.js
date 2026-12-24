/* Corrida 3D: o que tem imagem que se mexe: a Esfera de Las Vegas (uma cena a cada nove segundos) e os telões dos hotéis.
   Tudo é conta feita na placa de vídeo, sem arquivo de imagem. */
export const CENA_SEG = 9;
/* a cor média de cada cena, na mesma ordem do shader: é a luz que a Esfera joga na pista e nos carros */
const MEDIA = [[1.05, .66, .05], [.62, .64, .70], [.10, .26, .52], [.52, .52, .52], [.46, .06, .40], [.42, .30, .55]];
export function corDaEsfera(t){ const q = t / CENA_SEG, k = Math.floor(q) % 6, f = Math.max(0, Math.min(1, (q - Math.floor(q) - .92) / .08)), a = MEDIA[k], b = MEDIA[(k + 1) % 6]; return a.map((v, i) => v + (b[i] - v) * f); }
export const GLSL_VIVAS = /* glsl */`
uniform vec4 uEsf;
vec3 matiz(float h){ return clamp(.5 + .5 * cos(6.28318 * (h + vec3(0., .33, .67))), 0., 1.); }
/* s: longitude (0 a 1), a: latitude em radianos, d: direção no espaço, t: tempo */
vec3 cenaEsfera(int k, float s, float a, vec3 d, float t){
  float ca = max(.12, cos(a));
  if(k == 0){ /* a carinha: três delas em volta, os olhos acompanham a pista e piscam */
    vec2 p = vec2((fract(s * 3.) - .5) * 2.0944 * ca, a - .46); vec2 ol = vec2(sin(t * .9) * .035, sin(t * .53) * .018 - .01);
    vec3 c = mix(vec3(1.25, .55, .01), vec3(1.35, .92, .06), smoothstep(-.7, .6, p.y)); float pis = smoothstep(.04, .0, abs(fract(t * .23) - .5)); 
    for(int i = 0; i < 2; i++){ vec2 e = p - vec2(i == 0 ? -.235 : .235, .16); float r = length(e / vec2(.115, .165 * (1. - .92 * pis))), b = 1. - smoothstep(.96, 1.04, r); vec2 q = e - ol; float pu = 1. - smoothstep(.94, 1.06, length(q / vec2(.062, .088 * (1. - .9 * pis)))); float br = 1. - smoothstep(.8, 1.2, length((q - vec2(-.018, .03)) / .018)); c = mix(c, vec3(1.35), b); c = mix(c, vec3(.03, .018, .01), pu * b); c = mix(c, vec3(1.4), br * b * (1. - pis)); }
    float x = p.x / .36, bo = -.10 - .235 * (1. - x * x), ci = -.10 - .03 * (1. - x * x); float m = smoothstep(bo - .008, bo + .008, p.y) * (1. - smoothstep(ci - .008, ci + .008, p.y)) * step(abs(x), 1.); vec3 mc = mix(vec3(.20, .02, .02), vec3(1.2, .16, .16), smoothstep(.17, .13, length((p - vec2(0., -.33)) / vec2(1.5, 1.)))); mc = mix(mc, vec3(1.35), smoothstep(-.19, -.182, p.y)); c = mix(c, mc, m);
    float bc = 1. - smoothstep(.05, .13, min(length(p - vec2(-.42, -.06)), length(p - vec2(.42, -.06)))); return mix(c, vec3(1.35, .38, .12), bc * .45); }
  if(k == 1){ /* o olho */
    vec2 p = vec2((fract(s * 2. + .12) - .5) * 3.1416 * ca, a - .42) - vec2(sin(t * .7) * .16 + sin(t * 1.9) * .03, sin(t * .43) * .07); float r = length(p), g = atan(p.y, p.x), n = ruido(vec2(g * 9., r * 5.)) * .6 + ruido(vec2(g * 27., r * 9.)) * .4; vec3 c = vec3(1.0, .97, .95) * (1. - .30 * smoothstep(.5, 1.5, r)); float ve = smoothstep(.70, .86, ruido(vec2(g * 13. + ruido(vec2(r * 9., g * 3.)) * 3., r * 2.6))) * smoothstep(.55, 1.2, r); c = mix(c, vec3(1., .22, .16), ve * .6);
    vec3 ir = mix(vec3(.05, .55, .85), vec3(.02, .20, .55), smoothstep(.16, .50, r)) * (.55 + .95 * n); ir = mix(ir, vec3(1.1, .72, .16) * (.6 + .6 * n), smoothstep(.27, .17, r)); c = mix(c, ir, 1. - smoothstep(.485, .505, r)); c *= 1. - .75 * smoothstep(.04, .0, abs(r - .50)); c = mix(c, vec3(.004), 1. - smoothstep(.150, .165, r + .01 * sin(t * 3.))); float br = 1. - smoothstep(.06, .075, length(p - vec2(-.16, .19))); return mix(c, vec3(1.5), br); }
  if(k == 2){ /* a Terra girando */
    float g = t * .10; vec3 q = vec3(d.x * cos(g) - d.z * sin(g), d.y, d.x * sin(g) + d.z * cos(g)); float n = ruido(q.xz * 2.1 + 3.) * .42 + ruido(q.xy * 2.7 + 9.) * .34 + ruido(q.yz * 5.3 + 5.) * .15 + ruido(q.xz * 11. + q.y * 7.) * .09; float te = smoothstep(.50, .525, n); vec3 c = mix(vec3(.01, .09, .42), vec3(.02, .28, .62), smoothstep(.38, .5, n)), l = mix(vec3(.10, .34, .07), vec3(.55, .42, .18), smoothstep(.55, .72, n)); c = mix(c, l, te); c = mix(c, vec3(1.), smoothstep(.80, .92, abs(q.y) + n * .2)); float nu = smoothstep(.50, .72, ruido(q.xz * 3.3 + t * .03) * .5 + ruido(q.xy * 6.1 - t * .04) * .3 + ruido(q.yz * 12.) * .2); return mix(c, vec3(1.05), nu * .85); }
  if(k == 3){ /* a quadriculada tremulando */
    float w = sin(s * 25.13 + t * 2.2) * .07 + sin(s * 50.27 - t * 1.6 + a * 3.) * .03; vec2 q = vec2(s * 28. + t * .5 , (a + w) * 28. / 6.28318); vec2 f = abs(fract(q) - .5), fw = max(fwidth(q), vec2(1e-3)); float x = step(.5, fract((floor(q.x) + floor(q.y)) * .5)); return mix(vec3(.02), vec3(1.25), x) * (.72 + .45 * cos(s * 25.13 + t * 2.2)); }
  if(k == 4){ /* o nome da corrida, em néon */
    vec3 c = mix(vec3(.30, .0, .34), vec3(.02, .02, .20), smoothstep(-.4, 1.1, a)); vec2 q = vec2(s * 60., a * 9.55); vec2 g = abs(fract(q) - .5), fw = max(fwidth(q), vec2(1e-3)); float gr = max(smoothstep(fw.x * 1.5 + .03, .0, .5 - g.x), smoothstep(fw.y * 1.5 + .03, .0, .5 - g.y)); c += vec3(1.1, .10, .9) * gr * .5 * smoothstep(-.6, .2, a); float x = 1. - fract(s * 3. + t * .035), y = (a - .22) / .42; if(y > 0. && y < 1.){ vec3 l = textureLod(tPlaca, vec2(mix(uEsf.x, uEsf.z, x), mix(uEsf.w, uEsf.y, y)), 1.5).rgb; c = mix(c, vec3(1.5, 1.45, 1.5), smoothstep(.2, .7, l.g)); } float su = smoothstep(.05, .0, abs(a - .16)) + smoothstep(.05, .0, abs(a - .70)); return c + vec3(.05, .9, 1.2) * su; }
  /* tintas escorrendo */
  vec3 p = d * 1.7; float g = t * .16; p += .55 * sin(p.zxy * 2.1 + g * 2.); p += .35 * sin(p.yzx * 3.7 - g * 3.1); p += .2 * sin(p.zxy * 6.3 + g * 4.); float n = sin(p.x * 2. + p.y * 1.6 - p.z * 1.2); return matiz(n * .30 + g * .25) * (.35 + .95 * pow(.5 + .5 * sin(n * 5. + p.y * 3.), 1.6));
}
vec3 imagemEsfera(vec2 u){ float s = u.x, a = u.y; vec3 d = vec3(cos(a) * cos(s * 6.28318), sin(a), cos(a) * sin(s * 6.28318)); float q = uTempo / ${CENA_SEG.toFixed(1)}; int k = int(mod(floor(q), 6.)); float f = smoothstep(.92, 1., fract(q)); vec3 c = cenaEsfera(k, s, a, d, uTempo); if(f > 0.) c = mix(c, cenaEsfera(k == 5 ? 0 : k + 1, s, a, d, uTempo), f); return c; }
/* telão de hotel: faixas, ondas ou brilhos na cor dele. u: 0 a 1 nos dois lados */
vec3 telao(vec2 u, vec3 cor){ float s = hash12(floor(cor.xy * 517.) + 3.), t = uTempo * (.35 + s * .4); vec3 b = matiz(s + .06 * sin(t)), c; float m = floor(s * 3.99);
  if(m < 1.) c = mix(cor, b, smoothstep(.45, .55, fract(u.y * .8 + u.x * .5 - t * .4))) * (.55 + .6 * u.y); else if(m < 2.){ float r = length((u - .5) * vec2(1., 1.6)); c = mix(cor * 1.3, b * .8, .5 + .5 * sin(r * 22. - t * 6.)); } else if(m < 3.){ float y = floor(u.y * 9.); c = matiz(y * .07 + s + t * .08) * (.4 + .8 * step(.35, hash12(vec2(floor(u.x * 14. - t * (2. + y * .4)), y)))); } else c = mix(b * .35, cor * 1.5, pow(.5 + .5 * sin(u.x * 6. + sin(u.y * 5. + t * 2.) * 1.6 + t * 1.4), 2.));
  return c * smoothstep(0., .02, u.x) * smoothstep(1., .98, u.x) * smoothstep(0., .03, u.y) * smoothstep(1., .97, u.y); }
`;
