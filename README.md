# QuéHay · PTP (Partially Tested Product)

**Actividad IUP · Innovación con enfoque en mercado (Gpo 502)**
Equipo: Luis Alberto Bugarín Villasana (A01237263) y Gloria

Versión común que integra los aprendizajes de los experimentos de Luis (Mi alacena) y Gloria (¿Qué cocino?). Ver **CHANGELOG.md**.

## Necesidad, usuario y propuesta de valor
- **Necesidad:** en casa se olvida qué hay en el refri y la alacena; se compran cosas repetidas, se acaba lo básico y no se sabe qué cocinar con lo que ya hay.
- **Usuario:** personas y familias que hacen la despensa de su casa (estudiantes que viven solos, mamás y papás).
- **Propuesta de valor:** *Sabe qué tienes, compra solo lo que te falta y cocina con lo que ya hay.*

## Secciones
| # | Sección | Qué hace | Responsable |
|---|---------|----------|-------------|
| 1 | Mi alacena | Inventario del refri, alacena y limpieza, con aviso de "bajo" | Luis |
| 2 | Lista de compras | Se arma sola con lo que se acabó y permite agregar a mano | Luis |
| 3 | Modo súper | Checklist para comprar; lo comprado pasa solo al inventario | Gloria |
| 4 | ¿Qué cocino? | Recetas que puedes hacer ya o a las que les faltan 1–2 ingredientes | Gloria |

## Cómo correrlo
Es un sitio estático (HTML + JavaScript, sin compilación). Se despliega en Vercel tal cual.
Los datos se guardan en el navegador (localStorage). 

## Estructura
- `index.html`, `styles.css`, `app.js` (navegación), `store.js` (datos compartidos), `ui.js`
- `catalogo.js` (nuevo en el PTP): productos comunes con unidad y lugar
- Secciones: `alacena.js`, `lista.js` (Luis) · `super.js`, `recetas.js` (Gloria)
- `recetas-data.js`: recetario
