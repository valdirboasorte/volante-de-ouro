# Modo Proprietário

O jogador é o dono de uma organização automobilística: não pilota e não fica no muro dos boxes. Ele funda ou compra, contrata quem decide o esporte, negocia com marcas reais, constrói estrutura e expande para outras categorias, por décadas.

Este documento descreve como o modo foi construído, o que é fato e o que é simulação, como testar e o que ainda falta.

## Como entrar

- Na abertura, use o cartão **Proprietário** ("Construa um império") ou o item **Proprietário** na barra lateral do site.
- Depois da primeira campanha, aparece **Continuar como proprietário**.
- As campanhas ficam em **Jogos salvos**, junto com as dos outros modos.
- Para testar, `index.html#proprietario` abre direto a última campanha.

## Arquitetura

O modo foi escrito inteiro fora dos scripts embutidos do `index.html`, porque o hash do multiplayer é calculado deles. O `index.html` ganhou só HTML estático: o cartão, o botão de continuar, as duas telas vazias e as tags `<script src>`/`<link>`. O teste `testes/dono-modos.js` confere que o hash continua o do último commit (47f424fc50d7f5d0).

| Arquivo | Papel |
|---|---|
| `assets/dono/nucleo.js` | Estado da campanha (`Dono.p`), acaso com semente, tempo de 52 semanas, compressão LZW do save, várias campanhas, ponto de restauração, migração, verificação de integridade, `Dono.em` (opera uma divisão no motor do chefe) |
| `assets/dono/financas.js` | Diário único do grupo (mês, ano, extrato), plano de contas, transferências internas, crédito e dívidas, crise e falência, avaliação da empresa, patrimônio e capital de giro |
| `assets/dono/org.js` | Tipos de organização, histórias do dono e traços, filosofias, emblema gerado (SVG), reputação (quatro indicadores) e valor da marca |
| `assets/dono/pessoal.js` | Diretoria, chefes de equipe reais e gerados, mercado, contratação, renovação, bônus, promoção, demissão, moral, pedidos e assédio dos rivais, organograma e quadro estimado |
| `assets/dono/divisoes.js` | Categorias da época, regras de entrada, equipes à venda, criar, comprar, vender e fechar divisão, o chefe contratado operando inverno e corridas, relatório de corrida, subida de categoria |
| `assets/dono/patrocinio.js` | Marcas reais, disponibilidade no tempo, compromisso histórico, afinidade, propostas, negociação, contratos, exclusividade, parcelas, bônus, metas, satisfação e renovação |
| `assets/dono/engenharia.js` | Instalações do grupo, programas de pesquisa por categoria, ganchos de desempenho no motor do chefe, indústria de carros de rua (montadoras) |
| `assets/dono/mundo.js` | Agenda, caixa de decisões com prazo, acontecimentos da semana, mercado das organizações rivais |
| `assets/dono/jogo.js` | Criar a campanha, avançar o tempo, começar temporada, balanço, virada do ano, expansão, participações |
| `assets/dono/temporada.js` | A temporada como jogo: o fim de semana de corrida (o tempo para na véspera, grid real, ordem do domingo), as metas da temporada, os marcos, o radar de caixa e o avanço que para em decisão nova ou prazo vencendo |
| `assets/dono/mercado.js`, `ui-mercado.js` | O mercado de profissionais e de pilotos, favoritos, contrapropostas, renovações, transferências, evolução dinâmica e as telas de Funcionários e Pilotos |
| `assets/dono/cartas.js` | As cartas do domingo: uma situação por fim de semana, com prêmio e risco |
| `assets/dono/decisoes.js` | O que chega à mesa do dono: imprevistos do paddock, pacotes e projetos do carro, caixa da divisão e as escolhas entre as equipes do grupo |
| `assets/dono/grande.js` | A grande corrida do ano em três atos |
| `assets/dono/cerimonia.js` | Os momentos de transmissão: tarjas (lower thirds), luzes de largada, bandeirada com o resultado, fim do ano, medalhas dos marcos; tudo pulável e trocado por tarja com a chave de movimento desligada |
| `assets/dono/pintura.js` | O carro de cada divisão (monoposto, monoposto antes de 1968, turismo, protótipo) com as marcas escritas nos espaços vendidos |
| `assets/dono/ui.js`, `ui-paginas.js`, `dono.css` | Assistente de criação em seis passos, casca da central (trilho, placar, ano em faixas) e as 14 áreas |
| `assets/dono/palco.js`, `palco.css` | O guia do circuito: tokens de noite (asfalto) e de dia (concreto), os três setores, a abertura de cada área (o campo do setor liso, sem listras), o traçado real do próximo circuito, o marcador do índice, a volta do ano, foto com versão de celular, placa escolhível, créditos, monograma, placa tipográfica de marca, parede de patrocínio |
| `assets/dono/ui-assistente.js` | O assistente de fundação em seis passos (perfil, dono, identidade com vitrine ao vivo, época e série, chefe, cartão de lançamento) |
| `assets/dono/fotos.js`, `assets/dono/fotos/` | Catálogo das 42 fotos do modo (webp de 1600 e 800 px) com autor, licença e página; gerado por `ferramentas/dono/fotos.py` a partir de `assets/dono/fotos/credits.json` |
| `assets/i18n/dono-dados.js`, `assets/i18n/dono-ui.js` | Tradução para inglês, espanhol e japonês: nomes dos dados (tipos, cargos, setores, espaços, contas) e textos da interface e das mensagens. Linhas `[pt, en, es, ja]`, carregadas antes de `runtime.js`. Só preenchem lacunas: uma frase que os outros modos já traduzem continua com a tradução deles |
| `dados/dono-marcas.js` | 288 marcas reais (carregadas só quando o modo abre) |
| `dados/dono-pessoas.js` | 69 chefes de equipe e dirigentes reais (carregados só quando o modo abre) |
| `ferramentas/dono/jogar.js` | O modo em texto, pelos mesmos botões e campos da tela, para testes de jogo (pessoas ou agentes). Sessões em `.playtest/` (fora do git), até três execuções ao mesmo tempo |

### O que foi reaproveitado

Cada divisão é uma equipe completa do modo chefe (`C`): grid real da época, mercado de pilotos reais com contratos, engenheiros reais, carro, instalações, teto de gastos e a corrida estatística (`Chefe.correr`). Não existe segunda engine de corrida.

### Ganchos no motor do chefe

Os ganchos só agem quando a equipe em operação é uma divisão do dono:

- `Chefe.lancar` ganha um ouvinte, e tudo o que a divisão lança cai também no diário do grupo.
- `Chefe.eficiencia` recebe o bônus das instalações do grupo e dos programas de pesquisa.
- `Pecas.delta` recebe o ganho por tipo de pista dos programas de pesquisa.
- `Chefe.evoluir` e `Chefe.vagasAcademia` passam a contar a academia do grupo.

O teste `testes/dono-modos.js` roda carreiras de chefe e de piloto com e sem o modo carregado e confere que o resultado é idêntico.

### Saves

- **Onde ficam:** cada campanha em `vdo_dono_<id>`, comprimida e com soma de verificação; a lista em `vdo_dono_idx`.
- **Gravação conferida:** antes de gravar, o texto comprimido é aberto de novo e comparado com o original.
- **Ponto de restauração:** a cada virada de ano fica uma cópia em `vdo_dono_<id>_rest`, que é aberta se o save principal estragar.
- **Outros modos:** `vdo_save` e `vdo_chefe` não são tocados.
- **Tamanho:** uma campanha de 50 anos com três divisões ocupa cerca de 225 KB.

### Determinismo

O acaso do motor do chefe (`R`, que usa `Math.random`) é trocado por um gerador com a semente da campanha durante cada operação. A semente é derivada da divisão, do ano e da etapa. O resultado de cada corrida fica gravado, e carregar o jogo nunca corre a mesma prova de novo.

## O que é fato e o que é simulação

| Fato (fonte pública, com o verbete no registro) | Simulação (do jogo) |
|---|---|
| Nome, país, setor e ano de fundação de cada marca | Porte, perfil comercial, mercados de interesse, afinidade, valores, metas e satisfação |
| Histórico de patrocínio documentado (com "fim não confirmado" quando a fonte não confirma o último ano) | Propostas, negociação, renovações, acordos das rivais depois de 2026 |
| Nome, nacionalidade, nascimento, morte e carreira de gestão dos chefes reais | Competência e estilo dos chefes, salários, chance de aceitar |
| Pilotos, grids, calendários e regulamentos (os mesmos do jogo) | Executivos, chefes gerados (marcados como fictícios) |
| Taxa da F1 a partir de 2021 na ordem da taxa antidiluição de US$ 200 milhões | Custos por categoria, preços de equipes, avaliação da empresa, crédito, indústria |

### Verificação dos dados reais

Os 69 chefes e as 288 marcas foram conferidos registro a registro contra a Wikipedia em inglês em dezembro de 2026, por agentes de pesquisa, e as correções foram aplicadas.

- **Datas não confirmadas:** onde a fonte não confirma uma data, o registro está com confiança média (`'m'`) ou com fim marcado como não confirmado.
- **Marcas sem verbete:** cinco marcas brasileiras sem verbete em inglês (Stone, Intelbras, Randoncorp, Moura, Fras-le) têm o site oficial como fonte.

Nada é marcado como "verificado". As marcas aparecem com a logo da empresa (`assets/marcas/`, fontes em `assets/marcas/CREDITOS.md`), no desenho que cada uma usava naquele ano, e o uso do nome e da logo na simulação não indica parceria real.

### A história é respeitada até 2026

- **Patrocínio:** uma marca que a história põe com outra equipe naquela série e naquele ano está indisponível. Se a equipe da história é a sua (você a comprou), a marca vira parceira histórica e se interessa mais.
- **Época da marca:** uma marca só aparece depois de fundada. Cigarro só entre 1968 e 2006.
- **Pessoas:** um chefe só aparece a partir da carreira de gestão dele e enquanto vivo. Quem estava empregado na história naquele ano custa uma rescisão.
- **Rivais:** até 2026, os acordos comerciais das rivais não ganham nome (a marca aparece só como ocupada); depois, a simulação diz quem fechou com quem.

## Regras principais

- **Entrada:** fora da F1, basta dinheiro para um ano e uma estrutura mínima. Na F1, a entrada pede:
  - reputação empresarial 40 e capacidade técnica 32;
  - caixa para 1,3 ano mais a inscrição (`Chefe.taxaF1`);
  - aprovação da federação a partir de 1990;
  - vaga no grid, com no máximo 13 equipes.

  Comprar uma equipe inscrita dispensa a taxa.
- **Chefe de equipe:** a competência dele pesa no olho para pilotos, na negociação, na divisão do orçamento, nos projetos de peça, no acerto e nas escolhas dos imprevistos. A autonomia é decidida pelo dono:
  - **total:** o chefe decide tudo do esporte;
  - **com aprovação:** contratos acima de um limite de salário passam pelo dono;
  - **só operação:** pilotos só com o dono.

  Na F1 desde 2016, o chefe só escala quem tem superlicença. Nenhuma divisão fica sem chefe: quem sai é substituído por um interino.
- **Dinheiro:**
  - A divisão tem o caixa dela e a holding o do grupo.
  - Transferências internas se anulam no consolidado.
  - A cobertura automática (opcional) cobre o caixa negativo das divisões no fim do mês.
  - Juros são despesa; a amortização é movimento de capital.
- **Crise e falência:**
  - Caixa consolidado negativo no fim do mês abre uma crise de 16 semanas.
  - Quando o prazo acaba, os credores comparam o buraco com o valor dos ativos. Se o buraco passa de 45%, é falência; se não, um fundo entra no capital.
  - Abaixo de 50% de participação, um conselho de sócios pode tirar o dono.
- **Desempenho:** o dinheiro não compra desempenho infinito:
  - vale a fronteira técnica do modo chefe;
  - na F1, vale o teto de gastos (a pesquisa conta nele);
  - nas categorias de acesso, a estrutura do grupo rende só um quarto, porque o carro é quase igual para todos.
- **Um campeonato, uma divisão:** a mesma categoria de acesso aparece na escada de várias séries (a Fórmula 4 Alemã serve à F1, ao Endurance, à Stock, ao DTM e à Fórmula E), mas o campeonato é um só: a organização tem no máximo uma divisão em cada categoria (`Div.requisitos` compara a categoria, não a série).
- **Exclusividade:** marcas da mesma categoria de produto não dividem a equipe (combustível com lubrificante, bancos, cervejas...). Cada regra pode ser desligada.

## A temporada como jogo

Depois dos testes de jogo de 2026-12-19 (três agentes jogaram de três a quatro temporadas cada um; notas de 3 a 5 de 10, "simulador de planilha"), o ano do dono ganhou ritmo, sempre em cima das regras que já existiam:

- **Fim de semana de corrida** (`Dono.Fds`): no modo "decidir" (o padrão), o avanço para na véspera de cada GP. A visão geral mostra o grid real (a classificação simulada e guardada, a mesma que a corrida usa: `Chefe.gridDaEtapa` dentro de `Dono.comSemente`), a chance de chuva e a ordem do domingo: atacar (estratégia de ataque nos dois carros e motor na potência máxima), normal ou poupar o carro, e a ordem de equipe. São as decisões do motor do chefe (`C.decisao`); valem só para aquele domingo e voltam ao normal depois da corrida. O botão vira "Largar o GP …". "Deixar os fins de semana com o chefe" (`p.fdsModo = 'chefe'`) volta ao fluxo antigo.
- **Metas da temporada** (`Dono.Metas`): três por ano, geradas dos números da organização (a posição do ano anterior da divisão principal, pontos ou pódios de uma segunda divisão, o caixa no fim do ano, o patrocínio). No inverno o dono pode subir cada meta (o prêmio e o castigo dobram). O balanço cobra em reputação e na confiança do conselho, se houver um. Meta de uma divisão vendida é cancelada, sem castigo. Uma organização sem divisão (só com participações) recebe a meta de abrir ou comprar a primeira, que não sobe.
- **Marcos** (`Dono.Marcos`): 20 primeiras vezes e conquistas (primeira largada, primeiro pódio, primeira vitória, dobradinha, títulos, F1, um ano no azul, ano perfeito…), com data, na história. Um save antigo recebe os que já valiam sem festa.
- **Radar de caixa** (`Dono.Radar`): no ritmo dos dois últimos meses, em quantas semanas o caixa zera e como o ano termina; no inverno, o plano do ano (projeção das divisões, academia, patrocínio contratado). Avisa uma vez por nível (amarelo, vermelho), antes da crise.
- **Decisões que não somem:** o avanço para quando chega uma decisão nova (pelo id, não pela contagem) e na véspera de um prazo vencer. Os contratos que acabam no fim do ano abrem uma decisão em outubro (sem resposta, a casa renova). Um pedido de aumento por vez no grupo e um por pessoa por ano; uma proposta de compra por divisão por temporada.
- **Economia:** a venda de uma divisão custa 7%; uma equipe comprada vale o que se pagou e a conta do jogo assume em quatro anos; a proposta por uma equipe comprada fica em 92% do preço pago no ano da compra e cresce no máximo 10% por temporada sobre ele (a equipe que só trocou de dono não multiplica de valor); uma equipe vendida não volta à vitrine por três anos. Pedido de proposta de patrocínio: um a cada três semanas por divisão, com chance de recusa. A academia de pilotos começa fechada e mostra o custo; o dono promove da academia para reserva e da reserva para titular.
- **Dados:** quem a história põe no comando de uma equipe comprada continua no cargo; os pilotos de uma equipe comprada recebem a nacionalidade dos pilotos reais daquele ano; marcas com nome de época (BR Distribuidora, PagSeguro, Visanet) e o Spotify a partir de 2008; divisão de acesso com o nome da categoria (Aurora Fórmula 3); bilhões em "bi".

## O mercado e a evolução (dezembro de 2026)

`assets/dono/mercado.js` (regras) e `assets/dono/ui-mercado.js` (telas), carregados depois de `temporada.js` e de `ui-paginas.js` (as páginas Funcionários e Pilotos de `ui-paginas.js` ficam substituídas).

- **Mercado de profissionais** (`Dono.MP`, estado em `p.mp`): chefes de equipe, a engenharia de cada divisão (diretor técnico, projetista, aerodinâmica, motores, mecânicos) e a diretoria do grupo. Os chefes reais vêm de `dados/dono-pessoas.js`, agora com 127 nomes de F1, F2, F3, endurance, IndyCar, NASCAR, DTM e Fórmula E (pesquisa nos verbetes da Wikipedia em dezembro de 2026; datas que o verbete não fecha ficam com confiança 'm'). Cada um aparece no ano em que a carreira permite, livre ou sob contrato (aí custa rescisão e, num mês, pode nem atender). Os engenheiros reais são os da F1 (`CH_ENGENHEIROS`). Os gerados ficam de 2 a 12 semanas no mercado e saem, às vezes assinando com uma rival (vira notícia); a lista gira toda semana (`MP.girar`, ganchado em `Dono.Jogo.semana`).
- **Contratar, substituir, demitir**: qualquer cargo, a qualquer momento. Quem estava no cargo sai e a rescisão (metade do que falta do contrato) é paga na hora; a proposta só sai se o caixa cobre as rescisões e três meses de salário. Uma recusa fecha a porta por um mês. A engenharia vive em `C.staff` do motor do chefe e é trocada direto ali (`MP.contratar`, `MP.demitirEng`). Um chefe vindo de outra categoria rende 3 pontos a menos na primeira temporada (`Pes.habAtual`).
- **Filtros**: cargo, divisão, nacionalidade, qualidade mínima, categoria de origem, situação (livres, sob contrato, só reais) e ordem.
- **Fotos**: o retrato de cada pessoa vem do verbete dela na Wikipedia (`pageimages` só com imagens livres; a descrição curta tem de falar de automobilismo), com autor e licença do Commons (`extmetadata`), buscado pelo navegador e guardado em `localStorage` (`vdo_dono_fotos_v1`). Sem foto, o monograma. Os créditos aparecem embaixo de cada lista.
- **Pilotos**: mercado o ano inteiro. No inverno o contrato vale na hora; na temporada vale o pré-contrato (até três por divisão), assinado sozinho no inverno seguinte (`MP.cumprirPre`). Filtros de nacionalidade, nota, potencial, idade e origem; selo Joia para quem tem até 22 anos e potencial alto.
- **Olheiro**: três semanas de viagem (um olheiro por divisão), custo pela categoria. Volta com a nota e o potencial reais de até seis pilotos (os jovens primeiro), inclusive o talento escondido que a estimativa não mostra (`MP.potencial(x, div, semOculto)`).
- **Evolução dinâmica** (`MP.evoluir`, ganchado em `Dono.Jogo.novoAno`): no fim de cada temporada, quem tem até 27 anos ganha além da curva da história, pela idade, pelo papel (titular, reserva, academia), pela estrutura (simulador, academia do grupo), por um chefe formador e pela moral, sem passar do potencial. Fica em `x.devDono`, somado por um embrulho de `Chefe.hab` (só existe em pilotos do dono). A virada do ano mostra a cerimônia "Evolução" com quem subiu e quem caiu; Pilotos → Desenvolvimento tem a curva de cada um.
- **Favoritos** (`p.favs`): a estrela no cartão guarda um funcionário ou piloto; o filtro "Meus favoritos" lista só eles, e a decisão que abre a janela de inverno diz quais estão sem equipe.
- **Contraproposta**: quem recusa por pouco pode pedir um valor, e a resposta é do dono. A chance de aceitar aparece antes de propor.
- **Renovações e transferências**: em outubro, cada contrato que acaba pede uma decisão com o valor que o piloto quer; uma equipe rival pode oferecer dinheiro por um piloto formado em casa (vender, pedir 30% a mais ou segurar). A oferta nunca fica abaixo do que ele custaria num ano de salário de mercado (1,25 vez até os 28 anos).
- **Promoção**: o reserva que já rende mais do que um titular pede o carro.
- **Treino livre 1**: num fim de semana, o reserva ou o melhor da academia pode andar no lugar de um titular. Ele evolui um pouco e o titular fica menos contente.
- **Anúncio**: uma contratação de nota 84 ou mais (piloto: 86) ganha a tela cheia por três segundos.

## Cartas, decisões e a grande corrida (dezembro de 2026)

Dez agentes jogaram dez cenários (rodadas 3 e 4 em `.playtest/relatorios/`, notas de 4 a 7 de 10). O que mais faltava era escolha entre uma corrida e outra; daí estas mecânicas. Todas valem só para quem decide os fins de semana: com o chefe no comando, tudo corre como antes.

- **Cartas do domingo** (`Dono.Cartas`, `K.BARALHO`): uma por fim de semana, sem repetir em menos de quatro. O desafio do patrocinador, o duelo com a equipe vizinha, a peça sem teste, o acerto para a chuva, a conversa antes da largada, os convidados, o envelope sem remetente e a corrida em casa. As apostas olham o resultado da pista; o ritmo entra na nota dos pilotos só naquele domingo. Sem escolha vale a opção neutra.
- **Imprevistos do paddock** (`T.paddock`): os acontecimentos do motor do chefe (`CH_EVENTOS`) chegam ao dono com a chance de cada saída à vista. A chance mostrada é a que o motor usa (`ferramentas/dono/chances.js` confere).
- **Pacotes e projetos** (`X.pacotes`, `X.projeto`): quando a fábrica pode melhorar o carro, o dono vê custo, chance, ganho e em que lugar do grid o carro ficaria. Na F1 e no WEC, três vezes por ano, é um projeto de peça.
- **Caixa da divisão** (`X.caixa`): com menos de um mês de operação, o dono manda dinheiro, liga a cobertura automática, manda cortar gastos ou deixa como está.
- **Escolhas do grupo** (`X.GRUPO`): com duas divisões ou mais, a cada dois meses e sem repetir enquanto houver outro que caiba (`p.grupoUsados`): a vaga no simulador, o engenheiro emprestado, o patrocinador que quer mudar de carro (só se o espaço estiver livre e não houver marca do mesmo ramo), a briga dos dois chefes na imprensa e o evento no dia do treino.
- **A grande corrida do ano** (`Dono.Grande`): Le Mans, Daytona 500, Indianápolis, Mônaco… ou a última etapa. No lugar da carta, três atos comandados do muro, cada um com a chance e o que está em jogo. O resultado vai para dois medidores, o ritmo e a saúde do carro, e a corrida acontece com eles. O histórico fica em `p.grandes`.
- **Rival do ano** (`Dono.Rival`, `assets/dono/rival.js`): antes da primeira corrida o dono escolhe quem quer bater, entre uma equipe mais fraca, uma do mesmo nível e uma mais forte (`R.candidatas`, pela força do carro). Cada corrida vale um ponto para quem chegar na frente. Na metade do campeonato, com o placar vivo, o rival propõe dobrar a aposta; dá também para pagar por um engenheiro dele. A última corrida fecha o duelo: ganhar rende reputação, popularidade e um bônus; perder custa reputação e moral. O histórico fica em `p.rivais`.
- **O que deu** (`Dono.desfecho`, `Dono.desfechos`): a visão geral lista o resultado das decisões das últimas três semanas, inclusive as que venceram sem resposta.
- **Quem não largou:** um piloto que não passa da classificação ou não é liberado aparece no relatório, na bandeirada e nas notícias com o motivo (`rel.fora`). Na F1 dos anos 80 isso acontece com as equipes pequenas.
- **Decisões de dinheiro vivas** (`X.refrescar`): o texto e os valores acompanham o caixa de cada semana, e a decisão sai da mesa quando o dinheiro volta.
- **Crise** (`mundo.js`): vender um piloto, trazer um sócio, tomar um empréstimo ou cortar custos, com quanto cada saída cobre do buraco.
- **Abertura da temporada** (`F.abrir`): a temporada abre num passo só dela, e a primeira corrida também tem fim de semana. Até ela, o radar de caixa segue o plano do inverno.
- **Políticas da divisão**: em Divisões, o dono escolhe quem decide pacotes, caixa e fins de semana.

## Assistir à corrida (`assets/dono/assistir.js`)

Na véspera, cada divisão com carro no grid tem **Largar e assistir**: a corrida inteira na pista 2D (ou no mapa), com a velocidade de 1× a 64×, pausa, câmera livre e os sons gravados. É opcional; **Largar** resolve na hora, como sempre.

- A corrida escolhida roda no motor da corrida ao vivo (`Gp`) até a bandeirada, com o grid da véspera, a ordem do domingo e a ordem de equipe. Esse é o resultado que vale e que é salvo.
- A tela repete a mesma corrida, com a mesma semente. Fechar o jogo no meio não perde nem muda nada (`testes/dono-assistir.js` confere carro por carro).
- O dono não comanda: a equipe decide paradas e rádio. Os avisos com o resultado esperam a transmissão acabar.

## Testes de jogo com agentes

`node ferramentas/dono/jogar.js <sessão> <comando>` joga o modo em texto: `novo`, `tela`, `clicar <n> [valor]`, `clicar <n> 2x` (botões de confirmação), `ir <área>`, `avancar [vezes]` (para em decisão nova, fim de semana ou balanço) e `noticias`. Cada tela sai com os controles numerados. Notas da rodada 5 (2026-12-22), nos mesmos cenários de antes: garagem na Stock Car 7,5 (era 5), F1 de 1988 7 (era 4), DTM de 2012 7 (era 5,5). As sessões ficam em `.playtest/<sessão>.json` e os relatórios em `.playtest/relatorios/`. Três travas em `.playtest/.trava0` a `.trava2` deixam até três execuções ao mesmo tempo; as outras esperam a vez.

## Campanhas

- Cada organização é uma campanha própria (`vdo_dono_<id>`), listada em "Jogos salvos". O cartão da abertura continua a última aberta.
- **Nova organização** (menu lateral e painel "A campanha" na página Organização): salva a campanha aberta e abre o assistente; a anterior continua guardada. O mesmo painel lista as outras campanhas para abrir sem sair do modo (`U.trocar`).
- **Encerrar a carreira:** `Dono.Jogo.encerrar()` grava `p.fim = { motivo: 'aposentadoria', … }`, como a falência e a saída pelo conselho já faziam. A campanha fica para consulta, sem decisões, e o índice marca `fim` e "carreira encerrada". O botão pede um segundo clique em até 5 segundos (`U.confirmar`).

## Testes

```
node testes/dono.js          78 verificações: criação, patrocínio, pessoas, economia, corridas, saves, interface, temporada como jogo
node testes/dono-mercado.js  18 verificações: mercado, contratação, evolução, contratos
node testes/dono-cartas.js   21 verificações: cartas do domingo, apostas, radar de caixa
node testes/dono-decisoes.js 20 verificações: paddock, pacotes, projetos, caixa, grupo, abertura do ano, a grande corrida
node testes/dono-rival.js    13 verificações: rival do ano, o que deu, caixa vivo, dilemas do grupo, quem não largou
node testes/dono-assistir.js 14 verificações: a corrida vista na tela é a que ficou salva
node testes/dono-modos.js     4 verificações: chefe e piloto idênticos, hash do multiplayer, nenhum script embutido
node testes/dono-longo.js 50 14 verificações: oito cenários de economia e uma campanha de 50 anos
```

Todos entram em `node testes/rodar.js`. Só os deste modo, quatro por vez: `node ferramentas/dono/testar.mjs` (com uma palavra, roda só as suítes com esse nome). `dono-longo.js` aceita `--parte=1` a `--parte=4`: as quatro partes podem rodar ao mesmo tempo (30 anos em menos de um minuto).

**Rolagem.** `U.ir` só volta ao topo quando a tela muda. Um filtro, um cartão aberto ou “mostrar mais” redesenham no lugar, com o que foi clicado como âncora (ele não foge do cursor). Abrir uma ficha que ficou fora da vista leva até ela; fechar devolve o dono ao ponto da lista em que ele estava. No computador, a ficha mais alta que a janela rola por dentro e o botão da proposta fica sempre visível. `.playtest/rola.js` mede isso no navegador (`await T()`).

**Cenários medidos** (`dono-longo.js`):

| Cenário | Resultado |
|---|---|
| Equipe pequena, Stock Car | Chega a quatro ou mais patrocinadores; abre a IndyCar |
| Equipe média, IndyCar | Não quebra, mas sofre (sem resultado, sem patrocínio grande) |
| Montadora | Sobe da base até a F1 em 2016 |
| Bilionário, F1 2026 | Estreia em 9º; dinheiro não compra o primeiro ano |
| Grupo multicategoria | Chega a quatro divisões |
| Garagem sem dinheiro | Sobrevive diluída |
| Organização endividada | Paga as parcelas |
| Equipe grande comprada | Não quebra |
| 50 anos, de 1975 a 2025 | Nenhum estado inconsistente; save de 225 KB |

## Limitações conhecidas

1. **Tradução:** as telas do modo estão em português, inglês, espanhol e japonês. Nomes próprios (marcas, pessoas, equipes, pistas, a sua organização) não são traduzidos: o modo entrega a lista deles ao tradutor (`VDO_LANGUAGE_NAMES`). As datas saem no formato de cada língua. Mensagens raras que o levantamento não alcançou podem aparecer em português; para conferir, abra a central com o idioma escolhido e rode `VDO_I18N.audit(texto, 'en')` no console.
2. **Datas das corridas:** a semana de cada etapa é aproximada. O banco do jogo tem a ordem das etapas, não o dia.
3. **Rivais:** as organizações rivais agem no plano dos negócios (marcas, funcionários, propostas de compra, disputas de compra de equipe). A composição dos grids e a força das rivais continuam sendo as do motor do chefe (história até 2026, gestão própria depois), sem equipes novas ou saídas criadas pelo dono.
4. **Categorias:** são as sete séries e as categorias de acesso que o jogo simula. GT World Challenge, IMSA, TCR, Supercars, Super Formula e as copas monomarca não estão, porque o jogo não tem grids e calendários delas. A arquitetura aceita uma série nova no banco sem mudar o modo.
5. **Quadro de funcionários:** é uma estimativa a partir da estrutura. O custo de cada área já está nas contas da divisão.
6. **Fusão:** "fundir organizações" está como comprar o controle de uma equipe onde você tem participação. Não há fusão entre dois grupos inteiros.
7. **Pontos da DTM antiga e grids curtos:** a DTM de 2012 pontua 10-8-6 e a F1 de 1990 tem 12 equipes rivais, porque é assim no banco e no motor do jogo, que valem para todos os modos e entram no hash do multiplayer. Não foram mudados aqui.
8. **Pilotos entre divisões:** cada divisão vive num mundo de pilotos próprio (o do modo chefe). O grupo impede o mesmo piloto em duas divisões, mas não há transferência direta de um piloto da academia de uma divisão para outra.

## Visual

A direção é "o guia do circuito" (o contrato está em `.impeccable/surfaces/assets-dono-ui-js.md`; o sistema completo no `DESIGN.md`). O ano é uma volta de um circuito real, as áreas são os três setores dos mapas oficiais de pista e cada resultado fala as cores da cronometragem. O modo segue o tema do jogo: de noite o chão é asfalto grafite (`#121314`), de dia o concreto do pit lane (`#dfddd8`); o índice lateral é asfalto nos dois.

- **Setores:** S1 vermelho (`#e10600`) · A organização (organização, divisões, expansão, funcionários, pilotos); S2 azul (`#1463f0`) · Negócio e técnica (patrocinadores, finanças, mercado, engenharia, infraestrutura); S3 amarelo (`#ffc800`) · A temporada (calendário, resultados, história). A visão geral é a largada, nas cores da organização.
- **Cronometragem e bandeiras:** roxo é vitória (o melhor de todos), branco pódio, verde pontos, cinza sem pontos, vermelho nenhum carro chegou; o radar de caixa usa as bandeiras verde, amarela e vermelha.
- **A cor da organização** é o carro: a capa, as faixas da pintura, o emblema e a ação principal (o bloco inclinado de Avançar e Continuar). `U.varsCor` calcula as versões que leem sobre o asfalto e sobre o concreto.
- **A volta do ano** (`U.volta`): uma pista por divisão, o inverno como o pit lane hachurado com a zebra, as etapas numeradas e coloridas pelo resultado (com a posição embaixo; num calendário com corridas em semanas seguidas, marcas da largura da semana, e a posição só onde cabe) e a placa com a sigla da organização na semana de hoje.
- **A capa** mostra o traçado real do próximo circuito nos três setores (`U.pistaSVG`, os mesmos dados da corrida, com a fonte do traçado; os setores são terços aproximados da volta) e o botão de avançar na própria abertura.
- **Letra:** Archivo larga (125%) e inclinada, em caixa alta, nos títulos; condensada nos rótulos; números tabulares. O título da abertura encolhe para a palavra mais longa caber inteira.
- **Movimento:** o que se faz toda hora é rápido e fica no lugar: trocar de área, abrir um cartão ou responder a uma decisão leva 180 ms, com um deslocamento de no máximo 6 px, sem faixa atravessando a tela. O marcador do índice aparece na área nova e avançar o tempo move a placa da volta do ano. O espetáculo fica para o que é raro: as cinco luzes no começo da temporada, a bandeirada com os nossos carros, a virada do ano, a evolução dos pilotos, uma contratação de peso e os grandes marcos. Avisos, contratos e obras entram como tarjas de transmissão. Tudo pula com um clique ou uma tecla e desliga com a chave de movimento do jogo (`.sem-mov`), que troca as cerimônias por tarjas.
- **Os carros** (`assets/dono/pintura.js`): vetores feitos à mão por decalque. A foto de perfil é posta por baixo do desenho, na mesma escala (calibrada pelos centros das rodas e pela inclinação da câmera), com uma grade, e o contorno é lido ponto a ponto. O turismo vem de um Toyota Corolla sedã (E210) de perfil, levado à forma de corrida da Stock Car Pro Series (12 mais baixo, caixas de roda justas, splitter, saias, difusor, asa no pescoço de cisne, gaiola, piloto e rede atrás do vidro); o monoposto moderno, do McLaren MCL38 de 2024 (metade de baixo em carbono, halo a partir de 2018, a tela do IndyCar a partir de 2020); o protótipo, do Porsche 963 de Le Mans 2023 (com as alturas da categoria, porque a foto foi feita de cima); o antigo, dos monopostos de motor dianteiro dos anos 1950. A tinta da organização fica numa máscara da carroceria; por cima vêm a luz do estúdio (o plano de cima claro até o vinco, a faixa da softbox, a sombra em volta das caixas de roda, os brilhos nas arestas), e carbono, vidro, pneus e rodas (aro com tambor, disco, pinça e porca central) não mudam de cor. Os nomes dos patrocinadores entram antes das rodas, cada espaço com a tinta que tem embaixo, e cabem por inteiro (um teste confere os quatro carros). Cada desenho tem ids próprios. Na vitrine do assistente o carro fica num estúdio de fundo infinito (claro no tema de dia), com a poça de luz e o reflexo no piso alinhado ao toque dos pneus.
- **Nomes longos:** o título da abertura, o nome no índice lateral e a vitrine do assistente medem a palavra mais longa (`U.palavraLonga`) e encolhem até um piso; uma palavra que não cabe nem assim recebe hífens discretos (`U.hifenar`, o navegador só quebra se precisar). Com várias divisões, a volta do ano rotula cada pista pela categoria (o nome inteiro fica na dica) e a placa da organização só aparece na primeira pista.
- **Fotos:** só fotos reais de licença livre, creditadas; pessoas como monograma; marcas compostas em letra. Para trocar ou acrescentar uma foto: `assets/dono/fotos/<chave>.webp` (e `-m.webp`), crédito em `credits.json` e `python ferramentas/dono/fotos.py`.
