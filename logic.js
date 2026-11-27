// Reglas de negocio del simulador de préstamo personal.
// Son supuestos académicos del prototipo, no políticas oficiales del BCP.
const MONTO_MIN = 1000, MONTO_MAX = 50000;
const PLAZO_MIN = 6, PLAZO_MAX = 60;
const EDAD_MIN = 18, EDAD_MAX = 70;
const TOPE_CUOTA_INGRESO = 0.4;

const esNumero = (x) => typeof x === "number" && Number.isFinite(x);
const redondear2 = (x) => Math.round(x * 100) / 100;

// RF-01: cuota mensual por el método francés (tasa mensual = tasa anual / 12).
function calcularCuota(monto, tasaAnual, meses) {
  const datosValidos = [monto, tasaAnual, meses].every(esNumero)
    && monto >= MONTO_MIN && monto <= MONTO_MAX
    && meses > 0 && tasaAnual >= 0;
  if (!datosValidos) throw new Error("datos inválidos");
  if (tasaAnual === 0) return redondear2(monto / meses);
  const i = tasaAnual / 12;
  return redondear2(monto * i / (1 - Math.pow(1 + i, -meses)));
}

// RF-02: edad entre 18 y 70 años y cuota de hasta 40% del ingreso mensual.
function evaluarElegibilidad(edad, ingreso, cuota) {
  if (![edad, ingreso, cuota].every(esNumero) || !Number.isInteger(edad)) return false;
  if (edad < EDAD_MIN || edad > EDAD_MAX) return false;
  return cuota <= TOPE_CUOTA_INGRESO * ingreso;
}

// Porcentaje de la cuota sobre el ingreso para mostrar con 1 decimal.
// Si la cuota supera el tope, se redondea hacia arriba para no mostrar "40.0%" junto a "supera 40%".
function porcentajeIngreso(cuota, ingreso) {
  const p = cuota / ingreso * 100;
  return cuota > TOPE_CUOTA_INGRESO * ingreso ? Math.ceil(p * 10) / 10 : Math.round(p * 10) / 10;
}

// RN-01: el plazo es un número entero de meses entre 6 y 60.
function validarPlazo(meses) {
  return Number.isInteger(meses) && meses >= PLAZO_MIN && meses <= PLAZO_MAX;
}

if (typeof module !== "undefined") module.exports = { calcularCuota, evaluarElegibilidad, validarPlazo, porcentajeIngreso };
