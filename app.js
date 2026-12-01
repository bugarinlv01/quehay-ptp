import { subscribe, restablecer } from './store.js';
import { toast } from './ui.js';
import * as alacena from './alacena.js';
import * as lista from './lista.js';
import * as superMode from './super.js';
import * as recetas from './recetas.js';

const SECCIONES = { alacena, lista, super: superMode, recetas };
const view = document.getElementById('view');

function actual() {
  const h = location.hash.replace('#', '');
  return SECCIONES[h] ? h : 'recetas';
}

function render() {
  const nombre = actual();
  document.querySelectorAll('.tabbar a').forEach((a) =>
    a.classList.toggle('active', a.dataset.tab === nombre));
  SECCIONES[nombre].render(view);
}

window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
subscribe(render);

document.getElementById('btn-reset').addEventListener('click', () => {
  restablecer();
  toast('Datos de ejemplo restablecidos');
});

render();
