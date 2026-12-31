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

O 3D e os sons precisam de um endereço `http://`: numa página aberta direto da pasta (`file://`) o
navegador recusa a leitura das texturas e dos `.mp3`. Quem baixa o jogo usa `Jogar.bat` (Windows) ou
`jogar.sh` (Linux e Mac), que ligam um servidor só na própria máquina. Aberto da pasta, o cartão do 3D
fica apagado e diz isso (`Corrida2D.naPasta` e `Corrida2D.porque3d` em `assets/corrida2d.js`).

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
- `carros/junta.js` reúne as fichas e as pinturas e para a construção se dois carros tiverem o mesmo nome (o Audi R26 de 2026
  já tomou o lugar da Renault R26 de 2006 assim). Nome novo leva equipe e ano.
- `carros/real.js` monta a Fórmula 1 de cada ano a partir de fichas (`fichas*.js`: perfil do casco, laterais, asas, rodas e
  suspensão medidos em desenhos e fotos). `garagem.js` diz que ficha, que pintura e que pneu cada equipe usa em cada ano: a
  primeira linha que casa com o nome e com o ano vale. As pinturas estão em `libreas*.js` e usam o pincel de `librea.js`;
  `SI(...)`, em `libreaspeq.js`, faz uma equipe pequena numa linha. Vão num arquivo à parte (`carros3d.js`, gerado), baixado
  só quando alguém corre de F1.
- `carros/soltas.js` e `soltas-bits.js` tiram do carro a peça que a simulação quebrou (`assets/corrida2d/dano2d.js`) e a
  deixam rolar pela pista; `carros/cockpits.js`, `volantes.js` e `maos.js` são o que o piloto vê.
- `lugar.js` lê o lugar real de cada circuito (`assets/corrida3d/lugares/*.bin`: relevo, ruas, prédios, água e árvores),
  montado por `lugares/montar.mjs <id>` com as opções de `lugares/pistas.mjs`. O `.bin` guarda a largada: se ela mudar em
  `pistas-correcoes.js`, monte de novo e rode `construir.mjs`.
- `marcos/` são as construções que identificam a pista (o túnel de Mônaco, a esfera de Las Vegas, o disco de Jerez), cada uma
  numa função; `marcos/indice.js` liga a função à pista e `marcos3d.js` (gerado) só é baixado por quem corre ali.
  `cenario/estilos.js` guarda o telhado, os bancos e o nome das arquibancadas de cada autódromo.
- `equipe.js` são os mecânicos do pit stop; `cameras.js`, as câmeras; `pos.js`, exposição, brilho,
  borrão de movimento, profundidade de campo e a curva de filme.

## Câmeras

Para pilotar (tecla C): atrás do carro, mais longe, visão do piloto, câmera T, bico, roda dianteira e
TV. V segura a vista para trás. Para assistir entram o helicóptero e a transmissão automática.

O visor do volante (`Corrida.painel()`) é redesenhado nas câmeras do piloto e T: marcha, velocidade, posição,
volta e um quadrinho de energia (`carga()`: bateria, combustível ou, sem nenhum dos dois, vida do pneu).
Quem assiste vê a carga da corrida ao vivo (`s.carga`). Depois da bandeirada a transmissão vai ao vencedor
(`Assistir.dirigir`).

As de TV são torres em volta da pista. `Cameras.torres()` escolhe os pontos de onde se vê mais pista e
põe mais uma onde sobraria um trecho sem câmera; a cada instante `avista()` confere se nada tapa o
carro. Quando nenhuma torre enxerga, o helicóptero cobre.

`avista()` testa a linha de visão contra o terreno, os prédios, as arquibancadas e os muros; o helicóptero
também procura um ângulo livre.

- O helicóptero olha um pouco à frente do carro (`adiante`, em `cameras.js`): a distância cresce com a velocidade e encolhe
  com o zoom. Mexeu nela, confira com zoom 2 numa pista de rua e num oval: o carro inteiro tem de caber no quadro.
- As câmeras de TV fogem do que tapa a pista. Obra nova e alta perto dela tem de chamar `tampa()` em `montar.js`, como as
  bancadas do muro dos boxes; sem isso a câmera filma através dela.

## Onde um trecho passa perto do outro

Kartódromos, AVUS, Modena e o miolo de muitos mistos têm retas a poucos metros uma da outra. Três regras:

- `Terreno.nivela()` aproxima a altura de trechos vizinhos, para não nascer um paredão entre eles.
- `barreiras()` em `cenario/montar.js` não ergue muro cujo pé fique mais perto de outro trecho; onde cabem
  as duas pistas e quase mais nada, usa uma barreira fina só (`fino`), dividida pelos dois lados.
- `naPista(p, folga)` recusa placa, posto, poste ou prédio em cima do asfalto.

Mexeu nisso, confira as pistas apertadas: kt_int, kt_dou, fe_sao, it_mod, de_avu, us_the.

## O viaduto de Suzuka

É a única pista que passa por cima dela mesma. `C2D.Carro.cruzes(P)` acha o cruzamento; `Terreno.cruzas()` sobe a
segunda passagem e desce a primeira (6,1 m entre uma e outra); `pontes()` em `cenario/montar.js` ergue o tabuleiro,
os muros de arrimo e as muretas; o material do chão corta a grama de cima no vão (`PONTE` em `pista.js`). Perto dali,
"o trecho mais perto" é ambíguo: use `Terreno.pertoEm(x, y, índice)` com o índice do carro.

Na simulação, quem está na ponte não bate em quem passa embaixo (`C2D.Carro.outroNivel`): antes, carros de trechos
diferentes se acertavam no cruzamento.

No 2D, `C2D.Render.ponte()` pinta o tabuleiro da pista de cima: os carros debaixo são desenhados antes dele.

## Cidades e matas em volta

- `quarteiroes()` em `cenario/montar.js` ergue uma cidade em volta dos circuitos de rua: quadras de
  26 × 23 m por lote, ruas de 13 m, um centro mais alto, praças e carros parados, até 340 m da pista. As
  faixas das ruas são pintadas no chão pelo material do terreno (`uMalha` em `pista.js`); a grade é a
  mesma nos dois arquivos (91 × 59 m): mudou num, mude no outro.
- Longe, as árvores dão lugar à copa da mata pintada no terreno (`DOSSEL` em `pista.js`, uma cor por
  bioma), que entra entre 45 e 300 m da câmera.

## O traçado da pista

A pista em 3D é a mesma do mapa e do 2D (`Pista.de`). Três arquivos guardam as formas:

| Arquivo | Quem gera |
|---|---|
| `dados/tracados.js` | `ferramentas/pistas-osm.mjs` e, para os que o mapa não acerta sozinho, `ferramentas/pistas-manuais.py` |
| `dados/tracados-svg.js` | `ferramentas/pistas-svg.mjs` e `ferramentas/pistas-mapas.py` (mapas da Commons em imagem) |
| `dados/tracados-aprox.js` | `ferramentas/pistas-aprox.mjs`, só para os 8 que não têm mapa aberto |

`assets/pistas-correcoes.js` ajeita o que sai deles: a linha de chegada e as quinas vivas. O mapa desenha a
esquina como um ponto só; `semQuina()` faz dela um arco que um carro consegue fazer.

## A IA na corrida

- `folego(c)` em `ia2d.js` diz quanto um carro avariado ainda anda. Raspão na asa custa pouco; sem a asa, muito. Antes,
  qualquer toque tirava 6% do ritmo até o fim da corrida, e um carro assim segurava dez atrás dele.
- Atrás de um avariado a IA tenta passar em toda reta; e a equipe chama logo o carro com peça quebrada, se a troca
  compensa (`quebrado` em `boxes2d.js`).
- Trocar de faixa: `passoLateral` diz a rapidez (na curva no limite, quase nada) e `cabeNaPista` junta o carro ao
  traçado quando ele vem para o mesmo lado. Antes o alvo podia pular 7 m de uma vez: o carro dos anos 50 e 60 rodava
  na reta da largada, e o moderno batia no S de Mônaco.
- Só passa pelo lado que está livre (`corredorOcupado`), freia para quem está na sua faixa mesmo com outro ao lado
  (`naMinhaFaixa`), e quem saiu da pista corre por fora até haver brecha (`espera`).
- `semAsa(P)` separa os carros até 1967 mais ou menos (`fis.aero < 5e-5`): por fora de curva rápida eles não passam.
- Em teste sem tela, `S.eu` é o primeiro carro da lista e fica **sem piloto**: ligue `S.eu.autopiloto = true` e dê uma `ia`
  a ele, senão ele para na pista e estraga a medida.

Depois da bandeirada ninguém mais se toca, mas quem chegou continua vendo os outros que chegaram
(`naoConta` em `ia2d.js`): sem isso, na volta de desaceleração um carro entrava dentro do outro, o que no
3D salta aos olhos.

## O multiplayer usa os mesmos arquivos

O servidor (`multiplayer/ferramentas/gerar-motor.mjs`) embute `dados/tracados*.js`,
`assets/pistas-correcoes.js` e a IA (`assets/corrida2d/ia2d.js`), que mudaram com o 3D. **Ao publicar o
site, gere e publique o Worker junto**: com um velho e outro novo, a pista do servidor não é a mesma da tela.

## Desempenho

- A qualidade começa pelo aparelho (`sugerida()` em `vista3d.js`): leve no celular, média em placa
  integrada, alta no resto.
- Se o quadro passa de 22 ms, `Corrida3D.aliviar()` baixa a resolução interna e os efeitos aos poucos.
- Perdeu o contexto da placa de vídeo: abre de novo uma qualidade abaixo; se não der, a corrida segue
  em 2D, do mesmo ponto.
- Longe da origem o `float` de 32 bits treme: o vetor de movimento é calculado relativo à câmera, em
  precisão dupla (`Movel` e `movimentos` em `luz.js`).

## Testes

- `node testar-malha.mjs [estilo…]`: monta os 183 estilos e os mais de 500 carros reais e confere furo, face virada, roda fora do
  lugar e câmera dentro da lataria.
- `node testes/corrida3d.js` (na raiz): a ponte, as listas, os textos, as mídias e os créditos.
- `node testes/corrida2d.js`: entre outras coisas, a volta limpa da IA nas pistas onde ela errava. A freada
  dentro da curva vale menos para quem dirige (`perfilIA` em `ia2d.js`); mexeu ali, rode este e o
  `corrida2d-corrida.js`.
- `node testes/grid-tracados.js`: comprimento, sentido e proporção dos traçados, e nenhuma quina viva.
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
- O relevo é real nas pistas com arquivo em `lugares/`; nas outras, os morros são inventados.
- O traçado é um só por circuito (o atual, com o ano em que começou a valer): Interlagos de 1978 corre no traçado de 1990, e a
  tela avisa. Hockenheim com a floresta, a Spa de 14 km e o Österreichring antigo não existem no jogo.
- Muitas pinturas de equipes pequenas e parte dos capacetes foram feitas de memória, sem foto. Os carros sem ficha própria usam
  a do modelo mais parecido (`garagem.js`).
- Targa Florio e Mille Miglia (72 e 1597 km) não abrem na pista, nem em 2D nem em 3D: só no mapa.
