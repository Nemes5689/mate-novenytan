const Morfologia = (() => {
  const { modules, questions, slides, matching, pairNumbers } = MorfologiaAdatok;
  const byId = Object.fromEntries([...questions,...matching].map(q => [q.id, q]));
  const maximum = ids => ids.reduce((sum,id)=>sum+(byId[id].maxPoints ?? 1),0);
  const priority = ['M05','M06','M08','M07','M09','M01','M02','M03','M17','M16','M23','M25','M20'];
  const storageKey = 'mate-morfologia-v1';
  const display = number => new Intl.NumberFormat('hu', {maximumFractionDigits:2}).format(number);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);
  const clean = value => value.normalize('NFC').trim().replace(/\s+/g,' ')
    .replace(/\s*[×✕]\s*|\s+x\s+/gi,' × ');
  const fold = value => clean(value).toLocaleLowerCase('hu').normalize('NFD')
    .replace(/\p{Diacritic}/gu,'').replace(/[.!?]+$/,'');
  const looksLatin = value => /^[A-Z][a-z]+(?: (?:× )?[a-z]+)?$/.test(value);
  function grade(field, value) {
    if (field.type === 'list') {
      const given = new Set(value.split(/[,;\n]+|\s+és\s+/i).map(fold).filter(Boolean));
      return field.answers.filter(answer => given.has(fold(answer))).length /
        Math.max(field.answers.length, given.size);
    }
    const latin = field.type === 'latin' || field.answers.every(looksLatin);
    return Number(field.answers.some(answer =>
      latin ? clean(value) === clean(answer) : fold(value) === fold(answer)
    ));
  }
  function result(ids, answers) {
    return ids.map(id => {
      const q = byId[id];
      if (q.match) {
        const given = new Set(Object.values(answers[id] ?? {}).map(value=>value.trim())
          .filter(value=>/^\d+$/.test(value)).map(Number));
        return {id, score:q.match.filter(number=>given.has(number)).length/2};
      }
      const values = q.fields.map((field,i) => grade(field, answers[id]?.[i] ?? ''));
      return {id, values, score:values.reduce((sum,value) => sum + value,0)/values.length};
    });
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
    catch { return {}; }
  }
  const state = Object.assign({module:6, mode:'vizsga', topic:'', draft:null, history:[], review:{}},load());
  let root;
  let timer;
  let saved = true;

  function persist() {
    try {
      localStorage.setItem(storageKey,JSON.stringify(state));
      saved = true;
    } catch { saved = false; }
    const status = root?.querySelector('#m-save');
    if (status) status.textContent = saved ? 'Válaszok mentve ezen az eszközön.' : 'A böngésző tárhelye nem elérhető. A válaszok csak ezen a lapon maradnak meg.';
  }

  function pool() {
    return questions.filter(q => (state.module===6 || q.module===state.module) &&
      (!state.topic || q.topic===state.topic));
  }

  function begin(ids,kind,minutes) {
    const started = Date.now();
    state.draft = {ids,answers:{},kind,started,deadline:minutes ? started + minutes*60000 : null};
    state.mode = 'vizsga';
    persist();
    render(true);
  }

  function submit() {
    const attempt = state.draft;
    if (!attempt || attempt.results) return;
    attempt.results = result(attempt.ids,attempt.answers);
    attempt.submittedAt = Date.now();
    attempt.rubricVersion = 1;
    state.history.push(attempt);
    for (const row of attempt.results) {
      if (row.score===maximum([row.id])) delete state.review[row.id];
      else state.review[row.id] = (state.review[row.id] ?? 0) + 1;
    }
    persist();
    if (root?.querySelector('#m-exam')) render(true);
  }

  function diagram(kind) {
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 210;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e7f0e2';
    ctx.fillRect(0,0,480,210);
    ctx.strokeStyle = '#295538';
    ctx.fillStyle = '#619d67';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    function line(points) {
      ctx.beginPath();
      points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.stroke();
    }
    function leaf(x,y,direction) {
      ctx.beginPath();
      ctx.ellipse(x+34*direction,y-15,37,13,-direction*0.39,0,Math.PI*2);
      ctx.fill();
      line([[x,y],[x+52*direction,y-23]]);
    }
    if (kind==='runner') {
      ctx.fillStyle = '#dac5a8';
      ctx.fillRect(0,151,480,59);
      ctx.fillStyle = '#619d67';
      line([[85,150],[85,65]]);
      line([[355,151],[355,99]]);
      leaf(85,77,-1);
      leaf(85,69,1);
      leaf(355,102,1);
      ctx.beginPath();
      ctx.moveTo(85,117);
      ctx.bezierCurveTo(155,111,240,153,355,146);
      ctx.stroke();
      line([[355,146],[344,172],[336,185]]);
      line([[355,146],[359,172],[370,188]]);
    } else {
      line([[240,185],[240,32]]);
      [68,113,158].forEach((y,i) => {
        leaf(240,y,i%2 ? -1 : 1);
        if (kind==='opposite') leaf(240,y,i%2 ? 1 : -1);
      });
    }
    const alt = {
      opposite:'Függőleges szár három csomóval. Mindhárom csomóból egy-egy levél ered balra és jobbra.',
      alternate:'Függőleges szár három csomóval. Csomónként egy levél ered, felváltva jobbra és balra.',
      runner:'Két hajtást a talajfelszín felett futó szár köt össze. A jobb oldali csomóból gyökerek nőnek.'
    }[kind];
    return '<figure class="m-figure"><details><summary>Ábra nagyítása</summary><img src="'+canvas.toDataURL()+'" alt="'+alt+'"></details><img src="'+canvas.toDataURL()+'" alt="'+alt+'"><figcaption>Saját gyakorlóábra</figcaption></figure>';
  }

  const source = q => '<small class="note">'+(q.status==='verified' ? 'Kurzusforrással egyeztetve' : 'Ellenőrzésre vár')+' · '+
    q.refs.map(ref=>escape(ref.sourceFile)+' · '+escape(typeof ref.pageOrSection==='number' ? ref.pageOrSection+'. dia' : ref.pageOrSection)).join(' · ') +
    (q.url ? ' · <a href="'+q.url+'" target="_blank" rel="noopener">Botanikai háttér</a>' : '')+'</small>';

  function slideGallery() {
    return '<div class="m-slides">'+slides.map(([filename,number,title])=>{
      const url = 'abrak/'+filename.replace(/\.pdf$/,'')+'-'+number+'.jpg';
      return '<figure class="card"><a href="'+url+'" target="_blank" rel="noopener"><img src="'+url+
        '" loading="lazy" alt="'+escape(title)+'"></a><figcaption><strong>'+escape(title)+'</strong><br>'+
        '<small>'+escape(filename)+' · '+number+'. dia · Egyetemi tananyag</small></figcaption></figure>';
    }).join('')+'</div>';
  }

  const modes = {tanulas:'Tanulás', kartya:'Kártyák', vizsga:'Mini-ZH', ismetles:'Ismétlés'};
  function ownScore(attempt) {
    return attempt.results.reduce((sum,row)=>{
      const q=byId[row.id];
      if(q.match) return sum+Onertekeles.effective(row.score,q.maxPoints,attempt.selfGrade?.[row.id]);
      const max=1/q.fields.length;
      return sum+row.values.reduce((total,value,i)=>
        total+Onertekeles.effective(value*max,max,attempt.selfGrade?.[q.id+':'+i]),0);
    },0);
  }

  function reviewTotals(attempt) {
    const automatic=attempt.results.reduce((sum,row)=>sum+row.score,0);
    return Onertekeles.totals(automatic,ownScore(attempt),maximum(attempt.ids));
  }

  function question(q, attempt) {
    const marked = attempt.results?.find(item=>item.id===q.id);
    if(q.match) {
      return '<article class="card m-question"><h3>'+escape(q.title)+'</h3><div class="m-boxes">'+
        q.match.map((_,i)=>'<input class="tx" name="'+q.id+':'+i+'" aria-label="'+escape(q.title)+' · '+(i+1)+
          '. sorszám" value="'+escape(attempt.answers[q.id]?.[i] ?? '')+'" inputmode="numeric" maxlength="3"'+
          (marked ? ' readonly':'')+'>').join('')+'</div>'+
        (marked ? '<p class="m-feedback">'+display(marked.score)+' / '+display(q.maxPoints)+' pont</p><p>'+
          q.match.map(n=>n+'. '+escape(KurzusFajlista.find(s=>s.number===n).heading)).join('<br>')+
          '</p>'+source(q)+Onertekeles.control(q.id,marked.score,q.maxPoints,attempt.selfGrade?.[q.id]):'')+'</article>';
    }
    return '<article class="card m-question"><h3>'+(q.diagram ? 'Ábrafelismerés' : escape(q.title))+'</h3>'+
      (q.diagram ? diagram(q.diagram) : '')+ q.fields.map((field,i)=>{
        const value = attempt.answers[q.id]?.[i] ?? '';
        const accepted = field.answers.join(field.type==='list' ? ', ' : ' / ');
        return '<label class="m-field">'+escape(field.label)+
          '<input class="tx" name="'+q.id+':'+i+'" value="'+escape(value)+'" maxlength="400" autocomplete="off" spellcheck="false"'+(marked?' readonly':'')+'></label>'+
          (marked ? '<p class="m-feedback '+(marked.values[i]===1?'m-good':'m-revise')+'">'+
            display(marked.values[i]/q.fields.length)+' / '+display(1/q.fields.length)+' pont · '+escape(accepted)+'</p>'+
            Onertekeles.control(q.id+':'+i,marked.values[i]/q.fields.length,1/q.fields.length,attempt.selfGrade?.[q.id+':'+i]) : '');
      }).join('')+(marked ? '<p>'+escape(q.explanation)+'</p>'+source(q) : '')+'</article>';
  }

  function exam() {
    const attempt = state.draft;
    if (!attempt) return '<div id="m-exam" class="card"><h3>Beírós gyakorló</h3>'+
      '<p>Egy kérdés 1 pont. A külön mezők önálló részpontot érnek. Az eredmény beadás után jelenik meg.</p>'+
      '<label for="m-minutes">Időkeret</label> <select id="m-minutes"><option value="0">Időkorlát nélkül</option><option value="5">5 perc</option><option value="15">15 perc</option><option value="30">30 perc</option></select>'+
      '<div class="row"><button class="btn" data-action="mini">Mini-ZH indítása</button><button class="btn alt" data-action="full">Teljes témakör indítása</button>'+
      (state.module===6 ? '<button class="btn alt" data-action="pair">Fajpárosítás · 18 pont</button>' : '')+'</div></div>';
    const marked = attempt.results;
    const hasPairs = attempt.ids.some(id=>byId[id].match);
    return '<form id="m-exam"><div class="card m-exam-head"><h3 tabindex="-1" id="m-exam-title">'+
      (attempt.kind==='review' ? 'Ismétlő próbálkozás' : 'Önálló próbálkozás')+
      '</h3>'+(marked ? '<p id="m-review-score" role="status">'+reviewTotals(attempt)+'</p>' :
        '<p>'+attempt.ids.length+' kérdés · <span id="m-clock"></span></p>')+
      '<button class="btn alt" type="button" data-action="print">Feladatlap nyomtatása</button>'+
      (marked ? ' <button class="btn alt" type="button" data-action="key">Megoldókulcs nyomtatása</button>' : '')+
      '</div>'+(hasPairs ? '<article class="card m-question"><h3>Fajlista</h3>'+
        '<p>Írd rubrikánként egy ide illő faj sorszámát. Minden egyedi helyes sorszám 0,5 pontot ér.</p><ul>'+
        pairNumbers.map(n=>'<li>'+n+'. '+escape(KurzusFajlista.find(s=>s.number===n).heading)+'</li>').join('')+'</ul></article>' : '')+
      attempt.ids.map(id=>question(byId[id],attempt)).join('')+
      '<div class="row">'+(marked ? '<button class="btn" type="button" data-action="new">Új gyakorlás</button>' :
        '<button class="btn" type="submit">Beadás</button><button class="btn alt" type="button" data-action="discard">Válaszok törlése</button>')+
      '</div></form>';
  }

  function catalogue(families) {
    if (state.module===7) return '<details class="card m-catalogue" open><summary>2025-ös fajlista · '+KurzusFajlista.length+
      ' bejegyzés</summary><p class="note">A forrás számozását követi. Az 51. sorszám hiányzik, a 105. kétszer szerepel.</p>'+
      '<div class="m-catalogue-tools"><label>Keresés latin vagy magyar névre <input class="tx" id="m-search"></label>'+
      '<label>Család <select id="m-family"><option value="">Minden család</option>'+
      [...new Set(KurzusFajlista.map(s=>s.family).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'hu'))
        .map(name=>'<option>'+escape(name)+'</option>').join('')+'</select></label></div>'+
      '<p class="note" id="m-matches" role="status">'+KurzusFajlista.length+' találat</p><ul>'+
      KurzusFajlista.map(s=>'<li data-family="'+escape(s.family)+'" data-heading="'+escape(s.heading)+'"><strong>'+s.number+'. '+
        escape(s.heading)+'</strong><br><small>'+escape([s.order,s.family].filter(Boolean).join(' · '))+'</small>'+
        s.descriptionOriginal.map(p=>'<p>'+escape(p)+'</p>').join('')+
        Jellemzes.speciesProfile(Jellemzes.getSpecies({l:s.heading.split('(')[0].trim(),no:s.number}))+'</li>').join('')+
      '</ul><small>Forrás · '+escape(KurzusFajlista[0].sourceFile)+'</small></details>';
    const data =
      families.map(f=>({name:f.n,desc:f.hu+' · '+f.r,more:f.k.join(' · ')}));
    return '<details class="card m-catalogue"><summary>Az eredeti alkalmazás '+(state.module===7 ? 'fajai' : 'családjai')+
      ' ('+data.length+')</summary><p class="note">Forrás: Claude böngészőmentés. Kurzus szerinti ellenőrzésre vár.</p>'+
      '<label>Keresés <input class="tx" id="m-search"></label><ul>'+
      data.map(item=>'<li><strong>'+escape(item.name)+'</strong> · '+escape(item.desc)+'<br>'+escape(item.more)+'</li>').join('')+
      '</ul></details>';
  }

  let legacyFamilies = [];
  function render(focus = false) {
    if (!root) return;
    const relevant = pool();
    const topics = [...new Set(questions.filter(q=>state.module===6 || q.module===state.module).map(q=>q.topic))];
    const review = Object.keys(state.review).filter(id=>byId[id]).sort((a,b)=>state.review[b]-state.review[a]);
    let body;
    if (state.mode==='vizsga') body = exam();
    else if (state.mode==='ismetles') {
      const attempts = state.history.slice(-10).reverse();
      body = '<div class="card"><h3>Ismétlendő kérdések · '+review.length+'</h3>'+
        (review.length ? '<ul>'+review.map(id=>'<li>'+escape(byId[id].title)+'</li>').join('')+
          '</ul>'+(state.draft && !state.draft.results ? '<p>Az ismétléshez előbb add be vagy töröld a folyamatban lévő dolgozatot.</p>' : '<button class="btn" data-action="review">Ismétlő mini-ZH</button>') : '<p>A beadott válaszok részpontjaiból áll össze a gyakorlási lista.</p>')+
        '<h3>Legutóbbi eredmények</h3>'+(attempts.length ? '<ul>'+attempts.map(item=>'<li>'+
          (item.kind==='review'?'Ismétlő':'Önálló')+' · '+reviewTotals(item)+'</li>').join('')+'</ul>' : '<p>Még nincs beadott dolgozat.</p>')+'</div>';
    } else {
      body = (state.mode==='tanulas' && state.module===4 ? slideGallery() : '')+
        (state.mode==='tanulas' && (state.module===1 || state.module===7) ? catalogue(legacyFamilies) : '')+
        '<div class="row"><button class="btn alt" data-action="export">Témakör TSV</button><button class="btn alt" data-action="export-all">Összes kártya TSV</button></div>'+
        relevant.map(q=>state.mode==='kartya' ? '<details class="card"><summary>'+escape(q.title)+'</summary>'+
          (q.diagram ? diagram(q.diagram) : '')+'<p>'+escape(q.explanation)+'</p>'+source(q)+'</details>' :
          '<article class="card"><h3>'+escape(q.title)+'</h3>'+(q.diagram?diagram(q.diagram):'')+
          '<p>'+escape(q.explanation)+'</p>'+source(q)+'</article>').join('');
    }
    root.innerHTML = '<section class="m-hero"><p class="m-kicker">MATE növénytan</p><h2>Morfológia pótZH</h2>'+
      '<p>Válassz témát, gyakorolj beírással, majd térj vissza a hibás válaszokhoz.</p>'+
      '<p class="note">Saját gyakorlófeladatok, egyetemi ábrák és 2025-ös fajlista. A pontozás gyakorláshoz készült.</p></section>'+
      '<div class="card m-controls"><label>Modul <select id="m-module">'+modules.map((name,i)=>'<option value="'+i+'"'+
      (state.module===i?' selected':'')+'>'+name+'</option>').join('')+'</select></label>'+
      '<label>Témakör <select id="m-topic"><option value="">Minden témakör</option>'+topics.map(topic=>'<option'+
      (state.topic===topic?' selected':'')+'>'+escape(topic)+'</option>').join('')+'</select></label>'+
      '<div class="m-modes" role="group" aria-label="Tanulási mód">'+Object.entries(modes).map(([id,label])=>
        '<button type="button" class="btn alt" data-mode="'+id+'" aria-pressed="'+(state.mode===id)+'">'+label+'</button>').join('')+
      '</div></div><p class="note" id="m-save" role="status"></p>'+body;
    persist();
    if (focus) root.querySelector('#m-exam-title')?.focus();
    tick();
  }

  function tick() {
    const exam = state.draft;
    if (!exam || exam.results || !exam.deadline) return;
    const left = Math.max(0,Math.ceil((exam.deadline-Date.now())/1000));
    if (!left) { submit(); return; }
    const clock = root?.querySelector('#m-clock');
    if (clock) clock.textContent = Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  }

  function toTsv(cards) {
    const singleLine = text=>text.replace(/[\t\r\n]+/g,' ');
    return cards.map(q=>singleLine(q.title)+'\t'+singleLine(q.explanation)).join('\n');
  }

  function exportCards(cards) {
    const content = toTsv(cards);
    const url = URL.createObjectURL(new Blob([content],{type:'text/tab-separated-values;charset=utf-8'}));
    const link = document.createElement('a');
    link.href=url;
    link.download='MATE-novenytan.tsv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  function print(key) {
    root.dataset.print = key ? 'key' : 'sheet';
    window.print();
    delete root.dataset.print;
  }

  function filterCatalogue() {
    const query = fold(root.querySelector('#m-search')?.value ?? '');
    const family = root.querySelector('#m-family')?.value;
    let visible = 0;
    root.querySelectorAll('.m-catalogue > ul > li').forEach(li=>{
      li.hidden = !fold(li.dataset.heading ?? li.textContent).includes(query) ||
        Boolean(family && li.dataset.family!==family);
      if (!li.hidden) visible++;
    });
    const count = root.querySelector('#m-matches');
    if (count) count.textContent = visible+' találat';
  }

  function mount(out,families) {
    root = out;
    legacyFamilies = families;
    root.addEventListener('change', event=>{
      if (event.target.matches('[data-self-grade]')) {
        const draft=state.draft;
        (draft.selfGrade ??= {})[event.target.dataset.selfGrade]=event.target.value;
        const record=state.history.find(item=>item.started===draft.started && item.submittedAt===draft.submittedAt);
        if (record) record.selfGrade=draft.selfGrade;
        root.querySelector('#m-review-score').textContent=reviewTotals(draft);
        persist();
        return;
      }
      if (event.target.id==='m-family') { filterCatalogue(); return; }
      if (event.target.id==='m-module') { state.module=Number(event.target.value); state.topic=''; }
      else if (event.target.id==='m-topic') state.topic=event.target.value;
      else return;
      if (state.draft) state.mode='tanulas';
      const id = event.target.id;
      render();
      root.querySelector('#'+id)?.focus();
    });
    root.addEventListener('input',event=>{
      if (event.target.id==='m-search') {
        filterCatalogue();
      }
      if (!event.target.matches('#m-exam input') || state.draft.results) return;
      const [id,index] = event.target.name.split(':');
      (state.draft.answers[id] ??= {})[index]=event.target.value;
      persist();
    });
    root.addEventListener('submit',event=>{
      if (event.target.id!=='m-exam') return;
      event.preventDefault();
      submit();
    });
    root.addEventListener('click',event=>{
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.mode) {
        state.mode=button.dataset.mode;
        render();
        root.querySelector('[data-mode="'+state.mode+'"]')?.focus();
        return;
      }
      const action=button.dataset.action;
      if (action==='mini' || action==='full') {
        const ids=pool().map(q=>q.id);
        const seen = new Map();
        for (const attempt of state.history) {
          if (attempt.kind==='independent') attempt.ids.forEach(id=>seen.set(id,attempt.submittedAt));
        }
        const ordered=[...priority.filter(id=>ids.includes(id)),...ids.filter(id=>!priority.includes(id))]
          .sort((a,b)=>(seen.get(a) ?? 0)-(seen.get(b) ?? 0));
        if (ordered.length) begin(action==='mini' ? ordered.slice(0,3) : ordered,'independent',Number(root.querySelector('#m-minutes').value));
      }
      if (action==='pair') begin(matching.map(q=>q.id),'independent',Number(root.querySelector('#m-minutes').value));
      if (action==='review') begin(Object.keys(state.review).filter(id=>byId[id]).sort((a,b)=>state.review[b]-state.review[a]).slice(0,3),'review',0);
      if (action==='new' || (action==='discard' && window.confirm('Törlöd ennek a dolgozatnak az elmentett válaszait?'))) {
        state.draft=null;
        render();
        root.querySelector('[data-action="mini"]')?.focus();
      }
      if (action==='print' || action==='key') print(action==='key');
      if (action==='export' || action==='export-all') exportCards(action==='export' ? pool() : questions);
    });
    timer ??= setInterval(tick,1000);
    render();
  }

  return {mount, render, grade, result, toTsv};
})();
