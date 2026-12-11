const Jellemzes = (() => {
  const {species, cards} = JellemzesAdatok;
  const byLatin = new Map(species.map(item=>[item.latin.toLowerCase(),item]));
  const courseAliases = new Map([
    ['platanus × acerifolia', 'platanus acerifolia'],
    ['populus × canescens', 'populus x canescens'],
    ['solanum lycopersicum', 'solanum lycopersicon'],
    ['olea europaea', 'olea europea']
  ]);
  const unavailable = 'A fajlista nem adja meg.';
  const group = s => /^(PINOPHYTA|GINKGOPHYTA)\b/i.test(s.division) ? 'Nyitvatermő' :
    /^Magnoliophyta\b/i.test(s.division) ? 'Zárvatermő' : 'Egyéb, nem magvas csoport';
  const familyName = s => s.family?.match(/^[A-Za-z]+/)?.[0] ?? '';
  const lifeNames = {
    MM:'magas fa (8 m fölött)', M:'kis fa (2–8 m)', N:'cserje (0,5–2 m)',
    Ch:'talaj fölött alacsonyan áttelelő (1–50 cm)', H:'talajfelszínen áttelelő évelő',
    G:'föld alatti szervvel áttelelő', HH:'vízi vagy mocsári', Th:'egyéves',
    TH:'kétéves', E:'fennlakó', 'N-E':'kúszó cserje', 'H-E':'kúszó évelő',
    'Th-E':'kúszó egyéves'
  };
  const labels = [
    'Rendszertani besorolás', 'Magyar és latin név', 'Nyitvatermő vagy zárvatermő',
    'Egyszikű vagy kétszikű', 'Életforma és kód', 'Gyökér, szár és szervmódosulások',
    'Levélalak, levélállás, erezet és módosulatok', 'Virágszerkezet, ivarosság, szimmetria és virágtakaró',
    'Termőlevelek száma, összenövése és magházállás', 'Virágzati fellevelek',
    'Virágzat', 'Egylakiság, kétlakiság és kétivarú virág',
    'Terméstípus és jellemzői', 'Magyarországi honosság', 'Felismerési bélyegek és fajpéldák'
  ];
  const fields = {5:'organs',6:'leaves',7:'flower',8:'gynoecium',9:'bracts',10:'inflorescence',11:'sexuality',12:'fruit'};
  const names = s => [s.hungarian,s.latin].filter(Boolean).join(' – ');
  const escape = value => String(value ?? '').replace(/[&<>"']/g,char=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);

  function origin(s) {
    if (/nem őshonos|adventív|behurcolt|idegenhonos/i.test(s.originEvidence)) return 'Nem őshonos Magyarországon';
    if (/őshonos/i.test(s.originEvidence)) return 'Őshonos Magyarországon';
    return s.legacyOrigin===1 ? 'Őshonos Magyarországon' : s.legacyOrigin===0
      ? 'Nem őshonos Magyarországon' : 'Honosság nincs megadva';
  }

  function provenance(s) {
    // A fajlista első négy tétele leírással indul, a platánnál csak a hibrid jelleg szerepel.
    if (!s || s.number <= 4) return unavailable;
    const line = s.descriptionOriginal.find(value => !value.trim().startsWith('('))?.trim();
    if (!line || line === 'hibrid faj') return unavailable;
    return line.replace(/^őshonos,?\s+/i, '').replace(/,?\s+adventív( faj)?$/i, '') || unavailable;
  }

  function registerLegacy(plants) {
    for (const p of plants) {
      const match = getSpecies(p);
      if (!match) continue;
      if (!match.hungarian) match.hungarian=p.h;
      match.legacyOrigin=p.o;
    }
  }

  function getSpecies(p) {
    const latin=p.l.toLowerCase();
    return byLatin.get(courseAliases.get(latin) ?? latin) ?? species.find(s=>s.number===p.no &&
      s.latin.toLowerCase().split(' ').slice(0,2).join(' ')===latin.split(' ').slice(0,2).join(' '));
  }

  function anatomicalText(s, key) {
    return s.traits[key]?.length ? s.traits[key].join(' · ') : unavailable;
  }

  function speciesRows(s) {
    const seedGroup=group(s);
    const flowering=seedGroup==='Zárvatermő';
    const gymnosperm=seedGroup==='Nyitvatermő';
    const category=flowering ? (/^LILIOPSIDA/i.test(s.className) ? 'Egyszikű' :
      /^ROSOPSIDA/i.test(s.className) ? 'Valódi kétszikű a kurzus besorolásában' : unavailable) :
      'Az egyszikű és kétszikű besorolás csak a zárvatermőkre vonatkozik.';
    const taxonomy=[
      ['Törzs',s.division],['Osztály',s.className],['Rend',s.order],['Család',s.family]
    ].map(([label,value])=>label+': '+(value || unavailable)).join(' · ');
    const rows=[
      taxonomy, names(s),seedGroup,category,
      s.lifeForms.map(code=>code+' – '+(lifeNames[code] ?? 'kurzuskód')).join(' · ') || unavailable
    ];
    for (const [index,key] of Object.entries(fields)) rows[Number(index)]=anatomicalText(s,key);
    if (!flowering) {
      rows[7]=gymnosperm ? 'Szaporítóképletek: '+anatomicalText(s,'reproduction') :
        'Virág helyett spórás vagy egyéb szaporítóképletek: '+anatomicalText(s,'reproduction');
      rows[8]='Nem alkalmazható: nincs zárt magházú termőtáj.';
      rows[9]='A zárvatermőkével azonos virágzati fellevél nem értékelhető. '+(s.traits.bracts.length ? anatomicalText(s,'bracts') : '');
      rows[10]=gymnosperm ? 'Valódi virágzat helyett a szaporítóképleteket lásd a 8. pontban.' : 'Nem alkalmazható.';
      rows[12]=gymnosperm ? 'Valódi termés helyett magok. '+anatomicalText(s,'seeds') : 'Nem alkalmazható: nincs valódi termés.';
    }
    rows[13]=provenance(s);
    rows[14]=(s.recognition?.length ? s.recognition : [...new Set(Object.values(s.traits).flat())].slice(0,2)).join(' · ') || unavailable;
    return rows;
  }

  function listRows(rows, isSpecies=false) {
    const gymnosperm=rows[2]==='Nyitvatermő';
    const specialLabels=gymnosperm ? {7:'Szaporítóképletek felépítése',9:'Tobozpikkelyek és kapcsolódó képletek',
      10:'A szaporítóképletek elrendeződése',12:'Magok és maghéj'} : {};
    if (isSpecies) specialLabels[13]='Származási hely';
    return '<ol class="profile-fields">'+rows.map((value,i)=>'<li><strong>'+(specialLabels[i] || labels[i])+
      '</strong><div>'+escape(value)+'</div></li>').join('')+'</ol>';
  }

  function speciesProfile(s) {
    if (!s) return '';
    return '<details class="species-profile"><summary>Faj jellemzése 15 szempont szerint</summary>'+
      listRows(speciesRows(s),true)+'<p class="note">Forrás · '+escape(s.sourceFile)+' · '+s.number+'. bejegyzés</p></details>';
  }

  function familyProfile(name, legacyFamily) {
    const members=species.filter(s=>familyName(s)===name);
    if (!members.length) return '';
    const sample=members[0], matrix=members.map(s=>({s,rows:speciesRows(s)}));
    const verifiedExamples=members.filter(s=>origin(s)!=='Honosság nincs megadva');
    const namesByOrigin=(label,pick)=>label+': '+(verifiedExamples.filter(pick).map(names).join('; ') || 'A listában nincs megjelölt fajpélda.');
    const exampleText=[
      namesByOrigin('Őshonos',s=>origin(s)==='Őshonos Magyarországon'),
      namesByOrigin('Nem őshonos',s=>origin(s)==='Nem őshonos Magyarországon')
    ].join(' · ');
    const rows=speciesRows(sample);
    rows[1]=sample.family+' · '+members.map(names).join('; ');
    rows[4]=[...new Set(matrix.map(x=>x.rows[4]).filter(v=>v!==unavailable))].join(' · ') || unavailable;
    for (const index of Object.keys(fields).map(Number)) {
      const matches=matrix.filter(x=>x.rows[index]!==unavailable);
      rows[index]=matches.length ? matches.slice(0,2).map(x=>x.s.latin+': '+x.rows[index]).join(' · ') : unavailable;
    }
    rows[13]='A honosság fajonként értendő. '+exampleText;
    rows[14]=(legacyFamily?.k ? 'A meglévő családjegyzet szerint: '+legacyFamily.k.join(' · ')+' · ' : '')+exampleText;
    return '<details class="family-profile"><summary>Család jellemzése 15 szempont szerint</summary>'+
      '<p class="note">A fajonként eltérő bélyegeknél a jegyzet megnevezi a példafajt. A többi adat a fajkártyákon olvasható.</p>'+
      listRows(rows)+'<p class="note">Forrás · '+escape(sample.sourceFile)+'</p></details>';
  }

  function extraCards() {
    return '<details class="card docx-notes"><summary>Fogalmak és kérdés–válasz kártyák · '+cards.length+
      ' tétel</summary><div class="docx-notes-content"><label>Keresés a TXT-kártyák között <input class="tx" id="txt-search" type="search"></label>'+
      '<label>Forrás <select id="txt-source"><option value="">Mindkét fájl</option><option>Fogalmak.txt</option><option>Fogalom2.txt</option></select></label>'+
      '<p class="note" id="txt-count" role="status">'+cards.length+' találat</p>'+
      cards.map(({term,answer,source,line})=>'<details class="txt-entry" data-source="'+escape(source)+
        '"><summary>'+escape(term)+'</summary><p>'+escape(answer)+'</p><p class="note">'+escape(source)+' · '+line+'. sor</p></details>').join('')+
      '</div></details>';
  }

  function filterCards(root) {
    const normalize=value=>value.toLocaleLowerCase('hu').normalize('NFD').replace(/\p{Diacritic}/gu,'');
    const selected=root.querySelector('#txt-source').value;
    const search=normalize(root.querySelector('#txt-search').value.trim());
    let count=0;
    for (const entry of root.querySelectorAll('.txt-entry')) {
      entry.hidden=Boolean(selected && entry.dataset.source!==selected) || !normalize(entry.textContent).includes(search);
      if (!entry.hidden) count++;
    }
    root.querySelector('#txt-count').textContent=count+' találat';
  }

  return {provenance, getSpecies, registerLegacy, speciesRows, speciesProfile, familyProfile, extraCards, filterCards};
})();
