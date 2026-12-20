(() => {
  const byId = id => document.getElementById(id);
  const report = byId('informe');
  const essentials = ITEMS.filter(it => it.p === 'must');
  const pack = ITEMS.find(it => it.n === 'Mochila de 30–40 litros');
  const meds = essentials.find(it => it.guide === 'plan-familiar-emergencia');
  const covered = it => have.has(keyOf(it));
  const itemName = it => it === meds ? 'Medicación habitual cubierta o innecesaria' :
    it === pack ? 'Mochila adecuada para la salida' : it.n;
  const labels = rows => rows.map(([id,label,done]) =>
    '<label><input type="checkbox" id="check-'+id+'" '+(done?'checked':'')+'><span>'+label+'</span></label>').join('');
  const saved = store.get('kit72_review',null);
  let profile = saved?.profile;
  const done = new Set(Array.isArray(saved?.tasks) ? saved.tasks : []);
  const save = () => store.set('kit72_review',{profile,tasks:[...done]});
  let checks, tasks, purchases, score, summary;
  function refresh(){
    const {adultos,ninos,dias,mascotas,moviles} = calcState;
    const away = purpose.value === 'away';
    const current = [adultos,ninos,dias,mascotas,moviles,purpose.value].join('-');
    if(current!==profile){
      done.clear();
      profile=current;
      save();
    }
    const group = adultos+ninos;
    const days = dias+(dias===1?' día':' días');
    const water = document.querySelector('#results .res .v').textContent;
    summary = purpose.selectedOptions[0].textContent+' · '+group+(group===1?' persona':' personas')+' · '+days+
      ' · Menores de 12 años: '+ninos+' · Mascotas: '+mascotas+' · Móviles: '+moviles;
    byId('profile').textContent=summary;
    checks = essentials.filter(applies);
    if(away) checks.push(pack);
    tasks = [
      ['stock',away ? 'Comprobar qué agua y comida podemos transportar y dónde reponerlas' :
        'Revisar las cantidades de agua y comida para '+days+' (estimación de agua en casa: '+water+')'],
      ['contact','Anotar en papel un contacto de apoyo y un punto de encuentro'],
      ['power','Probar las luces y la radio con sus pilas o baterías'],
      ['access','Comprobar que todos saben dónde está el kit y cómo acceder a él']
    ];
    if(moviles) tasks.push(['cable','Probar la carga de los móviles con los cables disponibles']);
    if(ninos) tasks.push(['kids','Revisar las necesidades de los menores y quién se ocupa de ellos']);
    if(mascotas) tasks.push(['pets','Preparar las reservas y el cuidado de las mascotas']);
    if(away) tasks.push(['weight','Probar el peso y el reparto de la carga entre quienes pueden llevarla']);
    const unconfirmed = tasks.filter(([id])=>!done.has(id));
    const missing = checks.filter(it=>!covered(it));
    const total = checks.length+tasks.length;
    const count = total-missing.length-unconfirmed.length;
    score = Math.round(count*100/total);
    const focus = document.activeElement;
    const restore = report.contains(focus) && focus.id.startsWith('check-') ? focus.id : '';
    byId('score').textContent=score;
    report.style.setProperty('--score',score+'%');
    byId('score-text').textContent=count+' de '+total+' comprobaciones';
    byId('first-step').textContent=missing.length ? 'Por revisar · '+missing[0].n :
      unconfirmed.length ? 'Pendiente · '+unconfirmed[0][1] : 'Todo marcado. Revisa el kit cuando cambien tus necesidades.';
    byId('home-checks').innerHTML=labels(checks.map(it=>['item-'+ITEMS.indexOf(it),itemName(it),covered(it)]));
    byId('plan-checks').innerHTML=labels(tasks.map(([id,label])=>[id,label,done.has(id)]));
    if(restore) byId(restore)?.focus({preventScroll:true});
    const rank = it => it.c==='agua' ? 0 : it.c==='comida' ? 1 : it.c==='salud' ? 2 :
      away && it===pack ? 3 : it.c==='luz' ? 4 : it.c==='com' ? 5 : 6;
    purchases=missing.filter(it=>it!==meds).sort((a,b)=>rank(a)-rank(b));
    const price = it=>prices.has(keyOf(it)) ? money(prices.get(keyOf(it))) : 'Sin importe';
    byId('priority-list').innerHTML=purchases.length ? '<ol>'+purchases.map(it=>
      '<li><a href="#art-'+ITEMS.indexOf(it)+'">'+it.n+'</a><small>'+price(it)+'</small></li>').join('')+'</ol>' :
      '<p>No quedan compras básicas por revisar.</p>';
    const costs = subtotal(purchases);
    let status = 'Suma anotada: '+money(costs.cents)+' · '+costs.count+' de '+purchases.length+' con importe.';
    if(!limit.validity.valid) status+=' Revisa el presupuesto.';
    else if(limit.value!==''){
      const diff = Math.round(limit.valueAsNumber*100)-costs.cents;
      status+=' Presupuesto: '+money(Math.round(limit.valueAsNumber*100))+'. '+
        (diff<0?'Exceso: ':'Saldo provisional: ')+money(Math.abs(diff))+'.';
    }
    if(costs.count<purchases.length)status+=' Quedan precios por añadir.';
    byId('report-cost').textContent=status;
    byId('report-guide').innerHTML=(missing.includes(meds)?'Revisa aparte la medicación habitual. ':'')+
      (away?'<a href="/mochila-72-horas.html#calculo">Calcular el peso de la mochila</a>':
      '<a href="/almacenar-agua-emergencia.html#revision">Calcular cuántos envases faltan</a>')+
      ' · <a href="/planificador-familiar.html">Preparar el plan familiar</a>';
  }
  report.addEventListener('change',e=>{
    const id=e.target.id;
    if(id.startsWith('check-item-')){
      const it=ITEMS[Number(id.slice(11))];
      if(!checks.includes(it))return;
      if(e.target.checked) have.add(keyOf(it)); else have.delete(keyOf(it));
      store.set('kit72_have',[...have]);
      renderCatalog();
      renderProgress();
    }else if(id.startsWith('check-')){
      const task=id.slice(6);
      if(e.target.checked) done.add(task); else done.delete(task);
      save();
      refresh();
    }
  });
  byId('priority-list').addEventListener('click',e=>{
    const anchor=e.target.closest('a');
    if(!anchor)return;
    const it=ITEMS[Number(anchor.hash.slice(5))];
    if(!visibleItems().includes(it)){
      activeCat='all';
      filters.forEach(x=>x.checked=true);
      hideOwned.checked=false;
      renderChips();
      renderCatalog();
    }
  });
  byId('report-print').onclick=()=>{
    const list=rows=>rows.length?'<ul class="report-print-list">'+rows.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'<p>Nada pendiente.</p>';
    const items=purchases.map(it=>'<li>'+it.n+' · '+(prices.has(keyOf(it))?money(prices.get(keyOf(it))):'________ €')+'</li>');
    const confirmed=checks.filter(covered).map(itemName).concat(tasks.filter(([id])=>done.has(id)).map(x=>x[1]));
    const actions=tasks.filter(([id])=>!done.has(id)).map(x=>x[1]);
    if(!covered(meds))actions.unshift('Revisar la medicación habitual, si procede.');
    byId('shopping').innerHTML='<div class="report-paper"><p>Kitde72h.eu · '+new Date().toLocaleDateString('es-ES')+'</p>'+
      '<h2>Informe familiar · '+score+'/100</h2><p>'+summary+'</p><p>'+byId('score-text').textContent+
      '. Autoevaluación orientativa. Cada marca cuenta por igual. El resultado no garantiza la seguridad del hogar.</p>'+
      '<h2>Compras por prioridad</h2>'+(items.length?'<ol>'+items.join('')+'</ol>':'<p>Sin básicos pendientes.</p>')+
      '<p>'+byId('report-cost').textContent+'</p><h2>Tareas pendientes</h2>'+list(actions)+
      '<h2>Confirmado</h2><p>'+(confirmed.join(' · ')||'Sin comprobaciones marcadas.')+'</p>'+
      '<p>Próxima revisión __________________</p></div>';
    document.body.classList.add('print-shopping');
    window.print();
  };
  byId('report-share').onclick=async()=>{
    const url='https://kitde72h.eu/?utm_source=lector&utm_medium=share&utm_campaign=informe#informe';
    const message=byId('report-message');
    try{
      await navigator.clipboard.writeText(url);
      message.textContent='Enlace copiado sin tus respuestas ni tus precios.';
      byId('report-url').hidden=true;
    } catch {
      const field=byId('report-url');
      field.hidden=false;
      field.value=url;
      field.select();
      message.textContent='Copia este enlace al test. No incluye datos del hogar.';
    }
  };
  byId("report-nav").hidden=report.hidden=byId('report-jump').hidden=false;
  window.refreshFamilyReport=refresh;
  refresh();
  function openReport(){
    if(location.hash!=='#informe')return;
    report.open=true;
    report.scrollIntoView();
  }
  window.addEventListener('hashchange',openReport);
  document.querySelectorAll('a[href="#informe"]').forEach(a=>a.addEventListener('click',()=>{report.open=true}));
  openReport();
})();
