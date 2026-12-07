const Onertekeles = (() => {
  const display = number => new Intl.NumberFormat('hu',{maximumFractionDigits:2}).format(number);
  const fraction = (score,max) => display(score)+' / '+display(max)+' pont';
  const effective = (automatic,max,choice) =>
    choice==='full' ? max : choice==='half' ? max/2 : choice==='zero' ? 0 : automatic;
  const options = [['auto','Automatikus pont'],['zero','Nem volt jó'],['half','Fele volt jó'],['full','Teljesen jó volt']];
  function control(id,automatic,max,choice='auto') {
    return '<label class="self-grade">Önértékelés <select data-self-grade="'+id+
      '" data-auto="'+automatic+'" data-max="'+max+'">'+options.map(([value,label])=>
        '<option value="'+value+'"'+(choice===value?' selected':'')+'>'+label+
        ' ('+display(effective(automatic,max,value))+' p)</option>').join('')+'</select></label>';
  }
  function totals(automatic,self,max) {
    return 'Automatikus: '+fraction(automatic,max)+' · Saját: '+fraction(self,max);
  }
  function updateLegacy(root,summary) {
    let maximum=0, automatic=0, self=0;
    for (const select of root.querySelectorAll('[data-self-grade]')) {
      const max=Number(select.dataset.max), auto=Number(select.dataset.auto);
      maximum+=max;
      automatic+=auto;
      self+=effective(auto,max,select.value);
    }
    summary.textContent=totals(automatic,self,maximum);
  }
  return {effective,control,totals,updateLegacy};
})();
