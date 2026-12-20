(() => {
  const box = document.querySelector('.k72-tool');
  if (!box) return;
  const fields = box.querySelector('.k72-fields');
  const inputs = [...fields.querySelectorAll('input')];
  const output = box.querySelector('output');
  const fmt = n => n.toLocaleString('es-ES',{maximumFractionDigits:2});
  const euros = n => fmt(n / 100) + ' €';
  const calculators = {
    comparativa(a,b,c,d) {
      const total = a+b+c;
      const diff = total-d;
      return 'Kit completo con envío y extras: ' + euros(total) + '. ' +
        (diff === 0 ? 'Las dos opciones cuestan lo mismo.' :
        (diff > 0 ? 'Por piezas ahorras ' : 'Con el kit ahorras ') + euros(Math.abs(diff)) + '.');
    },
    presupuesto(total,paid,basket) {
      const left = total-paid-basket;
      return 'Gasto previsto: ' + euros(paid+basket) + '. ' +
        (left < 0 ? 'Te pasas en ' : 'Margen disponible: ') + euros(Math.abs(left)) + '.';
    },
    mochila(pack,water,food) {
      return 'Peso total aproximado: ' + fmt(pack + water + food) + ' kg.';
    },
    radio(cells,life,hours) {
      const sets = Math.ceil(Math.round(hours*300)/Math.round(life*100));
      return fmt(hours*3) + ' h de escucha · Juegos completos: ' + sets +
        ' · Pilas en total: ' + (sets*cells) + ' · De repuesto con un juego nuevo instalado: ' + (sets-1)*cells + '.';
    },
    bateria(goal,owned) {
      return goal > owned ? 'Capacidad adicional estimada: ' + fmt(goal-owned) + ' mAh.' :
        'Ya alcanzas la capacidad nominal estimada.';
    }
  };
  const key = box.dataset.tool;
  function refresh(){
    if (inputs.some(input => !input.validity.valid)) {
      output.textContent = 'Revisa los valores. Completa todos los campos dentro de los límites indicados.';
      return;
    }
    const money = key === 'comparativa' || key === 'presupuesto';
    output.textContent = calculators[key](...inputs.map(input => money ?
      Math.round(input.valueAsNumber*100) : input.valueAsNumber));
  }
  fields.hidden = output.hidden = false;
  const budget = document.getElementById("budget");
  if (key === "presupuesto" && budget) budget.addEventListener("input", () => {
    inputs[0].value = budget.value;
    refresh();
  });
  fields.addEventListener('input',refresh);
  refresh();
})();
