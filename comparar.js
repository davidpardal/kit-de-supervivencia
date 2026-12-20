(() => {
  const box = document.querySelector('[data-compare]');
  if (!box) return;
  const inputs = [...box.querySelectorAll('input')];
  const out = box.querySelector('output');
  const fmt = n => n.toLocaleString('es-ES',{maximumFractionDigits:2});
  const calculators = {
    station(watts,hours,loss) {
      const demand = watts * hours;
      const available = 1 - loss/100;
      const details = [[256,300],[512,500]].map(([wh,w]) => {
        if(watts>w) return wh+' Wh · Supera el límite de '+w+' W.';
        const minutes = Math.floor(wh*available*60/watts);
        const runtime = minutes ? Math.floor(minutes/60)+' h '+minutes%60+' min' : 'menos de un minuto';
        return wh+' Wh · '+runtime+' aprox. '+(wh*available>=demand ? 'Cubre el ejemplo.' : 'Se queda corta.');
      });
      return ['Consumo de los equipos: '+fmt(demand)+' Wh. Capacidad estimada necesaria: '+fmt(Math.ceil(demand/available))+' Wh.',...details];
    },
    family(goal,stored) {
      const target = Math.round(goal*100);
      return [1200,792].map((included,i)=>{
        const gap = Math.max(0,target-included-Math.round(stored*100));
        return (i===0?'Kit Básico':'Bugout')+' · '+(gap?'Faltan '+fmt(gap/100)+' L.':'Objetivo de agua cubierto.');
      });
    }
  };
  function update(){
    if(inputs.some(i=>!i.validity.valid)){
      out.textContent='Revisa las cantidades y completa todos los campos.';
      return;
    }
    const lines=calculators[box.dataset.compare](...inputs.map(i=>i.valueAsNumber));
    out.replaceChildren(...lines.map(text=>{
      const row=document.createElement('div');
      row.textContent=text;
      return row;
    }));
  }
  box.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>{
    button.dataset.example.split(',').forEach((value,i)=>inputs[i].value=value);
    update();
  }));
  box.addEventListener('input',update);
  update();
})();
