// SECCIÓN 1 · Mi alacena (responsable: Luis)
// Inventario de lo que hay en el refri, congelador, alacena y productos de limpieza.

import { getState, update, uid, CATEGORIAS, UNIDADES, norm } from './store.js';
import { esc, toast, agruparPor, fmt } from './ui.js';

let filtro = '';

export function render(root) {
  const { inventario } = getState();
  const bajos = inventario.filter((i) => i.cantidad <= i.minimo).length;

  root.innerHTML = `
    <h2>Mi alacena</h2>
    <p class="sub">${inventario.length} productos registrados · <strong>${bajos}</strong> por acabarse</p>

    <form id="f-alacena" class="card form" autocomplete="off">
      <div class="full">
        <label for="a-nombre">Producto</label>
        <input id="a-nombre" required placeholder="Ej. Huevos, Leche, Cloro" />
      </div>
      <div>
        <label for="a-cat">Dónde está</label>
        <select id="a-cat">${CATEGORIAS.map((c) => `<option>${c}</option>`).join('')}</select>
      </div>
      <div>
        <label for="a-cant">Cantidad</label>
        <input id="a-cant" type="number" min="0" step="0.5" value="1" required />
      </div>
      <div>
        <label for="a-uni">Unidad</label>
        <select id="a-uni">${UNIDADES.map((u) => `<option>${u}</option>`).join('')}</select>
      </div>
      <div>
        <label for="a-min">Avísame si quedan</label>
        <input id="a-min" type="number" min="0" step="0.5" value="1" />
      </div>
      <button class="btn full" type="submit">+ Agregar a mi alacena</button>
    </form>

    <input id="a-buscar" placeholder="🔍 Buscar producto…" value="${esc(filtro)}" />
    <div id="a-lista"></div>
  `;

  pintarLista(root.querySelector('#a-lista'));

  root.querySelector('#a-buscar').addEventListener('input', (e) => {
    filtro = e.target.value;
    pintarLista(root.querySelector('#a-lista'));
  });

  root.querySelector('#f-alacena').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = root.querySelector('#a-nombre').value.trim();
    if (!nombre) return;
    const cantidad = Number(root.querySelector('#a-cant').value) || 0;
    const datos = {
      categoria: root.querySelector('#a-cat').value,
      unidad: root.querySelector('#a-uni').value,
      minimo: Number(root.querySelector('#a-min').value) || 0,
    };
    update((s) => {
      const existente = s.inventario.find((i) => norm(i.nombre) === norm(nombre));
      if (existente) existente.cantidad += cantidad;
      else s.inventario.push({ id: uid(), nombre, cantidad, ...datos });
    });
    toast(`${nombre} agregado`);
  });
}

function pintarLista(cont) {
  const { inventario } = getState();
  const visibles = inventario.filter((i) => norm(i.nombre).includes(norm(filtro)));

  if (!visibles.length) {
    cont.innerHTML = `<div class="empty">No hay productos${filtro ? ' con ese nombre' : ''}.</div>`;
    return;
  }

  const grupos = agruparPor(visibles, 'categoria');
  cont.innerHTML = CATEGORIAS.filter((c) => grupos[c]).map((c) => `
    <h3>${c}</h3>
    <div class="card">
      ${grupos[c].map((i) => `
        <div class="row" data-id="${i.id}">
          <div class="grow">
            <div class="name">${esc(i.nombre)}</div>
            <div class="meta">Mínimo: ${fmt(i.minimo)} ${esc(i.unidad)}</div>
          </div>
          ${i.cantidad <= i.minimo ? `<span class="badge warn">${i.cantidad === 0 ? 'Se acabó' : 'Bajo'}</span>` : ''}
          <button class="btn-icon" data-act="menos" aria-label="Quitar uno">−</button>
          <span class="qty">${fmt(i.cantidad)} ${esc(i.unidad)}</span>
          <button class="btn-icon" data-act="mas" aria-label="Agregar uno">+</button>
          <button class="btn-del" data-act="borrar" aria-label="Eliminar">✕</button>
        </div>`).join('')}
    </div>`).join('');

  cont.querySelectorAll('button[data-act]').forEach((b) => {
    b.addEventListener('click', () => {
      const id = b.closest('.row').dataset.id;
      const act = b.dataset.act;
      update((s) => {
        const it = s.inventario.find((x) => x.id === id);
        if (!it) return;
        if (act === 'mas') it.cantidad += 1;
        if (act === 'menos') it.cantidad = Math.max(0, it.cantidad - 1);
        if (act === 'borrar') s.inventario = s.inventario.filter((x) => x.id !== id);
      });
    });
  });
}
