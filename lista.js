// SECCIÓN 2 · Lista de compras (responsable: Luis)
// Se arma sola con lo que se acabó o está bajo, y permite agregar cosas a mano.

import { getState, update, CATEGORIAS, UNIDADES, sugerenciasCompra, agregarALista } from './store.js';
import { esc, toast, agruparPor, fmt } from './ui.js';
import { buscarEnCatalogo, opcionesDatalist } from './catalogo.js';

export function render(root) {
  const { lista } = getState();
  const pendientes = lista.filter((l) => !l.comprado);
  const sugeridos = sugerenciasCompra();

  root.innerHTML = `
    <h2>Lista de compras</h2>
    <p class="sub">${pendientes.length} productos por comprar</p>

    ${sugeridos.length ? `
      <h3>Se te está acabando</h3>
      <div class="card">
        ${sugeridos.map((i) => `
          <div class="row" data-id="${i.id}">
            <div class="grow">
              <div class="name">${esc(i.nombre)}</div>
              <div class="meta">Tienes ${fmt(i.cantidad)} ${esc(i.unidad)} · ${esc(i.categoria)}</div>
            </div>
            <button class="btn-soft" data-act="sugerido">+ Agregar</button>
          </div>`).join('')}
        <div class="actions"><button class="btn" id="l-todos">Agregar todos (${sugeridos.length})</button></div>
      </div>` : ''}

    <h3>Agregar algo más</h3>
    <form id="f-lista" class="card form" autocomplete="off">
      <div class="full">
        <label for="l-nombre">Producto</label>
        <input id="l-nombre" list="cat-lista" required placeholder="Ej. Suavizante, Manzanas" />
        ${opcionesDatalist('cat-lista')}
      </div>
      <div>
        <label for="l-cat">Categoría</label>
        <select id="l-cat">${CATEGORIAS.map((c) => `<option>${c}</option>`).join('')}</select>
      </div>
      <div>
        <label for="l-cant">Cantidad</label>
        <input id="l-cant" type="number" min="0.5" step="0.5" value="1" />
      </div>
      <div>
        <label for="l-uni">Unidad</label>
        <select id="l-uni">${UNIDADES.map((u) => `<option>${u}</option>`).join('')}</select>
      </div>
      <button class="btn full" type="submit">+ Agregar a la lista</button>
    </form>

    <h3>Tu lista</h3>
    <div id="l-items"></div>
    ${pendientes.length ? `<div class="actions"><a class="btn" href="#super" style="text-decoration:none">🛒 Ir al súper</a></div>` : ''}
  `;

  pintarItems(root.querySelector('#l-items'), pendientes);

  root.querySelectorAll('button[data-act="sugerido"]').forEach((b) => {
    b.addEventListener('click', () => {
      const it = getState().inventario.find((x) => x.id === b.closest('.row').dataset.id);
      if (!it) return;
      update(() => agregarALista(it.nombre, it.categoria, Math.max(1, it.minimo), it.unidad, 'auto'));
      toast(`${it.nombre} a la lista`);
    });
  });

  root.querySelector('#l-todos')?.addEventListener('click', () => {
    update(() => sugeridos.forEach((i) =>
      agregarALista(i.nombre, i.categoria, Math.max(1, i.minimo), i.unidad, 'auto')));
    toast(`${sugeridos.length} productos agregados`);
  });

  const ln = root.querySelector('#l-nombre');
  ln.addEventListener('input', () => {
    const p = buscarEnCatalogo(ln.value);
    if (p) { root.querySelector('#l-cat').value = p.categoria; root.querySelector('#l-uni').value = p.unidad; }
  });

  root.querySelector('#f-lista').addEventListener('submit', (e) => {
    e.preventDefault();
    const escrito = root.querySelector('#l-nombre').value.trim();
    if (!escrito) return;
    const nombre = buscarEnCatalogo(escrito)?.nombre || escrito;
    let ok = false;
    update(() => {
      ok = agregarALista(
        nombre,
        root.querySelector('#l-cat').value,
        Number(root.querySelector('#l-cant').value) || 1,
        root.querySelector('#l-uni').value,
      );
    });
    toast(ok ? `${nombre} a la lista` : `${nombre} ya estaba en la lista`);
  });
}

function pintarItems(cont, pendientes) {
  if (!pendientes.length) {
    cont.innerHTML = '<div class="empty">Tu lista está vacía. Agrega lo que se te está acabando ☝️</div>';
    return;
  }
  const grupos = agruparPor(pendientes, 'categoria');
  cont.innerHTML = Object.keys(grupos).map((c) => `
    <div class="card">
      <div class="meta" style="font-weight:600;margin-bottom:4px">${esc(c)}</div>
      ${grupos[c].map((l) => `
        <div class="row" data-id="${l.id}">
          <div class="grow">
            <div class="name">${esc(l.nombre)}</div>
            <div class="meta">${fmt(l.cantidad)} ${esc(l.unidad)}</div>
          </div>
          ${l.origen === 'auto' ? '<span class="badge gray">Automático</span>' : ''}
          ${l.origen === 'receta' ? '<span class="badge gray">Para receta</span>' : ''}
          <button class="btn-del" aria-label="Quitar">✕</button>
        </div>`).join('')}
    </div>`).join('');

  cont.querySelectorAll('.btn-del').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.closest('.row').dataset.id;
      update((s) => { s.lista = s.lista.filter((x) => x.id !== id); });
    });
  });
}
