/* Textos da corrida em 3D (pilotar e assistir): [português, inglês, espanhol, japonês].
   Preenche só o que ainda não tem tradução. */
(function(){
  const rows = [
    /* a escolha antes da corrida */
    ['Corrida em 3D', 'Race in 3D', 'Carrera en 3D', '3Dレース'],
    ['Você pilota com a câmera atrás do carro, na visão do piloto ou nas câmeras de TV. A sua ficha deixa o carro mais fácil ou mais difícil de levar no limite.', 'You drive with the camera behind the car, through the driver’s eyes or from the TV cameras. Your ratings make the car easier or harder to take to the limit.', 'Pilotas con la cámara detrás del coche, con la visión del piloto o desde las cámaras de TV. Tu ficha hace que el coche sea más fácil o más difícil de llevar al límite.', 'カメラは車の後方、ドライバー視点、TVカメラから選べる。能力値によって、限界で走らせる難しさが変わる。'],
    ['A mesma corrida, vista de cima. Mais leve, boa para celular simples.', 'The same race, seen from above. Lighter, good for basic phones.', 'La misma carrera, vista desde arriba. Más ligera, buena para móviles sencillos.', '同じレースを真上から見る。軽いので、性能の低いスマホにも向く。'],
    ['A pista decide pela sua ficha e você comanda do muro, como sempre.', 'The track decides from your ratings and you give the orders from the pit wall, as always.', 'La pista decide según tu ficha y tú mandas desde el muro, como siempre.', '結果は能力値で決まり、いつもどおりピットウォールから指示を出す。'],
    ['Este aparelho não tem suporte ao 3D (WebGL 2).', 'This device does not support 3D (WebGL 2).', 'Este dispositivo no admite 3D (WebGL 2).', 'この端末は3D（WebGL 2）に対応していない。'],
    ['Distância da corrida', 'Race distance', 'Distancia de la carrera', 'レース距離'],
    ['Assistir em 3D', 'Watch in 3D', 'Ver en 3D', '3Dで観戦する'],
    ['Câmeras de TV em volta da pista, helicóptero e a bordo dos carros, com a estratégia ao lado.', 'TV cameras around the track, a helicopter and on-board views, with the strategy alongside.', 'Cámaras de TV alrededor de la pista, helicóptero y a bordo de los coches, con la estrategia al lado.', 'コース周りのTVカメラ、ヘリコプター、車載カメラ。戦略はすぐ横で操作できる。'],
    ['Assistir na pista 2D', 'Watch on the 2D track', 'Ver en la pista 2D', '2Dコースで観戦する'],
    ['Seus carros vistos de cima, com a câmera em quem você quiser.', 'Your cars seen from above, with the camera on whoever you want.', 'Tus coches vistos desde arriba, con la cámara en quien quieras.', '自チームの車を真上から見る。カメラは好きな車に合わせられる。'],
    ['Mapa e torre de tempos', 'Map and timing tower', 'Mapa y torre de tiempos', 'マップとタイミングタワー'],
    ['O mapa do circuito, a torre de tempos e o muro, como sempre.', 'The circuit map, the timing tower and the pit wall, as always.', 'El mapa del circuito, la torre de tiempos y el muro, como siempre.', 'コースマップ、タイミングタワー、ピットウォール。いつもの画面。'],
    ['Antes de cada sessão o jogo pergunta: clássica, 2D ou 3D.', 'Before each session the game asks: classic, 2D or 3D.', 'Antes de cada sesión el juego pregunta: clásica, 2D o 3D.', '各セッションの前に、クラシック・2D・3Dのどれにするか確認する。'],
    ['Todas as sessões na corrida em 3D.', 'All sessions in the 3D race.', 'Todas las sesiones en la carrera en 3D.', 'すべてのセッションを3Dレースで行う。'],
    /* o dono assiste */
    ['A corrida inteira em 3D, na pista 2D ou no mapa, na velocidade que você quiser. É opcional: em Largar, o resultado sai na hora.', 'The whole race in 3D, on the 2D track or on the map, at the speed you want. It is optional: with Start, the result comes out right away.', 'La carrera entera en 3D, en la pista 2D o en el mapa, a la velocidad que quieras. Es opcional: con Salir, el resultado sale al momento.', '3D、2Dコース、マップのいずれかでレース全体を好きな速度で観戦する。任意で、「スタート」ならすぐに結果が出る。'],
    /* as câmeras */
    ['Atrás do carro', 'Behind the car', 'Detrás del coche', '車の後方'],
    ['Atrás, mais longe', 'Behind, further back', 'Detrás, más lejos', '車の後方（遠め）'],
    ['Visão do piloto', 'Driver’s view', 'Visión del piloto', 'ドライバー視点'],
    ['Câmera T, em cima do carro', 'T-cam, above the car', 'Cámara T, encima del coche', 'Tカメラ（車体上部）'],
    ['Câmera no bico', 'Nose camera', 'Cámara en el morro', 'ノーズカメラ'],
    ['Roda dianteira', 'Front wheel', 'Rueda delantera', 'フロントホイール'],
    ['Olhando para trás', 'Looking back', 'Mirando hacia atrás', '後方視点'],
    ['Câmeras de TV', 'TV cameras', 'Cámaras de TV', 'TVカメラ'],
    ['Helicóptero', 'Helicopter', 'Helicóptero', 'ヘリコプター'],
    ['Transmissão automática', 'Automatic broadcast', 'Retransmisión automática', '自動中継'],
    ['Câmera', 'Camera', 'Cámara', 'カメラ'],
    ['Câmera (tecla C)', 'Camera (C key)', 'Cámara (tecla C)', 'カメラ（Cキー）'],
    ['Trocar de câmera', 'Change camera', 'Cambiar de cámara', 'カメラを切り替える'],
    ['Trocar de câmera (C)', 'Change camera (C)', 'Cambiar de cámara (C)', 'カメラを切り替える（C）'],
    ['A pista em 3D, com câmeras de TV', 'The track in 3D, with TV cameras', 'La pista en 3D, con cámaras de TV', '3Dのコース（TVカメラ付き）'],
    ['A pista vista de cima', 'The track seen from above', 'La pista vista desde arriba', '真上から見たコース'],
    ['A corrida na pista em 3D', 'The race on the track in 3D', 'La carrera en la pista en 3D', '3Dコースのレース'],
    ['A corrida na pista, vista de cima', 'The race on the track, seen from above', 'La carrera en la pista, vista desde arriba', '真上から見たコースのレース'],
    /* ajustes */
    ['Ajustes do 3D', '3D settings', 'Ajustes del 3D', '3Dの設定'],
    ['Visual da corrida', 'Race view', 'Vista de la carrera', 'レースの表示'],
    ['Qualidade do 3D', '3D quality', 'Calidad del 3D', '3Dの画質'],
    ['Distância da câmera', 'Camera distance', 'Distancia de la cámara', 'カメラの距離'],
    ['Borrão de movimento', 'Motion blur', 'Desenfoque de movimiento', 'モーションブラー'],
    ['Câmera balança com o carro', 'Camera shakes with the car', 'La cámara se mueve con el coche', 'カメラが車と一緒に揺れる'],
    ['Automática', 'Automatic', 'Automática', '自動'],
    ['Leve', 'Light', 'Ligera', '軽量'],
    ['Média', 'Medium', 'Media', '標準'],
    ['Alta', 'High', 'Alta', '高'],
    ['Ultra', 'Ultra', 'Ultra', '最高'],
    /* carregamento */
    ['Baixando o motor 3D', 'Downloading the 3D engine', 'Descargando el motor 3D', '3Dエンジンを読み込み中'],
    ['Montando o circuito', 'Building the circuit', 'Montando el circuito', 'サーキットを構築中'],
    ['Abrindo o céu', 'Opening the sky', 'Abriendo el cielo', '空を準備中'],
    ['Asfaltando a pista', 'Laying the tarmac', 'Asfaltando la pista', '路面を舗装中'],
    ['Erguendo as arquibancadas', 'Raising the grandstands', 'Levantando las gradas', 'スタンドを設営中'],
    ['Plantando as árvores', 'Planting the trees', 'Plantando los árboles', '木を植えている'],
    ['Alinhando os carros', 'Lining up the cars', 'Alineando los coches', '車をグリッドに整列中'],
    ['Tudo pronto', 'All set', 'Todo listo', '準備完了'],
    ['A primeira vez demora um pouco mais: o jogo baixa a pista e monta os carros.', 'The first time takes a little longer: the game downloads the track and builds the cars.', 'La primera vez tarda un poco más: el juego descarga la pista y monta los coches.', '初回は少し時間がかかる。コースを読み込み、車を組み立てるため。'],
    ['Mapa do lugar: © colaboradores do OpenStreetMap', 'Map of the area: © OpenStreetMap contributors', 'Mapa del lugar: © colaboradores de OpenStreetMap', '周辺の地図：© OpenStreetMap contributors'],
    /* avisos */
    ['A placa de vídeo parou de desenhar o 3D: a corrida continua em 2D.', 'The graphics card stopped drawing the 3D: the race goes on in 2D.', 'La tarjeta gráfica dejó de dibujar el 3D: la carrera sigue en 2D.', 'グラフィックカードが3Dの描画を停止した。レースは2Dで続く。'],
    ['Este aparelho não abre o 3D: a corrida segue em 2D.', 'This device cannot open the 3D: the race goes on in 2D.', 'Este dispositivo no abre el 3D: la carrera sigue en 2D.', 'この端末では3Dを開けない。レースは2Dで続く。'],
    ['O 3D não abriu neste aparelho: a corrida segue em 2D.', 'The 3D did not open on this device: the race goes on in 2D.', 'El 3D no se abrió en este dispositivo: la carrera sigue en 2D.', 'この端末で3Dが開かなかった。レースは2Dで続く。'],
    ['Faltou memória de vídeo: o 3D está voltando mais leve.', 'Not enough video memory: the 3D is coming back lighter.', 'Faltó memoria de vídeo: el 3D está volviendo más ligero.', 'ビデオメモリ不足のため、3Dを軽い設定で再開している。'],
    ['Faltou memória de vídeo: o 3D voltou mais leve.', 'Not enough video memory: the 3D is back, now lighter.', 'Faltó memoria de vídeo: el 3D volvió más ligero.', 'ビデオメモリ不足のため、3Dを軽い設定で再開した。'],
    ['Não deu para abrir o 3D nesta corrida. A pista 2D continua valendo.', 'The 3D could not be opened in this race. The 2D track is still available.', 'No se pudo abrir el 3D en esta carrera. La pista 2D sigue disponible.', 'このレースでは3Dを開けなかった。2Dコースは引き続き使える。'],
    ['Não deu para abrir a pista 2D nesta corrida. O mapa continua valendo.', 'The 2D track could not be opened in this race. The map is still available.', 'No se pudo abrir la pista 2D en esta carrera. El mapa sigue disponible.', 'このレースでは2Dコースを開けなかった。マップは引き続き使える。'],
  ];
  for(const [lang, col] of [['en', 1], ['es', 2], ['ja', 3]]){
    const L = window.VDO_LOCALES && window.VDO_LOCALES[lang]; if(!L) continue;
    const tem = new Set(L.pairs.map(p => String(p[0]).replace(/\s+/g, ' ').trim()));
    L.pairs.push(...rows.filter(r => !tem.has(r[0])).map(r => [r[0], r[col]]));
  }
})();
