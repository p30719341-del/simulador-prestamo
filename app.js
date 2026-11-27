// Interfaz del simulador. Las reglas de negocio viven en logic.js (calcularCuota,
// evaluarElegibilidad, validarPlazo); aquí solo se lee el formulario y se dibuja el resultado.
(function () {
  "use strict";

  const PLAZOS_COMPARAR = [12, 24, 36, 48, 60];
  const ESCALA_BARRA = 60; // la barra de ingreso llega al 100% cuando la cuota es el 60% del ingreso
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const soles = (n) => "S/ " + fmt(n);
  const redondear = (x) => Math.round(x * 100) / 100;
  const leer = (id) => { const t = $(id).value.trim(); return t === "" ? NaN : Number(t); };

  // ---------- Datos del formulario ----------
  function datos() {
    return { monto: leer("monto"), plazo: leer("plazo"), tasa: leer("tasa") / 100, edad: leer("edad"), ingreso: leer("ingreso") };
  }

  // Devuelve { campo, mensaje } del primer problema, o null si todo está bien.
  function validar(d, conPlazo) {
    if (!Number.isFinite(d.monto)) return { campo: "boxMonto", mensaje: "Escribe el monto del préstamo." };
    if (d.monto < MONTO_MIN || d.monto > MONTO_MAX) return { campo: "boxMonto", mensaje: "El monto debe estar entre S/ 1,000 y S/ 50,000." };
    if (conPlazo && !validarPlazo(d.plazo)) return { campo: "boxPlazo", mensaje: "El plazo debe ser un número entero de meses entre 6 y 60." };
    if (!Number.isFinite(d.tasa) || d.tasa < 0 || d.tasa > 1) return { campo: "boxTasa", mensaje: "La tasa anual debe estar entre 0% y 100%." };
    if (!Number.isFinite(d.edad)) return { campo: "boxEdad", mensaje: "Escribe tu edad." };
    if (!Number.isInteger(d.edad)) return { campo: "boxEdad", mensaje: "La edad debe ser un número entero de años." };
    if (!(d.ingreso > 0)) return { campo: "boxIngreso", mensaje: "Escribe tu ingreso mensual (debe ser mayor que 0)." };
    return null;
  }

  // ---------- Cálculos de presentación ----------
  // Cronograma redondeado a centavos por fila; la última cuota absorbe el ajuste.
  function cronograma(monto, tasa, meses) {
    const cuota = calcularCuota(monto, tasa, meses);
    const i = tasa / 12;
    let saldo = monto;
    const filas = [];
    for (let mes = 1; mes <= meses; mes++) {
      const interes = redondear(saldo * i);
      const ultimo = mes === meses;
      const capital = ultimo ? saldo : redondear(cuota - interes);
      const cuotaMes = ultimo ? redondear(capital + interes) : cuota;
      saldo = ultimo ? 0 : redondear(saldo - capital);
      filas.push({ mes, cuota: cuotaMes, capital, interes, saldo });
    }
    const total = redondear(filas.reduce((s, f) => s + f.cuota, 0));
    return { cuota, filas, total, interes: redondear(total - monto) };
  }

  function evaluar(d, plazo) {
    const plan = cronograma(d.monto, d.tasa, plazo);
    const pct = plan.cuota / d.ingreso * 100;
    const elegible = evaluarElegibilidad(d.edad, d.ingreso, plan.cuota);
    return { plan, pct, pctTxt: porcentajeIngreso(plan.cuota, d.ingreso), elegible };
  }

  // ---------- Pintar ----------
  function pintarControles(d) {
    const ajustar = (rango, valor) => {
      const v = Number.isFinite(valor) ? Math.min(Math.max(valor, +rango.min), +rango.max) : +rango.min;
      rango.value = v;
      rango.style.setProperty("--pct", ((v - rango.min) / (rango.max - rango.min) * 100) + "%");
    };
    ajustar($("rangoMonto"), d.monto);
    ajustar($("rangoPlazo"), d.plazo);
    document.querySelectorAll("[data-monto]").forEach((b) => b.classList.toggle("activo", +b.dataset.monto === d.monto));
    document.querySelectorAll("[data-plazo]").forEach((b) => b.classList.toggle("activo", +b.dataset.plazo === d.plazo));
  }

  function pintarResultado(d, error) {
    const banner = $("banner"), insignia = $("heroInsignia");
    ["boxMonto", "boxPlazo", "boxTasa", "boxEdad", "boxIngreso"].forEach((id) => $(id).classList.toggle("mala", !!error && error.campo === id));

    if (error) {
      $("cuotaGrande").textContent = "—"; $("heroCuota").textContent = "—";
      $("cuotaPlazo").textContent = "Revisa los datos para calcular tu cuota";
      banner.className = "banner aviso"; $("bannerEmoji").textContent = "✏️";
      $("bannerTitulo").textContent = "Revisa tus datos"; $("bannerTexto").textContent = error.mensaje;
      insignia.className = "insignia aviso"; insignia.textContent = "Revisa tus datos";
      ["barraIngreso", "heroBarra"].forEach((id) => { $(id).style.width = "0"; $(id).className = ""; });
      $("etiquetaPct").textContent = "—"; $("barraPrestamo").style.width = "100%";
      $("dPrestamo").textContent = $("dIntereses").textContent = $("dTotal").textContent = "—";
      return;
    }

    const { plan, pct, pctTxt, elegible } = evaluar(d, d.plazo);
    const ancho = Math.min(pct / ESCALA_BARRA * 100, 100) + "%";
    $("cuotaGrande").textContent = $("heroCuota").textContent = fmt(plan.cuota);
    $("cuotaPlazo").textContent = "al mes, durante " + d.plazo + " meses";
    $("barraIngreso").style.width = $("heroBarra").style.width = ancho;
    $("barraIngreso").className = $("heroBarra").className = elegible ? "" : "no";
    $("etiquetaPct").textContent = pctTxt.toFixed(1) + "%";
    $("barraPrestamo").style.width = (d.monto / plan.total * 100) + "%";
    $("dPrestamo").textContent = soles(d.monto);
    $("dIntereses").textContent = soles(plan.interes);
    $("dTotal").textContent = soles(plan.total);

    insignia.className = "insignia" + (elegible ? "" : " no");
    insignia.textContent = elegible ? "Elegible" : "No elegible";
    banner.className = "banner" + (elegible ? "" : " no");
    $("bannerTitulo").textContent = elegible ? "Elegible" : "No elegible";
    if (elegible) {
      $("bannerEmoji").textContent = "🎉";
      $("bannerTexto").textContent = "¡Buenas noticias! Tu cuota es el " + pctTxt.toFixed(1) + "% de tu ingreso, dentro del máximo de 40%.";
    } else if (d.edad < EDAD_MIN || d.edad > EDAD_MAX) {
      $("bannerEmoji").textContent = "😕";
      $("bannerTexto").textContent = "En este prototipo la edad debe estar entre " + EDAD_MIN + " y " + EDAD_MAX + " años.";
    } else {
      $("bannerEmoji").textContent = "😕";
      $("bannerTexto").textContent = "Tu cuota es el " + pctTxt.toFixed(1) + "% de tu ingreso y supera el máximo de 40%. Prueba con un plazo más largo o un monto menor.";
    }
  }

  function pintarComparar(d) {
    const cont = $("planes");
    const error = validar(d, false);
    if (error) {
      cont.innerHTML = '<div class="vacio">' + error.mensaje + " Así podrás comparar los plazos.</div>";
      return;
    }
    cont.innerHTML = PLAZOS_COMPARAR.map((n) => {
      const { plan, elegible } = evaluar(d, n);
      const anios = n / 12;
      return '<button type="button" class="plan' + (n === d.plazo ? " activo" : "") + '" data-plan="' + n + '">' +
        "<small>" + anios + (anios === 1 ? " año" : " años") + " · " + n + " meses</small>" +
        "<strong>" + soles(plan.cuota) + "</strong>" +
        '<span class="int">Pagas ' + soles(plan.interes) + " de interés</span>" +
        '<em class="' + (elegible ? "" : "no") + '">' + (elegible ? "Elegible" : "No elegible") + "</em></button>";
    }).join("");
  }

  let ultimoCronograma = null;
  function pintarCronograma(d, error) {
    const cuerpo = $("cuerpoCronograma"), pie = $("pieCronograma");
    $("btnCsv").disabled = $("btnPdf").disabled = !!error;
    if (error) {
      ultimoCronograma = null;
      cuerpo.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#b25e00">Completa los datos para ver tu cronograma.</td></tr>';
      pie.innerHTML = "";
      $("resumenImpresion").textContent = "";
      return;
    }
    const plan = cronograma(d.monto, d.tasa, d.plazo);
    ultimoCronograma = plan;
    cuerpo.innerHTML = plan.filas.map((f) =>
      "<tr><td>" + f.mes + "</td><td>" + fmt(f.cuota) + "</td><td>" + fmt(f.capital) + "</td><td>" + fmt(f.interes) + "</td><td>" + fmt(f.saldo) + "</td></tr>").join("");
    const totCapital = redondear(plan.filas.reduce((s, f) => s + f.capital, 0));
    pie.innerHTML = "<tr><td>Total</td><td>" + fmt(plan.total) + "</td><td>" + fmt(totCapital) + "</td><td>" + fmt(plan.interes) + "</td><td></td></tr>";
    $("resumenImpresion").textContent = "Préstamo de " + soles(d.monto) + " a " + d.plazo + " meses · tasa anual " + +(d.tasa * 100).toFixed(2) + "% · cuota mensual " + soles(plan.cuota);
  }

  function actualizar() {
    const d = datos();
    const error = validar(d, true);
    pintarControles(d);
    pintarResultado(d, error);
    pintarComparar(d);
    pintarCronograma(d, error);
  }

  // ---------- Exportar ----------
  function descargarCsv() {
    if (!ultimoCronograma) return;
    const filas = [["Mes", "Cuota", "Capital", "Interés", "Saldo"]]
      .concat(ultimoCronograma.filas.map((f) => [f.mes, f.cuota.toFixed(2), f.capital.toFixed(2), f.interes.toFixed(2), f.saldo.toFixed(2)]));
    const csv = "\ufeff" + filas.map((f) => f.join(",")).join("\r\n"); // BOM para que Excel lea las tildes
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "cronograma-prestamo.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Eventos ----------
  ["monto", "plazo", "tasa", "edad", "ingreso"].forEach((id) => $(id).addEventListener("input", actualizar));
  $("rangoMonto").addEventListener("input", (e) => { $("monto").value = e.target.value; actualizar(); });
  $("rangoPlazo").addEventListener("input", (e) => { $("plazo").value = e.target.value; actualizar(); });
  $("chipsMonto").addEventListener("click", (e) => { const b = e.target.closest("[data-monto]"); if (b) { $("monto").value = b.dataset.monto; actualizar(); } });
  $("chipsPlazo").addEventListener("click", (e) => { const b = e.target.closest("[data-plazo]"); if (b) { $("plazo").value = b.dataset.plazo; actualizar(); } });
  $("planes").addEventListener("click", (e) => { const b = e.target.closest("[data-plan]"); if (b) { $("plazo").value = b.dataset.plan; actualizar(); } });
  $("btnCsv").addEventListener("click", descargarCsv);
  $("btnPdf").addEventListener("click", () => window.print());

  actualizar();
})();
