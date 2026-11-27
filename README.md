# Simulador de préstamo personal (prototipo web inspirado en el BCP)
Laboratorio 12 · Ingeniería de Software · Grupo N.º 1 · Versión v0.2.1

Calcula la cuota mensual de un préstamo (método francés) y decide si la solicitud es elegible.
Las reglas son supuestos académicos del prototipo, no políticas oficiales del BCP.

## Cómo verlo
- Abre la carpeta en VS Code, clic derecho en `index.html` > "Open with Live Server" (o doble clic en `index.html`).
- Pruebas en el navegador: abre `tests.html` (cada caso aparece en verde o rojo y el resumen indica cuántas pasan).
- Pruebas en consola (requiere Node.js): `node tests.js`

## Archivos
- `index.html`: interfaz del simulador (inicio, simulador, comparar plazos, cronograma, conceptos)
- `styles.css`: estilos de la interfaz
- `app.js`: conecta el formulario con `logic.js` (resultado, comparación de plazos, cronograma, CSV e impresión)
- `logic.js`: reglas de negocio (`calcularCuota`, `evaluarElegibilidad`, `validarPlazo`, `porcentajeIngreso`)
- `tests.js`: pruebas automatizadas CP-01 a CP-10 y ciclo TDD (TDD-01 a TDD-04)
- `tests.html`: ejecuta las pruebas en el navegador

## Requisitos probados
- RF-01: calcular la cuota mensual para montos de S/ 1,000 a S/ 50,000 (acepta tasa 0%).
- RF-02: aprobar solo con edad de 18 a 70 años y cuota de hasta 40% del ingreso mensual.
- RN-01: el plazo debe ser un número entero de meses entre 6 y 60.

## Historial de la versión
- v0.1: prototipo inicial.
- v0.2.0: corrige la cuota con tasa 0% (D-01) y la elegibilidad con edad vacía (D-02); el plazo ya no acepta decimales (RN-01, ciclo TDD).
- v0.2.0 (interfaz): nueva interfaz con controles deslizables, comparación de plazos (1 a 5 años), cronograma de pagos mes a mes, descarga CSV para Excel e impresión a PDF. Las reglas de negocio (`logic.js`) y las pruebas (`tests.js`) no cambian: siguen 12 de 12.
- v0.2.1: corrige D-03 (con la cuota apenas sobre el 40% se mostraba "40.0% supera el máximo de 40%"; ahora muestra 40.1%) y D-04 (la edad con decimales se aceptaba; ahora se rechaza). Se agregan CP-09 y CP-10: 14 de 14 pruebas pasan.
