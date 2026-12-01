// SECCIÓN 3 · Modo súper (responsable: Gloria)
// La lista como checklist para usar mientras compras. Al terminar, lo comprado pasa a Mi alacena.

import { getState, update, uid, norm } from './store.js';
import { esc, toast, fmt } from './ui.js';

export function render(root) {
  const { lista } = getState();
  const total = lista.length;
  const hechos = lista.filter((l) => l.comprado).length;
  const pct = total ? Math.round((hechos / total) * 100) : 0;

  if (!total) {
    root.innerHTML = `
      <h2>Modo súper</h2>
      <div class="card empty">
        No tienes nada en tu lista.<br /><br />
        <a class="btn-soft" href="#lista" style="text-decoration:none">Ir a la lista de compras</a>
      </div>`;
    return;
  }

  const ordenada = [...lista].sort((a, b) =>
    a.comprado - b.comprado || a.categoria.localeCompare(b.categoria));

  root.innerHTML = `
    <h2>Modo súper</h2>
    <p class="sub">Toca cada producto cuando lo eches al carrito.</p>
    <div class="meta"><strong>${hechos}</strong> de ${total} en el carrito</div>
    <div class="progress"><div style="width:${pct}%"></div></div>

    <div class="card">
      ${ordenada.map((l) => `
        <div class="row check-row ${l.comprado ? 'done' : ''}" data-id="${l.id}">
          <div class="box">${l.comprado ? '✓' : ''}</div>
          <div class="grow">
            <div class="name">${esc(l.nombre)}</div>
            <div class="meta">${fmt(l.cantidad)} ${esc(l.unidad)} · ${esc(l.categoria)}</div>
          </div>
        </div>`).join('')}
    </div>

    <div class="actions">
      <button class="btn" id="s-terminar" ${hechos ? '' : 'disabled'}>Terminar compra (${hechos})</button>
    </div>
  `;

  root.querySelectorAll('.check-row').forEach((r) => {
    r.addEventListener('click', () => {
      update((s) => {
        const it = s.lista.find((x) => x.id === r.dataset.id);
        if (it) it.comprado = !it.comprado;
      });
    });
  });

  root.querySelector('#s-terminar').addEventListener('click', () => {
    let n = 0;
    update((s) => {
      s.lista.filter((l) => l.comprado).forEach((l) => {
        const inv = s.inventario.find((i) => norm(i.nombre) === norm(l.nombre));
        if (inv) inv.cantidad += l.cantidad;
        else s.inventario.push({
          id: uid(), nombre: l.nombre, categoria: l.categoria,
          cantidad: l.cantidad, unidad: l.unidad, minimo: 1,
        });
        n += 1;
      });
      s.lista = s.lista.filter((l) => !l.comprado);
    });
    toast(`¡Listo! ${n} productos pasaron a tu alacena`);
  });
}
