# A corrida em 3D

Um terceiro jeito de ver a mesma corrida (Mapa, 2D ou 3D). A simulação é a da corrida 2D
(`assets/corrida2d`): quem decide ritmo, toque, pneu, dano, box e safety car continua sendo ela.
Aqui só se desenha.

## Onde fica cada coisa

| Arquivo | O que faz |
|---|---|
| `ferramentas/corrida3d/src/` | a fonte do motor (three.js 0.188) |
| `assets/corrida3d/motor3d.js` | o motor pronto, num arquivo só; **gerado**, não editar |
| `assets/corrida3d/{ceu,tex,arvores,capas}` | céus, chão, árvores e as capas da tela de escolha |
| `assets/corrida2d/vista3d.js` | a ponte: suporte do aparelho, preferências, carregamento, lista de câmeras, desempenho |
| `assets/corrida2d/tela2d.js` | a tela de pilotar; `pintor3D` troca quem desenha |
| `assets/corrida2d/assistir2d.js`, `assets/corrida-viva.js` | a tela de assistir (chefe e proprietário) |
| `assets/i18n/corrida3d.js` | os textos em inglês, espanhol e japonês |

O motor só é baixado quando alguém abre a primeira corrida em 3D.

## Montar

```
cd ferramentas/corrida3d
npm ci
node construir.mjs            # minificado, o que vai para o jogo
node construir.mjs --claro    # legível, para depurar
```

`construir.mjs` escreve a impressão digital do arquivo em `const MOTOR` de `vista3d.js`: motor novo,
endereço novo, e o navegador não usa o velho.

## Eixos

No mundo da simulação, x é direita, y é para cima no mapa e psi cresce no sentido anti-horário. No
three.js: X = x, Z = −y, Y = altura. O carro olha para +X e o lado esquerdo dele é −Z.

## O que cada parte da fonte faz

- `indice.js` junta tudo em `window.C3D`; `motor.js` é o desenho de um quadro (sombra em 3 faixas,
  cena, reflexos, chuva, pós) e a tabela de qualidade (`QUALI`: ultra, alta, media, baixa).
- `corrida.js` liga a sessão ao motor: carros, câmera, fumaça, marcas de pneu, safety car, placas.
- `pista.js` e `terreno.js` erguem o asfalto, as zebras, a brita, os morros e a terra das pistas de terra.
- `cenario/` ergue boxes, arquibancadas, prédios, alambrados, pórticos e placas de patrocínio.
- `ambientes.js` escolhe céu, sol e névoa pelo tema da pista; `ceu.js` lê os céus fotografados.
- `carros/` monta os 183 estilos: `familias.js` diz as formas de cada um, `formula`, `prototipo`,
  `fechado` e `outros` são as carrocerias, `cabine.js` é o que o piloto vê, `vestir.js` põe pintura,
  logos e número (as mesmas de `pinturas2d.js` e `marcas2d.js`) e escolhe o modelo da época.
- `equipe.js` são os mecânicos do pit stop; `cameras.js`, as câmeras; `pos.js`, exposição, brilho,
  borrão de movimento, profundidade de campo e a curva de filme.

## Câmeras

Para pilotar (tecla C): atrás do carro, mais longe, visão do piloto, câmera T, bico, roda dianteira e
TV. V segura a vista para trás. Para assistir entram o helicóptero e a transmissão automática.

As de TV são torres em volta da pista. `Cameras.torres()` escolhe os pontos de onde se vê mais pista e
põe mais uma onde sobraria um trecho sem câmera; a cada instante `avista()` confere se nada tapa o
carro. Quando nenhuma torre enxerga, o helicóptero cobre.

`avista()` testa a linha de visão contra o terreno, os prédios, as arquibancadas e os muros; o helicóptero
também procura um ângulo livre.

## Onde um trecho passa perto do outro

Kartódromos, AVUS, Modena e o miolo de muitos mistos têm retas a poucos metros uma da outra. Três regras:

- `Terreno.nivela()` aproxima a altura de trechos vizinhos, para não nascer um paredão entre eles.
- `barreiras()` em `cenario/montar.js` não ergue muro cujo pé fique mais perto de outro trecho; onde cabem
  as duas pistas e quase mais nada, usa uma barreira fina só (`fino`), dividida pelos dois lados.
- `naPista(p, folga)` recusa placa, posto, poste ou prédio em cima do asfalto.

Mexeu nisso, confira as pistas apertadas: kt_int, kt_dou, fe_sao, it_mod, de_avu, us_the.

## Desempenho

- A qualidade começa pelo aparelho (`sugerida()` em `vista3d.js`): leve no celular, média em placa
  integrada, alta no resto.
- Se o quadro passa de 22 ms, `Corrida3D.aliviar()` baixa a resolução interna e os efeitos aos poucos.
- Perdeu o contexto da placa de vídeo: abre de novo uma qualidade abaixo; se não der, a corrida segue
  em 2D, do mesmo ponto.
- Longe da origem o `float` de 32 bits treme: o vetor de movimento é calculado relativo à câmera, em
  precisão dupla (`Movel` e `movimentos` em `luz.js`).

## Testes

- `node testar-malha.mjs [estilo…]`: monta os 183 carros e confere furo, face virada, roda fora do
  lugar e câmera dentro da lataria.
- `node testes/corrida3d.js` (na raiz): a ponte, as listas, os textos, as mídias e os créditos.
- `bancada.js`: carrega o motor numa página do jogo e filma qualquer pista, ano e câmera. Precisa de
  um navegador com placa de vídeo (Chrome com `--use-angle=d3d11`), senão o 3D não abre.
- No jogo: `?pista2d=1&3d=1&trk=br_int&ano=2024&sk=f1&rivais=19&voltas=3` abre direto na pista.

## Mídias

`midia/` tem os scripts que transformam os originais (CC0) no formato do jogo: `ceus.py`, `chao.py`,
`arvores.py` (roda no Blender), `arvores_pacote.py` e `palmeira.py`. A lista de fontes está em
`assets/corrida3d/CREDITOS.md`.

## Limites conhecidos

- O multiplayer continua em 2D.
- Precisa de WebGL 2 com textura de ponto flutuante; sem isso o botão 3D aparece desligado.
- A altura do terreno é inventada: morros suaves de acordo com o lugar, não a topografia real.
- Suzuka cruza a própria pista no mesmo nível, sem o viaduto.
- Targa Florio e Mille Miglia (72 e 1597 km) não abrem na pista, nem em 2D nem em 3D: só no mapa.
