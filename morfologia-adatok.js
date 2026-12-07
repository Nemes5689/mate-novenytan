const MorfologiaAdatok = (() => {
  const modules = [
    'Fogalmak', 'Családok közös jellemzői', 'Életformák',
    'Virágzattípusok és virágszimmetria', 'Ábrák', 'Evolúciós újítások',
    'Minta-ZH-k és próbafeladatok', 'Növényismeret', 'Kettős nevezéktan', 'Levélállások'
  ];
  const sourceFile = 'MATE_morfologia_novenyismeret_Codex_tananyag.txt';
  const stem = 'https://openstax.org/books/biology-2e/pages/30-2-stems';
  const leaves = 'https://openstax.org/books/biology-2e/pages/30-4-leaves';
  const flowers = 'https://openstax.org/books/biology-2e/pages/26-3-angiosperms';
  const rows = [
    ['M05',0,'Szervmódosulások','Rizóma','A rizóma többnyire vízszintesen növő föld alatti módosult hajtás, csomókkal és rügyekkel. Példa a kerti nőszirom.',[['Milyen helyzetű hajtás?', 'föld alatti|földalatti|föld alatt növő'],['Latin fajpélda','Iris germanica|Convallaria majalis']],stem],
    ['M06',0,'Szervmódosulások','Inda','Az inda a talajfelszínen terjedő hajtás, amely a csomóin legyökeresedhet. Példa a kerti szamóca.',[['Hol terjed?', 'talajfelszínen|a talaj felszínén|talaj felszínén|felszínen|talajfelszín felett'],['A kerti szamóca latin neve','Fragaria × ananassa']],stem],
    ['M07',0,'Szervmódosulások','Tarack','A tarack megnyúlt ízközű, rendszerint föld alatt terjedő hajtás. A magyar kurzusterminológia ellenőrzendő.',[['Melyik szerv módosul?','hajtás|szár'],['Az ízközök milyenek?','megnyúltak|megnyúlt|hosszúak|hosszú']]],
    ['M08',0,'Szervmódosulások','Fillokládium','Levélszerű, fotoszintetizáló módosult szárképlet. Példa a szúrós csodabogyó.',[['Szár- vagy levéleredetű?','szár|száreredetű|hajtás|hajtáseredetű'],['A szúrós csodabogyó latin neve','Ruscus aculeatus']],'https://plants.ces.ncsu.edu/plants/ruscus-aculeatus/'],
    ['M09',0,'Szervmódosulások','Kacsok','A szőlő szárkacsot, a borsó levél eredetű kacsot fejleszt.',[['A bortermő szőlő latin neve','Vitis vinifera'],['A veteményborsó latin neve','Pisum sativum']]],
    ['M10',0,'Szervmódosulások','Gyökér és szár','A szár a hajtás tengelye, csomói és ízközei vannak. A gyökér csúcsát gyökérsüveg védi.',[['Melyik szervre jellemző a csomó és ízköz?','szár|szárra|hajtástengely'],['Mi védi a gyökércsúcsot?','gyökérsüveg']],stem],
    ['M11',0,'Levél és rügy','Heterofillia','Ugyanazon egyeden eltérő alakú levelek jelenhetnek meg. A borostyán meddő és virágzó hajtásain ez jól megfigyelhető.',[['Egyeden belül vagy egyedek között értendő?','egyeden belül|egy növényen|egyazon egyeden'],['A közönséges borostyán latin neve','Hedera helix']],'https://plants.ces.ncsu.edu/plants/hedera-helix/'],
    ['M25',0,'Szövettan','Kollaterális nyaláb','A nyílt kollaterális nyalábban a fa- és háncsrész között kambium található. A zárt kollaterális nyalábból a kambium hiányzik.',[['Mi található a nyílt nyaláb fa- és háncsrésze között?','kambium|kambiumréteg'],['Melyik típusban hiányzik ez?','zárt|zárt kollaterális|zárt kollaterális nyaláb']]],
    ['M26',0,'Szövettan','Xilém és floém','A farész vizet és oldott ásványi anyagokat szállít. A háncsrész többek között cukrokat szállít a forrásoktól a felhasználás vagy raktározás helyére.',[['Melyik szállít vizet és ásványi anyagokat?','xilém|farész|xylem'],['Melyik szállít asszimilátumokat?','floém|háncsrész|phloem']],stem],
    ['M27',0,'Szövettan','Alapszövetek','Négy gyakorlott alapszöveti típus az asszimiláló, a raktározó, az átszellőztető és a víztartó alapszövet.',[['Négy típus vesszővel elválasztva','asszimiláló|raktározó|átszellőztető|víztartó','list']]],
    ['F01',1,'Családok','Bükkfafélék','A bükkfafélék a Fagales rendbe tartoznak. A makk termésükhöz kupacs kapcsolódik.',[['A család latin neve','Fagaceae'],['A rend latin neve','Fagales']]],
    ['F02',1,'Családok','Szappanfafélék','A korai juhar és a közönséges vadgesztenye egyaránt a Sapindaceae családhoz tartozik, levélalakjuk eltér. A juharé egyszerű, tenyeresen karéjos, a vadgesztenyéé tenyeresen összetett.',[['A korai juhar levele egyszerű vagy összetett?','egyszerű|egyszerű levél'],['A vadgesztenye levele egyszerű vagy összetett?','összetett|tenyeresen összetett']],'https://plants.ces.ncsu.edu/plants/aesculus-hippocastanum/'],
    ['F03',1,'Családok','Pázsitfűfélék','A búza és a kukorica a Poaceae családba tartozik. Jellemző virágzati egységük a füzérke.',[['A család latin neve','Poaceae'],['A virágzati egység neve','füzérke']]],
    ['M01',2,'Életformák','H · Hemikryptophyta','Az áttelelő rügyek a talajfelszín szintjében vannak. A kurzuslistán az angolperje H jelölésű.',[['Áttelelő rügy helye','talajfelszínen|a talajfelszínen|talajfelszín szintjében|talaj felszínén|a talaj felszínén'],['Az angolperje latin neve','Lolium perenne']]],
    ['M02',2,'Életformák','Ch · Chamaephyta','Az áttelelő rügyek a talaj fölött, ahhoz közel helyezkednek el. A 2025-ös fajlista jelmagyarázatában a tartomány 1–50 cm. Példa a borsos varjúháj és a házi kövirózsa.',[['A fajlista szerinti magasságtartomány cm-ben','1–50|1-50|1–50 cm|1-50 cm|1 és 50 cm között'],['Latin fajpélda','Sedum acre|Sempervivum tectorum']]],
    ['M03',2,'Életformák','G · Geophyta','A geofiton áttelelő szerve a talaj alatt található. Gyakorló példa a rizómás kerti nőszirom és a hajtásgumós burgonya.',[['Áttelelő szerv helye','a talaj alatt|talaj alatt|föld alatt|talajfelszín alatt'],['Latin fajpélda','Iris germanica|Solanum tuberosum']]],
    ['M04',2,'Életformák','Th · Therophyta','Az egyéves növény a kedvezőtlen időszakot mag alakban vészeli át. Gyakorló példa a kukorica.',[['Áttelelés formája','mag|magként|mag alakban|mag formájában'],['A kukorica latin neve','Zea mays']]],
    ['EF05',2,'Életformák','N · Nanophanerophyta','A 2025-ös fajlista jelmagyarázata az N életformához 0,5–2 m magas cserjéket sorol. A gyalogakác jelölése a listán N.',[['A fajlista szerinti magasságtartomány méterben','0,5–2|0,5-2|0,5–2 m|0,5-2 m|0.5–2|0.5-2|0.5-2 m'],['A gyalogakác latin neve','Amorpha fruticosa']]],
    ['M19',3,'Virág és virágzat','Virágszimmetria','Az aktinomorf virágnak több, a zigomorfnak egy szimmetriasíkja van.',[['Több szimmetriasík esetén','aktinomorf|sugaras'],['Egy szimmetriasík esetén','zigomorf|kétoldali|kétoldalian szimmetrikus']],flowers],
    ['M20',3,'Virág és virágzat','Fürtös és bogas virágzat','A fürtös virágzat főtengelye nyílt. A bogas virágzat főtengelyét virág zárja.',[['Melyik típust zárja csúcsvirág?','bogas|bogas virágzat'],['Melyik típus főtengelye nyílt?','fürtös|fürtös virágzat']]],
    ['M21',3,'Virág és virágzat','Fürt és füzér','A fürt virágai kocsányosak, a füzér virágai ülők.',[['A fürt virágainak jellege','kocsányos|kocsányosak'],['A füzér virágainak jellege','ülő|ülők|kocsánytalan|kocsánytalanok']]],
    ['M22',3,'Virág és virágzat','Napraforgó','A napraforgó fészekvirágzatában sok kis virág ül közös vacokon.',[['Virágzattípus','fészek|fészekvirágzat|fészkes'],['A napraforgó latin neve','Helianthus annuus']]],
    ['M15',3,'Virág és virágzat','A virág négy fő levélköre','A csésze, párta, porzótáj és termőtáj a négy fő viráglevélkör.',[['A négy kör vesszővel elválasztva','csésze|párta|porzótáj|termőtáj','list']],flowers],
    ['M16',3,'Virág és virágzat','Virágtakaró','Különnemű virágtakarónál csésze és párta különül el. Az egynemű virágtakaró a lepel.',[['Melyik két kör különül el? Vesszővel válaszd el.','csésze|párta','list'],['Az egynemű virágtakaró neve','lepel|lepelvirágtakaró']]],
    ['M17',3,'Virág és virágzat','Termőtáj','Az apokarp termőtáj termőlevelei szabadok, a cönokarp termőtáj termőlevelei összenőttek.',[['Szabad termőlevelek esetén','apokarp|apokarp termőtáj'],['Összenőtt termőlevelek esetén','cönokarp|coenokarp|cönokarp termőtáj']],flowers],
    ['M18',3,'Virág és virágzat','Magházállás','A kerti nőszirom magháza alsó állású.',[['Az Iris germanica magházállása','alsó|alsó állású|alsó magház|alsó magházállás']],'https://plants.ces.ncsu.edu/plants/iris-germanica/'],
    ['A01',4,'Levél és rügy','Levélállás sematikus ábrán','Az ábra csomónként egy levelet mutat, a levelek váltott oldalon állnak.',[['Az ábrázolt állás neve','szórt|váltakozó|szórt levélállás'],['Levelek száma csomónként','egy|1']],leaves,'alternate'],
    ['A02',4,'Levél és rügy','Levélpár sematikus ábrán','Egy csomón két levél látható egymással szemben.',[['Az ábrázolt állás neve','átellenes|átellenes levélállás'],['Levelek száma csomónként','kettő|két|2']],leaves,'opposite'],
    ['A03',4,'Szervmódosulások','Felszíni terjedés sematikus ábrán','A talajfelszín felett futó inda csomóján új növény és járulékos gyökerek fejlődhetnek.',[['A vízszintes hajtás neve','inda|indahajtás'],['Latin fajpélda','Fragaria × ananassa']],stem,'runner'],
    ['M28',5,'Evolúció','Mag és pollen','A mag és a pollen a magvas növények jellegzetessége.',[['A növénycsoport neve','magvas növények|spermatophyta']],flowers],
    ['M29',5,'Evolúció','Valódi termés','A valódi termés kialakulása a zárvatermőkre jellemző.',[['A növénycsoport neve','zárvatermők|zárvatermő növények|magnoliophyta|angiospermae']],flowers],
    ['E03',5,'Evolúció','Nemzedékváltakozás','A moháknál a gametofiton, a páfrányoknál a sporofiton a domináns nemzedék.',[['A mohák domináns nemzedéke','gametofiton|gametophyton'],['A páfrányok domináns nemzedéke','sporofiton|sporophyton']]],
    ['M23',7,'Termések','Mag és termés eredete','A mag a magkezdeményből fejlődik. A valódi termés a magházból fejlődik.',[['A mag eredete','magkezdemény|magkezdeményből'],['A valódi termés eredete','magház|magházból']],flowers],
    ['M24',7,'Termések','Búza és szőlő','A búza termése szemtermés, a szőlőé bogyó.',[['A búza terméstípusa','szem|szemtermés'],['A szőlő terméstípusa','bogyó|bogyótermés']]],
    ['N03',7,'Termések','Hüvely és makk','A fehér akác hüvelytermést, a kocsányos tölgy makkot fejleszt.',[['A fehér akác terméstípusa','hüvely|hüvelytermés'],['A kocsányos tölgy terméstípusa','makk|makktermés']]],
    ['M30',8,'Fajnevek','Kettős nevezéktan','A nemzetségnév nagybetűvel, a faji jelző kisbetűvel kezdődik. Mindkét tagot dőlt betűvel írjuk, ha a formátum támogatja.',[['A burgonya latin neve','Solanum tuberosum','latin'],['A közönséges borostyán latin neve','Hedera helix','latin']]],
    ['L02',8,'Fajnevek','Hibridjel','A kerti szamóca nevében a × jel a hibrid eredetet jelzi.',[['A kerti szamóca latin neve','Fragaria × ananassa','latin']],stem],
    ['L03',8,'Fajnevek','Nemzetség és faji jelző','Az Iris germanica névben az Iris a nemzetség, a germanica a faji jelző.',[['Nemzetségnév','Iris','latin'],['Faji jelző','germanica','latin']]],
    ['M12',9,'Levél és rügy','Szórt és átellenes levélállás','Szórt állásnál csomónként egy levél ered. Átellenes állásban egy levélpár tagjai egymással szemben állnak.',[['Egy levél csomónként','szórt|váltakozó|szórt levélállás'],['Két egymással szemben álló levél csomónként','átellenes|átellenes levélállás']],leaves],
    ['M13',9,'Levél és rügy','Keresztben átellenes állás','Egymás fölött az átellenes levélpárok síkja nagyjából derékszöget zár be. A kurzuslistán példa a húsos som.',[['Közelítő szög fokban','90|90 fok|90°|derékszög'],['A húsos som latin neve','Cornus mas']]],
    ['M14',9,'Levél és rügy','Örvös állás','Egy csomón legalább három levél áll.',[['Hány levéltől örvös?','három|3|legalább három|legalább 3']],leaves]
  ];
  const vegetative = 'Vegetatív_morfológia.pdf';
  const generative = 'Generatív_morfológia.pdf';
  const species = 'Novenyismeret_2025_PASZTELL_valtozatlan_szoveggel.docx';
  const anatomy = 'Előadás2_vegetatív.pdf';
  const verified = {
    M01:[[vegetative,2],[species,'24. bejegyzés és jelmagyarázat']], M02:[[vegetative,2],[species,'38–39. bejegyzés és jelmagyarázat']],
    M03:[[vegetative,2],[species,'20. és 109. bejegyzés']], M04:[[vegetative,2],[species,'30. bejegyzés']],
    M05:[[vegetative,51],[species,'19. és 20. bejegyzés']], M06:[[vegetative,51],[species,'60. bejegyzés']],
    M07:[[vegetative,51],[species,'25. bejegyzés']], M08:[[vegetative,49],[species,'18. bejegyzés']],
    M09:[[vegetative,47],[vegetative,50],[species,'40. bejegyzés']],
    M10:[[vegetative,4],[vegetative,41]], M11:[[vegetative,34]],
    M12:[[vegetative,24]], M13:[[vegetative,24],[species,'106. bejegyzés']],
    M14:[[vegetative,24],[species,'14. bejegyzés']], M15:[[generative,3],[generative,4]],
    M16:[[generative,11]], M17:[['Előadás3_generatív.pdf',45]], M18:[[species,'20. bejegyzés']],
    M19:[[generative,14]], M20:[[generative,17]], M21:[[generative,20]],
    M22:[[generative,20],[species,'130. bejegyzés']], M23:[[generative,28],[generative,27]],
    M24:[[species,'Poaceae és 40. bejegyzés']], M25:[[anatomy,25],[anatomy,26]],
    M26:[[anatomy,25],[anatomy,26]], M30:[[species,'109. és 134. bejegyzés']],
    A01:[[vegetative,24]], A02:[[vegetative,24]], A03:[[vegetative,51],[species,'60. bejegyzés']],
    F01:[[species,'Fagaceae']], F03:[[generative,26],[species,'Poaceae']], EF05:[[species,'50. bejegyzés és jelmagyarázat']],
    L02:[[species,'60. bejegyzés']], L03:[[species,'20. bejegyzés']],
    N03:[[species,'Robinia pseudoacacia és Quercus robur']]
  };
  const questions = rows.map(([id,module,topic,title,explanation,fields,url,diagram]) => ({
    id,module,topic,title,explanation,url,diagram,
    status: !verified[id] || id==='M09' ? 'draft' : 'verified',
    refs: (verified[id] ?? [[sourceFile,id.startsWith('M') ? '11. Kérdésbank · '+id : 'Átadási összefoglaló']])
      .map(([sourceFile,pageOrSection])=>({sourceFile,pageOrSection})),
    fields: fields.map(([label,answers,type])=>({label,answers:answers.split('|'),type}))
  }));
  const slides = [
    [vegetative,2,'Raunkiaer életformái'],[vegetative,4,'Szárcsomó és ízköz'],
    [vegetative,24,'Levélállások'],[vegetative,34,'Heterofillia'],[vegetative,41,'A gyökér'],
    [vegetative,47,'Levélmódosulatok'],[vegetative,49,'Kladódium és fillokládium'],
    [vegetative,50,'Kacsok és ágtövis'],[vegetative,51,'Inda, tarack és rizóma'],
    [vegetative,52,'Hagymatest, hagymagumó és szárgumó'],
    [generative,3,'A virág részei'],[generative,11,'Virágtakaró'],[generative,14,'Virágszimmetria'],
    [generative,17,'Fürtös és bogas virágzat'],[generative,20,'Fürtös virágzatok'],
    [generative,26,'A pázsitfüvek virágzata'],[generative,28,'A termésfal'],
    [generative,36,'Áltermések'],[anatomy,25,'Nyílt kollaterális nyaláb'],[anatomy,26,'Zárt kollaterális nyaláb']
  ];
  const pairTraits = [
    ['A fenyőfélék családjába tartozik.',[9,10]],
    ['Tűleveleket visel.',[9,10,14]],
    ['Hagymatestet vagy hagymagumót fejleszt.',[15,16]],
    ['Rizómát fejleszt.',[18,20]],
    ['A pázsitfűfélék családjába tartozik.',[24,25,30]],
    ['Szemtermése van.',[24,25,30]],
    ['A szőlőfélék családjába tartozik.',[40,41]],
    ['Kacsot visel.',[40,41]],
    ['Toktermést fejleszt.',[15,16,20,87]],
    ['Tenyeresen összetett levele van.',[41,87]],
    ['Ikerlependék termése van.',[88,89]],
    ['Keresztben átellenes a levélállása.',[87,88,89,106]],
    ['A húsos vacok felszínén aszmagcsoportot fejleszt.',[60]],
    ['Fészekvirágzata van.',[130]],
    ['Indát fejleszt.',[60]],
    ['Fillokládiumot fejleszt.',[18]],
    ['Föld alatti hajtásgumót fejleszt.',[109]]
  ];
  const pairNumbers = [...new Set(pairTraits.flatMap(([,numbers])=>numbers))].sort((a,b)=>a-b);
  const matching = pairTraits.map(([title,numbers],i)=>({
    id:'P'+(i+1), title, match:numbers, maxPoints:numbers.length/2, status:'verified',
    explanation:'A megoldás a feladathoz megadott fajokra vonatkozik.',
    refs:[{sourceFile:species,pageOrSection:numbers.join(', ')+'. bejegyzés'}]
  }));
  return { modules, questions, slides, matching, pairNumbers };
})();
