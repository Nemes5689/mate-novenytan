const FogalomKviz = (() => {
  const specialTerms = {
    'Mitől nyílt a kollaterális szállítónyaláb?':'Nyílt kollaterális szállítónyaláb',
    'Mitől zárt a kollaterális szállítónyaláb?':'Zárt kollaterális szállítónyaláb',
    'Mi a xilém feladata?':'A xilém feladata',
    'Mi a floém feladata?':'A floém feladata',
    'Miből fejlődik a mag?':'A mag eredete'
  };
  const normalize = value => value.normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('hu');
  const comparable = value => normalize(value).replace(/[.!?;]+$/,'');
  const entries = JellemzesAdatok.cards.map(card=>({
    ...card,
    label: specialTerms[card.term] ?? (card.source==='Fogalom2.txt'
      ? card.term.replace(/^(Mi|Mik) az? /,'').replace(/\?$/,'')
      : card.term),
    definition: card.answer.split(/\s{2,}Példa:/i)[0].trim()
  }));
  const shuffle = values => {
    const list=[...values];
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  };
  const state={mode:'mixed',pool:[],index:0,correct:0,current:null,chosen:null};
  const pageSize=10;
  const escape = value => value.replace(/[&<>"']/g,char=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  })[char]);
  const termKey = label => comparable(label.split(/[(/]/)[0])
    .replace(/^a[ z]?\s+/,'').replace(/ feladata$/,'')
    .replace(/ szállítónyaláb$/,' nyaláb');
  const tokens = value => new Set(normalize(value).match(/[\p{L}]{4,}/gu) ?? []);
  function closeDefinition(left,right) {
    const a=tokens(left), b=tokens(right);
    return a.size && b.size && [...a].filter(word=>b.has(word)).length / Math.min(a.size,b.size) >= .65;
  }

  function build(entry,direction) {
    const field=direction==='term'?'label':'definition';
    const key=termKey(entry.label);
    const used=new Set([comparable(entry[field])]);
    const choices=[entry[field]];
    const candidates=shuffle(entries).filter(candidate=>termKey(candidate.label)!==key &&
      !closeDefinition(entry.definition,candidate.definition));
    for (const candidate of candidates) {
      const value=candidate[field];
      const normalized=comparable(value);
      if (used.has(normalized)) continue;
      used.add(normalized);
      choices.push(value);
      if(choices.length===4)break;
    }
    return {entry,direction,answer:entry[field],choices:shuffle(choices)};
  }

  function start(mode) {
    state.mode=mode;
    state.pool=shuffle(entries);
    state.index=0;
    state.correct=0;
    state.direction= Math.random()<.5?'term':'definition';
    next();
  }

  function next() {
    state.chosen=null;
    if(state.index>=pageSize){state.current=null;return;}
    const direction=state.mode==='mixed'
      ? (state.index%2 ? (state.direction==='term'?'definition':'term') : state.direction) : state.mode;
    state.current=build(state.pool[state.index],direction);
  }

  function mount(out) {
    if(!state.pool.length)start(state.mode);
    render(out);
  }

  function render(out) {
    const {index,current,chosen,correct}=state;
    const typeLabels={mixed:'Vegyes',term:'Leírásból fogalom',definition:'Fogalomból leírás'};
    const options=Object.entries(typeLabels).map(([value,label])=>'<option value="'+value+'"'+(state.mode===value?' selected':'')+'>'+label+'</option>').join('');
    out.innerHTML='<section class="card term-quiz"><h2>Fogalomgyakorló</h2>'+
      '<label>Gyakorlás iránya <select id="term-quiz-mode">'+options+'</select></label>'+
      (current ? '<p class="note">'+(index+1)+' / '+pageSize+' kérdés · '+correct+' helyes</p>'+
        '<h3 tabindex="-1" id="term-quiz-question">'+(current.direction==='term'?'Melyik fogalomhoz tartozik a leírás?':'Melyik a helyes leírás?')+'</h3>'+
        '<p>'+escape(current.direction==='term'?current.entry.definition:current.entry.label)+'</p>'+
        '<div class="opts">'+current.choices.map((choice,i)=>'<button type="button" class="opt" data-term-choice="'+i+'"'+
          (chosen!==null?' disabled':'')+'>'+escape(choice)+'</button>').join('')+'</div>'+
        (chosen!==null?'<div class="fb '+(chosen===current.answer?'ok':'no')+'" role="status"><strong>'+
          (chosen===current.answer?'Helyes!':'Helyes válasz: '+escape(current.answer))+'</strong><p>'+
          escape(current.entry.answer)+'</p><p class="note">'+escape(current.entry.source)+' · '+current.entry.line+
          '. sor</p></div><div class="row"><button type="button" class="btn" id="term-quiz-next">'+(index+1===pageSize?'Eredmény':'Következő kérdés')+'</button></div>':'')
        : '<p role="status"><strong>'+correct+' / '+pageSize+' helyes válasz</strong></p><button type="button" class="btn" id="term-quiz-restart">Új kör</button>')+
      '</section>';
    out.querySelector('#term-quiz-mode').onchange=event=>{
      start(event.target.value);render(out);out.querySelector('#term-quiz-mode').focus();
    };
    out.querySelectorAll('[data-term-choice]').forEach(button=>button.onclick=()=>{
      if(state.chosen!==null)return;
      state.chosen=current.choices[Number(button.dataset.termChoice)];
      if(state.chosen===current.answer)state.correct++;
      render(out);out.querySelector('#term-quiz-next').focus();
    });
    const advance=out.querySelector('#term-quiz-next');
    if(advance)advance.onclick=()=>{state.index++;next();render(out);out.querySelector('#term-quiz-question, #term-quiz-restart').focus();};
    const restart=out.querySelector('#term-quiz-restart');
    if(restart)restart.onclick=()=>{start(state.mode);render(out);out.querySelector('#term-quiz-question').focus();};
  }

  return {mount, build, entries};
})();
