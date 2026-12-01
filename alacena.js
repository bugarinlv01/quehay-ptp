// SECCIÓN 1 · Mi alacena (responsable: Luis) — versión PTP
// Cambios del PTP (ver CHANGELOG.md):
//  · Guía de primer uso (hallazgo: la tarea de registrar no se entendía).
//  · Catálogo con autocompletado que llena unidad y lugar (hallazgo: faltas de ortografía y valores por defecto equivocados).
//  · Se eliminan los valores por defecto fijos "pz" y "Refri".
//  · Cantidad editable directamente y botones "Usé" / "Compré" (hallazgo: nadie descubría los botones − y +).

import { getState, update, uid, CATEGORIAS, UNIDADES, norm } from './store.js';
import { esc, toast, agruparPor, fmt } from './ui.js';
import { buscarEnCatalogo, opcionesDatalist } from './catalogo.js';

const GUIA = 'quehay-guia-alacena';
let filtro = '';

function guiaVista() { try { return localStorage.getItem(GUIA) === '1'; } catch { return false; } }

export function render(root) {
  const { inventario } = getState();
  const bajos = inventario.filter((i) => i.cantidad <= i.minimo).length;

  root.innerHTML = `
    <h2>Mi alacena</h2>
    <p class="sub">${inventario.length} productos registrados · <strong>${bajos}</strong> por acabarse</p>

    ${guiaVista() ? '' : `
    <div class="card guia">
      <strong>¿Cómo funciona?</strong>
      <ol class="steps">
        <li><strong>Registra</strong> lo que compraste: escribe el producto y elige de la lista; la unidad y el lugar se llenan solos.</li>
        <li><strong>Actualiza</strong> cuando uses algo con <em>Usé</em> o cuando compres más con <em>Compré</em>. También puedes tocar la cantidad y escribirla.</li>
        <li>Lo que se acaba aparece solo en tu <a href="#lista">Lista de compras</a>.</li>
      </ol>
      <div class="actions"><button class="btn-soft" id="a-guia-ok">Entendido</button></div>
    </div>`}

    <form id="f-alacena" class="card form" autocomplete="off">
      <div class="full">
        <label for="a-nombre">Producto</label>
        <input id="a-nombre" list="cat-alacena" required placeholder="Empieza a escribir: hue…, lec…, clo…" />
        ${opcionesDatalist('cat-alacena')}
        <div id="a-sugerido" class="meta" style="margin-top:4px"></div>
      </div>
      <div>
        <label for="a-cat">Dónde está</label>
        <select id="a-cat" required><option value="">Elige…</option>${CATEGORIAS.map((c) => `<option>${c}</option>`).join('')}</select>
      </div>
      <div>
        <label for="a-cant">Cantidad</label>
        <input id="a-cant" type="number" min="0" step="any" required placeholder="Ej. 12" />
      </div>
      <div>
        <label for="a-uni">Unidad</label>
        <select id="a-uni" required><option value="">Elige…</option>${UNIDADES.map((u) => `<option>${u}</option>`).join('')}</select>
      </div>
      <div>
        <label for="a-min">Avísame si quedan</label>
        <input id="a-min" type="number" min="0" step="any" value="1" />
      </div>
      <button class="btn full" type="submit">+ Agregar a mi alacena</button>
    </form>

    <input id="a-buscar" placeholder="🔍 Buscar producto…" value="${esc(filtro)}" />
    <div id="a-lista"></div>
  `;

  pintarLista(root.querySelector('#a-lista'));

  root.querySelector('#a-guia-ok')?.addEventListener('click', () => {
    try { localStorage.setItem(GUIA, '1'); } catch { /* */ }
    render(root);
  });

  const nombre = root.querySelector('#a-nombre');
  nombre.addEventListener('input', () => {
    const p = buscarEnCatalogo(nombre.value);
    const hint = root.querySelector('#a-sugerido');
    if (p) {
      root.querySelector('#a-uni').value = p.unidad;
      root.querySelector('#a-cat').value = p.categoria;
      hint.textContent = `✓ Sugerido: se guarda en ${p.categoria}, en ${p.unidad}. Puedes cambiarlo.`;
    } else hint.textContent = '';
  });

  root.querySelector('#a-buscar').addEventListener('input', (e) => {
    filtro = e.target.value;
    pintarLista(root.querySelector('#a-lista'));
  });

  root.querySelector('#f-alacena').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = nombre.value.trim();
    if (!n) return;
    const p = buscarEnCatalogo(n);
    const nombreFinal = p ? p.nombre : n; // corrige mayúsculas y acentos con el catálogo
    const cantidad = Number(root.querySelector('#a-cant').value) || 0;
    const datos = {
      categoria: root.querySelector('#a-cat').value,
      unidad: root.querySelector('#a-uni').value,
      minimo: Number(root.querySelector('#a-min').value) || 0,
    };
    update((s) => {
      const existente = s.inventario.find((i) => norm(i.nombre) === norm(nombreFinal));
      if (existente) existente.cantidad += cantidad;
      else s.inventario.push({ id: uid(), nombre: nombreFinal, cantidad, ...datos });
    });
    toast(`${nombreFinal} agregado`);
    setTimeout(() => document.getElementById('a-nombre')?.focus(), 0);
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
        <div class="row item-row" data-id="${i.id}">
          <div class="grow">
            <div class="name">${esc(i.nombre)}
              ${i.cantidad <= i.minimo ? `<span class="badge warn">${i.cantidad === 0 ? 'Se acabó' : 'Bajo'}</span>` : ''}</div>
            <div class="meta">Te avisa si quedan ${fmt(i.minimo)} ${esc(i.unidad)}</div>
          </div>
          <div class="qty-edit">
            <button class="btn-uso" data-act="usar" aria-label="Usé uno">− Usé</button>
            <label class="qty-box"><input type="number" min="0" step="any" value="${i.cantidad}" data-act="editar" aria-label="Cantidad de ${esc(i.nombre)}" /><span>${esc(i.unidad)}</span></label>
            <button class="btn-uso compre" data-act="comprar" aria-label="Compré uno">+ Compré</button>
          </div>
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
        if (act === 'comprar') it.cantidad += 1;
        if (act === 'usar') it.cantidad = Math.max(0, it.cantidad - 1);
        if (act === 'borrar') s.inventario = s.inventario.filter((x) => x.id !== id);
      });
    });
  });

  cont.querySelectorAll('input[data-act="editar"]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const id = inp.closest('.row').dataset.id;
      const v = Math.max(0, Number(inp.value) || 0);
      update((s) => { const it = s.inventario.find((x) => x.id === id); if (it) it.cantidad = v; });
      toast('Cantidad actualizada');
    });
  });
}
