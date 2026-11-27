// Pruebas automatizadas del simulador de préstamo personal · Laboratorio 12
// Navegador: abre tests.html · Consola: node tests.js

function crearPruebas(L) {
  const lanza = (fn) => { try { fn(); return false; } catch (e) { return true; } };

  const casos = [
    // RF-01 · Cálculo de cuota
    { id: "CP-01", req: "RF-01", desc: "Válido: S/ 10,000 al 18% anual en 12 meses da cuota S/ 916.80",
      fn: () => L.calcularCuota(10000, 0.18, 12) === 916.8 },
    { id: "CP-02", req: "RF-01", desc: "Inválido: monto negativo (-500) lanza error",
      fn: () => lanza(() => L.calcularCuota(-500, 0.18, 12)) },
    { id: "CP-03", req: "RF-01", desc: "Límite: tasa 0% (S/ 12,000 en 12 meses) da cuota S/ 1,000.00",
      fn: () => L.calcularCuota(12000, 0, 12) === 1000 },
    { id: "CP-04", req: "RF-01", desc: "Límite: monto mínimo S/ 1,000 al 18% en 12 meses da S/ 91.68",
      fn: () => L.calcularCuota(1000, 0.18, 12) === 91.68 },
    // RF-02 · Elegibilidad
    { id: "CP-05", req: "RF-02", desc: "Válido: 30 años, ingreso 3,000, cuota 900 es elegible",
      fn: () => L.evaluarElegibilidad(30, 3000, 900) === true },
    { id: "CP-06", req: "RF-02", desc: "Inválido: edad 17 no es elegible",
      fn: () => L.evaluarElegibilidad(17, 3000, 900) === false },
    { id: "CP-07", req: "RF-02", desc: "Límite: cuota exacta al 40% del ingreso (1,000 de 2,500) es elegible",
      fn: () => L.evaluarElegibilidad(30, 2500, 1000) === true },
    { id: "CP-08", req: "RF-02", desc: "Inválido: edad vacía (NaN) no es elegible",
      fn: () => L.evaluarElegibilidad(NaN, 3000, 900) === false },
    { id: "CP-09", req: "RF-02", desc: "Inválido: edad con decimales (30.5) no es elegible (D-04)",
      fn: () => L.evaluarElegibilidad(30.5, 3000, 900) === false },
    { id: "CP-10", req: "RF-02", desc: "Límite: cuota apenas sobre el 40% muestra 40.1% y no 40.0% (D-03)",
      fn: () => L.porcentajeIngreso(1000, 2499) === 40.1 && L.porcentajeIngreso(1000, 2500) === 40 },
  ];

  const tdd = [
    { id: "TDD-01", req: "RN-01", desc: "Plazo con decimales (12.5 meses) es inválido",
      fn: () => L.validarPlazo(12.5) === false },
    { id: "TDD-02", req: "RN-01", desc: "Plazo de 24 meses es válido",
      fn: () => L.validarPlazo(24) === true },
    { id: "TDD-03", req: "RN-01", desc: "Límites: 6 y 60 meses válidos; 5 y 61 meses inválidos",
      fn: () => L.validarPlazo(6) && L.validarPlazo(60) && !L.validarPlazo(5) && !L.validarPlazo(61) },
    { id: "TDD-04", req: "RN-01", desc: "Plazo no numérico (NaN) es inválido",
      fn: () => L.validarPlazo(NaN) === false },
  ];

  return { "Casos de prueba CP-01 a CP-10": casos, "Ciclo TDD: validarPlazo": tdd };
}

function ejecutar(L) {
  const resultados = [];
  for (const [grupo, pruebas] of Object.entries(crearPruebas(L))) {
    for (const p of pruebas) {
      let ok = false, detalle = "";
      try { ok = p.fn() === true; } catch (e) { detalle = e.message; }
      resultados.push({ grupo, id: p.id, req: p.req, desc: p.desc, ok, detalle });
    }
  }
  return resultados;
}

if (typeof module !== "undefined") {
  module.exports = { crearPruebas, ejecutar };
  if (require.main === module) {
    const res = ejecutar(require("./logic.js"));
    res.forEach((r) => console.log((r.ok ? "PASA  " : "FALLA ") + r.id + "  " + r.req + "  " + r.desc + (r.detalle ? " (" + r.detalle + ")" : "")));
    const pasan = res.filter((r) => r.ok).length;
    console.log("\n" + pasan + " de " + res.length + " pruebas pasan");
    process.exitCode = pasan === res.length ? 0 : 1;
  }
}
