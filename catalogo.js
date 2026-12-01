// PTP · Catálogo de productos comunes con su unidad y lugar más habituales.
// Se usa para autocompletar en Mi alacena y Lista de compras (evita faltas de ortografía
// y valores por defecto equivocados, hallazgo del experimento "Mi alacena").

export const CATALOGO = [
  // Refri
  ['Huevos', 'pz', 'Refri'], ['Leche', 'L', 'Refri'], ['Yogurt', 'L', 'Refri'], ['Crema', 'botella', 'Refri'],
  ['Queso Oaxaca', 'g', 'Refri'], ['Queso panela', 'g', 'Refri'], ['Queso amarillo', 'paquete', 'Refri'],
  ['Jamón', 'g', 'Refri'], ['Salchichas', 'paquete', 'Refri'], ['Mantequilla', 'paquete', 'Refri'],
  ['Tortillas', 'kg', 'Refri'], ['Chorizo', 'g', 'Refri'], ['Mayonesa', 'pz', 'Refri'], ['Lechuga', 'pz', 'Refri'],
  // Congelador
  ['Pollo', 'kg', 'Congelador'], ['Carne molida', 'kg', 'Congelador'], ['Bistec', 'kg', 'Congelador'],
  ['Pescado', 'kg', 'Congelador'], ['Helado', 'L', 'Congelador'], ['Verduras congeladas', 'bolsa', 'Congelador'],
  // Alacena
  ['Arroz', 'kg', 'Alacena'], ['Frijoles', 'kg', 'Alacena'], ['Lentejas', 'kg', 'Alacena'], ['Espagueti', 'paquete', 'Alacena'],
  ['Pasta', 'paquete', 'Alacena'], ['Aceite', 'botella', 'Alacena'], ['Sal', 'paquete', 'Alacena'], ['Azúcar', 'kg', 'Alacena'],
  ['Harina', 'kg', 'Alacena'], ['Atún', 'lata', 'Alacena'], ['Chiles en lata', 'lata', 'Alacena'], ['Chipotle', 'lata', 'Alacena'],
  ['Café', 'paquete', 'Alacena'], ['Avena', 'paquete', 'Alacena'], ['Cereal', 'paquete', 'Alacena'], ['Pan', 'paquete', 'Alacena'],
  ['Bolillo', 'pz', 'Alacena'], ['Tostadas', 'paquete', 'Alacena'], ['Galletas', 'paquete', 'Alacena'], ['Canela', 'paquete', 'Alacena'],
  // Frutas y verduras
  ['Jitomate', 'kg', 'Frutas y verduras'], ['Cebolla', 'pz', 'Frutas y verduras'], ['Ajo', 'pz', 'Frutas y verduras'],
  ['Chile serrano', 'pz', 'Frutas y verduras'], ['Chile jalapeño', 'pz', 'Frutas y verduras'], ['Limones', 'kg', 'Frutas y verduras'],
  ['Aguacate', 'pz', 'Frutas y verduras'], ['Papas', 'kg', 'Frutas y verduras'], ['Zanahoria', 'kg', 'Frutas y verduras'],
  ['Plátanos', 'kg', 'Frutas y verduras'], ['Manzanas', 'kg', 'Frutas y verduras'], ['Naranjas', 'kg', 'Frutas y verduras'],
  ['Cilantro', 'pz', 'Frutas y verduras'], ['Calabacitas', 'kg', 'Frutas y verduras'],
  // Limpieza
  ['Cloro', 'botella', 'Limpieza'], ['Detergente', 'bolsa', 'Limpieza'], ['Suavizante', 'botella', 'Limpieza'],
  ['Jabón para trastes', 'botella', 'Limpieza'], ['Limpiador multiusos', 'botella', 'Limpieza'],
  ['Bolsas de basura', 'paquete', 'Limpieza'], ['Esponjas', 'paquete', 'Limpieza'],
  // Higiene
  ['Papel de baño', 'pz', 'Higiene'], ['Pasta de dientes', 'pz', 'Higiene'], ['Jabón de baño', 'pz', 'Higiene'],
  ['Shampoo', 'botella', 'Higiene'], ['Desodorante', 'pz', 'Higiene'],
].map(([nombre, unidad, categoria]) => ({ nombre, unidad, categoria }));

const n = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

// Busca el producto del catálogo que corresponde a lo escrito (sin importar acentos ni mayúsculas)
export function buscarEnCatalogo(texto) {
  const t = n(texto);
  if (!t) return null;
  return CATALOGO.find((p) => n(p.nombre) === t) || null;
}

export const opcionesDatalist = (id) =>
  `<datalist id="${id}">${CATALOGO.map((p) => `<option value="${p.nombre}"></option>`).join('')}</datalist>`;
