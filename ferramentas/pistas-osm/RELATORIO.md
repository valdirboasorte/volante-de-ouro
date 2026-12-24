# Traçados do OpenStreetMap

154 traçados novos, 35 circuitos apontando para outro já existente.

## Conferidos à mão depois (dezembro de 2026)

O robô marcava como "ok" quem batia só no comprimento. Olhando desenho por desenho, 34 estavam errados
e foram refeitos. O jogo não usa mais nenhum traçado esquemático.

- **Ovais** (`ferramentas/pistas-manuais.py`): o robô escolhia o "roval" ou um pedaço do misto do miolo.
  Refeitos com as vias do oval: us_ppk, us_iow, us_mis (e ns_mic), ns_lvs, ns_cha, us_tex, us_ken, ns_atl,
  ns_wil, us_irp, us_fon. Doze tinham a largada na reta oposta.
- **O contorno da cidade no lugar da pista** (idem): us_roa era o lago Elkhart, kb_lon era Londrina, us_lbh,
  us_the e kt_she também. bh_out passou a ser o traçado externo de 2020, com 3543 m. kb_cas não tem pista
  no mapa e usa um kartódromo real como modelo.
- **Mapas do Wikimedia Commons** (`ferramentas/pistas-mapas.py`, com autor e licença na tela): us_cle, ca_edm,
  at, dt_die, dt_wun, fe_san, dt_lau (e de_lau), fr_cle (o de 8 km, da F1), fr_rei, it_pes (corria ao contrário),
  de_avu (e dt_ave), au_ade, us_txw, jp_mot, us_tre, br_rio.
- **Continuam aproximados** (`ferramentas/pistas-aprox.mjs`, avisado na tela): it_tar, it_mil, us_lan, us_spr,
  us_syr, us_sac, us_ont, ns_col.

A tabela abaixo é a da primeira passagem do robô; nos circuitos citados acima, vale o que está aqui.

| id | circuito | resultado |
|---|---|---|
| ar_tdh | Termas de Río Hondo | ok: comprimento oficial confere (4820 m contra 4805 m) |
| at | Zeltweg | sem vias de corrida no OSM perto de en:Zeltweg Air Base |
| au_ade | Adelaide | não achei o lugar |
| au_san | Sandown Park | ok: comprimento oficial confere (3154 m contra 3104 m) |
| au_sur | Surfers Paradise | sem vias de corrida no OSM perto de en:Surfers Paradise Street Circuit |
| be_chi | Chimay | 5 vias, 0 anéis, nenhum confere com 4520 m (en:Chimay Street Circuit) |
| be_niv | Nivelles | sem vias de corrida no OSM perto de en:Nivelles-Baulers |
| be_zol | Zolder | ok: comprimento oficial confere (4001 m contra 4010 m) |
| bh_out | Sakhir (traçado externo) | ok: comprimento oficial confere (5420 m contra 5412 m) |
| br_bh | Circuito Pampulha | sem vias de corrida no OSM perto de pt:Circuito Toninho da Matta |
| br_bsb | Autódromo de Brasília | ok: 87 pontos, comprimento oficial confere (5409 m contra 5476 m) |
| br_car | Autódromo de Caruaru | ok: 87 pontos, comprimento oficial confere (3067 m contra 3000 m), sentido suposto |
| br_cas | Autódromo de Cascavel | ok: comprimento oficial confere (3031 m contra 3058 m) |
| br_cgr | Autódromo Orlando Moura | ok: comprimento oficial confere (3441 m contra 3443 m) |
| br_cur | Autódromo de Curitiba | ok: comprimento oficial confere (3684 m contra 3695 m) |
| br_goi | Autódromo de Goiânia | ok: comprimento oficial confere (3829 m contra 3835 m) |
| br_gua | Autódromo de Guaporé | ok: comprimento oficial confere (3082 m contra 3080 m) |
| br_int2 | Interlagos | mesmo circuito de br_int |
| br_lon | Autódromo de Londrina | ok: comprimento oficial confere (3157 m contra 3146 m) |
| br_mog | Autódromo de Mogi Guaçu | mesmo circuito de br_vlc |
| br_rio | Jacarepaguá (oval) | sem vias de corrida no OSM perto de pt:Autódromo de Jacarepaguá |
| br_sal | Circuito de Salvador | não achei o lugar |
| br_scs | Santa Cruz do Sul | ok: comprimento oficial confere (3459 m contra 3531 m) |
| br_tar | Autódromo de Tarumã | ok: comprimento oficial confere (3046 m contra 3390 m) |
| br_vel | Velopark | ok: comprimento oficial confere (2156 m contra 2153 m) |
| br_vel2 | Mogi Guaçu | mesmo circuito de br_mog |
| br_vlc | Autódromo Velocitta | ok: 100 pontos, comprimento oficial confere (3444 m contra 3443 m) |
| ca_edm | City Centre | sem vias de corrida no OSM perto de en:Tokyo Street Circuit |
| ca_mos | Mosport | ok: comprimento oficial confere (3943 m contra 3957 m) |
| ca_mtt | Mont-Tremblant | ok: comprimento oficial confere (4234 m contra 4218 m) |
| ca_tor | Exhibition Place | sem vias de corrida no OSM perto de en:Exhibition Place |
| ca_van | Concord Pacific | sem vias de corrida no OSM perto de en:Concord Pacific Place |
| ch | Bremgarten | sem vias de corrida no OSM perto de en:Circuit Bremgarten |
| de | Nürburgring Nordschleife | ok: sem comprimento oficial; anel mais longo plausível para o tipo (20749 m) |
| de_avu | AVUS | sem vias de corrida no OSM perto de en:AVUS |
| de_lau | Lausitzring | mesmo circuito de dt_lau |
| de_osc | Oschersleben | mesmo circuito de dt_osc |
| de_sac | Sachsenring | ok: comprimento oficial confere (3649 m contra 3671 m) |
| dt_ass | Assen | ok: comprimento oficial confere (4547 m contra 4555 m) |
| dt_ave | AVUS | mesmo circuito de de_avu, que ainda não tem traçado |
| dt_bra | Brands Hatch | mesmo circuito de gb_bra |
| dt_die | Diepholz | sem vias de corrida no OSM perto de en:Diepholz Airfield Circuit |
| dt_don | Donington Park | mesmo circuito de gb_don |
| dt_lau | Lausitzring | ok: comprimento oficial confere (3249 m contra 3256 m) |
| dt_mis | Misano | mesmo circuito de fe_mis |
| dt_nor | Norisring | ok: 40 pontos, comprimento oficial confere (2248 m contra 2300 m), sentido suposto |
| dt_nur | Nürburgring | mesmo circuito de de_nur |
| dt_osc | Oschersleben | ok: comprimento oficial confere (3664 m contra 3668 m) |
| dt_sal | Salzburgring | ok: comprimento oficial confere (4214 m contra 4241 m) |
| dt_wun | Wunstorf | sem vias de corrida no OSM perto de en:Wunstorf Air Base |
| dt_zol | Zolder | mesmo circuito de be_zol |
| es_ara | Alcañiz | ok: comprimento oficial confere (5333 m contra 5345 m) |
| es_jar | Jarama | ok: comprimento oficial confere (3906 m contra 3850 m) |
| es_jer | Jerez | ok: comprimento oficial confere (4430 m contra 4428 m) |
| es_mon | Montjuïc | ok: 109 pontos, comprimento oficial confere (3795 m contra 3791 m), sentido suposto |
| es_nav | Los Arcos | ok: comprimento oficial confere (4296 m contra 4313 m) |
| es_ped | Pedralbes | sem vias de corrida no OSM perto de en:Pedralbes Circuit |
| es_por | Portimão | mesmo circuito de pt_alg |
| es_val | Valência | sem vias de corrida no OSM perto de en:Valencia Street Circuit |
| es_zue | Circuito Internacional | ok: 70 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1761 m), sentido suposto |
| fe_ber | Tempelhof | sem vias de corrida no OSM perto de en:Tempelhof Airport Street Circuit |
| fe_bue | Puerto Madero | sem vias de corrida no OSM perto de en:Puerto Madero Street Circuit |
| fe_dir | Diriyah | sem vias de corrida no OSM perto de en:Riyadh Street Circuit |
| fe_hkg | Central Harbourfront | sem vias de corrida no OSM perto de en:Hong Kong Central Harbourfront Circuit |
| fe_jak | Ancol | 2 vias, 0 anéis, nenhum confere com 2370 m (en:Jakarta International e-Prix Circuit) |
| fe_jed | Jedá | ok: comprimento oficial confere (6165 m contra 6174 m) |
| fe_lbh | Long Beach | mesmo circuito de us_lbh |
| fe_lon | ExCeL | sem vias de corrida no OSM perto de en:Excel London |
| fe_mar | Moulay El Hassan | 2 vias, 0 anéis, nenhum confere com 1701 m (en:Circuit International Automobile Moulay El Hassan) |
| fe_mco | Monte Carlo | mesmo circuito de mc |
| fe_mex | Hermanos Rodríguez | mesmo circuito de mx |
| fe_mia | Biscayne Bay | não achei o lugar |
| fe_mis | Misano | ok: comprimento oficial confere (4218 m contra 4226 m) |
| fe_mos | Moscou | não achei o lugar |
| fe_nyc | Brooklyn | sem vias de corrida no OSM perto de en:Brooklyn Street Circuit |
| fe_par | Les Invalides | sem vias de corrida no OSM perto de en:Paris Street Circuit |
| fe_por | Portland | ok: comprimento oficial confere (3159 m contra 3166 m) |
| fe_pun | Punta del Este | sem vias de corrida no OSM perto de en:Punta del Este Street Circuit |
| fe_rom | EUR | sem vias de corrida no OSM perto de en:Circuito Cittadino dell'EUR |
| fe_san | Parque O’Higgins | ok: 27 pontos, comprimento oficial confere (2034 m contra 2287 m), sentido suposto |
| fe_sao | Anhembi | sem vias de corrida no OSM perto de pt:São Paulo |
| fe_sha | Xangai | mesmo circuito de cn |
| fe_tok | Big Sight | sem vias de corrida no OSM perto de en:Tokyo Street Circuit |
| fr_alb | Albi | ok: comprimento oficial confere (3566 m contra 3565 m) |
| fr_bug | Le Mans Bugatti | ok: 93 pontos, comprimento oficial confere (4197 m contra 4185 m) |
| fr_cae | Caen | não achei o lugar |
| fr_cle | Clermont-Ferrand | ok: comprimento oficial confere (3939 m contra 3975 m) |
| fr_cro | Croix | ok: comprimento oficial confere (1809 m contra 1900 m) |
| fr_dij | Dijon | ok: comprimento oficial confere (3723 m contra 3801 m) |
| fr_led | Lédenon | ok: comprimento oficial confere (3149 m contra 3151 m) |
| fr_lem | Circuit de la Sarthe | ok: 314 pontos, comprimento oficial confere (13560 m contra 13626 m), sentido suposto |
| fr_nog | Nogaro | ok: comprimento oficial confere (3514 m contra 3636 m) |
| fr_pau | Pau | 1 vias, 0 anéis, nenhum confere com 2769 m (en:Pau Grand Prix) |
| fr_rei | Reims | 1 vias, 2 anéis, nenhum confere com 8302 m (en:Reims-Gueux) |
| fr_rou | Rouen | sem vias de corrida no OSM perto de en:Rouen-Les-Essarts |
| gb_ain | Aintree | 1 vias, 1 anéis, nenhum confere com 4828 m (en:Aintree Motor Racing Circuit) |
| gb_bra | Brands Hatch | ok: comprimento oficial confere (3895 m contra 3916 m) |
| gb_cro | Croft | ok: comprimento oficial confere (3295 m contra 3423 m) |
| gb_don | Donington Park | ok: comprimento oficial confere (3995 m contra 4020 m) |
| gb_goo | Goodwood | ok: comprimento oficial confere (3814 m contra 3862 m) |
| gb_kno | Knockhill | ok: comprimento oficial confere (2035 m contra 2039 m) |
| gb_oul | Oulton Park | ok: comprimento oficial confere (4301 m contra 4307 m) |
| gb_sil | Silverstone | mesmo circuito de gb |
| gb_sne | Snetterton | ok: comprimento oficial confere (4789 m contra 4779 m) |
| gb_thr | Thruxton | ok: comprimento oficial confere (3767 m contra 3793 m) |
| in | Buddh | ok: comprimento oficial confere (5120 m contra 5125 m) |
| indy | Indianapolis | ok: comprimento oficial confere (3980 m contra 4023 m) |
| it_bar | Bari | sem vias de corrida no OSM perto de en:Bari Grand Prix |
| it_cre | Cremona | ok: comprimento oficial confere (3702 m contra 3768 m) |
| it_fra | Franciacorta | ok: comprimento oficial confere (2525 m contra 2519 m) |
| it_mil | Brescia–Roma–Brescia | sem vias de corrida no OSM perto de osm:Mille Miglia, Via Molise, Campolongo, Santa Rosa, Conegliano, Treviso, Veneto, 3 |
| it_mis | Misano | mesmo circuito de fe_mis |
| it_mod | Aerautodromo | sem vias de corrida no OSM perto de en:Aerautodromo di Modena |
| it_mon | Monza | mesmo circuito de it |
| it_nap | Posillipo | não achei o lugar |
| it_pes | Pescara | 3 vias, 2 anéis, nenhum confere com 25801 m (en:Pescara Circuit) |
| it_sir | Siracusa | ok: comprimento oficial confere (5285 m contra 5598 m) |
| it_tar | Piccolo Madonie | sem vias de corrida no OSM perto de en:Targa Florio |
| it_val | Vallelunga | ok: comprimento oficial confere (4086 m contra 4085 m) |
| jp | Fuji | ok: comprimento oficial confere (4554 m contra 4563 m) |
| jp_aid | Aida | mesmo circuito de jp_oka |
| jp_aut | Autopolis | ok: comprimento oficial confere (4640 m contra 4673 m) |
| jp_fuj | Fuji | mesmo circuito de jp |
| jp_mot | Twin Ring Motegi | ok: comprimento oficial confere (4812 m contra 4801 m) |
| jp_oka | Okayama | ok: comprimento oficial confere (3700 m contra 3703 m) |
| jp_sug | Sportsland Sugo | ok: comprimento oficial confere (3617 m contra 3704 m) |
| kb_ald | Aldeia da Serra | mesmo circuito de kt_ald |
| kb_bh | Kartódromo RMBH | ok: 69 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1334 m), sentido suposto |
| kb_bir | Kartódromo de Birigui | mesmo circuito de kt_bir |
| kb_cas | Kartódromo de Cascavel | ok: 14 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (851 m), sentido suposto |
| kb_gra | Granja Viana | mesmo circuito de kt_gra |
| kb_int | Kartódromo de Interlagos | mesmo circuito de kt_int |
| kb_lon | Kartódromo de Londrina | ok: 35 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (585 m), sentido suposto |
| kb_par | Kartódromo Paladino | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1261 m) |
| kr | Yeongam | 20 vias, 159933 anéis, nenhum confere com 5615 m (osm:YEONGAM F1 Track) |
| kr_cli | Kartódromo do Clube | genérica do jogo — esquemática |
| kr_est | Kartódromo Estadual | genérica do jogo — esquemática |
| kr_int | Kartódromo do Interior | genérica do jogo — esquemática |
| kr_loc | Kartódromo Municipal | genérica do jogo — esquemática |
| kr_reg | Kartódromo Regional | genérica do jogo — esquemática |
| kt_adr | Adria Karting | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1269 m) |
| kt_ald | Kartódromo Aldeia da Serra | ok: 52 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1154 m), sentido suposto |
| kt_alg | Kartódromo do Algarve | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1799 m) |
| kt_amp | Ampfing | ok: 69 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1058 m) |
| kt_ang | Angerville | ok: 56 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1203 m), sentido suposto |
| kt_ar_car | Kartódromo de Colonia Caroya | ok: 48 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1310 m), sentido suposto |
| kt_ar_evi | Kartódromo de Ciudad Evita | ok: 57 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1021 m), sentido suposto |
| kt_ar_rio | Kartódromo Parque Ciudad de Río Cuarto | ok: 55 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (987 m), sentido suposto |
| kt_ar_zar | Kartódromo Internacional Ciudad de Zárate | ok: 49 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1180 m), sentido suposto |
| kt_bir | Kartódromo Municipal | ok: 60 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1310 m), sentido suposto |
| kt_cam | Campillos | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1581 m) |
| kt_cas2 | Castelletto | ok: 88 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1792 m) |
| kt_chi2 | Chiva | ok: comprimento oficial confere (1424 m contra 1428 m) |
| kt_dou | Dousman | ok: 56 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1024 m), sentido suposto |
| kt_fra | Franciacorta Kart | ok: 58 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1302 m), sentido suposto |
| kt_gen | Horensbergdam | ok: comprimento oficial confere (1317 m contra 1360 m) |
| kt_gra | Kartódromo Granja Viana | ok: comprimento oficial confere (1110 m contra 1110 m) |
| kt_hah | Hahn | ok: 68 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1253 m), sentido suposto |
| kt_int | Kartódromo de Interlagos | ok: 59 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1174 m), sentido suposto |
| kt_ker | Erftlandring | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1096 m) |
| kt_kim | Kimbolton | ok: 57 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1074 m) |
| kt_lem | Circuit Alain Prost | ok: 49 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1796 m) |
| kt_lon | South Garda Karting | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1178 m) |
| kt_new | New Castle Motorsports | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1678 m) |
| kt_nor | Norway | 1 vias, 2 anéis, nenhum confere (osm:Norway) |
| kt_oca | Ocala Gran Prix | 1 vias, 2 anéis, nenhum confere (osm:Ocala Gran Prix) |
| kt_osc2 | Kart Oschersleben | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1019 m) |
| kt_ost | Ostricourt | ok: 83 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1475 m), sentido suposto |
| kt_pfi | PF International | ok: comprimento oficial confere (1381 m contra 1382 m) |
| kt_pit | Pittsburgh Kart | ok: 69 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1312 m), sentido suposto |
| kt_rec | Recas | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1255 m) |
| kt_row | Rowrah | ok: 49 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1024 m) |
| kt_sal | Circuit de Salbris | ok: 74 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1501 m), sentido suposto |
| kt_sar | Circuito Napoli | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1647 m) |
| kt_she | Shenington | ok: 12 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (500 m), sentido suposto |
| kt_sie | Siena Kart | ok: 52 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1073 m) |
| kt_var | Varennes | ok: 59 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1483 m), sentido suposto |
| kt_wac | Prokart Raceland | ok: sem comprimento oficial; anel mais longo plausível para o tipo (1253 m) |
| kt_whi | Whilton Mill | ok: 43 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1043 m), sentido suposto |
| kt_zue | Circuito Internacional | ok: 70 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (1761 m) |
| ma | Ain-Diab | 1 vias, 0 anéis, nenhum confere com 7603 m (en:Ain-Diab Circuit) |
| ns_atl | Atlanta | ok: comprimento oficial confere (2415 m contra 2478 m) |
| ns_bri | Bristol | ok: comprimento oficial confere (846 m contra 858 m) |
| ns_cal | Auto Club Speedway | mesmo circuito de us_fon |
| ns_cha | Charlotte | ok: comprimento oficial confere (2414 m contra 2414 m) |
| ns_chi | Chicagoland | mesmo circuito de us_chi |
| ns_col | LA Coliseum | sem vias de corrida no OSM perto de en:Los Angeles Memorial Coliseum |
| ns_dar | Darlington | ok: comprimento oficial confere (2103 m contra 2198 m) |
| ns_day | Daytona | mesmo circuito de us_day |
| ns_dayj | Daytona (julho) | mesmo circuito de us_day |
| ns_dov | Dover | ok: comprimento oficial confere (1662 m contra 1609 m) |
| ns_gat | Gateway | ok: comprimento oficial confere (2043 m contra 2012 m) |
| ns_hom | Homestead | ok: comprimento oficial confere (2417 m contra 2414 m) |
| ns_ind | Indianapolis | mesmo circuito de indy |
| ns_kan | Kansas | mesmo circuito de us_kan |
| ns_lvs | Las Vegas | ok: comprimento oficial confere (2428 m contra 2414 m) |
| ns_mar | Martinsville | ok: comprimento oficial confere (826 m contra 847 m) |
| ns_mic | Michigan | ok: comprimento oficial confere (3204 m contra 3219 m) |
| ns_nas | Nashville | mesmo circuito de us_nas |
| ns_pho | Phoenix | ok: comprimento oficial confere (1660 m contra 1644 m) |
| ns_poc | Pocono | ok: comprimento oficial confere (4058 m contra 4023 m) |
| ns_ric | Richmond | mesmo circuito de us_ric |
| ns_riv | Riverside | mesmo circuito de us_riv, que ainda não tem traçado |
| ns_roc | Rockingham | ok: comprimento oficial confere (1559 m contra 1513 m) |
| ns_son | Sonoma | mesmo circuito de us_son |
| ns_tal | Talladega | ok: comprimento oficial confere (4309 m contra 4281 m) |
| ns_tex | Texas | mesmo circuito de us_tex |
| ns_wat | Watkins Glen | mesmo circuito de us_wat |
| ns_wil | North Wilkesboro | ok: 11 pontos, comprimento oficial confere (1084 m contra 1006 m), sentido suposto |
| pt_lis | Monsanto | 2 vias, 4 anéis, nenhum confere com 5440 m (en:Circuito de Monsanto) |
| pt_por | Porto | sem vias de corrida no OSM perto de en:Circuito da Boavista |
| se | Anderstorp | ok: comprimento oficial confere (4017 m contra 4025 m) |
| se_kri | Råbelövsbanan | sem vias de corrida no OSM perto de en:Råbelövsbanan |
| us_atl | Road Atlanta | ok: 83 pontos, comprimento oficial confere (4090 m contra 4088 m) |
| us_bar | Barber Motorsports | ok: comprimento oficial confere (3720 m contra 3830 m) |
| us_bel | Belle Isle | sem vias de corrida no OSM perto de en:Raceway at Belle Isle Park |
| us_chi | Chicagoland | ok: comprimento oficial confere (2468 m contra 2446 m) |
| us_cle | Burke Lakefront | sem vias de corrida no OSM perto de en:Cleveland Burke Lakefront Airport |
| us_dal | Fair Park | sem vias de corrida no OSM perto de en:Fair Park |
| us_day | Daytona International | ok: comprimento oficial confere (4018 m contra 4023 m) |
| us_det | Detroit | ok: 2 pontos, comprimento oficial confere (2514 m contra 2647 m), sentido suposto |
| us_duq | DuQuoin | ok: comprimento oficial confere (1680 m contra 1600 m) |
| us_fon | Auto Club Speedway | ok: 44 pontos, comprimento oficial confere (3280 m contra 3219 m), sentido suposto |
| us_gat | World Wide Technology | ok: comprimento oficial confere (2043 m contra 2012 m) |
| us_hom | Homestead-Miami | ok: comprimento oficial confere (2417 m contra 2414 m) |
| us_iow | Iowa Speedway | ok: comprimento oficial confere (1419 m contra 1408 m) |
| us_irp | IRP | ok: comprimento oficial confere (2414 m contra 2414 m) |
| us_kan | Kansas Speedway | ok: comprimento oficial confere (2477 m contra 2414 m) |
| us_ken | Kentucky Speedway | ok: comprimento oficial confere (2414 m contra 2414 m) |
| us_lag | Laguna Seca | ok: comprimento oficial confere (3601 m contra 3602 m) |
| us_lan | Langhorne | sem vias de corrida no OSM perto de en:Langhorne Speedway |
| us_lbh | Long Beach | ok: 10 pontos, comprimento oficial confere (3342 m contra 3167 m), sentido suposto |
| us_lv | Caesars Palace | 8 vias, 0 anéis, nenhum confere com 6201 m (en:Las Vegas Strip Circuit) |
| us_mdo | Mid-Ohio | ok: comprimento oficial confere (3646 m contra 3634 m) |
| us_mea | Meadowlands | sem vias de corrida no OSM perto de en:Meadowlands Sports Complex |
| us_mil | Milwaukee Mile | ok: comprimento oficial confere (1663 m contra 1633 m) |
| us_mil_r | Milwaukee Mile | ok: comprimento oficial confere (1663 m contra 1633 m) |
| us_mis | Michigan Speedway | ok: comprimento oficial confere (3204 m contra 3219 m) |
| us_nas | Nashville Superspeedway | ok: comprimento oficial confere (2116 m contra 2140 m) |
| us_naz | Nazareth Speedway | ok: comprimento oficial confere (1525 m contra 1522 m) |
| us_nsh | Circuito de Nashville | não achei o lugar |
| us_ont | Ontario Motor Speedway | ok: comprimento oficial confere (2382 m contra 2317 m) |
| us_phx | Phoenix | sem vias de corrida no OSM perto de en:Phoenix Street Circuit |
| us_poc | Pocono | ok: comprimento oficial confere (4058 m contra 4023 m) |
| us_por | Portland | ok: comprimento oficial confere (3159 m contra 3166 m) |
| us_ppk | Pikes Peak | ok: comprimento oficial confere (1624 m contra 1619 m) |
| us_ric | Richmond Raceway | ok: comprimento oficial confere (1178 m contra 1207 m) |
| us_riv | Riverside | sem vias de corrida no OSM perto de en:Riverside International Raceway |
| us_roa | Elkhart Lake | ok: 231 pontos, sem comprimento oficial; anel mais longo plausível para o tipo (6474 m), sentido suposto |
| us_sac | Sacramento Mile | 2 vias, 0 anéis, nenhum confere (en:California Exposition) |
| us_seb | Sebring | ok: comprimento oficial confere (5866 m contra 6019 m) |
| us_son | Sonoma Raceway | ok: comprimento oficial confere (4049 m contra 4056 m) |
| us_spr | Springfield Mile | não achei o lugar |
| us_stp | St. Petersburg | ok: 55 pontos, comprimento oficial confere (2903 m contra 2897 m), sentido suposto |
| us_syr | Syracuse Mile | 4 vias, 0 anéis, nenhum confere com 400 m (en:Five Mile Point Speedway) |
| us_tex | Texas Motor Speedway | ok: comprimento oficial confere (2414 m contra 2414 m) |
| us_the | Thermal Club | ok: comprimento oficial confere (7237 m contra 8208 m) |
| us_tre | Trenton Speedway | ok: 54 pontos, comprimento oficial confere (2520 m contra 2414 m), sentido suposto |
| us_txw | Texas World Speedway | sem vias de corrida no OSM perto de en:Texas World Speedway |
| za_eas | East London | ok: 53 pontos, comprimento oficial confere (3900 m contra 3920 m), sentido suposto |
