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
  const state={mode:'mixed',format:'choice',pool:[],index:0,correct:0,current:null,chosen:null,written:[],draft:''};
  const pageSize=10;
  const fullCredit=0.5;
  const partialCredit=0.25;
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
    state.written=[];
    state.draft='';
    state.direction= Math.random()<.5?'term':'definition';
    next();
  }

  function next() {
    state.chosen=null;
    state.draft='';
    if(state.index>=pageSize){state.current=null;return;}
    const direction=state.mode==='mixed'
      ? (state.index%2 ? (state.direction==='term'?'definition':'term') : state.direction) : state.mode;
    state.current=build(state.pool[state.index],direction);
  }

  function writeScore(answer,expected) {
    const normalizeWritten=value=>comparable(value).normalize('NFD').replace(/\p{Diacritic}/gu,'');
    return answer.trim() && normalizeWritten(answer)===normalizeWritten(expected) ? fullCredit : 0;
  }

  function totalWritten() {
    return state.written.reduce((sum,row)=>sum+writtenPoints(row),0);
  }

  const writtenPoints = row => row.exact || row.selfScore;
  const formatScore = number => number.toLocaleString('hu');
  const scoreLabel = (score,max) => formatScore(score)+' / '+formatScore(max)+' pont';
  const questionText = question => question.direction==='term' ? question.entry.definition : question.entry.label;

  function writtenSummary() {
    return '<h3 tabindex="-1" id="term-quiz-summary">Beírós kör összegzése</h3>'+
      '<p id="term-written-score" role="status">'+scoreLabel(totalWritten(),pageSize*fullCredit)+'</p>'+
      '<p class="note">A mintával egyező válasz '+formatScore(fullCredit)+' pontot ér. A többi kitöltött válasznál te jelölheted, hogy részben vagy teljesen helyes volt.</p>'+
      state.written.map((row,i)=>{
        const {question,answer,exact,selfScore}=row;
        const blank=!answer.trim();
        const model=question.direction==='term'?question.answer:question.entry.answer;
        const explanation=exact?'Egyezik a minta szövegével.':
          blank?'Üres válasz.':'Eltér a minta szövegétől. A tartalmi egyezést itt te értékeled.';
        return '<article class="written-review"><h4>'+ (i+1)+'. '+escape(questionText(question))+'</h4>'+
          '<div class="written-comparison"><div><strong>A válaszod</strong><p>'+
          escape(blank?'—':answer)+'</p></div><div><strong>Forrás szerinti válasz</strong><p>'+
          escape(model)+'</p></div></div><p class="note">'+escape(explanation)+' · '+
          escape(question.entry.source)+' · '+question.entry.line+'. sor</p>'+
          (!exact && !blank?'<fieldset class="written-rating"><legend>Értékeld a válaszod</legend>'+
            [[0,'Nem volt jó'],[partialCredit,'Közel jó volt'],[fullCredit,'Teljesen jó volt']].map(([value,label])=>
              '<label><input type="radio" name="term-rating-'+i+'" data-term-rating="'+i+'" value="'+value+'"'+
              (selfScore===value?' checked':'')+'> '+label+' ('+formatScore(value)+' pont)</label>').join('')+
            '</fieldset>':'')+
          '<strong class="written-points" id="term-points-'+i+'">'+scoreLabel(writtenPoints(row),fullCredit)+
          '</strong></article>';
      }).join('')+'<button type="button" class="btn" id="term-quiz-restart">Új kör</button>';
  }

  function writtenQuestion(current) {
    return '<p class="note">'+(state.index+1)+' / '+pageSize+' kérdés</p>'+
      '<h3 tabindex="-1" id="term-quiz-question">'+(current.direction==='term'?
        'Melyik fogalomhoz tartozik a leírás?':'Írd le a fogalom jelentését')+'</h3>'+
      '<p>'+escape(questionText(current))+'</p>'+
      '<form id="term-written-form"><label>A válaszod <textarea class="tx" id="term-written-answer" rows="3" maxlength="1600">'+
      escape(state.draft)+'</textarea></label><div class="row"><button class="btn" type="submit">'+
      (state.index+1===pageSize?'Összegzés':'Következő kérdés')+'</button></div></form>';
  }

  function mount(out) {
    if(!state.pool.length)start(state.mode);
    render(out);
  }

  function render(out) {
    const {index,current,chosen,correct}=state;
    const written=state.format==='written';
    const typeLabels={mixed:'Vegyes',term:'Leírásból fogalom',definition:'Fogalomból leírás'};
    const options=Object.entries(typeLabels).map(([value,label])=>'<option value="'+value+'"'+(state.mode===value?' selected':'')+'>'+label+'</option>').join('');
    out.innerHTML='<section class="card term-quiz"><h2>Fogalomgyakorló</h2>'+
      '<label>Válaszadás <select id="term-quiz-format"><option value="choice">Feleletválasztós</option>'+
      '<option value="written"'+(written?' selected':'')+'>Beírós</option></select></label> '+
      '<label>Gyakorlás iránya <select id="term-quiz-mode">'+options+'</select></label>'+
      (written ? (current ? writtenQuestion(current) : writtenSummary()) :
      current ? '<p class="note">'+(index+1)+' / '+pageSize+' kérdés · '+correct+' helyes</p>'+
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
    out.querySelector('#term-quiz-format').onchange=event=>{
      state.format=event.target.value;start(state.mode);render(out);out.querySelector('#term-quiz-format').focus();
    };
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
    const form=out.querySelector('#term-written-form');
    if(form){
      const input=form.querySelector('textarea');
      input.oninput=()=>{state.draft=input.value;};
      form.onsubmit=event=>{
        event.preventDefault();
        state.written.push({question:current,answer:input.value,exact:writeScore(input.value,current.answer),selfScore:0});
        state.index++;next();render(out);
        out.querySelector('#term-quiz-question, #term-quiz-summary').focus();
      };
    }
    out.querySelectorAll('[data-term-rating]').forEach(option=>option.onchange=()=>{
      const index=Number(option.dataset.termRating);
      state.written[index].selfScore=Number(option.value);
      out.querySelector('#term-points-'+index).textContent=scoreLabel(writtenPoints(state.written[index]),fullCredit);
      out.querySelector('#term-written-score').textContent=scoreLabel(totalWritten(),pageSize*fullCredit);
    });
  }

  return {mount, build, entries, writeScore};
})();
