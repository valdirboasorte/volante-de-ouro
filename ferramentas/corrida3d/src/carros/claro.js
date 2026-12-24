/* a cor é clara? (para escolher letra preta ou branca por cima dela) */
export const claro = h => { const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return f(n >> 16) * .2126 + f(n >> 8 & 255) * .7152 + f(n & 255) * .0722 > .30; };
