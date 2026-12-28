/* Corrida 3D: o que o jogo enxerga em window.C3D */
import * as THREE from 'three';
import { Motor, QUALI } from './motor.js';
import { AMBIENTES, ambienteDe } from './ambientes.js';
import { Terreno } from './terreno.js';
import { G } from './luz.js';
import { Oficina, Carro, assento } from './carros/carro.js';
import { Guarda, estiloReal } from './carros/vestir.js';
import { abrirReais } from './carros/porta.js';
import { Corrida3D } from './corrida.js';
import { CAMERAS, Cameras } from './cameras.js';
import { temLugar } from './lugar.js';
window.C3D = { temLugar, THREE, Motor, QUALI, AMBIENTES, ambienteDe, Terreno, G, Oficina, Carro, assento, Guarda, estiloReal, abrirReais, Corrida3D, CAMERAS, Cameras };
