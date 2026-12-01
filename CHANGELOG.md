# Cambios del IUP al PTP

El **IUP original** sigue en https://quehay-iup.vercel.app (repo `quehay-iup`) y los **snippets originales** en
https://quehay-snippet-alacena.vercel.app y https://quehay-snippet-cocina.vercel.app.
Este repo empieza con una copia exacta del IUP (primer commit) y los cambios del PTP están en el segundo commit,
así se pueden comparar en GitHub (pestaña *Commits*).

## Mi alacena: evidencia del snippet de Luis (alacena-v1.1)
Resultados: 53 % de precisión, 0 de 4 actualizaciones, 0 clics en la tarea 2 y 6 % de mejora entre tareas.

| Decisión | Cambio | Evidencia |
|---|---|---|
| Modificar | Guía de primer uso con 3 pasos | La participante registró productos que no venían en el ticket |
| Modificar | Catálogo con autocompletado que llena unidad y lugar (`catalogo.js`) | Errores "Yougurt" y "Espaguetii"; unidad y lugar mal elegidos |
| Eliminar | Valores por defecto fijos "pz" y "Refri" (ahora "Elige…" o la sugerencia del catálogo) | La unidad y el lugar casi siempre se quedaban en el valor por defecto |
| Modificar | Cantidad editable tocándola + botones "− Usé" y "+ Compré" | 0 clics en la tarea 2: los botones − y + no se descubrían |
| Mantener | Los 4 datos por producto y la suma a un producto existente | La suma funcionó bien (Frijoles agregado dos veces) |

La **Lista de compras** también usa el catálogo para autocompletar.

## ¿Qué cocino?: evidencia del snippet de Gloria (cocina-v1.0)
Resultados: tareas 1, 3 y 4 correctas en segundos; la tarea 2 falló (se agregó "Zanahoria" en lugar de crema y lechuga).

| Decisión | Cambio | Evidencia |
|---|---|---|
| Mantener | Filtros, contador y marcas ✓ / ✗ | T1 3/3 en 15 s, T3 correcta en 9 s, T4 correcta |
| Agregar | Buscador de recetas por nombre o ingrediente, que busca en todas sin importar el filtro | En T2 se confundió la receta objetivo con otra de pollo |
| Modificar | Botón de faltantes principal con texto explícito ("Agregar crema y lechuga a mi lista"); usa el catálogo para la categoría | El botón secundario "+ Faltantes a mi lista" no se usó |
