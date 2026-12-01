// Estado compartido de la app (se guarda en el navegador con localStorage).
// Todas las secciones leen y escriben aquí, así se conectan entre sí.

const KEY = 'quehay-v1';
const listeners = new Set();

export const CATEGORIAS = ['Refri', 'Congelador', 'Alacena', 'Frutas y verduras', 'Limpieza', 'Higiene'];
export const UNIDADES = ['pz', 'kg', 'g', 'L', 'ml', 'paquete', 'bolsa', 'botella', 'lata'];

export const uid = () => Math.random().toString(36).slice(2, 10);

function item(nombre, categoria, cantidad, unidad, minimo) {
  return { id: uid(), nombre, categoria, cantidad, unidad, minimo };
}

export function datosEjemplo() {
  return {
    inventario: [
      item('Huevos', 'Refri', 10, 'pz', 6),
      item('Leche', 'Refri', 1, 'L', 2),
      item('Queso Oaxaca', 'Refri', 1, 'paquete', 1),
      item('Crema', 'Refri', 0, 'botella', 1),
      item('Tortillas', 'Refri', 20, 'pz', 10),
      item('Pollo', 'Congelador', 1, 'kg', 1),
      item('Carne molida', 'Congelador', 0.5, 'kg', 0),
      item('Arroz', 'Alacena', 1, 'kg', 1),
      item('Frijoles', 'Alacena', 1, 'bolsa', 1),
      item('Pasta', 'Alacena', 2, 'paquete', 1),
      item('Aceite', 'Alacena', 1, 'botella', 1),
      item('Sal', 'Alacena', 1, 'paquete', 0),
      item('Atún', 'Alacena', 2, 'lata', 1),
      item('Jitomate', 'Frutas y verduras', 4, 'pz', 3),
      item('Cebolla', 'Frutas y verduras', 2, 'pz', 1),
      item('Ajo', 'Frutas y verduras', 1, 'pz', 1),
      item('Chile serrano', 'Frutas y verduras', 5, 'pz', 2),
      item('Limones', 'Frutas y verduras', 6, 'pz', 3),
      item('Aguacate', 'Frutas y verduras', 2, 'pz', 1),
      item('Papas', 'Frutas y verduras', 3, 'pz', 2),
      item('Cloro', 'Limpieza', 1, 'botella', 1),
      item('Detergente', 'Limpieza', 0, 'bolsa', 1),
      item('Jabón para trastes', 'Limpieza', 1, 'botella', 1),
      item('Papel de baño', 'Higiene', 4, 'pz', 4),
    ],
    lista: [],
  };
}

function cargar() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.inventario) && Array.isArray(s.lista)) return s;
  } catch (e) { /* sin storage disponible */ }
  return datosEjemplo();
}

let state = cargar();

function guardar() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignorar */ }
}

function avisar() { listeners.forEach((fn) => fn()); }

export const getState = () => state;

export function update(fn) {
  fn(state);
  guardar();
  avisar();
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function restablecer() {
  state = datosEjemplo();
  guardar();
  avisar();
}

// ---------- Utilidades para comparar nombres ----------

export const norm = (s) =>
  String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

const STOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'para', 'en']);

function variantes(palabra) {
  const v = new Set([palabra]);
  if (palabra.endsWith('es')) v.add(palabra.slice(0, -2));
  if (palabra.endsWith('s')) v.add(palabra.slice(0, -1));
  return v;
}

function tokens(texto) {
  return norm(texto).split(/[^a-zñ0-9]+/).filter((t) => t && !STOP.has(t));
}

// ¿El nombre de un producto corresponde a un ingrediente? ("Limones" ↔ "limón", "Queso Oaxaca" ↔ "queso")
export function coincide(nombreProducto, ingrediente) {
  const prod = tokens(nombreProducto).map(variantes);
  return tokens(ingrediente).every((t) => {
    const vt = variantes(t);
    return prod.some((vp) => [...vt].some((x) => vp.has(x)));
  });
}

export function tengo(ingrediente) {
  return state.inventario.some((i) => i.cantidad > 0 && coincide(i.nombre, ingrediente));
}

export function enLista(nombre) {
  return state.lista.some((l) => !l.comprado && norm(l.nombre) === norm(nombre));
}

// Productos que ya se acabaron o están en su mínimo y aún no están en la lista
export function sugerenciasCompra() {
  return state.inventario.filter((i) => i.cantidad <= i.minimo && !enLista(i.nombre));
}

export function agregarALista(nombre, categoria = 'Alacena', cantidad = 1, unidad = 'pz', origen = 'manual') {
  if (enLista(nombre)) return false;
  state.lista.push({ id: uid(), nombre, categoria, cantidad, unidad, comprado: false, origen });
  return true;
}
