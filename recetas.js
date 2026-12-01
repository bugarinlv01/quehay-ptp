// SECCIÓN 4 · ¿Qué cocino? (responsable: Gloria) — versión PTP
// Cambios del PTP (ver CHANGELOG.md):
//  · Buscador de recetas por nombre o ingrediente, que busca en todas sin importar el filtro.
//  · El botón de faltantes es principal y dice exactamente qué agrega.
//  · Se mantienen filtros, contador y marcas ✓ / ✗ (funcionaron perfecto en el experimento).
// Recetas que puedes hacer con lo que tienes, o a las que solo les faltan 1 o 2 ingredientes.

import { getState, update, tengo, agregarALista, norm } from './store.js';
import { esc, toast } from './ui.js';
import { RECETAS } from './recetas-data.js';
import { CATALOGO } from './catalogo.js';

let filtro = 'ya';      // 'ya' | 'casi' | 'todas'
let busqueda = '';
const abiertas = new Set();

function analizar() {
  return RECETAS.map((r) => {
    const faltan = r.ingredientes.filter((ing) => !tengo(ing));
    return { ...r, faltan };
  }).sort((a, b) => a.faltan.length - b.faltan.length || a.tiempo - b.tiempo);
}

export function render(root) {
  getState(); // asegura estado cargado
  const todas = analizar();
  const ya = todas.filter((r) => r.faltan.length === 0);
  const casi = todas.filter((r) => r.faltan.length >= 1 && r.faltan.length <= 2);

  root.innerHTML = `
    <h2>¿Qué cocino hoy?</h2>
    <p class="sub">Con lo que hay en tu alacena puedes preparar <strong>${ya.length}</strong> recetas, y a <strong>${casi.length}</strong> les falta poquito.</p>

    <input id="r-buscar" type="search" placeholder="🔍 Busca una receta o ingrediente (ej. tacos, pollo)" value="${esc(busqueda)}" />
    <div class="chips" style="margin-top:10px">
      <button class="chip ${filtro === 'ya' ? 'active' : ''}" data-f="ya">✅ Puedes hacerla ya (${ya.length})</button>
      <button class="chip ${filtro === 'casi' ? 'active' : ''}" data-f="casi">🟠 Te faltan 1–2 (${casi.length})</button>
      <button class="chip ${filtro === 'todas' ? 'active' : ''}" data-f="todas">Todas (${todas.length})</button>
    </div>

    <div id="r-lista"></div>
  `;

  const pintar = () => {
    const q = norm(busqueda);
    const base = q ? todas : filtro === 'ya' ? ya : filtro === 'casi' ? casi : todas;
    const visibles = q ? base.filter((r) => norm(r.nombre).includes(q) || r.ingredientes.some((i) => norm(i).includes(q))) : base;
    const cont = root.querySelector('#r-lista');
    cont.innerHTML = (q ? `<p class="meta">${visibles.length} resultado(s) para "${esc(busqueda)}" en todas las recetas</p>` : '') +
      (visibles.length ? visibles.map(tarjeta).join('') : `
      <div class="card empty">No hay recetas ${q ? 'con esa búsqueda' : 'en este filtro'}.<br />Agrega productos en <a href="#alacena">Mi alacena</a>.</div>`);
    conectarTarjetas(cont, todas, root);
  };
  pintar();

  root.querySelector('#r-buscar').addEventListener('input', (e) => { busqueda = e.target.value; pintar(); });


  root.querySelectorAll('.chip').forEach((c) =>
    c.addEventListener('click', () => { filtro = c.dataset.f; busqueda = ''; render(root); }));
}

function conectarTarjetas(root, todas, vista) {
  root.querySelectorAll('[data-pasos]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.pasos;
      abiertas.has(id) ? abiertas.delete(id) : abiertas.add(id);
      render(vista);
    }));

  root.querySelectorAll('[data-faltan]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = todas.find((x) => x.id === b.dataset.faltan);
      let n = 0;
      update(() => r.faltan.forEach((ing) => {
        const c = CATALOGO.find((x) => norm(x.nombre).startsWith(norm(ing)));
        if (agregarALista(c ? c.nombre : capitalizar(ing), c ? c.categoria : 'Alacena', 1, c ? c.unidad : 'pz', 'receta')) n += 1;
      }));
      toast(n ? `Listo: ${listaBonita(r.faltan)} en tu lista de compras` : 'Ya estaban en tu lista');
      render(vista);
    }));
}

function tarjeta(r) {
  const badge = r.faltan.length === 0
    ? '<span class="badge ok">Puedes hacerla</span>'
    : `<span class="badge warn">Falta${r.faltan.length > 1 ? 'n' : ''} ${r.faltan.length}</span>`;
  const abierta = abiertas.has(r.id);

  return `
    <div class="card">
      <div class="row" style="padding:0;border:0">
        <div class="grow">
          <div class="name">${esc(r.nombre)}</div>
          <div class="meta">⏱ ${r.tiempo} min · 🍽 ${r.porciones} porciones</div>
        </div>
        ${badge}
      </div>
      <ul class="ing-list">
        ${r.ingredientes.map((ing) =>
          `<li class="${r.faltan.includes(ing) ? 'miss' : 'have'}">${r.faltan.includes(ing) ? '✗' : '✓'} ${esc(ing)}</li>`).join('')}
      </ul>
      ${abierta ? `<ol class="steps">${r.pasos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}
      <div class="actions">
        <button class="btn-soft" data-pasos="${r.id}">${abierta ? 'Ocultar pasos' : 'Ver pasos'}</button>
        ${r.faltan.length ? `<button class="btn" data-faltan="${r.id}">🛒 Agregar ${esc(listaBonita(r.faltan))} a mi lista</button>` : ''}
      </div>
    </div>`;
}

const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const listaBonita = (arr) => (arr.length === 1 ? arr[0] : `${arr.slice(0, -1).join(', ')} y ${arr[arr.length - 1]}`);
