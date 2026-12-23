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
