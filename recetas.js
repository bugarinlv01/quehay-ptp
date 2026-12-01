// SECCIÓN 4 · ¿Qué cocino? (responsable: Gloria) — sección principal
// Recetas que puedes hacer con lo que tienes, o a las que solo les faltan 1 o 2 ingredientes.

import { getState, update, tengo, agregarALista } from './store.js';
import { esc, toast } from './ui.js';
import { RECETAS } from './recetas-data.js';

let filtro = 'ya';      // 'ya' | 'casi' | 'todas'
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
  const visibles = filtro === 'ya' ? ya : filtro === 'casi' ? casi : todas;

  root.innerHTML = `
    <h2>¿Qué cocino hoy?</h2>
    <p class="sub">Con lo que hay en tu alacena puedes preparar <strong>${ya.length}</strong> recetas, y a <strong>${casi.length}</strong> les falta poquito.</p>

    <div class="chips">
      <button class="chip ${filtro === 'ya' ? 'active' : ''}" data-f="ya">✅ Puedes hacerla ya (${ya.length})</button>
      <button class="chip ${filtro === 'casi' ? 'active' : ''}" data-f="casi">🟠 Te faltan 1–2 (${casi.length})</button>
      <button class="chip ${filtro === 'todas' ? 'active' : ''}" data-f="todas">Todas (${todas.length})</button>
    </div>

    ${visibles.length ? visibles.map(tarjeta).join('') : `
      <div class="card empty">No hay recetas en este filtro.<br />Agrega productos en <a href="#alacena">Mi alacena</a>.</div>`}
  `;

  root.querySelectorAll('.chip').forEach((c) =>
    c.addEventListener('click', () => { filtro = c.dataset.f; render(root); }));

  root.querySelectorAll('[data-pasos]').forEach((b) =>
    b.addEventListener('click', () => {
      const id = b.dataset.pasos;
      abiertas.has(id) ? abiertas.delete(id) : abiertas.add(id);
      render(root);
    }));

  root.querySelectorAll('[data-faltan]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = todas.find((x) => x.id === b.dataset.faltan);
      let n = 0;
      update(() => r.faltan.forEach((ing) => {
        if (agregarALista(capitalizar(ing), 'Alacena', 1, 'pz', 'receta')) n += 1;
      }));
      toast(n ? `${n} ingrediente(s) agregados a tu lista` : 'Ya estaban en tu lista');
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
        ${r.faltan.length ? `<button class="btn-ghost" data-faltan="${r.id}">+ Faltantes a mi lista</button>` : ''}
      </div>
    </div>`;
}

const capitalizar = (s) => s.charAt(0).toUpperCase() + s.slice(1);
