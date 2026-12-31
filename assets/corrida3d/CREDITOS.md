# De onde vem o que aparece na corrida em 3D

Os carros, os pilotos, os mecânicos, as arquibancadas, os boxes, os prédios e as pistas são
desenhados pelo próprio jogo (fonte em `ferramentas/corrida3d`). O céu, os materiais do chão e as
árvores partem de fotos e modelos escaneados de domínio público, reduzidos e recortados para a web.

## Céus: Poly Haven, CC0

| Arquivo em `ceu/` | Original |
|---|---|
| `limpo` | [qwantani_mid_morning_puresky](https://polyhaven.com/a/qwantani_mid_morning_puresky) |
| `nuvens` | [kloofendal_48d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) |
| `vento` | [table_mountain_1_puresky](https://polyhaven.com/a/table_mountain_1_puresky) |
| `tarde` | [qwantani_late_afternoon_puresky](https://polyhaven.com/a/qwantani_late_afternoon_puresky) |
| `tarde2` | [table_mountain_2_puresky](https://polyhaven.com/a/table_mountain_2_puresky) |
| `porsol` | [belfast_sunset_puresky](https://polyhaven.com/a/belfast_sunset_puresky) |
| `crepusculo` | [qwantani_dusk_2_puresky](https://polyhaven.com/a/qwantani_dusk_2_puresky) |
| `noite` | [qwantani_night_puresky](https://polyhaven.com/a/qwantani_night_puresky) |
| `nublado` | [kloofendal_overcast_puresky](https://polyhaven.com/a/kloofendal_overcast_puresky) |
| `chuva` | [overcast_soil_puresky](https://polyhaven.com/a/overcast_soil_puresky) |

## Materiais do chão: ambientCG e Poly Haven, CC0

| Camada em `tex/` | Original |
|---|---|
| 00 asfalto | [asphalt_track](https://polyhaven.com/a/asphalt_track) (Poly Haven) |
| 01 área de escape | [Road014A](https://ambientcg.com/view?id=Road014A) |
| 02 asfalto antigo | [Asphalt026C](https://ambientcg.com/view?id=Asphalt026C) |
| 03 grama | [Grass004](https://ambientcg.com/view?id=Grass004) |
| 04 grama seca | [Ground037](https://ambientcg.com/view?id=Ground037) |
| 05 brita | [Gravel041](https://ambientcg.com/view?id=Gravel041) |
| 06 areia | [Ground079S](https://ambientcg.com/view?id=Ground079S) |
| 07 terra | [Ground048](https://ambientcg.com/view?id=Ground048) |
| 08 concreto | [Concrete034](https://ambientcg.com/view?id=Concrete034) |
| 09 chão de mata | [forest_leaves_02](https://polyhaven.com/a/forest_leaves_02) (Poly Haven) |
| 10 terra seca | [Ground103](https://ambientcg.com/view?id=Ground103) |
| 11 duna | [Ground080](https://ambientcg.com/view?id=Ground080) |

## Árvores: Poly Haven, CC0

Cada modelo foi fotografado no Blender de oito lados e três alturas (`midia/arvores.py`).

| Arquivo em `arvores/` | Original |
|---|---|
| `abeto`, `abeto2` | [fir_tree_01](https://polyhaven.com/a/fir_tree_01) |
| `abeto3`, `cipreste` | [fir_sapling_medium](https://polyhaven.com/a/fir_sapling_medium) |
| `jovem` | [tree_small_02](https://polyhaven.com/a/tree_small_02) |
| `copa` | [jacaranda_tree](https://polyhaven.com/a/jacaranda_tree) |
| `oliveira` | [island_tree_01](https://polyhaven.com/a/island_tree_01) |
| `arbusto`, `arbusto2` | [shrub_02](https://polyhaven.com/a/shrub_02) |
| `coqueiro`, `tamareira`, `leque` | desenhadas pelo jogo (`midia/palmeira.py`) |

CC0 é domínio público ([texto da licença](https://creativecommons.org/publicdomain/zero/1.0/deed.pt-br)):
não pede crédito, mas o crédito fica aqui.

## Mãos do piloto

| Arquivo em `mao/` | Origem |
|---|---|
| `f1`, `aro`, `couro` | luvas esculpidas para o jogo (`midia/mao/luva.py`) sobre a malha `generic-hand` do pacote [@webxr-input-profiles/assets](https://github.com/immersive-web/webxr-input-profiles), licença MIT, Copyright (c) 2019 Amazon |
| `manga` | feita pelo jogo (`midia/mao/manga.py`) |

O texto da licença MIT é o mesmo que está abaixo, em Programa, com o aviso acima.

## O lugar de cada circuito

Prédios, ruas, água, matas, píeres e pontes em volta das pistas (`lugares/`) foram feitos pelo jogo
(`ferramentas/corrida3d/lugares/`) com dados do [OpenStreetMap](https://www.openstreetmap.org/copyright),
© colaboradores do OpenStreetMap, sob a [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Os arquivos de `lugares/` são um banco de dados derivado e ficam sob a mesma licença. O relevo veio de:

<!-- lugares -->
| Relevo | Arquivos em `lugares/` |
|---|---|
| [IGN France](https://geoservices.ign.fr), RGE ALTI e LiDAR HD, Licence Ouverte Etalab 2.0 | `fr_bug`, `fr_cle`, `fr_dij`, `fr_lem`, `fr_mag`, `fr_rei`, `fr_ric`, `fr_rou`, `mc` |
| U.S. Geological Survey, [3D Elevation Program](https://www.usgs.gov/3d-elevation-program), domínio público | `us_cot`, `us_dal`, `us_det`, `us_ind`, `us_lag`, `us_lbh`, `us_lv`, `us_lvs`, `us_mia`, `us_phx`, `us_riv`, `us_seb`, `us_wat` |
| [AHN](https://www.ahn.nl), Rijkswaterstaat, CC0 1.0 | `nl` |
| Obra derivada de MDT05, CC-BY 4.0 [scne.es](https://www.scne.es) (IGN/CNIG, Espanha) | `es_cat`, `es_jar`, `es_jer`, `es_mad`, `es_mon`, `es_ped`, `es_val` |
| Tarquini S., I. Isola, M. Favalli, A. Battistini, G. Dotta (2023). TINITALY, a digital elevation model of Italy with a 10 meters cell size (Version 1.1). Istituto Nazionale di Geofisica e Vulcanologia (INGV). https://doi.org/10.13127/tinitaly/1.1 (CC BY 4.0) | `it`, `it_imo`, `it_mug` |
| Service public de Wallonie (SPW), [Relief de la Wallonie, MNT 2021-2022](https://geoportail.wallonie.be/catalogue/a004e570-99d6-4fe5-b83d-49b774409278.html), CC BY 4.0, modificado | `be` |
| [Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) (Mapzen), com os avisos logo abaixo | `ae`, `ar`, `at`, `at_ost`, `au_ade`, `au_mel`, `az`, `be-1947`, `be`, `be_niv`, `be_zol`, `bh`, `bh_out`, `br_int`, `br_jac`, `ca_mos`, `ca_mtt`, `ca_ste`, `ch`, `cn`, `de`, `de_avu`, `de_hoc-1970`, `de_hoc`, `de_nur`, `gb`, `gb_ain`, `gb_bra`, `gb_don`, `hu`, `in`, `indy`, `jp`, `jp_aid`, `jp_suz`, `kr`, `ma`, `mx`, `my`, `pt_alg`, `pt_est`, `pt_lis`, `pt_por`, `qa`, `ru`, `sa`, `se`, `sg`, `tr`, `za`, `za_eas` |
<!-- /lugares -->

Avisos das Terrain Tiles:

- Australia terrain data © Commonwealth of Australia (Geoscience Australia) 2017
- Austria terrain data © offene Daten Österreichs – Digitales Geländemodell (DGM) Österreich
- Canada terrain data contains information licensed under the Open Government Licence – Canada
- Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers
- Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration
- Mexico terrain data source: INEGI, Continental relief, 2016
- United Kingdom terrain data © Environment Agency copyright and/or database right 2015. All rights reserved
- United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey

Os marcos de cada pista (`marcos3d.js`: o túnel de Mônaco, a esfera de Las Vegas, a roda-gigante de Singapura e os
outros) foram modelados para o jogo, em `ferramentas/corrida3d/src/marcos/`, sem modelo de terceiros.

## Fotos olhadas para acertar carros, capacetes e pistas

Os carros, as pinturas e os capacetes foram modelados e pintados para o jogo a partir de fotos e de desenhos de perfil do
Wikimedia Commons, sobretudo os preparados por Auge=mit (CC BY-SA 4.0). Nenhuma dessas imagens está nos arquivos do jogo. A
lista completa, com o nome de cada arquivo, fica em `ferramentas/corrida3d/REFERENCIAS.md`.

## Programa

O motor usa a biblioteca [three.js](https://threejs.org), licença MIT:

```
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

As logos dos patrocinadores e das equipes têm a lista delas em `assets/marcas/CREDITOS.md`.

## Pinturas da NASCAR Cup (2011 a 2021) e da ARCA (2015 em diante)

As pinturas de `carros/cup-g6-*.js` foram redesenhadas a partir de fotos de TaurusEmerald (CC BY-SA 4.0, Wikimedia Commons).
As de `carros/arca-g6-*.js`, a partir de fotos de TaurusEmerald, Royalbroil, Zach Catanzareti, Caleb Spicer e
CantingWall3286 (CC BY e CC BY-SA); a lista foto por foto está em [CREDITOS-ARCA.md](CREDITOS-ARCA.md).

## Pinturas da IndyCar de 2018 e 2019

As pinturas de `carros/indy18.js` foram redesenhadas a partir de fotos de Willsome429, Michael Barera, Steve (Austin), Talladega87 e
Michael Portaro (CC BY-SA, Wikimedia Commons); a lista foto por foto está em [CREDITOS-INDY18.md](CREDITOS-INDY18.md).
