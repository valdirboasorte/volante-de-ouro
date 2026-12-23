/* ═══ OS PATROCÍNIOS COM MARCA DE VERDADE ═══
   Duas coisas, para os modos Piloto e Chefe e para os carros da corrida 2D (o Modo
   Proprietário já nasceu com marcas reais, em dados/dono-marcas.js):

   1. quem patrocinava cada equipe de verdade naquele ano (Marcas.reais);
   2. as propostas de patrocínio do piloto e do chefe chegam com uma empresa que existe,
      do mesmo setor e, quando dá, do mesmo país da proposta original. Só o nome, o setor
      e o país mudam: valor, prazo, meta e sorteio são os de sempre, então o equilíbrio do
      jogo é o mesmo. Contratos de saves antigos seguem com o nome que tinham até acabar. */
(function(){
'use strict';
const M = window.Marcas, L = window.MARCAS_LISTA;
if(!M || !L) return;
const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const hash = t => { let h = 2166136261; for(const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

/* ── as marcas ── */
/* marcas que patrocinavam carros naquela época e não estão no banco do Modo Proprietário */
const DA_EPOCA = [
  ['acdelco', 'ACDelco', 'pecas', 1974, 0, 'US', 3], ['candy', 'Candy', 'consumo', 1945, 0, 'IT', 3], ['citgo', 'Citgo', 'energia', 1965, 0, 'US', 3], ['citi', 'Citibank', 'financas', 1955, 0, 'US', 5],
  ['coors', 'Coors Light', 'bebidas', 1978, 0, 'US', 4], ['dewalt', 'DeWalt', 'industria', 1992, 0, 'US', 3], ['epson', 'Epson', 'tecnologia', 1975, 0, 'JP', 4], ['esso', 'Esso', 'energia', 1934, 0, 'GB', 4],
  ['folgers', 'Folgers', 'bebidas', 1967, 0, 'US', 3], ['fujifilm', 'Fujifilm', 'tecnologia', 1934, 0, 'JP', 4], ['gm', 'General Motors', 'automotivo', 1908, 0, 'US', 5], ['hitachi', 'Hitachi', 'tecnologia', 1910, 0, 'JP', 4],
  ['kmart', 'Kmart', 'varejo', 1962, 0, 'US', 4], ['kodak', 'Kodak', 'tecnologia', 1935, 0, 'US', 4], ['magnetimarelli', 'Marelli', 'pecas', 1919, 0, 'IT', 3], ['miller', 'Miller Lite', 'bebidas', 1973, 0, 'US', 4],
  ['millerhl', 'Miller High Life', 'bebidas', 1903, 1995, 'US', 4], ['minolta', 'Konica Minolta', 'tecnologia', 1957, 0, 'JP', 3], ['motul', 'Motul', 'energia', 1953, 0, 'FR', 3], ['mountaindew', 'Mountain Dew', 'bebidas', 1964, 0, 'US', 3],
  ['oldspice', 'Old Spice', 'consumo', 1955, 0, 'US', 3], ['olympus', 'Olympus', 'tecnologia', 1970, 0, 'JP', 3], ['pennzoil', 'Pennzoil', 'energia', 1955, 0, 'US', 3], ['phillips66', 'Phillips 66', 'energia', 1959, 0, 'US', 3],
  ['pioneer', 'Pioneer', 'tecnologia', 1961, 0, 'JP', 3], ['playstation', 'PlayStation', 'tecnologia', 1995, 0, 'JP', 4], ['sevenup', '7 Up', 'bebidas', 1966, 0, 'US', 3], ['tide', 'Tide', 'consumo', 1966, 0, 'US', 3],
  ['toshiba', 'Toshiba', 'tecnologia', 1969, 0, 'JP', 4], ['warsteiner', 'Warsteiner', 'bebidas', 1960, 0, 'DE', 3], ['wrangler', 'Wrangler', 'moda', 1971, 0, 'US', 3], ['alitalia', 'Alitalia', 'aviacao', 1969, 2021, 'IT', 4],
  ['commodore', 'Commodore', 'tecnologia', 1984, 1994, 'US', 3], ['barclay', 'Barclay', 'tabaco', 1980, 2006, 'GB', 3], ['west', 'West', 'tabaco', 1981, 2006, 'DE', 4], ['havoline', 'Havoline', 'energia', 1955, 0, 'US', 3],
  ['motorcraft', 'Motorcraft', 'pecas', 1972, 0, 'US', 3], ['quakerstate', 'Quaker State', 'energia', 1955, 0, 'US', 3], ['segafredo', 'Segafredo Zanetti', 'bebidas', 1973, 0, 'IT', 3], ['olivetti', 'Olivetti', 'tecnologia', 1971, 0, 'IT', 3],
  ['ici', 'ICI', 'industria', 1955, 2007, 'GB', 4], ['yardley', 'Yardley', 'consumo', 1955, 0, 'GB', 3], ['unipart', 'Unipart', 'pecas', 1974, 0, 'GB', 3], ['sonax', 'Sonax', 'pecas', 1955, 0, 'DE', 2], ['kool', 'Kool', 'tabaco', 1955, 2006, 'US', 3]
];
L.marcas = L.marcas.concat(DA_EPOCA.filter(m => M.tem(m[0]) && !L.marcas.some(x => x[0] === m[0])));
const LISTA = L.marcas.map(m => ({ id: m[0], nome: m[1], setor: m[2], de: m[3], ate: m[4] || 9999, cc: m[5], porte: m[6] }));
const PORID = {}; LISTA.forEach(m => PORID[m.id] = m);
/* o nome que a marca usava até aquele ano */
const EPOCA = { vibra: [2020, 'BR Distribuidora'], pagbank: [2018, 'PagSeguro'], cielo: [2009, 'Visanet'], eni: [2009, 'Agip'], equinor: [2017, 'Statoil'], btg: [2008, 'Pactual'], lg: [1994, 'GoldStar'], denso: [1995, 'Nippondenso'], tagheuer: [1984, 'Heuer'],
  visa: [1975, 'BankAmericard'], bt: [1990, 'British Telecom'], fedex: [1993, 'Federal Express'], hp: [1998, 'Hewlett-Packard'], total: [2020, 'Total'], lenovo: [2002, 'Legend'], citi: [1976, 'First National City'],
  minolta: [2002, 'Minolta'], magnetimarelli: [2018, 'Magneti Marelli'] };
Object.keys(EPOCA).forEach(id => { if(M.outroNome && !M.tem(EPOCA[id][1].toLowerCase().replace(/[^a-z]/g, ''))) M.outroNome(EPOCA[id][1], id); });
M.marca = id => PORID[id] || null;
M.nomeNoAno = (m, ano) => EPOCA[m.id] && ano <= EPOCA[m.id][0] ? EPOCA[m.id][1] : m.nome;
/* existe no ano, e o setor era permitido (cigarro só de 1968 a 2006) */
const vale = (m, ano) => ano >= m.de && ano <= m.ate && (m.setor !== 'tabaco' || (ano >= 1968 && ano <= 2006));

/* ═══ QUEM PATROCINAVA QUEM ═══
   Além do que já está documentado no banco do Modo Proprietário (MARCAS_LISTA.hist), os
   acordos conhecidos de cada equipe: "marca:de-até", com * no patrocinador principal. */
const lerAcordos = t => t.trim().split(/\s+/).map(x => { const p = x.split(':'), a = p[1].split('-'); return { id: p[0].replace('*', ''), pr: /\*/.test(p[0]) ? 1 : 0, de: +a[0], ate: a[1] ? +a[1] : 9999 }; });
const REAIS = [
  ['f1', 'ferrari', 'shell:1950-1973 shell:1996- marlboro*:1984-2006 fiat:1977-2013 goodyear:1975-1998 hugoboss:2018-2020 puma:2005- bridgestone:1999-2010 pirelli:2011- ups:2014-2019 hublot:2012-2020 richardmille:2021- aws:2021-2024 estrellagalicia:2021-2024 ibm:2025- unicredit:2025- hp*:2024- santander*:2010-2017'],
  ['f1', 'mclaren', 'marlboro*:1974-1996 texaco:1974-1978 shell:1984-1994 honda:1988-1992 mercedes:1995-2014 goodyear:1972-1997 bridgestone:1998-2010 sap:1999-2014 vodafone*:2007-2013 honda:2015-2017 dell:2018- google:2022- mastercard*:2025- cocacola:2018-2022 estrellagalicia:2019-2020 petrobras:2018-2019 hilton:2005- unilever:2016-2019 cisco:2022- jackdaniels:2023- monster:2023-'],
  ['f1', 'williams', 'saudia*:1978-1984 canon*:1985-1993 rothmans*:1994-1997 mobil1:1978-1988 elf:1989-1997 honda:1983-1987 renault:1989-1997 castrol:1998-2005 goodyear:1978-1997 bmw:2000-2005 hp*:2002-2005 allianz:2000-2011 fedex:2002-2006 budweiser:2003-2006 martini*:2014-2018 gulf:2023- santander*:2025- unilever:2015-2019'],
  ['f1', '(^|team )lotus( |$)', 'jps*:1972-1978 martini*:1979-1979 jps*:1981-1986 camel*:1987-1990 castrol:1991-1994 honda:1987-1988 renault:1983-1986 goodyear:1975-1994 airasia:2010-2011 total:2012-2015 unilever:2012-2014'],
  ['f1', 'brabham', 'goodyear:1965-1980 martini*:1975-1977 parmalat*:1978-1984 alfaromeo:1976-1979 pirelli:1985-1986 bmw:1982-1987'],
  ['f1', 'tyrrell', 'elf*:1968-1978 benetton*:1983-1983 goodyear:1970-1997'],
  ['f1', 'renault', 'elf*:1977-1985 michelin:1977-1984 mildseven*:2002-2006 michelin:2002-2006 elf:2002-2008 ing*:2007-2009 total:2010-2010 castrol:2017-2020'],
  ['f1', 'benetton', 'benetton*:1986-2001 camel*:1991-1993 mildseven*:1994-2001 elf:1993-1997 fedex:1997-2000 ford:1987-1994 goodyear:1987-1997'],
  ['f1', 'jordan', 'total:1995-1997 peugeot:1995-1997 bensonhedges*:1996-2005 mastercard:1998-2001 dhl:2002-2002 ford:2003-2004 bridgestone:1998-2005'],
  ['f1', 'bmw sauber', 'petronas*:2006-2009 intel*:2006-2009 creditsuisse:2006-2009 dell:2006-2009 bmw:2006-2009'],
  ['f1', 'sauber', 'mercedes:1993-1994 redbull*:1995-2004 petronas*:1995-2005 creditsuisse:2001-2005'],
  ['f1', '^bar( |$)|british american racing', 'luckystrike*:1999-2005 honda:2000-2005 intel:2004-2005 michelin:2004-2005'],
  ['f1', '^honda', 'luckystrike*:2006-2006 honda*:1964-1968 honda*:2006-2008'],
  ['f1', 'toyota', 'panasonic*:2002-2009 denso:2002-2009 dhl:2002-2006'],
  ['f1', 'stewart', 'hsbc*:1997-1999 ford:1997-1999'],
  ['f1', 'jaguar', 'hsbc*:2000-2004 dupont:2000-2004 castrol:2003-2004'],
  ['f1', 'brawn', 'virgin*:2009-2009'],
  ['f1', 'virgin', 'virgin*:2010-2011'],
  ['f1', 'force india', 'kingfisher*:2008-2016 mercedes:2009-2018'],
  ['f1', 'toro rosso', 'redbull*:2006-2019 casio:2016-2019 honda:2018-2019'],
  ['f1', 'alphatauri', 'honda:2020-2021 casio:2020-2023'],
  ['f1', 'racing bulls|cash app|^rb( |$)', 'visa*:2024- cashapp*:2024- hugoboss:2024- redbull:2024-'],
  ['f1', 'red bull', 'redbull*:2005- oracle*:2022- tagheuer:2016-2024 total:2009-2016 casio:2009-2015 renault:2007-2015 mobil1:2017-2025 astonmartin*:2016-2020 honda:2019-2025 ford:2026- bybit:2022-2024 visa:2024-'],
  ['f1', 'mercedes', 'petronas*:2010- ubs:2010-2020 iwc:2013- puma:2012-2024 monster:2010-2019 qualcomm:2014-2022 hugoboss:2015-2017 amd:2020- pirelli:2011- adidas:2025- microsoft:2026-'],
  ['f1', 'aston martin', 'aramco*:2022- hugoboss:2021-2023 pirelli:2021-'],
  ['f1', 'haas', 'richenergy*:2019-2019 moneygram*:2023-2025 alpinestars:2016- toyota*:2026-'],
  ['f1', 'alpine', 'castrol:2021-2022 renault:2021-2025 mercedes:2026-'],
  ['f1', 'alfa romeo', 'marlboro*:1980-1983 benetton*:1984-1985 pirelli:2018-2023'],
  ['f1', '^audi', 'revolut*:2026- bp*:2026- adidas:2026-'],
  ['f1', 'copersucar|fittipaldi', 'copersucar*:1975-1979'],
  ['f1', 'ligier', 'gitanes*:1976-1995 gauloises*:1996-1996 elf:1989-1996'],
  ['f1', 'prost', 'gauloises*:1997-2000 peugeot:1998-2000 pepsi:2000-2000'],
  ['f1', '^brm', 'marlboro*:1972-1973'],
  ['f1', '^march', 'stp*:1970-1973 firestone:1970-1971'],
  ['f1', 'iso|frank williams|politoys', 'marlboro*:1973-1974 firestone:1973-1974'],
  ['f1', 'hill|embassy', 'embassy*:1973-1975'],
  ['f1', 'arrows', 'orange*:2000-2002 bmw:1984-1986'],
  ['f1', 'minardi', 'telefonica*:2000-2000 goodyear:1987-1997'],
  ['f1', 'super aguri', 'honda*:2006-2008 bridgestone:2006-2008'],
  ['f1', 'caterham', 'airasia*:2012-2014 renault:2012-2014'],
  ['f1', 'mastercard lola|^lola', 'mastercard*:1997-1997'],

  ['indy', 'penske', 'marlboro*:1990-2006 mobil1:1991-2010 verizon*:2010-2020 shell*:2011- goodyear:1972-1999 firestone:2000- chevrolet:2012-'],
  ['indy', 'ganassi', 'target*:1990-2016 ntt*:2013- honda:1996- firestone:1994-'],
  ['indy', 'andretti|team green', 'dhl*:2011- honda:2003- firestone:1996-'],
  ['indy', 'newman', 'texaco*:1989-1994 mcdonalds*:1998-2009 budweiser*:1983-1988 ford:1993-2007'],
  ['indy', 'mclaren', 'chevrolet:2020- firestone:2020- gulf:1970-1972'],
  ['indy', 'patrick', 'stp*:1973-1982 goodyear:1972-1995'],
  ['indy', 'galles', 'valvoline*:1988-1996'],
  ['indy', 'rahal', 'honda:2003- firestone:2000-'],
  ['indy', 'granatelli|stp', 'stp*:1961-1975'],

  ['nascar', 'petty', 'stp*:1972-1999 pepsi:1964-1968 goodyear:1964-'],
  ['nascar', 'hendrick', 'dupont*:1992-2012 lowes*:2001-2018 kelloggs:1994-2011 budweiser:1995-2007 pepsi:1997-2015 valvoline:2013- chevrolet:1984- goodyear:1984-'],
  ['nascar', 'gibbs', 'homedepot*:1999-2014 fedex*:2005-2024 mms*:2008-2022 monster:2016-2016 toyota:2008- goodyear:1992-'],
  ['nascar', 'yates', 'texaco*:1989-2006 ups*:2001-2007 mms*:1999-2005 ford:1989-2009'],
  ['nascar', 'penske', 'mobil1:1991-2010 shell*:2011- ford:2013- goodyear:1991-'],
  ['nascar', 'earnhardt|dei', 'budweiser*:1999-2007 pepsi:1998-2003 chevrolet:1996-2008'],
  ['nascar', 'stewart.?haas', 'budweiser*:2011-2015 busch*:2016-2023 mobil1:2011-2023'],
  ['nascar', 'ganassi|sabco', 'target*:2001-2017 mcdonalds:2010-2021 chevrolet:2009-2021'],
  ['nascar', 'junior johnson', 'budweiser*:1984-1991 mcdonalds:1993-1994 chevrolet:1974-1988'],
  ['nascar', 'trackhouse', 'busch*:2024- chevrolet:2021-'],
  ['nascar', '23xi', 'mcdonalds*:2021- monster*:2021- toyota:2021-'],
  ['nascar', 'childress', 'chevrolet:1984- goodyear:1981-'],
  ['nascar', 'roush|rfk', 'ford:1988- goodyear:1988-'],
  ['nascar', 'wood', 'ford:1950- goodyear:1965-'],

  ['wec', 'wyer|gulf', 'gulf*:1967-1975 firestone:1968-1971'],
  ['wec', 'rothmans', 'rothmans*:1982-1987 dunlop:1982-1987'],
  ['wec', 'porsche', 'martini*:1971-1978 rothmans*:1982-1987 dunlop:1981-1988 mobil1:1996- michelin:1998- tagheuer:2014-2023 shell:1982-1995'],
  ['wec', 'jaguar|twr', 'silkcut*:1986-1991 castrol:1986-1991 dunlop:1984-1991'],
  ['wec', 'lancia', 'martini*:1980-1986 pirelli:1980-1983 total:1983-1986'],
  ['wec', 'toyota', 'denso*:1988- michelin:1989- '],
  ['wec', 'aston martin', 'gulf*:2008-2015 michelin:2008- total:2016-2022'],
  ['wec', 'peugeot', 'total*:2007- michelin:1990-'],
  ['wec', 'audi', 'michelin:1999-2016 castrol:2000-2016 bosch:1999-2016'],
  ['wec', 'mercedes', 'michelin:1988-1991 '],
  ['wec', 'ferrari|af corse', 'shell*:2023- michelin:2008- richardmille:2023-'],
  ['wec', 'bmw', 'shell*:2024- michelin:1998-'],
  ['wec', 'cadillac|corvette', 'mobil1*:2000- michelin:2004-'],

  ['fe', 'jaguar', 'panasonic*:2016-2019 castrol:2019-2023'],
  ['fe', 'porsche', 'tagheuer*:2019- mobil1:2019-'],
  ['fe', 'andretti', 'bmw:2018-2021 porsche:2022-'],
  ['fe', 'abt|audi', 'schaeffler*:2014-2021 audi:2014-2021'],
  ['fe', 'mahindra', 'mahindra*:2014- shell:2020-2024'],
  ['fe', 'nissan|dams', 'renault*:2014-2018 nissan*:2018- shell:2021-'],
  ['fe', 'maserati|venturi', 'maserati*:2022-2024 mercedes:2019-2022'],
  ['fe', 'mercedes', 'bosch:2019-2022 petronas:2019-2022 mercedes*:2019-2022'],

  ['dtm', 'abt|audi', 'castrol:2004-2020 audi:2000- schaeffler:2016-2020'],
  ['dtm', 'bmw|schnitzer|rmg|rbm|mtek', 'bmw:1984-1992 bmw:2012- shell:2015-2020'],
  ['dtm', 'mercedes|hwa|amg', 'mercedes:1986- petronas:2008-2018'],
  ['dtm', 'opel|phoenix|joest', 'opel:1990-2005'],

  ['stock', '', 'pirelli:2004-2020 goodyear:1979-2003']
].map(([sk, re, t]) => ({ sk, re: re ? new RegExp(re) : null, l: lerAcordos(t) }));
/* e os patrocinadores da época, equipe por equipe: valem todas as linhas que casam com o nome.
   Só entra quem tem a logo no jogo; as empresas que faltam (Gold Leaf, Yardley, Essex...) ficam de fora. */
const MAIS = [
  ['f1', '', 'goodyear:1992-1996 bridgestone:1999-2000 bridgestone:2007-2010 pirelli:2011-'],
  ['f1', '^ferrari$', 'eni*:1974-1983 eni:1984-1995 magnetimarelli:1980-2010 pioneer:1994-1997 firestone:1968-1973'],
  ['f1', '^mclaren$', 'gulf*:1968-1973 yardley*:1972-1973 castrol:1979-1980 unipart:1980-1982 michelin:1981-1984'],
  ['f1', '^williams$', 'ici:1985-1990 michelin:2001-2005'],
  ['f1', '^lotus$', 'shell:1968-1971 firestone:1968-1972 olympus:1979-1985 elf:1983-1986 epson:1988-1990 hitachi*:1992-1994 ford:1968-1982'],
  ['f1', '^brabham$', 'olivetti*:1985-1987 castrol:1982-1987 michelin:1981-1984 yamaha:1991-1991'],
  ['f1', '^tyrrell$', 'candy*:1979-1980 ford:1970-1990 dunlop:1970-1970 epson*:1989-1990 camel:1989-1989 honda:1991-1991 pirelli:1991-1991 yamaha:1993-1996 mildseven:1993-1996 nokia*:1995-1995'],
  ['f1', '^ligier$', 'goodyear:1976-1980 michelin:1981-1984 pirelli:1985-1986 renault:1984-1986 renault:1992-1994'],
  ['f1', '^arrows$', 'warsteiner*:1979-1980 barclay*:1984-1986 goodyear:1978-1980 goodyear:1984-1990 repsol*:1999-1999 yamaha:1997-1997 bridgestone:1997-2002'],
  ['f1', '^footwork$', 'porsche:1991-1991'],
  ['f1', '^alfa romeo$', 'eni:1980-1985 michelin:1981-1983 goodyear:1980-1980 goodyear:1984-1985'],
  ['f1', '^toleman$', 'candy*:1981-1983 bp:1981-1983 pirelli:1981-1984 segafredo*:1984-1984 benetton*:1985-1985'],
  ['f1', '^osella$', 'alfaromeo:1983-1987 pirelli:1981-1985'],
  ['f1', '^minardi$', 'pirelli:1985-1986 pirelli:1989-1991 telefonica*:1999-1999 magnetimarelli:1992-1998'],
  ['f1', '^zakspeed$', 'west*:1985-1989 goodyear:1985-1988 pirelli:1989-1989 yamaha:1989-1989'],
  ['f1', '^benetton$', 'bmw:1986-1986 pirelli:1986-1986 pirelli:1991-1991 renault:1995-2001'],
  ['f1', '^larrousse$', 'toshiba*:1990-1991 lamborghini:1989-1993 goodyear:1987-1993'],
  ['f1', '^dallara$', 'marlboro*:1988-1992 pirelli:1989-1991 ford:1988-1990'],
  ['f1', '^onyx$', 'marlboro*:1989-1989 ford:1989-1989 goodyear:1989-1989'],
  ['f1', '^(ags|coloni|rial|euro ?brun)$', 'ford:1987-1989 goodyear:1986-1988'],
  ['f1', '^leyton house$', 'eq-leytonhouse*:1990-1992 bp:1990-1991 goodyear:1990-1991'],
  ['f1', '^march$', 'jagermeister*:1974-1976 rothmans*:1977-1977 eq-leytonhouse*:1987-1989 bp:1989-1989 goodyear:1973-1977 goodyear:1987-1989 ford:1970-1977'],
  ['f1', '^jordan$', 'sevenup*:1991-1991 fujifilm:1991-1991 barclay*:1992-1993 yamaha:1992-1992 ford:1991-1991 repsol:1998-1998 honda:1998-2002'],
  ['f1', '^forti$', 'parmalat*:1995-1996 sadia:1995-1995 ford:1995-1996'],
  ['f1', '^(simtek|pacific)$', 'ford:1994-1995'],
  ['f1', '^prost$', 'playstation:1998-2000 bridgestone:1997-2001'],
  ['f1', '^stewart$', 'hp:1997-1999 bridgestone:1997-1999'],
  ['f1', '^jaguar$', 'hp:2000-2002 ford:2000-2004 michelin:2001-2004'],
  ['f1', '^toyota$', 'esso:2002-2009 michelin:2002-2005'],
  ['f1', '^bar$', 'bridgestone:1999-2003 sonax:1999-2002'],
  ['f1', '^shadow$', 'eq-shadow*:1973-1975 goodyear:1973-1979 ford:1973-1979'],
  ['f1', '^hesketh$', 'olympus*:1977-1978 goodyear:1973-1978 ford:1973-1978'],
  ['f1', '^wolf$', 'olympus*:1979-1979 goodyear:1977-1979 ford:1977-1979'],
  ['f1', '^ensign$', 'castrol*:1976-1978 goodyear:1973-1979 ford:1973-1979'],
  ['f1', '^penske$', 'citi*:1974-1976 goodyear:1974-1976 ford:1974-1976'],
  ['f1', '^surtees$', 'firestone:1970-1973 goodyear:1975-1978 ford:1970-1978'],
  ['f1', '^ats$', 'goodyear:1977-1982 bmw:1983-1984 pirelli:1983-1984'],
  ['f1', '^copersucar$', 'goodyear:1975-1979 ford:1975-1979'],
  ['f1', '^brm$', 'yardley*:1970-1971 motul*:1974-1974 firestone:1971-1974 dunlop:1968-1970 goodyear:1975-1977'],
  ['f1', '^matra$', 'elf*:1968-1969 dunlop:1968-1969 shell:1970-1972 goodyear:1970-1972'],
  ['f1', '^(eagle|frank williams racing)$', 'goodyear:1968-1969 ford:1970-1976 motul:1972-1972'],
  ['f1', '^rob walker', 'firestone:1968-1969 ford:1968-1969'],

  ['indy', '', 'goodyear:1975-1994 firestone:2000-'],
  ['indy', '^penske$', 'sunoco*:1970-1973 pennzoil*:1983-1990 millerhl*:1984-1989 chevrolet:1986-1993 mercedes:1994-1999'],
  ['indy', '^mclaren$', 'gulf*:1973-1974 citi*:1977-1978 budweiser*:1979-1979 goodyear:1970-1974'],
  ['indy', '^all american', 'pepsi*:1981-1982 toyota*:1996-1999 castrol:1996-1999 goodyear:1970-1999'],
  ['indy', '^coyote$', 'ford:1970-1977 goodyear:1970-1974'],
  ['indy', 'parnelli', 'firestone:1970-1974 ford:1970-1974'],
  ['indy', '^patrick', 'marlboro*:1984-1988 alfaromeo:1990-1991 miller*:1990-1991 firestone:1995-1999 ford:1995-1999'],
  ['indy', '^chaparral$', 'citi*:1978-1978 pennzoil*:1979-1982'],
  ['indy', '^wildcat$', 'stp*:1975-1979'],
  ['indy', '^newman', 'kmart*:1989-2001 texaco*:1995-2000'],
  ['indy', '^galles', 'chevrolet:1988-1993'],
  ['indy', '^truesports$', 'budweiser*:1985-1988'],
  ['indy', '^hall racing$', 'pennzoil*:1991-1996'],
  ['indy', '^walker', 'valvoline*:1994-1997'],
  ['indy', '^rahal', 'miller*:1992-1999 shell*:1996-1999'],
  ['indy', '^team green$', 'kool*:1998-2002 honda:1997-2002'],
  ['indy', '^arciero-wells$', 'toyota:1996-1999'],
  ['indy', '^panther$', 'pennzoil*:2000-2005 chevrolet:2002-2005'],

  ['nascar', '', 'goodyear:1970- winston:1972-2003'],
  ['nascar', '^holman', 'ford:1970-1971'],
  ['nascar', '^wood', 'citgo*:1987-2000 motorcraft:2001-'],
  ['nascar', '^junior johnson$', 'busch*:1979-1980 mountaindew*:1981-1982 pepsi*:1983-1983 ford:1989-1991'],
  ['nascar', '^bud moore$', 'wrangler*:1982-1983 motorcraft*:1984-1991 ford:1970-1991'],
  ['nascar', '^digard$', 'gatorade*:1976-1980 chevrolet:1973-1981'],
  ['nascar', '^richard childress$', 'wrangler*:1981-1981 wrangler*:1984-1987 gm*:1988-2006'],
  ['nascar', 'osterlund', 'wrangler*:1981-1981 chevrolet:1977-1981'],
  ['nascar', '^l\\.g\\. dewitt$', 'chevrolet:1972-1981'],
  ['nascar', '^melling', 'coors*:1984-1991 ford:1982-1991'],
  ['nascar', '^blue max$', 'miller*:1990-1990'],
  ['nascar', 'hendrick$', 'folgers*:1986-1989 tide*:1987-1990 quakerstate:1996-2000'],
  ['nascar', '^stavola', 'millerhl*:1986-1988'],
  ['nascar', '^roush', 'valvoline*:1992-2000 folgers:1990-1991 dewalt:1999-2009 citgo:2001-2004'],
  ['nascar', '^penske$', 'miller*:1991-2017'],
  ['nascar', '^robert yates$', 'havoline*:1989-2006'],
  ['nascar', '^bahari', 'pennzoil*:1991-2000'],
  ['nascar', '^chip ganassi$', 'coors*:2001-2006'],

  ['wec', '^porsche$', 'gulf*:1970-1971 shell:1968-1981 bosch:1976-1998 goodyear:1973-1980'],
  ['wec', '^ferrari$', 'shell:1968-1973 firestone:1969-1972 goodyear:1973-1973'],
  ['wec', '^ford$', 'gulf*:1968-1969 firestone:1968-1969'],
  ['wec', '^alfa romeo$', 'goodyear:1971-1977'],
  ['wec', '^matra$', 'gitanes*:1973-1974 shell:1970-1974 goodyear:1970-1974'],
  ['wec', '^(alpine|renault)$', 'elf*:1968-1978 michelin:1968-1978'],
  ['wec', '^mirage$', 'gulf*:1972-1975 renault:1977-1978 goodyear:1973-1978'],
  ['wec', '^chaparral$', 'firestone:1968-1970'],
  ['wec', '^sauber-mercedes$', 'mercedes*:1985-1991 michelin:1987-1991 bosch:1985-1991'],
  ['wec', '^nissan$', 'hp*:1986-1989 dunlop:1985-1991'],
  ['wec', '^toyota$', 'minolta*:1987-1990 bridgestone:1985-1991 esso*:1998-1999'],
  ['wec', '^aston martin$', 'mobil1*:1989-1989 goodyear:1989-1989'],
  ['wec', '^mazda$', 'dunlop:1983-1991'],
  ['wec', '^peugeot$', 'esso*:1991-1993'],
  ['wec', '^mclaren$', 'gulf*:1995-1997 michelin:1995-1998 bmw:1995-1997'],
  ['wec', '^mercedes$', 'bridgestone:1997-1999'],
  ['wec', '^bmw$', 'dell:1999-1999 castrol:1998-1999'],
  ['wec', '^panoz$', 'michelin:1997-2003 ford:1997-2003'],
  ['wec', '^pescarolo$', 'playstation*:2000-2003 peugeot:2000-2003'],
  ['wec', '^bentley$', 'dunlop:2001-2002 michelin:2003-2003'],

  ['dtm', '^ford eggenberger$', 'texaco*:1986-1988'],
  ['dtm', '^alfa romeo corse$', 'martini*:1995-1996 michelin:1993-1996'],
  ['dtm', '^rosberg$', 'oldspice*:1995-1995'],

  ['stock', '', 'chevrolet:1979-2003'],
  ['stock', '^mobil$', 'mobil1*:1990-1999']
].map(([sk, re, t]) => ({ sk, re: re ? new RegExp(re) : null, l: lerAcordos(t) }));
M.REAIS = REAIS.concat(MAIS);
/* do banco do Modo Proprietário, já com o nome da equipe pronto para comparar */
const HIST = L.hist.map(h => ({ sk: h[0], eq: norm(h[1]).replace(/ \(.*$/, '').replace(/^(john|robert) /, ''), id: h[2], de: h[3], ate: h[4] || 9999, pr: h[5] }));

/* as marcas cujo nome faz parte do nome da equipe (Shell Racing, Ipiranga Racing, Eurofarma RC) */
let NOMES = null;
const noNome = n => {
  if(!NOMES) NOMES = LISTA.filter(m => m.nome.length >= 4 && m.setor !== 'automotivo').map(m => ({ id: m.id, k: norm(m.nome).replace(/ (oil|energy|brasil)$/, '') }))
    .concat(['medley', 'itaipava', 'duratex', 'eurofarma', 'prati', 'vipal', 'lubrax', 'bardahl'].map(id => ({ id, k: id })))
    .filter(x => M.tem(x.id)).map(x => ({ id: x.id, re: new RegExp('(^|[^a-z0-9])' + x.k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])') }));
  return NOMES.filter(x => x.re.test(n)).map(x => x.id);
};

/* os patrocinadores de verdade de uma equipe num ano: ids, o principal primeiro */
const memo = new Map();
M.reais = function(eq, sk, ano){
  const n = norm(eq); if(!n) return [];
  const k = n + '|' + sk + '|' + ano;
  if(memo.has(k)) return memo.get(k);
  const pr = [], out = [], por = (id, p) => { if(!M.tem(id)) return; const m = PORID[id]; if((m && !vale(m, ano)) || !M.temNoAno(id, ano)) return; (p ? pr : out).push(id); };
  noNome(n).forEach(id => por(id, 1));
  /* a primeira linha que casa com a equipe vale por ela (BMW Sauber antes de Sauber) */
  const r = REAIS.find(x => x.sk === sk && x.re && x.re.test(n)) || REAIS.find(x => x.sk === sk && !x.re);
  if(r) r.l.forEach(x => { if(ano >= x.de && ano <= x.ate) por(x.id, x.pr); });
  MAIS.forEach(m => { if(m.sk === sk && (!m.re || m.re.test(n))) m.l.forEach(x => { if(ano >= x.de && ano <= x.ate) por(x.id, x.pr); }); });
  HIST.forEach(h => { if(h.sk === sk && ano >= h.de && ano <= h.ate && (n === h.eq || n.indexOf(h.eq) >= 0) && !(h.eq === 'sauber' && /bmw/.test(n)) && !(h.eq === 'honda' && n !== 'honda')) por(h.id, h.pr); });
  /* a pintura de antes de 1968 não tinha patrocinador de fora do automobilismo */
  const l = pr.concat(out).filter((x, i, a) => a.indexOf(x) === i).filter(id => { const s = (PORID[id] || {}).setor; return ano >= 1968 || ['energia', 'pecas', 'automotivo'].indexOf(s) >= 0; });
  memo.set(k, l);
  if(memo.size > 600) memo.delete(memo.keys().next().value);
  return l;
};

/* ═══ AS PROPOSTAS ═══ */
/* setor do jogo do chefe → setores do banco de marcas */
const DO_CHEFE = { tabaco: ['tabaco'], petroleo: ['energia'], pneu: ['pecas'], industria: ['industria', 'pecas', 'equipamento'], bebida: ['bebidas'], energetico: ['bebidas'],
  tecnologia: ['tecnologia'], telecom: ['telecom'], banco: ['financas', 'seguros'], relogio: ['luxo'], luxo: ['moda', 'luxo'], aviacao: ['aviacao'], governo: ['aviacao', 'servicos'],
  cripto: ['cripto'], varejo: ['varejo', 'alimentos', 'consumo', 'servicos'], logistica: ['logistica'], energia: ['energia', 'industria'] };
/* setor das propostas do piloto → setores do banco */
const DO_PILOTO = { transporte: ['logistica', 'aviacao'], seguros: ['seguros', 'financas'], construcao: ['industria'], alimentos: ['alimentos', 'consumo'], bebida: ['bebidas'], oleo: ['energia', 'pecas'],
  banco: ['financas'], moda: ['moda', 'equipamento', 'luxo'], tabaco: ['tabaco'], tecnologia: ['tecnologia'], telecom: ['telecom'], energia: ['energia'], cripto: ['cripto'] };
const PNEUS = { goodyear:1, firestone:1, dunlop:1, continental:1, pirelli:1, michelin:1, bridgestone:1, yokohama:1, hankook:1 };
const ENERG = { redbull:1, monster:1, richenergy:1, gatorade:1 };
const ELET = { eletrobras:1, raizen:1, equinor:1, neste:1 };
/* o nome do setor de cada marca na tela (os que já existem no jogo) */
const SETOR_NOVO = { alimentos: ['alimentos', 'Alimentos', 1], consumo: ['consumo', 'Higiene e cosméticos', .9], moda: ['moda', 'Moda', .85], seguros: ['seguros', 'Seguros', 1.1], servicos: ['servicos', 'Serviços e turismo', 1], equipamento: ['equipamento', 'Equipamento de piloto', .7] };
if(typeof CH_SETOR !== 'undefined') Object.keys(SETOR_NOVO).forEach(k => { if(!CH_SETOR[k]) CH_SETOR[k] = { n: SETOR_NOVO[k][1], m: SETOR_NOVO[k][2], risco: .03 }; });
const setorDe = m => m.setor === 'energia' ? (ELET[m.id] ? 'energia' : 'petroleo') : m.setor === 'pecas' ? (PNEUS[m.id] ? 'pneu' : 'industria') : m.setor === 'bebidas' ? (ENERG[m.id] ? 'energetico' : 'bebida')
  : m.setor === 'financas' ? 'banco' : m.setor === 'luxo' ? 'relogio' : m.setor;
const serve = (m, k) => k === 'pneu' ? !!PNEUS[m.id] : k === 'energetico' ? !!ENERG[m.id] : k === 'petroleo' || k === 'oleo' ? !ELET[m.id] && !PNEUS[m.id] : k === 'industria' ? !PNEUS[m.id] : true;

/* uma empresa que existe no lugar da inventada: mesmo setor e país; depois mesmo setor (chefe) ou
   mesmo país (piloto); e por fim qualquer marca da época. Sempre a mesma para a mesma proposta. */
M.trocar = function(o){
  const usados = new Set((o.usados || []).map(M.idDe).filter(Boolean));
  const livre = LISTA.filter(m => m.setor !== 'automotivo' && M.temNoAno(m.id, o.ano) && !usados.has(m.id) && vale(m, o.ano) && (o.ano >= 1968 || ['energia', 'pecas', 'industria'].indexOf(m.setor) >= 0));
  const set = o.setores || [], doSetor = livre.filter(m => set.indexOf(m.setor) >= 0 && serve(m, o.chave)), h = hash(o.semente);
  /* a equipe real negocia primeiro com quem já corria com ela; e ninguém leva a marca da rival */
  if(o.reais && o.reais.length){ const r = o.reais.map(id => livre.find(m => m.id === id)).filter(Boolean); if(r.length) return r[0]; }
  const fora = o.ocupadas || {}, solta = l => { const x = l.filter(m => !fora[m.id]); return x.length ? x : l; };
  const daqui = l => l.filter(m => m.cc === o.cc);
  const grupos = o.pais ? [daqui(doSetor), daqui(livre), doSetor, livre] : [daqui(doSetor), doSetor, livre];
  for(let i = 0; i < grupos.length; i++){ const g = solta(grupos[i]); if(g.length) return g[h % g.length]; }
  return null;
};
/* as marcas presas às equipes reais da série naquele ano */
M.ocupadas = function(sk, ano, menos){
  const o = {}, n = norm(menos);
  M.REAIS.forEach(r => { if(r.sk !== sk || (r.re && r.re.test(n))) return; r.l.forEach(x => { if(x.pr && ano >= x.de && ano <= x.ate) o[x.id] = 1; }); });
  return o;
};

const emMP = () => { try { return typeof MP !== 'undefined' && !!(MP.ativo || (MP.sala && MP.sala())); } catch(e){ return false; } };
function ligar(){
  if(typeof Chefe !== 'undefined' && Chefe.ofertasPatrocinio && !Chefe.ofertasPatrocinio._mk){
    const f0 = Chefe.ofertasPatrocinio;
    Chefe.ofertasPatrocinio = function(){
      const l = f0.apply(this, arguments);
      if(!Array.isArray(l) || typeof C === 'undefined' || !C || (window.Dono && Dono.p)) return l;
      try {
        const ano = C.ano, sk = Chefe.sk(), meu = (C.eq || {}).nome || '', usados = (C.patro || []).map(s => s.nome).concat(((C.inv || {}).patro || []).map(s => s.nome));
        const reais = M.reais(meu, sk, ano).filter(id => (PORID[id] || {}).setor !== 'automotivo'), ocup = M.ocupadas(sk, ano, meu);
        l.forEach((s, i) => {
          const m = M.trocar({ ano, cc: s.cc, setores: DO_CHEFE[s.setor] || [], chave: s.setor, usados, ocupadas: ocup, reais: i < 2 ? reais : [], semente: s.nome + '|' + ano + '|' + meu + '|' + i });
          if(!m) return;
          s.nome = M.nomeNoAno(m, ano); s.setor = setorDe(m); usados.push(s.nome); usados.push(m.nome);
          if(s.cc !== m.cc){ s.cc = m.cc; if(s.meta && s.meta.k === 'piloto'){ s.meta.v = m.cc; s.meta.t = 'Ter no carro um piloto do país da marca (' + ((COUNTRIES.find(c => c.cc === m.cc) || {}).name || m.cc) + ')'; } }
        });
      } catch(e){ if(window.console) console.warn('patrocínios:', e); }
      return l;
    };
    Chefe.ofertasPatrocinio._mk = true;
  }
  if(typeof Engine !== 'undefined' && Engine.ofertasPatrocinio && !Engine.ofertasPatrocinio._mk){
    const f1 = Engine.ofertasPatrocinio;
    Engine.ofertasPatrocinio = function(){
      const l = f1.apply(this, arguments);
      if(!Array.isArray(l) || typeof S === 'undefined' || !S || !S.driver) return l;
      try {
        const ano = S.season ? S.season.year : S.year, usados = ((S.money || {}).patros || []).map(p => p.n);
        l.forEach((p, i) => {
          const ch = String(p.setor || ''), k = ch.indexOf('ch:') === 0 ? ch.slice(3) : ch, tab = ch.indexOf('ch:') === 0 ? DO_CHEFE : DO_PILOTO;
          const m = M.trocar({ ano, cc: p.cc, setores: tab[k] || [], chave: k, usados, pais: p.de !== 'inter', semente: p.n + '|' + ano + '|' + S.driver.name + '|' + i });
          if(!m) return;
          p.n = M.nomeNoAno(m, ano); p.setor = 'ch:' + setorDe(m); usados.push(p.n); usados.push(m.nome);
          if(p.cc !== m.cc){ p.cc = m.cc; if(p.de !== 'inter') p.de = m.cc === S.driver.cc ? 'eu' : 'inter'; }
        });
      } catch(e){ if(window.console) console.warn('patrocínios:', e); }
      return l;
    };
    Engine.ofertasPatrocinio._mk = true;
  }
  telas();
}

/* ═══ AS TELAS ═══ a logo do lado do nome, nas telas de patrocínio do piloto e do chefe */
const comLogo = (html, nome, cls) => {
  const id = M.idDe(nome); if(!id) return html;
  const n = esc(nome), pl = M.placa(id, nome, cls == null ? 'p' : cls);
  /* só onde o nome é o texto inteiro do elemento */
  return html.split('>' + n + '<').join('><span class="mk-nome" data-i18n-ignore>' + pl + '<span>' + n + '</span></span><');
};
M.comLogos = (html, nomes, cls) => typeof html === 'string' ? [...new Set(nomes)].reduce((h, n) => comLogo(h, n, cls), html) : html;
function telas(){
  const cada = (o, k, nomes, cls) => {
    if(!o || typeof o[k] !== 'function' || o[k]._mk) return;
    const f = o[k];
    o[k] = function(){ const h = f.apply(this, arguments); try { return M.comLogos(h, nomes.apply(null, arguments), cls); } catch(e){ return h; } };
    o[k]._mk = true;
  };
  const doChefe = () => typeof C !== 'undefined' && C ? (C.patro || []).concat((C.inv || {}).patro || []).map(s => s.nome) : [];
  if(typeof UIC !== 'undefined'){
    cada(UIC, 'pg_patrocinadores', doChefe);
    if(UIC.mostrar && !UIC.mostrar._mk){
      const f = UIC.mostrar;
      UIC.mostrar = function(id, html){
        const a = [].slice.call(arguments);
        try { if(id === 'patrocinio') a[1] = M.comLogos(html.replace(/(<span class="on">)((?:<svg[\s\S]*?<\/svg>)? ?)([^<]+)(<\/span>)/g, '$1$2<b>$3</b>$4'), doChefe(), ''); } catch(e){}
        return f.apply(this, a);
      };
      UIC.mostrar._mk = true;
    }
  }
  if(typeof UI !== 'undefined'){
    cada(UI, 'patroOferta', p => [p.n], '');
    if(UI.modal && !UI.modal._mk){
      const f = UI.modal;
      UI.modal = function(html){
        const a = [].slice.call(arguments);
        try { if(typeof S !== 'undefined' && S && S.money && typeof html === 'string' && html.indexOf('data-i18n-duration') > 0) a[0] = M.comLogos(html, (S.money.patros || []).map(p => p.n), 'p'); } catch(e){}
        return f.apply(this, a);
      };
      UI.modal._mk = true;
    }
  }
}
/* ═══ AS EQUIPES ═══ a logo da equipe junto do nome, nas tabelas e nas propostas de vaga.
   As telas marcam cada equipe com o filete da cor dela (.stripe) e o nome logo depois. */
const contexto = el => {
  const sc = el.closest ? el.closest('.screen') : null, id = sc ? sc.id : '';
  try {
    if(/dono/.test(id) && window.Dono && Dono.p) return null; /* o proprietário põe as dele */
    const temC = typeof C !== 'undefined' && C && typeof Chefe !== 'undefined', temS = typeof S !== 'undefined' && S && S.driver;
    if(temC && (/chefe/.test(id) || !temS || document.body.classList.contains('modo-chefe'))) return { sk: Chefe.sk(), ano: C.ano };
    if(temS) return { sk: S.series, ano: S.season ? S.season.year : S.year, base: S.season ? !S.season.isTop : false };
  } catch(e){}
  return null;
};
function equipes(){
  document.querySelectorAll('.stripe:not([data-mk])').forEach(s => {
    s.setAttribute('data-mk', '1');
    let v = s.nextSibling; if(v && v.nodeType === 3 && !v.nodeValue.trim()) v = v.nextSibling;
    const nome = v && (v.nodeType === 3 ? v.nodeValue : v.nodeType === 1 && !v.children.length ? v.textContent : '');
    const n = String(nome || '').trim(); if(n.length < 2) return;
    const cx = contexto(s); if(!cx) return;
    const id = M.equipe(n, cx.sk, cx.ano); if(!id) return;
    s.insertAdjacentHTML('afterend', '<span class="mk-eq" aria-hidden="true">' + M.img(id, { alt: '' }) + '</span>');
  });
  /* o cabeçalho do painel: a equipe do chefe, ou a equipe onde o piloto corre */
  document.querySelectorAll('.chx-equipe:not([data-mk])').forEach(e => {
    e.setAttribute('data-mk', '1');
    if(e.closest('#scr-dono')) return;
    const cx = contexto(e); if(!cx) return;
    let nome = ''; try { nome = e.closest('#scr-chefe') ? C.eq.nome : (S.team || {}).name; } catch(x){}
    const id = nome && M.equipe(nome, cx.sk, cx.ano); if(!id) return;
    e.insertAdjacentHTML('beforeend', '<span class="mk-eq g" aria-hidden="true">' + M.img(id, { alt: '' }) + '</span>');
  });
}
let marcada = 0;
function vigiar(){
  if(typeof MutationObserver === 'undefined' || !document.body) return;
  new MutationObserver(() => { if(marcada) return; marcada = setTimeout(() => { marcada = 0; try { equipes(); } catch(e){} }, 50); }).observe(document.body, { childList: true, subtree: true });
  equipes();
}
M.ligar = ligar;
if(typeof document !== 'undefined' && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { ligar(); vigiar(); }); else if(typeof document !== 'undefined'){ ligar(); vigiar(); }
})();
