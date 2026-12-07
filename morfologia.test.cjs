const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const test = require('node:test');
const path = require('node:path');
const context = vm.createContext({});
for (const file of ['morfologia-adatok.js','morfologia.js','kurzus-fajlista.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context);
}
const { logic, data, species } = vm.runInContext(
  '({logic:Morfologia,data:MorfologiaAdatok,species:KurzusFajlista})', context
);

test('üres, részben helyes és teljes válasz', () => {
  assert.equal(logic.result(['M05'],{})[0].score,0);
  assert.equal(logic.result(['M05'],{M05:{0:'föld alatti'}})[0].score,.5);
  assert.equal(logic.result(['M05'],{M05:{0:'fold alatti',1:'Iris germanica'}})[0].score,1);
});

test('latin hibridjel, betűpontosság és elfogadott alternatíva', () => {
  const latin=data.questions.find(q=>q.id==='L02').fields[0];
  assert.equal(logic.grade(latin,'Fragaria × ananassa'),1);
  assert.equal(logic.grade(latin,'Fragaria x ananassa'),1);
  assert.equal(logic.grade(latin,'Fragaria ananassa'),0);
  assert.equal(logic.grade(latin,'Fragania × ananassa'),0);
  assert.equal(logic.result(['M05'],{M05:{0:'föld alatti',1:'Convallaria majalis'}})[0].score,1);
});

test('felsorolásban az ismétlés nem ér többletpontot', () => {
  const parts=data.questions.find(q=>q.id==='M15').fields[0];
  assert.equal(logic.grade(parts,'csésze, csésze, párta'),.5);
  assert.equal(logic.grade(parts,'csésze, párta, porzótáj és termőtáj'),1);
  assert.equal(logic.grade(parts,'csésze, párta, porzótáj, termőtáj, vacok'),.8);
});

test('TSV megtartja a magyar ékezeteket és a hibridjelet', () => {
  assert.equal(logic.toTsv([{title:'Levéltő',explanation:'Fragaria × ananassa'}]),'Levéltő\tFragaria × ananassa');
});

test('a kurzuslista belső azonosítói egyediek', () => {
  assert.equal(species.length,142);
  assert.equal(new Set(species.map(s=>s.id)).size,142);
  assert.equal(species.filter(s=>s.number===105).length,2);
  assert.equal(species.filter(s=>s.number===51).length,0);
  assert.ok(species.every(s=>s.descriptionOriginal.length));
});

test('a fajpárosítás 36 rubrikából 18 pont, duplikált szám csak egyszer számít', () => {
  const ids=data.matching.map(q=>q.id);
  const answers=Object.fromEntries(data.matching.map(q=>[q.id,q.match.map(String)]));
  assert.equal(data.matching.reduce((sum,q)=>sum+q.match.length,0),36);
  assert.ok(data.matching.every(q=>q.match.length>=1 && q.match.length<=5));
  assert.ok(data.pairNumbers.every(n=>species.filter(s=>s.number===n).length===1));
  assert.equal(logic.result(ids,answers).reduce((sum,q)=>sum+q.score,0),18);
  assert.equal(logic.result(['P1'],{P1:['9','9']})[0].score,.5);
  assert.equal(logic.result(['P1'],{P1:['9','99']})[0].score,.5);
});

test('kérdésazonosítók, pontmaximumok és diaképek', () => {
  assert.equal(new Set(data.questions.map(q=>q.id)).size,data.questions.length);
  for (const q of data.questions) {
    const answers=Object.fromEntries(q.fields.map((field,i)=>[i,field.type==='list' ? field.answers.join(', ') : field.answers[0]]));
    assert.equal(logic.result([q.id],{[q.id]:answers})[0].score,1,q.id);
    assert.ok(q.refs.length);
  }
  for (const [file,number] of data.slides) {
    assert.ok(fs.existsSync(path.join(__dirname,'abrak',file.replace(/\.pdf$/,'')+'-'+number+'.jpg')));
  }
});
