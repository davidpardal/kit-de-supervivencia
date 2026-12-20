(() => {
  const block = document.querySelector('[data-inventory]');
  if (block) {
    const inputs = [...block.querySelectorAll('input')];
    const out = block.querySelector('output');
    const key = block.dataset.inventory;
    const fmt = n => n.toLocaleString('es-ES',{maximumFractionDigits:2});
    const calc = {
      agua(persons,days,litres,stored,size) {
        const need = Math.round(persons*days*litres*100);
        const gap = Math.max(0,need-Math.round(stored*100));
        return 'Objetivo: '+fmt(need/100)+' L. '+(gap ? 'Faltan '+fmt(gap/100)+' L. Envases adicionales: '+Math.ceil(gap/Math.round(size*100))+'.' : 'Ya tienes el volumen previsto.');
      },
      comida(persons,days,meals,stored) {
        const total = persons*days*meals;
        return 'Raciones previstas: '+total+'. '+(total>stored ? 'Quedan por preparar '+(total-stored)+'.' : 'Has cubierto el número de raciones previsto.');
      },
      disco(maps,books,other,free) {
        const total = Math.round(maps*100)+Math.round(books*100)+Math.round(other*100);
        const diff = Math.round(free*100)-total;
        return 'Archivos: '+fmt(total/100)+' GB. '+(diff<0?'Faltan '+fmt(-diff/100)+' GB.':'Quedarán libres '+fmt(diff/100)+' GB.');
      }
    };
    if (key !== 'disco') {
      try {
        const home = JSON.parse(localStorage.getItem('kit72_calc'));
        const people = Number(home.adultos)+Number(home.ninos);
        if(Number.isInteger(people) && people>=1 && people<=100 && Number.isInteger(home.dias) && home.dias>=1 && home.dias<=30) {
          inputs[0].value=people;
          inputs[1].value=home.dias;
          block.querySelector('small').textContent='Personas y días tomados de Mi kit. Los cambios aquí solo afectan a este ejemplo.';
        }
      } catch {}
    }
    function refresh(){
      if (calc[key]) {
        out.textContent=inputs.some(i=>!i.validity.valid) ? 'Completa los campos con valores válidos.' : calc[key](...inputs.map(i=>i.valueAsNumber));
      } else {
        const done = inputs.filter(i=>i.checked).length;
        out.textContent = done===inputs.length ? 'Revisión completada. Anota cualquier cambio en tu plan.' : done+' de '+inputs.length+' comprobaciones hechas.';
      }
    }
    block.addEventListener('input',refresh);
    refresh();
  }
  const budget=document.getElementById('budget');
  if (budget) {
    const options=[...document.querySelectorAll('[data-limit]')];
    const refresh=()=>options.forEach(b=>b.setAttribute('aria-pressed',String(budget.value===b.dataset.limit)));
    options.forEach(b=>b.addEventListener('click',()=>{
      budget.value=b.dataset.limit;
      budget.dispatchEvent(new Event('input',{bubbles:true}));
    }));
    budget.addEventListener('input',refresh);
    refresh();
  }
  document.querySelectorAll('[data-try]').forEach(button=>button.addEventListener('click',()=>{
    const lamp=button.dataset.try==='pilas';
    const target=document.getElementById(button.dataset.try);
    const input=lamp ? document.getElementById('runtime') : target.querySelectorAll('input')[1];
    if(lamp) document.getElementById('cells').value=3;
    input.value=button.value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
    input.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  }));
})();
