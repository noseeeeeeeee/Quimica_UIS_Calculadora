/* ══════════════════════════════════════════
   PARTÍCULAS DE FONDO — Sistema dinámico
══════════════════════════════════════════ */
(function initParticles() {
  const field = document.createElement("div");
  field.className = "particle-field";
  document.body.appendChild(field);

  const coloresPorModulo = {
    molaridad:   ["rgba(103,185,62,0.3)",  "rgba(78,163,38,0.2)",   "rgba(163,230,53,0.25)"],
    molalidad:   ["rgba(59,130,246,0.3)",  "rgba(29,78,216,0.2)",   "rgba(96,165,250,0.25)"],
    fracciones:  ["rgba(124,58,237,0.3)",  "rgba(139,92,246,0.2)",  "rgba(167,139,250,0.25)"],
    gas:         ["rgba(14,165,233,0.3)",  "rgba(2,132,199,0.2)",   "rgba(56,189,248,0.25)"],
    conversor:   ["rgba(201,162,39,0.3)",  "rgba(180,140,20,0.2)",  "rgba(240,201,74,0.25)"],
    tabla:       ["rgba(103,185,62,0.2)",  "rgba(14,165,233,0.2)",  "rgba(201,162,39,0.2)"],
    cuestionario:["rgba(201,162,39,0.35)", "rgba(180,140,20,0.25)", "rgba(240,201,74,0.3)"]
  };

  let moduloActual = "molaridad";
  let particulas = [];

  function crearParticula() {
    const p = document.createElement("div");
    p.className = "particle";
    const colores = coloresPorModulo[moduloActual] || coloresPorModulo.molaridad;
    const color = colores[Math.floor(Math.random() * colores.length)];
    const size = 2 + Math.random() * 5;
    const x = Math.random() * 100;
    const dur = 8 + Math.random() * 16;
    const delay = Math.random() * -20;
    const xDrift = (Math.random() - 0.5) * 80;

    p.style.cssText = `
      left: ${x}%;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      animation-duration: ${dur}s;
      animation-delay: ${delay}s;
      border-radius: 50%;
    `;

    p.style.setProperty("--drift", xDrift + "px");
    field.appendChild(p);
    particulas.push(p);

    setTimeout(() => {
      if (p.parentNode) p.parentNode.removeChild(p);
      particulas = particulas.filter(x => x !== p);
    }, (dur + Math.abs(delay)) * 1000 + 2000);
  }

  for (let i = 0; i < 18; i++) {
    setTimeout(() => crearParticula(), i * 300);
  }
  setInterval(crearParticula, 800);

  window._setModuloParticulas = function(mod) {
    moduloActual = mod;
  };
})();

/* Keyframe dinámico para deriva de partículas */
(function() {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes floatParticle {
      0%   { transform: translateY(100vh) translateX(0) scale(0); opacity: 0; }
      8%   { opacity: 1; }
      92%  { opacity: 0.5; }
      100% { transform: translateY(-15vh) translateX(var(--drift, 40px)) scale(1.8); opacity: 0; }
    }
    .particle { animation-name: floatParticle; animation-timing-function: linear; }
  `;
  document.head.appendChild(style);
})();

/* ══════════════════════════════════════════
   FONDO CONTEXTUAL POR MÓDULO
══════════════════════════════════════════ */
(function initModBg() {
  const bg = document.createElement("div");
  bg.className = "mod-bg mod-molaridad";
  document.body.appendChild(bg);
  window._modBg = bg;
})();

/* ══════════════════════════════════════════
   NAVEGACIÓN — con transición suavizada
══════════════════════════════════════════ */
function mostrar(id, btn) {
  const modulos = ["molaridad","molalidad","fracciones","gas","conversor","tabla","cuestionario"];

  const actual = modulos.find(s => !document.getElementById(s).classList.contains("oculto"));
  const elActual = actual ? document.getElementById(actual) : null;

  if (elActual && actual !== id) {
    elActual.classList.add("saliendo");
    setTimeout(() => {
      elActual.classList.remove("saliendo");
      elActual.classList.add("oculto");
      mostrarModulo(id);
    }, 200);
  } else {
    mostrarModulo(id);
  }

  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("activo"));
  if (btn) btn.classList.add("activo");
}

function mostrarModulo(id) {
  const modulos = ["molaridad","molalidad","fracciones","gas","conversor","tabla","cuestionario"];
  modulos.forEach(s => {
    if (s !== id) document.getElementById(s).classList.add("oculto");
  });
  document.getElementById(id).classList.remove("oculto");

  if (window._modBg) {
    window._modBg.className = `mod-bg mod-${id}`;
  }
  if (window._setModuloParticulas) {
    window._setModuloParticulas(id);
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ══════════════════════════════════════════
   ALERTAS
══════════════════════════════════════════ */
function mostrarAlerta(texto, color, icono = "circle-info") {
  document.querySelectorAll(".alerta").forEach(a => a.remove());
  let alerta = document.createElement("div");
  alerta.className = "alerta";
  alerta.style.backgroundColor = color;
  alerta.innerHTML = `<i class="fa-solid fa-${icono}"></i> ${texto}`;
  document.body.appendChild(alerta);
  setTimeout(() => {
    alerta.style.animation = "alertaSalida 0.3s cubic-bezier(.23,1,.32,1) forwards";
    setTimeout(() => alerta.remove(), 300);
  }, 2700);
}

/* ══════════════════════════════════════════
   RESULTADO
══════════════════════════════════════════ */
function mostrarResultado(idEl, texto, exito = true) {
  const el = document.getElementById(idEl);
  el.className = "resultado " + (exito ? "resultado-exito" : "resultado-error");
  el.innerHTML = `<i class="resultado-icono fa-solid fa-${exito ? "circle-check" : "circle-xmark"}"></i> ${texto}`;
}

/* ══════════════════════════════════════════
   VALIDACIÓN
══════════════════════════════════════════ */
function validarPositivo(val, nombre) {
  if (val === null || val === "" || isNaN(val)) {
    mostrarAlerta(`Complete el campo: ${nombre}`, "#f97316", "triangle-exclamation"); return false;
  }
  if (val < 0) {
    mostrarAlerta(`"${nombre}" no puede ser negativo`, "#dc2626", "xmark"); return false;
  }
  if (val === 0) {
    mostrarAlerta(`"${nombre}" no puede ser cero`, "#dc2626", "xmark"); return false;
  }
  return true;
}

function validarRango(val, nombre, min, max) {
  if (!validarPositivo(val, nombre)) return false;
  if (val < min || val > max) {
    mostrarAlerta(`"${nombre}" debe estar entre ${min} y ${max}`, "#dc2626", "xmark"); return false;
  }
  return true;
}

/* ══════════════════════════════════════════
   PASO A PASO — HELPERS
══════════════════════════════════════════ */
function mostrarPasos(idContenedor, pasos) {
  const el = document.getElementById(idContenedor);
  if (!el) return;
  let html = `<div class="pasos-header"><i class="fa-solid fa-list-ol"></i> Procedimiento paso a paso</div>`;
  pasos.forEach((p, i) => {
    html += `
      <div class="paso-item" style="animation-delay:${i * 0.08}s">
        <div class="paso-numero">${String(i + 1).padStart(2, "0")}</div>
        <div class="paso-contenido">
          <div>${p.texto}</div>
          ${p.formula ? `<span class="paso-formula">${p.formula}</span>` : ""}
          ${p.esResultado ? `<div class="paso-resultado-final"><i class="fa-solid fa-circle-check"></i> ${p.esResultado}</div>` : ""}
        </div>
      </div>`;
  });
  el.innerHTML = html;
  el.classList.add("visible");
}

function ocultarPasos(idContenedor) {
  const el = document.getElementById(idContenedor);
  if (el) { el.innerHTML = ""; el.classList.remove("visible"); }
}

/* ══════════════════════════════════════════
   HELPER
══════════════════════════════════════════ */
function mostrarTodosMenos(ids, ocultarId) {
  ids.forEach(id => {
    document.getElementById(id).style.display = id === ocultarId ? "none" : "block";
  });
}

/* ══════════════════════════════════════════
   MOLARIDAD
══════════════════════════════════════════ */
function actualizarInputsMolaridad() {
  mostrarTodosMenos(
    ["molar_moles","molar_volumen","molar_molaridad"],
    "molar_" + document.getElementById("tipoMolaridad").value
  );
  ocultarPasos("pasosMolaridad");
}

function calcularMolaridad() {
  let tipo      = document.getElementById("tipoMolaridad").value;
  let moles     = Number(document.getElementById("moles").value);
  let volumen   = Number(document.getElementById("volumen").value);
  let molaridad = Number(document.getElementById("molaridadVal").value);

  if (tipo === "molaridad") {
    if (!validarPositivo(moles,"Moles")) return;
    if (!validarPositivo(volumen,"Volumen")) return;
    let res = (moles / volumen).toFixed(4);
    mostrarResultado("resultadoMolaridad", `Molaridad (M) = ${res} mol/L`);
    mostrarPasos("pasosMolaridad", [
      { texto: "Identificamos los datos del problema:", formula: `n = ${moles} mol | V = ${volumen} L` },
      { texto: "La fórmula de la molaridad relaciona moles de soluto con el volumen de solución:", formula: "M = n / V" },
      { texto: "Sustituimos los valores conocidos:", formula: `M = ${moles} mol / ${volumen} L` },
      { texto: "Realizamos la división:", formula: `M = ${res} mol/L`, esResultado: `Molaridad = ${res} mol/L` }
    ]);
  } else if (tipo === "moles") {
    if (!validarPositivo(molaridad,"Molaridad")) return;
    if (!validarPositivo(volumen,"Volumen")) return;
    let res = (molaridad * volumen).toFixed(4);
    mostrarResultado("resultadoMolaridad", `Moles (n) = ${res} mol`);
    mostrarPasos("pasosMolaridad", [
      { texto: "Datos conocidos:", formula: `M = ${molaridad} mol/L | V = ${volumen} L` },
      { texto: "Partimos de la fórmula de molaridad y despejamos n:", formula: "M = n / V  →  n = M × V" },
      { texto: "Sustituimos:", formula: `n = ${molaridad} mol/L × ${volumen} L` },
      { texto: "Calculamos:", formula: `n = ${res} mol`, esResultado: `Moles = ${res} mol` }
    ]);
  } else {
    if (!validarPositivo(moles,"Moles")) return;
    if (!validarPositivo(molaridad,"Molaridad")) return;
    let res = (moles / molaridad).toFixed(4);
    mostrarResultado("resultadoMolaridad", `Volumen (V) = ${res} L`);
    mostrarPasos("pasosMolaridad", [
      { texto: "Datos conocidos:", formula: `n = ${moles} mol | M = ${molaridad} mol/L` },
      { texto: "Despejamos el volumen de la ecuación de molaridad:", formula: "M = n / V  →  V = n / M" },
      { texto: "Sustituimos:", formula: `V = ${moles} mol / ${molaridad} mol/L` },
      { texto: "Calculamos:", formula: `V = ${res} L`, esResultado: `Volumen = ${res} L` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   MOLALIDAD
══════════════════════════════════════════ */
function actualizarInputsMolalidad() {
  mostrarTodosMenos(
    ["molal_moles","molal_kg","molal_molalidad"],
    "molal_" + document.getElementById("tipoMolalidad").value
  );
  ocultarPasos("pasosMolalidad");
}

function calcularMolalidad() {
  let tipo      = document.getElementById("tipoMolalidad").value;
  let moles     = Number(document.getElementById("molesMolal").value);
  let kg        = Number(document.getElementById("kgSolvente").value);
  let molalidad = Number(document.getElementById("molalidadVal").value);

  if (tipo === "molalidad") {
    if (!validarPositivo(moles,"Moles")) return;
    if (!validarPositivo(kg,"Masa solvente")) return;
    let res = (moles / kg).toFixed(4);
    mostrarResultado("resultadoMolalidad", `Molalidad (m) = ${res} mol/kg`);
    mostrarPasos("pasosMolalidad", [
      { texto: "Identificamos los datos:", formula: `n = ${moles} mol | masa solvente = ${kg} kg` },
      { texto: "La molalidad mide moles de soluto por kilogramo de solvente (no de solución):", formula: "m = n (mol) / kg (solvente)" },
      { texto: "Sustituimos los valores:", formula: `m = ${moles} mol / ${kg} kg` },
      { texto: "Obtenemos:", formula: `m = ${res} mol/kg`, esResultado: `Molalidad = ${res} mol/kg` }
    ]);
  } else if (tipo === "moles") {
    if (!validarPositivo(molalidad,"Molalidad")) return;
    if (!validarPositivo(kg,"Masa solvente")) return;
    let res = (molalidad * kg).toFixed(4);
    mostrarResultado("resultadoMolalidad", `Moles (n) = ${res} mol`);
    mostrarPasos("pasosMolalidad", [
      { texto: "Datos conocidos:", formula: `m = ${molalidad} mol/kg | kg solvente = ${kg} kg` },
      { texto: "Despejamos n de la fórmula de molalidad:", formula: "m = n / kg  →  n = m × kg" },
      { texto: "Sustituimos:", formula: `n = ${molalidad} mol/kg × ${kg} kg` },
      { texto: "Calculamos:", formula: `n = ${res} mol`, esResultado: `Moles = ${res} mol` }
    ]);
  } else {
    if (!validarPositivo(moles,"Moles")) return;
    if (!validarPositivo(molalidad,"Molalidad")) return;
    let res = (moles / molalidad).toFixed(4);
    mostrarResultado("resultadoMolalidad", `Masa solvente = ${res} kg`);
    mostrarPasos("pasosMolalidad", [
      { texto: "Datos conocidos:", formula: `n = ${moles} mol | m = ${molalidad} mol/kg` },
      { texto: "Despejamos kg de la fórmula:", formula: "m = n / kg  →  kg = n / m" },
      { texto: "Sustituimos:", formula: `kg = ${moles} mol / ${molalidad} mol/kg` },
      { texto: "Obtenemos:", formula: `kg = ${res} kg`, esResultado: `Masa solvente = ${res} kg` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   FRACCIONES MOLARES
══════════════════════════════════════════ */
function actualizarInputsFraccion() {
  mostrarTodosMenos(
    ["frac_ni","frac_ntotal","frac_fraccion"],
    "frac_" + document.getElementById("tipoFraccion").value
  );
  ocultarPasos("pasosFraccion");
}

function calcularFraccionMolar() {
  let tipo   = document.getElementById("tipoFraccion").value;
  let ni     = Number(document.getElementById("fracNi").value);
  let ntotal = Number(document.getElementById("fracNtotal").value);
  let x      = Number(document.getElementById("fracX").value);

  if (tipo === "fraccion") {
    if (!validarPositivo(ni,"Moles del componente (nᵢ)")) return;
    if (!validarPositivo(ntotal,"Moles totales (nₜ)")) return;
    if (ni > ntotal) { mostrarAlerta("nᵢ no puede ser mayor que nₜ", "#dc2626", "xmark"); return; }
    let res = (ni / ntotal).toFixed(6);
    mostrarResultado("resultadoFraccion", `Fracción molar (X) = ${res} (adimensional)`);
    mostrarPasos("pasosFraccion", [
      { texto: "Datos del sistema:", formula: `nᵢ = ${ni} mol | nₜ = ${ntotal} mol` },
      { texto: "La fracción molar expresa qué proporción del total de moles corresponde al componente i:", formula: "Xᵢ = nᵢ / nₜₒₜₐₗ" },
      { texto: "Sustituimos:", formula: `X = ${ni} / ${ntotal}` },
      { texto: "El resultado es adimensional (entre 0 y 1):", formula: `X = ${res}`, esResultado: `Fracción molar = ${res}` }
    ]);
  } else if (tipo === "ni") {
    if (!validarRango(x,"Fracción molar (X)", 0.000001, 1)) return;
    if (!validarPositivo(ntotal,"Moles totales (nₜ)")) return;
    let res = (x * ntotal).toFixed(4);
    mostrarResultado("resultadoFraccion", `Moles del componente (nᵢ) = ${res} mol`);
    mostrarPasos("pasosFraccion", [
      { texto: "Datos conocidos:", formula: `X = ${x} | nₜ = ${ntotal} mol` },
      { texto: "Despejamos nᵢ:", formula: "Xᵢ = nᵢ / nₜ  →  nᵢ = Xᵢ × nₜ" },
      { texto: "Sustituimos:", formula: `nᵢ = ${x} × ${ntotal} mol` },
      { texto: "Resultado:", formula: `nᵢ = ${res} mol`, esResultado: `Moles del componente = ${res} mol` }
    ]);
  } else {
    if (!validarPositivo(ni,"Moles del componente (nᵢ)")) return;
    if (!validarRango(x,"Fracción molar (X)", 0.000001, 1)) return;
    let res = (ni / x).toFixed(4);
    mostrarResultado("resultadoFraccion", `Moles totales (nₜ) = ${res} mol`);
    mostrarPasos("pasosFraccion", [
      { texto: "Datos conocidos:", formula: `nᵢ = ${ni} mol | X = ${x}` },
      { texto: "Despejamos nₜ:", formula: "Xᵢ = nᵢ / nₜ  →  nₜ = nᵢ / Xᵢ" },
      { texto: "Sustituimos:", formula: `nₜ = ${ni} mol / ${x}` },
      { texto: "Resultado:", formula: `nₜ = ${res} mol`, esResultado: `Moles totales = ${res} mol` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   PRESIÓN PARCIAL
══════════════════════════════════════════ */
function actualizarInputsParcial() {
  let tipo = document.getElementById("tipoParcial").value;
  let mapa = { parcial:"parc_pi", xparcial:"parc_xi", ptotal_parcial:"parc_ptotal" };
  mostrarTodosMenos(["parc_xi","parc_ptotal","parc_pi"], mapa[tipo]);
  ocultarPasos("pasosParcial");
}

function calcularPresionParcial() {
  let tipo   = document.getElementById("tipoParcial").value;
  let xi     = Number(document.getElementById("parcXi").value);
  let ptotal = Number(document.getElementById("parcPtotal").value);
  let pi     = Number(document.getElementById("parcPi").value);

  if (tipo === "parcial") {
    if (!validarRango(xi,"Fracción molar (Xᵢ)", 0.000001, 1)) return;
    if (!validarPositivo(ptotal,"Presión total (Pₜ)")) return;
    let res = (xi * ptotal).toFixed(4);
    mostrarResultado("resultadoParcial", `Presión parcial (Pᵢ) = ${res} atm`);
    mostrarPasos("pasosParcial", [
      { texto: "Datos del sistema:", formula: `Xᵢ = ${xi} | Pₜ = ${ptotal} atm` },
      { texto: "La ley de Dalton establece que cada gas en mezcla ejerce una presión proporcional a su fracción molar:", formula: "Pᵢ = Xᵢ × Pₜₒₜₐₗ" },
      { texto: "Sustituimos los valores:", formula: `Pᵢ = ${xi} × ${ptotal} atm` },
      { texto: "Calculamos la presión parcial:", formula: `Pᵢ = ${res} atm`, esResultado: `Presión parcial = ${res} atm` }
    ]);
  } else if (tipo === "xparcial") {
    if (!validarPositivo(pi,"Presión parcial (Pᵢ)")) return;
    if (!validarPositivo(ptotal,"Presión total (Pₜ)")) return;
    if (pi > ptotal) { mostrarAlerta("Pᵢ no puede ser mayor que Pₜ", "#dc2626", "xmark"); return; }
    let res = (pi / ptotal).toFixed(6);
    mostrarResultado("resultadoParcial", `Fracción molar (Xᵢ) = ${res} (adimensional)`);
    mostrarPasos("pasosParcial", [
      { texto: "Datos conocidos:", formula: `Pᵢ = ${pi} atm | Pₜ = ${ptotal} atm` },
      { texto: "Despejamos la fracción molar:", formula: "Pᵢ = Xᵢ × Pₜ  →  Xᵢ = Pᵢ / Pₜ" },
      { texto: "Sustituimos:", formula: `Xᵢ = ${pi} atm / ${ptotal} atm` },
      { texto: "Resultado (adimensional):", formula: `Xᵢ = ${res}`, esResultado: `Fracción molar = ${res}` }
    ]);
  } else {
    if (!validarPositivo(pi,"Presión parcial (Pᵢ)")) return;
    if (!validarRango(xi,"Fracción molar (Xᵢ)", 0.000001, 1)) return;
    let res = (pi / xi).toFixed(4);
    mostrarResultado("resultadoParcial", `Presión total (Pₜ) = ${res} atm`);
    mostrarPasos("pasosParcial", [
      { texto: "Datos conocidos:", formula: `Pᵢ = ${pi} atm | Xᵢ = ${xi}` },
      { texto: "Despejamos la presión total:", formula: "Pᵢ = Xᵢ × Pₜ  →  Pₜ = Pᵢ / Xᵢ" },
      { texto: "Sustituimos:", formula: `Pₜ = ${pi} atm / ${xi}` },
      { texto: "Resultado:", formula: `Pₜ = ${res} atm`, esResultado: `Presión total = ${res} atm` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   PRESIÓN TOTAL (LEY DE DALTON)
══════════════════════════════════════════ */
function calcularPresionTotal() {
  let raw = document.getElementById("presionesLista").value.trim();
  if (!raw) { mostrarAlerta("Ingrese al menos una presión parcial", "#f97316", "triangle-exclamation"); return; }

  let valores = raw.split(/[\s,;]+/).map(v => Number(v)).filter(v => !isNaN(v) && v !== 0);

  if (valores.length === 0) { mostrarAlerta("No se encontraron valores válidos", "#dc2626", "xmark"); return; }
  if (valores.some(v => v < 0)) { mostrarAlerta("Las presiones no pueden ser negativas", "#dc2626", "xmark"); return; }

  let total = valores.reduce((a, b) => a + b, 0);
  let detalle = valores.map((v, i) => `P${i+1} = ${v} atm`).join(" | ");
  mostrarResultado("resultadoDalton",
    `Pₜₒₜₐₗ = ${total.toFixed(4)} atm &nbsp;|&nbsp; <span style="font-size:0.75rem;opacity:0.75">${detalle}</span>`
  );

  let sumaStr = valores.map((v, i) => `P${i+1}(${v})`).join(" + ");
  mostrarPasos("pasosDalton", [
    { texto: `Se identificaron ${valores.length} presiones parciales:`, formula: valores.map((v,i) => `P${i+1} = ${v} atm`).join("  |  ") },
    { texto: "La Ley de Dalton establece que la presión total es la suma de todas las presiones parciales:", formula: "Pₜ = P₁ + P₂ + P₃ + ... + Pₙ" },
    { texto: "Sumamos todas las presiones:", formula: sumaStr + ` = ${total.toFixed(4)} atm` },
    { texto: "Resultado final:", formula: `Pₜₒₜₐₗ = ${total.toFixed(4)} atm`, esResultado: `Presión total = ${total.toFixed(4)} atm` }
  ]);
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   GAS IDEAL
══════════════════════════════════════════ */
function actualizarInputsGas() {
  mostrarTodosMenos(
    ["grupoP","grupoV","grupoN","grupoT"],
    { presion:"grupoP", volumen:"grupoV", moles:"grupoN", temperatura:"grupoT" }
    [document.getElementById("tipoGas").value]
  );
  ocultarPasos("pasosGas");
}

function calcularGasIdeal() {
  let tipo = document.getElementById("tipoGas").value;
  let p = Number(document.getElementById("pGas").value);
  let v = Number(document.getElementById("vGas").value);
  let n = Number(document.getElementById("nGas").value);
  let t = Number(document.getElementById("tGas").value);
  const R = 0.082;

  if (tipo === "presion") {
    if (!validarPositivo(v,"Volumen")) return;
    if (!validarPositivo(n,"Moles")) return;
    if (!validarPositivo(t,"Temperatura")) return;
    let res = ((n*R*t)/v).toFixed(4);
    mostrarResultado("resultadoGas", `Presión (P) = ${res} atm`);
    mostrarPasos("pasosGas", [
      { texto: "Datos conocidos:", formula: `V = ${v} L | n = ${n} mol | T = ${t} K | R = 0.082 atm·L/mol·K` },
      { texto: "Ecuación del gas ideal, despejamos P:", formula: "PV = nRT  →  P = nRT / V" },
      { texto: "Sustituimos:", formula: `P = (${n} mol × 0.082 atm·L/mol·K × ${t} K) / ${v} L` },
      { texto: "Calculamos numerador:", formula: `nRT = ${(n*R*t).toFixed(4)} atm·L` },
      { texto: "Dividimos entre V:", formula: `P = ${(n*R*t).toFixed(4)} / ${v} = ${res} atm`, esResultado: `P = ${res} atm` }
    ]);
  } else if (tipo === "volumen") {
    if (!validarPositivo(p,"Presión")) return;
    if (!validarPositivo(n,"Moles")) return;
    if (!validarPositivo(t,"Temperatura")) return;
    let res = ((n*R*t)/p).toFixed(4);
    mostrarResultado("resultadoGas", `Volumen (V) = ${res} L`);
    mostrarPasos("pasosGas", [
      { texto: "Datos conocidos:", formula: `P = ${p} atm | n = ${n} mol | T = ${t} K | R = 0.082 atm·L/mol·K` },
      { texto: "Despejamos V:", formula: "PV = nRT  →  V = nRT / P" },
      { texto: "Sustituimos:", formula: `V = (${n} × 0.082 × ${t}) / ${p}` },
      { texto: "Calculamos nRT:", formula: `nRT = ${(n*R*t).toFixed(4)} atm·L` },
      { texto: "Resultado:", formula: `V = ${(n*R*t).toFixed(4)} / ${p} = ${res} L`, esResultado: `V = ${res} L` }
    ]);
  } else if (tipo === "moles") {
    if (!validarPositivo(p,"Presión")) return;
    if (!validarPositivo(v,"Volumen")) return;
    if (!validarPositivo(t,"Temperatura")) return;
    let res = ((p*v)/(R*t)).toFixed(4);
    mostrarResultado("resultadoGas", `Moles (n) = ${res} mol`);
    mostrarPasos("pasosGas", [
      { texto: "Datos conocidos:", formula: `P = ${p} atm | V = ${v} L | T = ${t} K | R = 0.082` },
      { texto: "Despejamos n:", formula: "PV = nRT  →  n = PV / RT" },
      { texto: "Calculamos PV:", formula: `PV = ${p} × ${v} = ${(p*v).toFixed(4)} atm·L` },
      { texto: "Calculamos RT:", formula: `RT = 0.082 × ${t} = ${(R*t).toFixed(4)} atm·L/mol` },
      { texto: "Dividimos:", formula: `n = ${(p*v).toFixed(4)} / ${(R*t).toFixed(4)} = ${res} mol`, esResultado: `n = ${res} mol` }
    ]);
  } else {
    if (!validarPositivo(p,"Presión")) return;
    if (!validarPositivo(v,"Volumen")) return;
    if (!validarPositivo(n,"Moles")) return;
    let res = ((p*v)/(n*R)).toFixed(4);
    mostrarResultado("resultadoGas", `Temperatura (T) = ${res} K`);
    mostrarPasos("pasosGas", [
      { texto: "Datos conocidos:", formula: `P = ${p} atm | V = ${v} L | n = ${n} mol | R = 0.082` },
      { texto: "Despejamos T:", formula: "PV = nRT  →  T = PV / nR" },
      { texto: "Calculamos PV:", formula: `PV = ${p} × ${v} = ${(p*v).toFixed(4)} atm·L` },
      { texto: "Calculamos nR:", formula: `nR = ${n} × 0.082 = ${(n*R).toFixed(4)}` },
      { texto: "Resultado:", formula: `T = ${(p*v).toFixed(4)} / ${(n*R).toFixed(4)} = ${res} K`, esResultado: `T = ${res} K` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   BOYLE
══════════════════════════════════════════ */
function actualizarInputsBoyle() {
  mostrarTodosMenos(
    ["boyle_p1","boyle_v1","boyle_p2","boyle_v2"],
    "boyle_" + document.getElementById("tipoBoyle").value
  );
  ocultarPasos("pasosBoyle");
}

function calcularBoyle() {
  let tipo = document.getElementById("tipoBoyle").value;
  let p1 = Number(document.getElementById("p1").value);
  let v1 = Number(document.getElementById("v1").value);
  let p2 = Number(document.getElementById("p2").value);
  let v2 = Number(document.getElementById("v2").value);

  if (tipo === "p1") {
    if (!validarPositivo(v1,"V₁")) return;
    if (!validarPositivo(p2,"P₂")) return;
    if (!validarPositivo(v2,"V₂")) return;
    let res = ((p2*v2)/v1).toFixed(4);
    mostrarResultado("resultadoBoyle", `P₁ = ${res} atm`);
    mostrarPasos("pasosBoyle", [
      { texto: "Datos:", formula: `V₁ = ${v1} L | P₂ = ${p2} atm | V₂ = ${v2} L` },
      { texto: "Ley de Boyle (T constante). Despejamos P₁:", formula: "P₁V₁ = P₂V₂  →  P₁ = P₂V₂ / V₁" },
      { texto: "Calculamos P₂V₂:", formula: `P₂V₂ = ${p2} × ${v2} = ${(p2*v2).toFixed(4)}` },
      { texto: "Resultado:", formula: `P₁ = ${(p2*v2).toFixed(4)} / ${v1} = ${res} atm`, esResultado: `P₁ = ${res} atm` }
    ]);
  } else if (tipo === "v1") {
    if (!validarPositivo(p1,"P₁")) return;
    if (!validarPositivo(p2,"P₂")) return;
    if (!validarPositivo(v2,"V₂")) return;
    let res = ((p2*v2)/p1).toFixed(4);
    mostrarResultado("resultadoBoyle", `V₁ = ${res} L`);
    mostrarPasos("pasosBoyle", [
      { texto: "Datos:", formula: `P₁ = ${p1} atm | P₂ = ${p2} atm | V₂ = ${v2} L` },
      { texto: "Despejamos V₁:", formula: "P₁V₁ = P₂V₂  →  V₁ = P₂V₂ / P₁" },
      { texto: "Calculamos P₂V₂:", formula: `P₂V₂ = ${p2} × ${v2} = ${(p2*v2).toFixed(4)}` },
      { texto: "Resultado:", formula: `V₁ = ${(p2*v2).toFixed(4)} / ${p1} = ${res} L`, esResultado: `V₁ = ${res} L` }
    ]);
  } else if (tipo === "p2") {
    if (!validarPositivo(p1,"P₁")) return;
    if (!validarPositivo(v1,"V₁")) return;
    if (!validarPositivo(v2,"V₂")) return;
    let res = ((p1*v1)/v2).toFixed(4);
    mostrarResultado("resultadoBoyle", `P₂ = ${res} atm`);
    mostrarPasos("pasosBoyle", [
      { texto: "Datos:", formula: `P₁ = ${p1} atm | V₁ = ${v1} L | V₂ = ${v2} L` },
      { texto: "Despejamos P₂:", formula: "P₁V₁ = P₂V₂  →  P₂ = P₁V₁ / V₂" },
      { texto: "Calculamos P₁V₁:", formula: `P₁V₁ = ${p1} × ${v1} = ${(p1*v1).toFixed(4)}` },
      { texto: "Resultado:", formula: `P₂ = ${(p1*v1).toFixed(4)} / ${v2} = ${res} atm`, esResultado: `P₂ = ${res} atm` }
    ]);
  } else {
    if (!validarPositivo(p1,"P₁")) return;
    if (!validarPositivo(v1,"V₁")) return;
    if (!validarPositivo(p2,"P₂")) return;
    let res = ((p1*v1)/p2).toFixed(4);
    mostrarResultado("resultadoBoyle", `V₂ = ${res} L`);
    mostrarPasos("pasosBoyle", [
      { texto: "Datos:", formula: `P₁ = ${p1} atm | V₁ = ${v1} L | P₂ = ${p2} atm` },
      { texto: "Despejamos V₂:", formula: "P₁V₁ = P₂V₂  →  V₂ = P₁V₁ / P₂" },
      { texto: "Calculamos P₁V₁:", formula: `P₁V₁ = ${p1} × ${v1} = ${(p1*v1).toFixed(4)}` },
      { texto: "Resultado:", formula: `V₂ = ${(p1*v1).toFixed(4)} / ${p2} = ${res} L`, esResultado: `V₂ = ${res} L` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   CHARLES
══════════════════════════════════════════ */
function actualizarInputsCharles() {
  mostrarTodosMenos(
    ["charles_v1","charles_t1","charles_v2","charles_t2"],
    "charles_" + document.getElementById("tipoCharles").value
  );
  ocultarPasos("pasosCharles");
}

function calcularCharles() {
  let tipo = document.getElementById("tipoCharles").value;
  let v1 = Number(document.getElementById("charlesV1").value);
  let t1 = Number(document.getElementById("charlesT1").value);
  let v2 = Number(document.getElementById("charlesV2").value);
  let t2 = Number(document.getElementById("charlesT2").value);

  if (tipo === "v1") {
    if (!validarPositivo(t1,"T₁")) return;
    if (!validarPositivo(v2,"V₂")) return;
    if (!validarPositivo(t2,"T₂")) return;
    let res = ((v2*t1)/t2).toFixed(4);
    mostrarResultado("resultadoCharles", `V₁ = ${res} L`);
    mostrarPasos("pasosCharles", [
      { texto: "Datos:", formula: `T₁ = ${t1} K | V₂ = ${v2} L | T₂ = ${t2} K` },
      { texto: "Ley de Charles (P constante). Despejamos V₁:", formula: "V₁/T₁ = V₂/T₂  →  V₁ = V₂ × T₁ / T₂" },
      { texto: "Sustituimos:", formula: `V₁ = ${v2} × ${t1} / ${t2}` },
      { texto: "Resultado:", formula: `V₁ = ${res} L`, esResultado: `V₁ = ${res} L` }
    ]);
  } else if (tipo === "t1") {
    if (!validarPositivo(v1,"V₁")) return;
    if (!validarPositivo(v2,"V₂")) return;
    if (!validarPositivo(t2,"T₂")) return;
    let res = ((v1*t2)/v2).toFixed(4);
    mostrarResultado("resultadoCharles", `T₁ = ${res} K`);
    mostrarPasos("pasosCharles", [
      { texto: "Datos:", formula: `V₁ = ${v1} L | V₂ = ${v2} L | T₂ = ${t2} K` },
      { texto: "Despejamos T₁:", formula: "V₁/T₁ = V₂/T₂  →  T₁ = V₁ × T₂ / V₂" },
      { texto: "Sustituimos:", formula: `T₁ = ${v1} × ${t2} / ${v2}` },
      { texto: "Resultado:", formula: `T₁ = ${res} K`, esResultado: `T₁ = ${res} K` }
    ]);
  } else if (tipo === "v2") {
    if (!validarPositivo(v1,"V₁")) return;
    if (!validarPositivo(t1,"T₁")) return;
    if (!validarPositivo(t2,"T₂")) return;
    let res = ((v1*t2)/t1).toFixed(4);
    mostrarResultado("resultadoCharles", `V₂ = ${res} L`);
    mostrarPasos("pasosCharles", [
      { texto: "Datos:", formula: `V₁ = ${v1} L | T₁ = ${t1} K | T₂ = ${t2} K` },
      { texto: "Despejamos V₂:", formula: "V₁/T₁ = V₂/T₂  →  V₂ = V₁ × T₂ / T₁" },
      { texto: "Sustituimos:", formula: `V₂ = ${v1} × ${t2} / ${t1}` },
      { texto: "Resultado:", formula: `V₂ = ${res} L`, esResultado: `V₂ = ${res} L` }
    ]);
  } else {
    if (!validarPositivo(v1,"V₁")) return;
    if (!validarPositivo(t1,"T₁")) return;
    if (!validarPositivo(v2,"V₂")) return;
    let res = ((v2*t1)/v1).toFixed(4);
    mostrarResultado("resultadoCharles", `T₂ = ${res} K`);
    mostrarPasos("pasosCharles", [
      { texto: "Datos:", formula: `V₁ = ${v1} L | T₁ = ${t1} K | V₂ = ${v2} L` },
      { texto: "Despejamos T₂:", formula: "V₁/T₁ = V₂/T₂  →  T₂ = V₂ × T₁ / V₁" },
      { texto: "Sustituimos:", formula: `T₂ = ${v2} × ${t1} / ${v1}` },
      { texto: "Resultado:", formula: `T₂ = ${res} K`, esResultado: `T₂ = ${res} K` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   GAY-LUSSAC
══════════════════════════════════════════ */
function actualizarInputsGay() {
  mostrarTodosMenos(
    ["gay_p1","gay_t1","gay_p2","gay_t2"],
    "gay_" + document.getElementById("tipoGay").value
  );
  ocultarPasos("pasosGay");
}

function calcularGayLussac() {
  let tipo = document.getElementById("tipoGay").value;
  let p1 = Number(document.getElementById("gayP1").value);
  let t1 = Number(document.getElementById("gayT1").value);
  let p2 = Number(document.getElementById("gayP2").value);
  let t2 = Number(document.getElementById("gayT2").value);

  if (tipo === "p1") {
    if (!validarPositivo(t1,"T₁")) return;
    if (!validarPositivo(p2,"P₂")) return;
    if (!validarPositivo(t2,"T₂")) return;
    let res = ((p2*t1)/t2).toFixed(4);
    mostrarResultado("resultadoGay", `P₁ = ${res} atm`);
    mostrarPasos("pasosGay", [
      { texto: "Datos:", formula: `T₁ = ${t1} K | P₂ = ${p2} atm | T₂ = ${t2} K` },
      { texto: "Ley de Gay-Lussac (V constante). Despejamos P₁:", formula: "P₁/T₁ = P₂/T₂  →  P₁ = P₂ × T₁ / T₂" },
      { texto: "Sustituimos:", formula: `P₁ = ${p2} × ${t1} / ${t2}` },
      { texto: "Resultado:", formula: `P₁ = ${res} atm`, esResultado: `P₁ = ${res} atm` }
    ]);
  } else if (tipo === "t1") {
    if (!validarPositivo(p1,"P₁")) return;
    if (!validarPositivo(p2,"P₂")) return;
    if (!validarPositivo(t2,"T₂")) return;
    let res = ((p1*t2)/p2).toFixed(4);
    mostrarResultado("resultadoGay", `T₁ = ${res} K`);
    mostrarPasos("pasosGay", [
      { texto: "Datos:", formula: `P₁ = ${p1} atm | P₂ = ${p2} atm | T₂ = ${t2} K` },
      { texto: "Despejamos T₁:", formula: "P₁/T₁ = P₂/T₂  →  T₁ = P₁ × T₂ / P₂" },
      { texto: "Sustituimos:", formula: `T₁ = ${p1} × ${t2} / ${p2}` },
      { texto: "Resultado:", formula: `T₁ = ${res} K`, esResultado: `T₁ = ${res} K` }
    ]);
  } else if (tipo === "p2") {
    if (!validarPositivo(p1,"P₁")) return;
    if (!validarPositivo(t1,"T₁")) return;
    if (!validarPositivo(t2,"T₂")) return;
    let res = ((p1*t2)/t1).toFixed(4);
    mostrarResultado("resultadoGay", `P₂ = ${res} atm`);
    mostrarPasos("pasosGay", [
      { texto: "Datos:", formula: `P₁ = ${p1} atm | T₁ = ${t1} K | T₂ = ${t2} K` },
      { texto: "Despejamos P₂:", formula: "P₁/T₁ = P₂/T₂  →  P₂ = P₁ × T₂ / T₁" },
      { texto: "Sustituimos:", formula: `P₂ = ${p1} × ${t2} / ${t1}` },
      { texto: "Resultado:", formula: `P₂ = ${res} atm`, esResultado: `P₂ = ${res} atm` }
    ]);
  } else {
    if (!validarPositivo(p1,"P₁")) return;
    if (!validarPositivo(t1,"T₁")) return;
    if (!validarPositivo(p2,"P₂")) return;
    let res = ((p2*t1)/p1).toFixed(4);
    mostrarResultado("resultadoGay", `T₂ = ${res} K`);
    mostrarPasos("pasosGay", [
      { texto: "Datos:", formula: `P₁ = ${p1} atm | T₁ = ${t1} K | P₂ = ${p2} atm` },
      { texto: "Despejamos T₂:", formula: "P₁/T₁ = P₂/T₂  →  T₂ = P₂ × T₁ / P₁" },
      { texto: "Sustituimos:", formula: `T₂ = ${p2} × ${t1} / ${p1}` },
      { texto: "Resultado:", formula: `T₂ = ${res} K`, esResultado: `T₂ = ${res} K` }
    ]);
  }
  mostrarAlerta("Cálculo correcto ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   CONVERSOR — TABS
══════════════════════════════════════════ */
function cambiarTabConversor(panel, btn) {
  ["temperatura","volumen","masa","presion"].forEach(p => {
    document.getElementById("conv-" + p).classList.add("oculto");
  });
  document.querySelectorAll(".conv-tab").forEach(t => t.classList.remove("activo-tab"));
  document.getElementById("conv-" + panel).classList.remove("oculto");
  btn.classList.add("activo-tab");

  ["resultadoTemp","resultadoVol","resultadoMasa","resultadoPresion"].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.className = "resultado"; el.innerHTML = ""; }
  });
  ["pasosTemp","pasosVol","pasosMasa","pasosPresion"].forEach(id => ocultarPasos(id));
}

/* ══════════════════════════════════════════
   TEMPERATURA
══════════════════════════════════════════ */
function convertirTemperatura() {
  let tipo = document.getElementById("tipoTemp").value;
  let raw  = document.getElementById("valorTemp").value;

  if (raw === "") { mostrarAlerta("Ingrese un valor", "#f97316", "triangle-exclamation"); return; }

  let valor = Number(raw);

  if ((tipo === "kc" || tipo === "kf") && valor < 0) {
    mostrarAlerta("La temperatura en Kelvin no puede ser negativa", "#dc2626", "xmark"); return;
  }
  if (tipo === "fc" && valor < -459.67) {
    mostrarAlerta("Temperatura por debajo del cero absoluto en °F", "#dc2626", "xmark"); return;
  }
  if (tipo === "ck" && valor < -273.15) {
    mostrarAlerta("Temperatura por debajo del cero absoluto en °C", "#dc2626", "xmark"); return;
  }

  const unidades = { ck:"K", kc:"°C", cf:"°F", fc:"°C", kf:"°F", fk:"K" };
  const ops = {
    ck: v => (v + 273.15).toFixed(2),
    kc: v => (v - 273.15).toFixed(2),
    cf: v => (v*9/5 + 32).toFixed(2),
    fc: v => ((v-32)*5/9).toFixed(2),
    kf: v => ((v-273.15)*9/5+32).toFixed(2),
    fk: v => ((v-32)*5/9+273.15).toFixed(2),
  };

  const formulas = {
    ck: { pasos:[
      { texto:"Fórmula de conversión:", formula:"K = °C + 273.15" },
      { texto:`Sustituimos el valor ${valor}°C:`, formula:`K = ${valor} + 273.15` },
      { texto:"Resultado:", formula:`T = ${ops.ck(valor)} K`, esResultado:`${ops.ck(valor)} K` }
    ]},
    kc: { pasos:[
      { texto:"Fórmula de conversión:", formula:"°C = K − 273.15" },
      { texto:`Sustituimos ${valor} K:`, formula:`°C = ${valor} − 273.15` },
      { texto:"Resultado:", formula:`T = ${ops.kc(valor)} °C`, esResultado:`${ops.kc(valor)} °C` }
    ]},
    cf: { pasos:[
      { texto:"Fórmula de conversión:", formula:"°F = (°C × 9/5) + 32" },
      { texto:`Sustituimos ${valor}°C:`, formula:`°F = (${valor} × 9/5) + 32 = ${(valor*9/5).toFixed(2)} + 32` },
      { texto:"Resultado:", formula:`T = ${ops.cf(valor)} °F`, esResultado:`${ops.cf(valor)} °F` }
    ]},
    fc: { pasos:[
      { texto:"Fórmula de conversión:", formula:"°C = (°F − 32) × 5/9" },
      { texto:`Sustituimos ${valor}°F:`, formula:`°C = (${valor} − 32) × 5/9 = ${(valor-32).toFixed(2)} × 5/9` },
      { texto:"Resultado:", formula:`T = ${ops.fc(valor)} °C`, esResultado:`${ops.fc(valor)} °C` }
    ]},
    kf: { pasos:[
      { texto:"Primero convertimos K a °C:", formula:`°C = ${valor} − 273.15 = ${(valor-273.15).toFixed(2)} °C` },
      { texto:"Luego °C a °F:", formula:"°F = (°C × 9/5) + 32" },
      { texto:`Aplicamos:`, formula:`°F = (${(valor-273.15).toFixed(2)} × 9/5) + 32` },
      { texto:"Resultado:", formula:`T = ${ops.kf(valor)} °F`, esResultado:`${ops.kf(valor)} °F` }
    ]},
    fk: { pasos:[
      { texto:"Primero convertimos °F a °C:", formula:`°C = (${valor} − 32) × 5/9 = ${((valor-32)*5/9).toFixed(2)} °C` },
      { texto:"Luego °C a K:", formula:"K = °C + 273.15" },
      { texto:`Aplicamos:`, formula:`K = ${((valor-32)*5/9).toFixed(2)} + 273.15` },
      { texto:"Resultado:", formula:`T = ${ops.fk(valor)} K`, esResultado:`${ops.fk(valor)} K` }
    ]},
  };

  mostrarResultado("resultadoTemp", `Resultado = ${ops[tipo](valor)} ${unidades[tipo]}`);
  mostrarPasos("pasosTemp", formulas[tipo].pasos);
  mostrarAlerta("Conversión correcta ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   CONVERSOR DE VOLUMEN
══════════════════════════════════════════ */
const VOL_A_LITROS = {
  L:    1,
  mL:   0.001,
  m3:   1000,
  cm3:  0.001,
  gal:  3.785411784,
  floz: 0.0295735296,
};

const VOL_NOMBRES = {
  L:"litro (L)", mL:"mililitro (mL)", m3:"metro cúbico (m³)",
  cm3:"centímetro cúbico (cm³)", gal:"galón (gal)", floz:"onza fluida (fl oz)"
};

function convertirVolumen() {
  let tipo = document.getElementById("tipoVol").value;
  let raw  = document.getElementById("valorVol").value;
  if (raw === "") { mostrarAlerta("Ingrese un valor", "#f97316", "triangle-exclamation"); return; }
  let valor = Number(raw);
  if (isNaN(valor) || valor < 0) { mostrarAlerta("Ingrese un valor numérico positivo", "#dc2626", "xmark"); return; }
  if (valor === 0) { mostrarAlerta("El valor no puede ser cero", "#dc2626", "xmark"); return; }

  const [desde, hasta] = tipo.split("_");
  const factorDesde = VOL_A_LITROS[desde];
  const factorHasta = VOL_A_LITROS[hasta];

  const enLitros = valor * factorDesde;
  const resultado = enLitros / factorHasta;

  const resStr = resultado < 0.001 ? resultado.toExponential(6) : resultado.toFixed(6).replace(/\.?0+$/, "");

  mostrarResultado("resultadoVol",
    `${valor} ${VOL_NOMBRES[desde]} = ${resStr} ${VOL_NOMBRES[hasta]}`
  );
  mostrarPasos("pasosVol", [
    { texto: "Identificamos las unidades de origen y destino:", formula: `De: ${VOL_NOMBRES[desde]}  →  A: ${VOL_NOMBRES[hasta]}` },
    { texto: "Factor de conversión: 1 L equivale a cada unidad.", formula: `1 ${VOL_NOMBRES[desde]} = ${factorDesde} L  |  1 L = ${(1/factorHasta).toFixed(8).replace(/\.?0+$/,"")} ${VOL_NOMBRES[hasta]}` },
    { texto: "Paso 1 — Convertimos el valor a litros:", formula: `${valor} × ${factorDesde} = ${enLitros.toFixed(8).replace(/\.?0+$/,"")} L` },
    { texto: "Paso 2 — Convertimos de litros a la unidad de destino:", formula: `${enLitros.toFixed(8).replace(/\.?0+$/,"")} L ÷ ${factorHasta} = ${resStr} ${VOL_NOMBRES[hasta]}` },
    { texto: "Resultado final:", formula: `${valor} ${VOL_NOMBRES[desde]} = ${resStr} ${VOL_NOMBRES[hasta]}`, esResultado: `${resStr} ${VOL_NOMBRES[hasta]}` }
  ]);
  mostrarAlerta("Conversión correcta ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   CONVERSOR DE MASA
══════════════════════════════════════════ */
const MASA_A_GRAMOS = {
  kg:  1000,
  g:   1,
  mg:  0.001,
  ug:  0.000001,
  t:   1000000,
  lb:  453.59237,
  oz:  28.3495231,
};

const MASA_NOMBRES = {
  kg:"kilogramo (kg)", g:"gramo (g)", mg:"miligramo (mg)",
  ug:"microgramo (μg)", t:"tonelada (t)", lb:"libra (lb)", oz:"onza (oz)"
};

function convertirMasa() {
  let tipo = document.getElementById("tipoMasa").value;
  let raw  = document.getElementById("valorMasa").value;
  if (raw === "") { mostrarAlerta("Ingrese un valor", "#f97316", "triangle-exclamation"); return; }
  let valor = Number(raw);
  if (isNaN(valor) || valor < 0) { mostrarAlerta("Ingrese un valor numérico positivo", "#dc2626", "xmark"); return; }
  if (valor === 0) { mostrarAlerta("El valor no puede ser cero", "#dc2626", "xmark"); return; }

  const [desde, hasta] = tipo.split("_");
  const factorDesde = MASA_A_GRAMOS[desde];
  const factorHasta = MASA_A_GRAMOS[hasta];

  const enGramos = valor * factorDesde;
  const resultado = enGramos / factorHasta;

  const resStr = resultado < 0.001 ? resultado.toExponential(6) : resultado.toFixed(6).replace(/\.?0+$/, "");

  mostrarResultado("resultadoMasa",
    `${valor} ${MASA_NOMBRES[desde]} = ${resStr} ${MASA_NOMBRES[hasta]}`
  );
  mostrarPasos("pasosMasa", [
    { texto: "Identificamos las unidades de origen y destino:", formula: `De: ${MASA_NOMBRES[desde]}  →  A: ${MASA_NOMBRES[hasta]}` },
    { texto: "Factor de conversión (referencia: gramos).", formula: `1 ${MASA_NOMBRES[desde]} = ${factorDesde} g  |  1 g = ${(1/factorHasta).toFixed(8).replace(/\.?0+$/,"")} ${MASA_NOMBRES[hasta]}` },
    { texto: "Paso 1 — Convertimos el valor a gramos:", formula: `${valor} × ${factorDesde} = ${enGramos.toFixed(6).replace(/\.?0+$/,"")} g` },
    { texto: "Paso 2 — Convertimos de gramos a la unidad de destino:", formula: `${enGramos.toFixed(6).replace(/\.?0+$/,"")} g ÷ ${factorHasta} = ${resStr} ${MASA_NOMBRES[hasta]}` },
    { texto: "Resultado final:", formula: `${valor} ${MASA_NOMBRES[desde]} = ${resStr} ${MASA_NOMBRES[hasta]}`, esResultado: `${resStr} ${MASA_NOMBRES[hasta]}` }
  ]);
  mostrarAlerta("Conversión correcta ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   CONVERSOR DE PRESIÓN
══════════════════════════════════════════ */
const PRES_A_PA = {
  atm:  101325,
  Pa:   1,
  kPa:  1000,
  bar:  100000,
  mbar: 100,
  mmHg: 133.322387415,
  psi:  6894.757293168,
};

const PRES_NOMBRES = {
  atm:"atmósfera (atm)", Pa:"pascal (Pa)", kPa:"kilopascal (kPa)",
  bar:"bar", mbar:"milibar (mbar)", mmHg:"mmHg / Torr", psi:"psi"
};

function convertirPresion() {
  let tipo = document.getElementById("tipoPresion").value;
  let raw  = document.getElementById("valorPresion").value;
  if (raw === "") { mostrarAlerta("Ingrese un valor", "#f97316", "triangle-exclamation"); return; }
  let valor = Number(raw);
  if (isNaN(valor) || valor < 0) { mostrarAlerta("Ingrese un valor numérico positivo", "#dc2626", "xmark"); return; }
  if (valor === 0) { mostrarAlerta("El valor no puede ser cero", "#dc2626", "xmark"); return; }

  const [desde, hasta] = tipo.split("_");
  const factorDesde = PRES_A_PA[desde];
  const factorHasta = PRES_A_PA[hasta];

  const enPa = valor * factorDesde;
  const resultado = enPa / factorHasta;

  const resStr = resultado < 0.001 ? resultado.toExponential(6) : resultado.toFixed(6).replace(/\.?0+$/, "");

  mostrarResultado("resultadoPresion",
    `${valor} ${PRES_NOMBRES[desde]} = ${resStr} ${PRES_NOMBRES[hasta]}`
  );
  mostrarPasos("pasosPresion", [
    { texto: "Identificamos las unidades de origen y destino:", formula: `De: ${PRES_NOMBRES[desde]}  →  A: ${PRES_NOMBRES[hasta]}` },
    { texto: "Factor de conversión (referencia: Pascal).", formula: `1 ${PRES_NOMBRES[desde]} = ${factorDesde} Pa  |  1 Pa = ${(1/factorHasta).toFixed(8).replace(/\.?0+$/,"")} ${PRES_NOMBRES[hasta]}` },
    { texto: "Paso 1 — Convertimos el valor a Pascales:", formula: `${valor} × ${factorDesde} = ${enPa.toFixed(4)} Pa` },
    { texto: "Paso 2 — Convertimos de Pascales a la unidad de destino:", formula: `${enPa.toFixed(4)} Pa ÷ ${factorHasta} = ${resStr} ${PRES_NOMBRES[hasta]}` },
    { texto: "Resultado final:", formula: `${valor} ${PRES_NOMBRES[desde]} = ${resStr} ${PRES_NOMBRES[hasta]}`, esResultado: `${resStr} ${PRES_NOMBRES[hasta]}` }
  ]);
  mostrarAlerta("Conversión correcta ✓", "#16a34a", "check");
}

/* ══════════════════════════════════════════
   TABLA PERIÓDICA
══════════════════════════════════════════ */
const TP_CATS = {
  "metal-alcalino":       { label:"Metal alcalino",       color:"#fbbf24", text:"#78350f" },
  "metal-alcalinotérreo": { label:"M. alcalinotérreo",    color:"#fb923c", text:"#7c2d12" },
  "metal-transición":     { label:"M. de transición",     color:"#60a5fa", text:"#1e3a8a" },
  "metal-postransición":  { label:"M. post-transición",   color:"#a3e635", text:"#1a2e05" },
  "metaloide":            { label:"Metaloide",             color:"#34d399", text:"#022c22" },
  "no-metal":             { label:"No metal",              color:"#f472b6", text:"#500724" },
  "halógeno":             { label:"Halógeno",              color:"#c084fc", text:"#2e1065" },
  "gas-noble":            { label:"Gas noble",             color:"#67e8f9", text:"#0c4a6e" },
  "lantánido":            { label:"Lantánido",             color:"#fda4af", text:"#4c0519" },
  "actínido":             { label:"Actínido",              color:"#86efac", text:"#052e16" },
};

const TP_ELEMENTS = [
  {Z:1,  sym:"H",  name:"Hidrógeno",    period:1,group:1,    cat:"no-metal",             mass:1.008,   config:"1s¹",                     estado:"Gas",     desc:"El elemento más abundante del universo."},
  {Z:2,  sym:"He", name:"Helio",        period:1,group:18,   cat:"gas-noble",            mass:4.003,   config:"1s²",                     estado:"Gas",     desc:"Gas noble inerte, segundo más abundante en el universo."},
  {Z:3,  sym:"Li", name:"Litio",        period:2,group:1,    cat:"metal-alcalino",       mass:6.941,   config:"[He] 2s¹",                estado:"Sólido",  desc:"Metal alcalino más ligero, esencial en baterías de ion-litio."},
  {Z:4,  sym:"Be", name:"Berilio",      period:2,group:2,    cat:"metal-alcalinotérreo", mass:9.012,   config:"[He] 2s²",                estado:"Sólido",  desc:"Metal ligero y rígido, tóxico para los humanos."},
  {Z:5,  sym:"B",  name:"Boro",         period:2,group:13,   cat:"metaloide",            mass:10.81,   config:"[He] 2s² 2p¹",            estado:"Sólido",  desc:"Metaloide semiconductor usado en cerámica y vidrio especial."},
  {Z:6,  sym:"C",  name:"Carbono",      period:2,group:14,   cat:"no-metal",             mass:12.011,  config:"[He] 2s² 2p²",            estado:"Sólido",  desc:"Base de la química orgánica y de toda la vida conocida."},
  {Z:7,  sym:"N",  name:"Nitrógeno",    period:2,group:15,   cat:"no-metal",             mass:14.007,  config:"[He] 2s² 2p³",            estado:"Gas",     desc:"Compone el 78% de la atmósfera terrestre."},
  {Z:8,  sym:"O",  name:"Oxígeno",      period:2,group:16,   cat:"no-metal",             mass:15.999,  config:"[He] 2s² 2p⁴",            estado:"Gas",     desc:"Esencial para la respiración celular y la combustión."},
  {Z:9,  sym:"F",  name:"Flúor",        period:2,group:17,   cat:"halógeno",             mass:18.998,  config:"[He] 2s² 2p⁵",            estado:"Gas",     desc:"El elemento más electronegativo de la tabla periódica."},
  {Z:10, sym:"Ne", name:"Neón",         period:2,group:18,   cat:"gas-noble",            mass:20.18,   config:"[He] 2s² 2p⁶",            estado:"Gas",     desc:"Gas noble usado en letreros luminosos de color naranja-rojo."},
  {Z:11, sym:"Na", name:"Sodio",        period:3,group:1,    cat:"metal-alcalino",       mass:22.99,   config:"[Ne] 3s¹",                estado:"Sólido",  desc:"Metal blando muy reactivo con el agua, esencial en biología."},
  {Z:12, sym:"Mg", name:"Magnesio",     period:3,group:2,    cat:"metal-alcalinotérreo", mass:24.305,  config:"[Ne] 3s²",                estado:"Sólido",  desc:"Metal estructural ligero, cofactor enzimático esencial."},
  {Z:13, sym:"Al", name:"Aluminio",     period:3,group:13,   cat:"metal-postransición",  mass:26.982,  config:"[Ne] 3s² 3p¹",            estado:"Sólido",  desc:"Metal más abundante en la corteza terrestre, muy ligero."},
  {Z:14, sym:"Si", name:"Silicio",      period:3,group:14,   cat:"metaloide",            mass:28.085,  config:"[Ne] 3s² 3p²",            estado:"Sólido",  desc:"Semiconductor base de la industria electrónica moderna."},
  {Z:15, sym:"P",  name:"Fósforo",      period:3,group:15,   cat:"no-metal",             mass:30.974,  config:"[Ne] 3s² 3p³",            estado:"Sólido",  desc:"Esencial en el ADN, ARN y el ATP energético celular."},
  {Z:16, sym:"S",  name:"Azufre",       period:3,group:16,   cat:"no-metal",             mass:32.06,   config:"[Ne] 3s² 3p⁴",            estado:"Sólido",  desc:"No metal amarillo, clave en ácido sulfúrico e industria química."},
  {Z:17, sym:"Cl", name:"Cloro",        period:3,group:17,   cat:"halógeno",             mass:35.45,   config:"[Ne] 3s² 3p⁵",            estado:"Gas",     desc:"Halógeno reactivo, ampliamente usado como desinfectante."},
  {Z:18, sym:"Ar", name:"Argón",        period:3,group:18,   cat:"gas-noble",            mass:39.948,  config:"[Ne] 3s² 3p⁶",            estado:"Gas",     desc:"Gas noble más abundante en la atmósfera terrestre (0.93%)."},
  {Z:19, sym:"K",  name:"Potasio",      period:4,group:1,    cat:"metal-alcalino",       mass:39.098,  config:"[Ar] 4s¹",                estado:"Sólido",  desc:"Metal alcalino vital en la función celular y nerviosa."},
  {Z:20, sym:"Ca", name:"Calcio",       period:4,group:2,    cat:"metal-alcalinotérreo", mass:40.078,  config:"[Ar] 4s²",                estado:"Sólido",  desc:"Mineral esencial para huesos, dientes y señalización celular."},
  {Z:21, sym:"Sc", name:"Escandio",     period:4,group:3,    cat:"metal-transición",     mass:44.956,  config:"[Ar] 3d¹ 4s²",            estado:"Sólido",  desc:"Metal de transición ligero, usado en aleaciones aeroespaciales."},
  {Z:22, sym:"Ti", name:"Titanio",      period:4,group:4,    cat:"metal-transición",     mass:47.867,  config:"[Ar] 3d² 4s²",            estado:"Sólido",  desc:"Metal biocompatible, resistente y ligero. Usado en implantes."},
  {Z:23, sym:"V",  name:"Vanadio",      period:4,group:5,    cat:"metal-transición",     mass:50.942,  config:"[Ar] 3d³ 4s²",            estado:"Sólido",  desc:"Metal de transición duro, refuerza el acero."},
  {Z:24, sym:"Cr", name:"Cromo",        period:4,group:6,    cat:"metal-transición",     mass:51.996,  config:"[Ar] 3d⁵ 4s¹",            estado:"Sólido",  desc:"Clave en acero inoxidable y recubrimientos cromados."},
  {Z:25, sym:"Mn", name:"Manganeso",    period:4,group:7,    cat:"metal-transición",     mass:54.938,  config:"[Ar] 3d⁵ 4s²",            estado:"Sólido",  desc:"Esencial en la producción de acero y enzimas antioxidantes."},
  {Z:26, sym:"Fe", name:"Hierro",       period:4,group:8,    cat:"metal-transición",     mass:55.845,  config:"[Ar] 3d⁶ 4s²",            estado:"Sólido",  desc:"Metal más usado en construcción. Esencial en hemoglobina."},
  {Z:27, sym:"Co", name:"Cobalto",      period:4,group:9,    cat:"metal-transición",     mass:58.933,  config:"[Ar] 3d⁷ 4s²",            estado:"Sólido",  desc:"Usado en aleaciones de alta temperatura y pigmentos azules."},
  {Z:28, sym:"Ni", name:"Níquel",       period:4,group:10,   cat:"metal-transición",     mass:58.693,  config:"[Ar] 3d⁸ 4s²",            estado:"Sólido",  desc:"Metal resistente a la corrosión, usado en aceros inoxidables."},
  {Z:29, sym:"Cu", name:"Cobre",        period:4,group:11,   cat:"metal-transición",     mass:63.546,  config:"[Ar] 3d¹⁰ 4s¹",           estado:"Sólido",  desc:"Mejor conductor eléctrico práctico, base de cableado eléctrico."},
  {Z:30, sym:"Zn", name:"Zinc",         period:4,group:12,   cat:"metal-transición",     mass:65.38,   config:"[Ar] 3d¹⁰ 4s²",           estado:"Sólido",  desc:"Usado en galvanización y cofactor enzimático esencial."},
  {Z:31, sym:"Ga", name:"Galio",        period:4,group:13,   cat:"metal-postransición",  mass:69.723,  config:"[Ar] 3d¹⁰ 4s² 4p¹",      estado:"Sólido",  desc:"Metal que funde en la mano (~30°C). Usado en semiconductores."},
  {Z:32, sym:"Ge", name:"Germanio",     period:4,group:14,   cat:"metaloide",            mass:72.63,   config:"[Ar] 3d¹⁰ 4s² 4p²",      estado:"Sólido",  desc:"Semiconductor clave en electrónica y fibra óptica."},
  {Z:33, sym:"As", name:"Arsénico",     period:4,group:15,   cat:"metaloide",            mass:74.922,  config:"[Ar] 3d¹⁰ 4s² 4p³",      estado:"Sólido",  desc:"Metaloide tóxico con aplicaciones en semiconductores III-V."},
  {Z:34, sym:"Se", name:"Selenio",      period:4,group:16,   cat:"no-metal",             mass:78.971,  config:"[Ar] 3d¹⁰ 4s² 4p⁴",      estado:"Sólido",  desc:"Oligoelemento esencial, tóxico en exceso."},
  {Z:35, sym:"Br", name:"Bromo",        period:4,group:17,   cat:"halógeno",             mass:79.904,  config:"[Ar] 3d¹⁰ 4s² 4p⁵",      estado:"Líquido", desc:"Único no metal líquido a temperatura ambiente."},
  {Z:36, sym:"Kr", name:"Kriptón",      period:4,group:18,   cat:"gas-noble",            mass:83.798,  config:"[Ar] 3d¹⁰ 4s² 4p⁶",      estado:"Gas",     desc:"Gas noble usado en lámparas de alta eficiencia."},
  {Z:37, sym:"Rb", name:"Rubidio",      period:5,group:1,    cat:"metal-alcalino",       mass:85.468,  config:"[Kr] 5s¹",                estado:"Sólido",  desc:"Metal alcalino muy reactivo, espontáneamente inflamable en aire."},
  {Z:38, sym:"Sr", name:"Estroncio",    period:5,group:2,    cat:"metal-alcalinotérreo", mass:87.62,   config:"[Kr] 5s²",                estado:"Sólido",  desc:"Produce llama carmesí brillante, usado en fuegos artificiales."},
  {Z:39, sym:"Y",  name:"Itrio",        period:5,group:3,    cat:"metal-transición",     mass:88.906,  config:"[Kr] 4d¹ 5s²",            estado:"Sólido",  desc:"Usado en materiales de alta temperatura y LEDs blancos."},
  {Z:40, sym:"Zr", name:"Zirconio",     period:5,group:4,    cat:"metal-transición",     mass:91.224,  config:"[Kr] 4d² 5s²",            estado:"Sólido",  desc:"Resistente a la corrosión, usado en reactores nucleares."},
  {Z:41, sym:"Nb", name:"Niobio",       period:5,group:5,    cat:"metal-transición",     mass:92.906,  config:"[Kr] 4d⁴ 5s¹",            estado:"Sólido",  desc:"Superconductor a bajas temperaturas, refuerza el acero."},
  {Z:42, sym:"Mo", name:"Molibdeno",    period:5,group:6,    cat:"metal-transición",     mass:95.95,   config:"[Kr] 4d⁵ 5s¹",            estado:"Sólido",  desc:"Endurece el acero. Cofactor enzimático biológico."},
  {Z:43, sym:"Tc", name:"Tecnecio",     period:5,group:7,    cat:"metal-transición",     mass:98,      config:"[Kr] 4d⁵ 5s²",            estado:"Sólido",  desc:"Primer elemento artificial sintetizado. Radioactivo."},
  {Z:44, sym:"Ru", name:"Rutenio",      period:5,group:8,    cat:"metal-transición",     mass:101.07,  config:"[Kr] 4d⁷ 5s¹",            estado:"Sólido",  desc:"Metal del grupo del platino, catalizador químico."},
  {Z:45, sym:"Rh", name:"Rodio",        period:5,group:9,    cat:"metal-transición",     mass:102.906, config:"[Kr] 4d⁸ 5s¹",            estado:"Sólido",  desc:"Catalizador en convertidores catalíticos automotrices."},
  {Z:46, sym:"Pd", name:"Paladio",      period:5,group:10,   cat:"metal-transición",     mass:106.42,  config:"[Kr] 4d¹⁰",               estado:"Sólido",  desc:"Catalizador y material para almacenamiento de hidrógeno."},
  {Z:47, sym:"Ag", name:"Plata",        period:5,group:11,   cat:"metal-transición",     mass:107.868, config:"[Kr] 4d¹⁰ 5s¹",           estado:"Sólido",  desc:"Mayor conductividad eléctrica y térmica de todos los metales."},
  {Z:48, sym:"Cd", name:"Cadmio",       period:5,group:12,   cat:"metal-transición",     mass:112.414, config:"[Kr] 4d¹⁰ 5s²",           estado:"Sólido",  desc:"Metal tóxico usado en baterías Ni-Cd y pigmentos."},
  {Z:49, sym:"In", name:"Indio",        period:5,group:13,   cat:"metal-postransición",  mass:114.818, config:"[Kr] 4d¹⁰ 5s² 5p¹",      estado:"Sólido",  desc:"Clave en pantallas táctiles como ITO."},
  {Z:50, sym:"Sn", name:"Estaño",       period:5,group:14,   cat:"metal-postransición",  mass:118.71,  config:"[Kr] 4d¹⁰ 5s² 5p²",      estado:"Sólido",  desc:"Metal dúctil conocido desde la antigüedad, base del bronce."},
  {Z:51, sym:"Sb", name:"Antimonio",    period:5,group:15,   cat:"metaloide",            mass:121.76,  config:"[Kr] 4d¹⁰ 5s² 5p³",      estado:"Sólido",  desc:"Usado en retardantes de llama y semiconductores."},
  {Z:52, sym:"Te", name:"Teluro",       period:5,group:16,   cat:"metaloide",            mass:127.6,   config:"[Kr] 4d¹⁰ 5s² 5p⁴",      estado:"Sólido",  desc:"Metaloide semiconductor, usado en celdas fotovoltaicas."},
  {Z:53, sym:"I",  name:"Yodo",         period:5,group:17,   cat:"halógeno",             mass:126.904, config:"[Kr] 4d¹⁰ 5s² 5p⁵",      estado:"Sólido",  desc:"Halógeno esencial para la síntesis de hormonas tiroideas."},
  {Z:54, sym:"Xe", name:"Xenón",        period:5,group:18,   cat:"gas-noble",            mass:131.293, config:"[Kr] 4d¹⁰ 5s² 5p⁶",      estado:"Gas",     desc:"Gas noble en lámparas de alta intensidad y anestesia."},
  {Z:55, sym:"Cs", name:"Cesio",        period:6,group:1,    cat:"metal-alcalino",       mass:132.905, config:"[Xe] 6s¹",                estado:"Sólido",  desc:"Define el segundo SI mediante relojes atómicos de cesio."},
  {Z:56, sym:"Ba", name:"Bario",        period:6,group:2,    cat:"metal-alcalinotérreo", mass:137.327, config:"[Xe] 6s²",                estado:"Sólido",  desc:"Usado en sulfato de bario como contraste para rayos X."},
  {Z:72, sym:"Hf", name:"Hafnio",       period:6,group:4,    cat:"metal-transición",     mass:178.49,  config:"[Xe] 4f¹⁴ 5d² 6s²",      estado:"Sólido",  desc:"Usado en barras de control de reactores nucleares."},
  {Z:73, sym:"Ta", name:"Tántalo",      period:6,group:5,    cat:"metal-transición",     mass:180.948, config:"[Xe] 4f¹⁴ 5d³ 6s²",      estado:"Sólido",  desc:"Biocompatible, clave en condensadores electrónicos."},
  {Z:74, sym:"W",  name:"Wolframio",    period:6,group:6,    cat:"metal-transición",     mass:183.84,  config:"[Xe] 4f¹⁴ 5d⁴ 6s²",      estado:"Sólido",  desc:"Mayor punto de fusión de todos los metales (3422°C)."},
  {Z:75, sym:"Re", name:"Renio",        period:6,group:7,    cat:"metal-transición",     mass:186.207, config:"[Xe] 4f¹⁴ 5d⁵ 6s²",      estado:"Sólido",  desc:"Uno de los elementos más raros en la corteza terrestre."},
  {Z:76, sym:"Os", name:"Osmio",        period:6,group:8,    cat:"metal-transición",     mass:190.23,  config:"[Xe] 4f¹⁴ 5d⁶ 6s²",      estado:"Sólido",  desc:"El elemento más denso de la tabla periódica."},
  {Z:77, sym:"Ir", name:"Iridio",       period:6,group:9,    cat:"metal-transición",     mass:192.217, config:"[Xe] 4f¹⁴ 5d⁷ 6s²",      estado:"Sólido",  desc:"Metal más resistente a la corrosión conocido."},
  {Z:78, sym:"Pt", name:"Platino",      period:6,group:10,   cat:"metal-transición",     mass:195.084, config:"[Xe] 4f¹⁴ 5d⁹ 6s¹",      estado:"Sólido",  desc:"Metal precioso, catalizador clave en industria química."},
  {Z:79, sym:"Au", name:"Oro",          period:6,group:11,   cat:"metal-transición",     mass:196.967, config:"[Xe] 4f¹⁴ 5d¹⁰ 6s¹",     estado:"Sólido",  desc:"Metal noble inalterable, símbolo universal de riqueza."},
  {Z:80, sym:"Hg", name:"Mercurio",     period:6,group:12,   cat:"metal-transición",     mass:200.592, config:"[Xe] 4f¹⁴ 5d¹⁰ 6s²",     estado:"Líquido", desc:"Único metal líquido a temperatura ambiente. Muy tóxico."},
  {Z:81, sym:"Tl", name:"Talio",        period:6,group:13,   cat:"metal-postransición",  mass:204.38,  config:"[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹", estado:"Sólido",  desc:"Metal extremadamente tóxico con usos en electrónica."},
  {Z:82, sym:"Pb", name:"Plomo",        period:6,group:14,   cat:"metal-postransición",  mass:207.2,   config:"[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²", estado:"Sólido",  desc:"Metal denso y muy tóxico, usado históricamente en tuberías."},
  {Z:83, sym:"Bi", name:"Bismuto",      period:6,group:15,   cat:"metal-postransición",  mass:208.98,  config:"[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³", estado:"Sólido",  desc:"Metal con óxido de colores iridiscentes, poco tóxico."},
  {Z:84, sym:"Po", name:"Polonio",      period:6,group:16,   cat:"metaloide",            mass:209,     config:"[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴", estado:"Sólido",  desc:"Elemento radiactivo descubierto por Marie Curie en 1898."},
  {Z:85, sym:"At", name:"Astato",       period:6,group:17,   cat:"halógeno",             mass:210,     config:"[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵", estado:"Sólido",  desc:"Halógeno radiactivo, el no metal más escaso en la naturaleza."},
  {Z:86, sym:"Rn", name:"Radón",        period:6,group:18,   cat:"gas-noble",            mass:222,     config:"[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶", estado:"Gas",     desc:"Gas radiactivo, causa natural de cáncer de pulmón en edificios."},
  {Z:87, sym:"Fr", name:"Francio",      period:7,group:1,    cat:"metal-alcalino",       mass:223,     config:"[Rn] 7s¹",                estado:"Sólido",  desc:"Metal alcalino más inestable e inaccesible."},
  {Z:88, sym:"Ra", name:"Radio",        period:7,group:2,    cat:"metal-alcalinotérreo", mass:226,     config:"[Rn] 7s²",                estado:"Sólido",  desc:"Elemento radiactivo aislado por Marie y Pierre Curie en 1898."},
  {Z:104,sym:"Rf", name:"Rutherfordio", period:7,group:4,    cat:"metal-transición",     mass:267,     config:"[Rn] 5f¹⁴ 6d² 7s²",      estado:"Sólido",  desc:"Elemento sintético, nombrado en honor a Ernest Rutherford."},
  {Z:105,sym:"Db", name:"Dubnio",       period:7,group:5,    cat:"metal-transición",     mass:268,     config:"[Rn] 5f¹⁴ 6d³ 7s²",      estado:"Sólido",  desc:"Elemento sintético transuránico de vida media muy corta."},
  {Z:106,sym:"Sg", name:"Seaborgio",    period:7,group:6,    cat:"metal-transición",     mass:271,     config:"[Rn] 5f¹⁴ 6d⁴ 7s²",      estado:"Sólido",  desc:"Nombrado en honor a Glenn Seaborg, químico nuclear."},
  {Z:107,sym:"Bh", name:"Bohrio",       period:7,group:7,    cat:"metal-transición",     mass:272,     config:"[Rn] 5f¹⁴ 6d⁵ 7s²",      estado:"Sólido",  desc:"Nombrado en honor al físico Niels Bohr."},
  {Z:108,sym:"Hs", name:"Hassio",       period:7,group:8,    cat:"metal-transición",     mass:277,     config:"[Rn] 5f¹⁴ 6d⁶ 7s²",      estado:"Sólido",  desc:"Elemento sintético extremadamente radiactivo."},
  {Z:109,sym:"Mt", name:"Meitnerio",    period:7,group:9,    cat:"metal-transición",     mass:276,     config:"[Rn] 5f¹⁴ 6d⁷ 7s²",      estado:"Sólido",  desc:"Nombrado en honor a la física Lise Meitner."},
  {Z:110,sym:"Ds", name:"Darmstadtio",  period:7,group:10,   cat:"metal-transición",     mass:281,     config:"[Rn] 5f¹⁴ 6d⁹ 7s¹",      estado:"Sólido",  desc:"Sintetizado en Darmstadt, Alemania."},
  {Z:111,sym:"Rg", name:"Roentgenio",   period:7,group:11,   cat:"metal-transición",     mass:280,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s¹",     estado:"Sólido",  desc:"Nombrado en honor a Wilhelm Röntgen."},
  {Z:112,sym:"Cn", name:"Copernicio",   period:7,group:12,   cat:"metal-transición",     mass:285,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s²",     estado:"Gas",     desc:"Podría ser gaseoso a temperatura ambiente."},
  {Z:113,sym:"Nh", name:"Nihonio",      period:7,group:13,   cat:"metal-postransición",  mass:284,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹", estado:"Sólido",  desc:"Primer elemento descubierto en Asia (Japón, 2004)."},
  {Z:114,sym:"Fl", name:"Flerovio",     period:7,group:14,   cat:"metal-postransición",  mass:289,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²", estado:"Sólido",  desc:"Elemento superpesado sintético."},
  {Z:115,sym:"Mc", name:"Moscovio",     period:7,group:15,   cat:"metal-postransición",  mass:288,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³", estado:"Sólido",  desc:"Sintetizado en el Instituto de Dubna, Rusia."},
  {Z:116,sym:"Lv", name:"Livermorio",   period:7,group:16,   cat:"metal-postransición",  mass:293,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴", estado:"Sólido",  desc:"Nombrado en honor al Laboratorio Nacional Lawrence Livermore."},
  {Z:117,sym:"Ts", name:"Teneso",       period:7,group:17,   cat:"halógeno",             mass:294,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵", estado:"Sólido",  desc:"Halógeno sintético, descubierto en colaboración ruso-estadounidense."},
  {Z:118,sym:"Og", name:"Oganesón",     period:7,group:18,   cat:"gas-noble",            mass:294,     config:"[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶", estado:"Gas",     desc:"Elemento más pesado confirmado."},
  {Z:57, sym:"La", name:"Lantano",      period:6,group:"LA", cat:"lantánido",            mass:138.905, config:"[Xe] 5d¹ 6s²",            estado:"Sólido",  desc:"Primer lantánido, usado en lentes ópticos especiales."},
  {Z:58, sym:"Ce", name:"Cerio",        period:6,group:"LA", cat:"lantánido",            mass:140.116, config:"[Xe] 4f¹ 5d¹ 6s²",        estado:"Sólido",  desc:"Lantánido más abundante, usado en catalizadores automotrices."},
  {Z:59, sym:"Pr", name:"Praseodimio",  period:6,group:"LA", cat:"lantánido",            mass:140.908, config:"[Xe] 4f³ 6s²",             estado:"Sólido",  desc:"Usado en vidrios de protección para soldadores."},
  {Z:60, sym:"Nd", name:"Neodimio",     period:6,group:"LA", cat:"lantánido",            mass:144.242, config:"[Xe] 4f⁴ 6s²",             estado:"Sólido",  desc:"Imanes de neodimio: los más potentes del mundo."},
  {Z:61, sym:"Pm", name:"Prometio",     period:6,group:"LA", cat:"lantánido",            mass:145,     config:"[Xe] 4f⁵ 6s²",             estado:"Sólido",  desc:"Único lantánido sin isótopos estables."},
  {Z:62, sym:"Sm", name:"Samario",      period:6,group:"LA", cat:"lantánido",            mass:150.36,  config:"[Xe] 4f⁶ 6s²",             estado:"Sólido",  desc:"Usado en imanes de cobalto-samario y tratamiento del cáncer."},
  {Z:63, sym:"Eu", name:"Europio",      period:6,group:"LA", cat:"lantánido",            mass:151.964, config:"[Xe] 4f⁷ 6s²",             estado:"Sólido",  desc:"Fosforescente, incorporado en billetes de euro como seguridad."},
  {Z:64, sym:"Gd", name:"Gadolinio",    period:6,group:"LA", cat:"lantánido",            mass:157.25,  config:"[Xe] 4f⁷ 5d¹ 6s²",         estado:"Sólido",  desc:"Agente de contraste en resonancia magnética (MRI)."},
  {Z:65, sym:"Tb", name:"Terbio",       period:6,group:"LA", cat:"lantánido",            mass:158.925, config:"[Xe] 4f⁹ 6s²",             estado:"Sólido",  desc:"Usado en pantallas de alta definición y sistemas de sonido."},
  {Z:66, sym:"Dy", name:"Disprosio",    period:6,group:"LA", cat:"lantánido",            mass:162.5,   config:"[Xe] 4f¹⁰ 6s²",            estado:"Sólido",  desc:"Imprescindible en imanes de motores eléctricos para vehículos."},
  {Z:67, sym:"Ho", name:"Holmio",       period:6,group:"LA", cat:"lantánido",            mass:164.93,  config:"[Xe] 4f¹¹ 6s²",            estado:"Sólido",  desc:"Posee el mayor momento magnético de todos los elementos."},
  {Z:68, sym:"Er", name:"Erbio",        period:6,group:"LA", cat:"lantánido",            mass:167.259, config:"[Xe] 4f¹² 6s²",            estado:"Sólido",  desc:"Amplificador en fibra óptica y láseres médicos Er:YAG."},
  {Z:69, sym:"Tm", name:"Tulio",        period:6,group:"LA", cat:"lantánido",            mass:168.934, config:"[Xe] 4f¹³ 6s²",            estado:"Sólido",  desc:"Lantánido más escaso y costoso, usado en láseres portátiles."},
  {Z:70, sym:"Yb", name:"Iterbio",      period:6,group:"LA", cat:"lantánido",            mass:173.045, config:"[Xe] 4f¹⁴ 6s²",            estado:"Sólido",  desc:"Usado en los relojes atómicos más precisos del mundo."},
  {Z:71, sym:"Lu", name:"Lutecio",      period:6,group:"LA", cat:"lantánido",            mass:174.967, config:"[Xe] 4f¹⁴ 5d¹ 6s²",        estado:"Sólido",  desc:"Último lantánido, el más denso."},
  {Z:89, sym:"Ac", name:"Actinio",      period:7,group:"AC", cat:"actínido",             mass:227,     config:"[Rn] 6d¹ 7s²",             estado:"Sólido",  desc:"Primer actínido, altamente radiactivo."},
  {Z:90, sym:"Th", name:"Torio",        period:7,group:"AC", cat:"actínido",             mass:232.038, config:"[Rn] 6d² 7s²",             estado:"Sólido",  desc:"Propuesto como combustible nuclear alternativo al uranio."},
  {Z:91, sym:"Pa", name:"Protactinio",  period:7,group:"AC", cat:"actínido",             mass:231.036, config:"[Rn] 5f² 6d¹ 7s²",         estado:"Sólido",  desc:"Radiactivo, precursor del uranio-233 en el ciclo del torio."},
  {Z:92, sym:"U",  name:"Uranio",       period:7,group:"AC", cat:"actínido",             mass:238.029, config:"[Rn] 5f³ 6d¹ 7s²",         estado:"Sólido",  desc:"Principal combustible de reactores nucleares de fisión."},
  {Z:93, sym:"Np", name:"Neptunio",     period:7,group:"AC", cat:"actínido",             mass:237,     config:"[Rn] 5f⁴ 6d¹ 7s²",         estado:"Sólido",  desc:"Primer elemento transuránico sintetizado artificialmente."},
  {Z:94, sym:"Pu", name:"Plutonio",     period:7,group:"AC", cat:"actínido",             mass:244,     config:"[Rn] 5f⁶ 7s²",             estado:"Sólido",  desc:"Usado en armas nucleares y como combustible en reactores."},
  {Z:95, sym:"Am", name:"Americio",     period:7,group:"AC", cat:"actínido",             mass:243,     config:"[Rn] 5f⁷ 7s²",             estado:"Sólido",  desc:"Presente en los detectores iónicos de humo domésticos."},
  {Z:96, sym:"Cm", name:"Curio",        period:7,group:"AC", cat:"actínido",             mass:247,     config:"[Rn] 5f⁷ 6d¹ 7s²",         estado:"Sólido",  desc:"Nombrado por Marie y Pierre Curie. Fuente de energía en sondas espaciales."},
  {Z:97, sym:"Bk", name:"Berkelio",     period:7,group:"AC", cat:"actínido",             mass:247,     config:"[Rn] 5f⁹ 7s²",             estado:"Sólido",  desc:"Sintetizado en la Universidad de California, Berkeley."},
  {Z:98, sym:"Cf", name:"Californio",   period:7,group:"AC", cat:"actínido",             mass:251,     config:"[Rn] 5f¹⁰ 7s²",            estado:"Sólido",  desc:"Fuente portátil de neutrones para análisis y tratamientos médicos."},
  {Z:99, sym:"Es", name:"Einsteinio",   period:7,group:"AC", cat:"actínido",             mass:252,     config:"[Rn] 5f¹¹ 7s²",            estado:"Sólido",  desc:"Descubierto en los residuos de la primera bomba de hidrógeno."},
  {Z:100,sym:"Fm", name:"Fermio",       period:7,group:"AC", cat:"actínido",             mass:257,     config:"[Rn] 5f¹² 7s²",            estado:"Sólido",  desc:"Nombrado por Enrico Fermi, padre de la primera pila nuclear."},
  {Z:101,sym:"Md", name:"Mendelevio",   period:7,group:"AC", cat:"actínido",             mass:258,     config:"[Rn] 5f¹³ 7s²",            estado:"Sólido",  desc:"Nombrado en honor a Dmitri Mendeléyev."},
  {Z:102,sym:"No", name:"Nobelio",      period:7,group:"AC", cat:"actínido",             mass:259,     config:"[Rn] 5f¹⁴ 7s²",            estado:"Sólido",  desc:"Nombrado en honor a Alfred Nobel."},
  {Z:103,sym:"Lr", name:"Laurencio",    period:7,group:"AC", cat:"actínido",             mass:266,     config:"[Rn] 5f¹⁴ 7s² 7p¹",        estado:"Sólido",  desc:"Último actínido, nombrado por Ernest Lawrence."},
];

const TP_LAYOUT = [
  [1,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,null,2],
  [3,4,null,null,null,null,null,null,null,null,null,null,5,6,7,8,9,10],
  [11,12,null,null,null,null,null,null,null,null,null,null,13,14,15,16,17,18],
  [19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36],
  [37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54],
  [55,56,'*',72,73,74,75,76,77,78,79,80,81,82,83,84,85,86],
  [87,88,'**',104,105,106,107,108,109,110,111,112,113,114,115,116,117,118],
];

const TP_LANTHANIDES = [57,58,59,60,61,62,63,64,65,66,67,68,69,70,71];
const TP_ACTINIDES   = [89,90,91,92,93,94,95,96,97,98,99,100,101,102,103];

let tpByZ = {};
TP_ELEMENTS.forEach(e => tpByZ[e.Z] = e);

function tpBuildLegend() {
  const leg = document.getElementById("tpLegend");
  if (!leg) return;
  leg.innerHTML = "";
  Object.entries(TP_CATS).forEach(([k,v]) => {
    leg.innerHTML += `<span class="tp-leg-item">
      <span class="tp-leg-dot" style="background:${v.color}"></span>${v.label}
    </span>`;
  });
}

function tpElBtn(e) {
  const cat = TP_CATS[e.cat] || { color:"#e2e8f0", text:"#334155" };
  return `<div class="el-btn" style="background:${cat.color};color:${cat.text}" onclick="tpShowElement(${e.Z})" title="${e.name}">
    <span class="el-num">${e.Z}</span>
    <span class="el-sym">${e.sym}</span>
    <span class="el-name">${e.name}</span>
  </div>`;
}

function tpBuildTable() {
  const pt = document.getElementById("ptable");
  if (!pt) return;
  pt.innerHTML = "";
  TP_LAYOUT.forEach(row => {
    row.forEach(cell => {
      if (cell === null) {
        pt.innerHTML += `<div class="el-spacer"></div>`;
      } else if (cell === "*") {
        pt.innerHTML += `<div class="el-spacer" style="background:#fda4af33;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:9px;color:#be185d;">57–71</div>`;
      } else if (cell === "**") {
        pt.innerHTML += `<div class="el-spacer" style="background:#86efac33;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:9px;color:#065f46;">89–103</div>`;
      } else if (tpByZ[cell]) {
        pt.innerHTML += tpElBtn(tpByZ[cell]);
      }
    });
  });
  const lanDiv = document.getElementById("lanthanides");
  if (lanDiv) lanDiv.innerHTML = TP_LANTHANIDES.map(z => tpByZ[z] ? tpElBtn(tpByZ[z]) : "").join("");
  const actDiv = document.getElementById("actinides");
  if (actDiv) actDiv.innerHTML = TP_ACTINIDES.map(z => tpByZ[z] ? tpElBtn(tpByZ[z]) : "").join("");
}

function filterElements() {
  const q = document.getElementById("searchEl").value.toLowerCase().trim();
  document.querySelectorAll(".el-btn").forEach(el => {
    const sym  = el.querySelector(".el-sym").textContent.toLowerCase();
    const name = el.querySelector(".el-name").textContent.toLowerCase();
    el.classList.toggle("dim", q !== "" && !sym.includes(q) && !name.includes(q));
  });
}

function tpShowElement(Z) {
  const e = tpByZ[Z];
  if (!e) return;
  const cat = TP_CATS[e.cat] || { color:"#e2e8f0", text:"#334155", label:"Desconocido" };
  const grupoLabel = e.group === "LA" ? "Lantánido" : e.group === "AC" ? "Actínido" : e.group;
  document.getElementById("elementModalContent").innerHTML = `
    <div class="el-modal-top">
      <div>
        <div class="el-modal-symbol" style="color:${cat.color};-webkit-text-stroke:2px ${cat.text}">${e.sym}</div>
        <div style="font-size:13px;color:#64748b;margin-top:4px">Número atómico: <strong>${e.Z}</strong></div>
      </div>
      <div style="text-align:right">
        <div class="el-modal-name">${e.name}</div>
        <div style="font-size:13px;color:#64748b;margin-top:2px">Masa atómica: <strong>${e.mass} u</strong></div>
        <div class="el-modal-cat" style="background:${cat.color};color:${cat.text}">${cat.label}</div>
        <button class="el-close-btn" onclick="closeElementModal()" style="margin-top:10px;margin-left:auto">✕</button>
      </div>
    </div>
    <p style="font-size:13px;color:#475569;line-height:1.55;margin-bottom:14px">${e.desc}</p>
    <div class="el-modal-grid">
      <div class="el-modal-field"><div class="lbl">Configuración electrónica</div><div class="val" style="font-size:12px;font-family:'Space Mono',monospace">${e.config}</div></div>
      <div class="el-modal-field"><div class="lbl">Estado (CNTP)</div><div class="val">${e.estado}</div></div>
      <div class="el-modal-field"><div class="lbl">Período</div><div class="val">${e.period}</div></div>
      <div class="el-modal-field"><div class="lbl">Grupo</div><div class="val">${grupoLabel}</div></div>
      <div class="el-modal-field"><div class="lbl">Categoría</div><div class="val" style="font-size:12px">${cat.label}</div></div>
      <div class="el-modal-field"><div class="lbl">Masa atómica (u)</div><div class="val">${e.mass}</div></div>
    </div>
  `;
  document.getElementById("elementModal").style.display = "flex";
}

function closeElementModal(event) {
  if (!event || event.target === document.getElementById("elementModal")) {
    document.getElementById("elementModal").style.display = "none";
  }
}

/* ══════════════════════════════════════════
   CUESTIONARIO
══════════════════════════════════════════ */
const QUIZ_PREGUNTAS = [
  { enunciado: "¿Cuál es la molaridad de una solución que contiene 3 moles de NaCl disueltos en 1.5 L de solución?", opciones: ["1.5 mol/L", "2 mol/L", "4.5 mol/L", "0.5 mol/L"], correcta: 1, tema: "Molaridad" },
  { enunciado: "Si se disuelven 2 mol de glucosa en 500 g (0.5 kg) de agua, ¿cuál es la molalidad de la solución?", opciones: ["1 mol/kg", "4 mol/kg", "0.25 mol/kg", "2.5 mol/kg"], correcta: 1, tema: "Molalidad" },
  { enunciado: "Una mezcla contiene 3 mol de N₂ y 1 mol de O₂. ¿Cuál es la fracción molar del nitrógeno?", opciones: ["0.33", "0.25", "0.75", "0.5"], correcta: 2, tema: "Fracciones molares" },
  { enunciado: "Un gas ideal ocupa 10 L a 2 atm. Si la presión aumenta a 5 atm (temperatura constante), ¿cuál es el nuevo volumen? (Ley de Boyle)", opciones: ["25 L", "5 L", "4 L", "2 L"], correcta: 2, tema: "Ley de Boyle" },
  { enunciado: "Un gas ocupa 6 L a 300 K. A 600 K (presión constante), ¿cuánto volumen ocupa? (Ley de Charles)", opciones: ["3 L", "6 L", "9 L", "12 L"], correcta: 3, tema: "Ley de Charles" },
  { enunciado: "Un gas a 1 atm y 200 K se calienta a 400 K con volumen constante. ¿Cuál es la nueva presión? (Gay-Lussac)", opciones: ["0.5 atm", "1 atm", "2 atm", "4 atm"], correcta: 2, tema: "Ley de Gay-Lussac" },
  { enunciado: "Usando la ecuación del gas ideal (R = 0.082 atm·L/mol·K), ¿cuántos moles hay en 4.1 L de gas a 1 atm y 200 K?", opciones: ["0.5 mol", "0.25 mol", "1 mol", "2 mol"], correcta: 1, tema: "Gas ideal" },
  { enunciado: "¿A cuántos grados Celsius equivalen 373.15 K?", opciones: ["0 °C", "100 °C", "200 °C", "50 °C"], correcta: 1, tema: "Conversor de temperatura" },
  { enunciado: "Una mezcla de gases tiene presiones parciales: P₁ = 0.4 atm, P₂ = 0.3 atm, P₃ = 0.2 atm. ¿Cuál es la presión total? (Ley de Dalton)", opciones: ["0.5 atm", "0.7 atm", "0.9 atm", "1.2 atm"], correcta: 2, tema: "Ley de Dalton" },
  { enunciado: "¿Cuántos moles de soluto hay en 2 L de solución con molaridad 1.5 mol/L?", opciones: ["0.75 mol", "3.5 mol", "3 mol", "1 mol"], correcta: 2, tema: "Molaridad" },
  { enunciado: "Si la fracción molar del etanol en una mezcla es 0.4 y hay 10 mol totales, ¿cuántos moles de etanol hay?", opciones: ["4 mol", "6 mol", "2.5 mol", "0.4 mol"], correcta: 0, tema: "Fracciones molares" },
  { enunciado: "¿Cuál es la presión parcial del oxígeno en una mezcla donde su fracción molar es 0.21 y la presión total es 1 atm?", opciones: ["0.79 atm", "0.5 atm", "0.21 atm", "1.21 atm"], correcta: 2, tema: "Presión parcial" },
  { enunciado: "¿Cuántos grados Fahrenheit equivalen a 0 °C?", opciones: ["0 °F", "32 °F", "100 °F", "-32 °F"], correcta: 1, tema: "Conversor de temperatura" },
  { enunciado: "Una solución tiene 0.5 mol de soluto en 0.25 kg de solvente. ¿Cuál es su molalidad?", opciones: ["0.125 mol/kg", "0.5 mol/kg", "1 mol/kg", "2 mol/kg"], correcta: 3, tema: "Molalidad" },
  { enunciado: "Un gas ideal a 3 atm, 2 L y 300 K. Usando PV = nRT (R = 0.082), ¿cuántos moles contiene aproximadamente?", opciones: ["0.24 mol", "0.5 mol", "1 mol", "2.44 mol"], correcta: 0, tema: "Gas ideal" },
];

let quizActual = 0;
let quizRespuestas = new Array(15).fill(null);

function iniciarQuiz() {
  quizActual = 0;
  quizRespuestas = new Array(15).fill(null);
  document.getElementById("quiz-inicio").style.display = "none";
  document.getElementById("quiz-resultados").style.display = "none";
  document.getElementById("quiz-preguntas").style.display = "block";
  renderizarPregunta();
  renderizarDots();
}

function renderizarPregunta() {
  const p = QUIZ_PREGUNTAS[quizActual];
  const letras = ["A", "B", "C", "D"];

  document.getElementById("quiz-num").textContent = `PREGUNTA ${String(quizActual + 1).padStart(2, "0")} / 15 — ${p.tema.toUpperCase()}`;
  document.getElementById("quiz-enunciado").textContent = p.enunciado;

  let html = "";
  p.opciones.forEach((op, i) => {
    const sel = quizRespuestas[quizActual] === i ? "seleccionada" : "";
    html += `
      <button class="quiz-opcion ${sel}" onclick="seleccionarOpcion(${i})">
        <span class="quiz-letra">${letras[i]}</span>
        <span>${op}</span>
      </button>`;
  });
  document.getElementById("quiz-opciones").innerHTML = html;

  const respondidas = quizRespuestas.filter(r => r !== null).length;
  document.getElementById("quiz-progreso-texto").textContent = `Pregunta ${quizActual + 1} de 15`;
  document.getElementById("quiz-respondidas-texto").textContent = `${respondidas} respondida${respondidas !== 1 ? "s" : ""}`;
  document.getElementById("quiz-progress-fill").style.width = `${((quizActual) / 15) * 100}%`;

  document.getElementById("btn-anterior").disabled = quizActual === 0;
  const respondioActual = quizRespuestas[quizActual] !== null;
  document.getElementById("btn-siguiente").disabled = !respondioActual || quizActual === 14;

  const todasRespondidas = quizRespuestas.every(r => r !== null);
  document.getElementById("btn-terminar").style.display = (quizActual === 14 && respondioActual) || todasRespondidas ? "flex" : "none";

  renderizarDots();
}

function seleccionarOpcion(idx) {
  quizRespuestas[quizActual] = idx;
  renderizarPregunta();
}

function quizAnterior() {
  if (quizActual > 0) { quizActual--; renderizarPregunta(); }
}

function quizSiguiente() {
  if (quizActual < 14 && quizRespuestas[quizActual] !== null) { quizActual++; renderizarPregunta(); }
}

function renderizarDots() {
  const cont = document.getElementById("quiz-dots");
  let html = "";
  for (let i = 0; i < 15; i++) {
    let cls = "quiz-dot";
    if (i === quizActual) cls += " actual";
    else if (quizRespuestas[i] !== null) cls += " respondida";
    html += `<button class="${cls}" onclick="irAPregunta(${i})" title="Pregunta ${i+1}"></button>`;
  }
  cont.innerHTML = html;
}

function irAPregunta(idx) {
  quizActual = idx;
  renderizarPregunta();
}

function terminarQuiz() {
  document.getElementById("quiz-preguntas").style.display = "none";
  document.getElementById("quiz-resultados").style.display = "block";

  let correctas = 0;
  QUIZ_PREGUNTAS.forEach((p, i) => {
    if (quizRespuestas[i] === p.correcta) correctas++;
  });

  const pct = Math.round((correctas / 15) * 100);
  const circle = document.getElementById("quiz-score-circle");
  const color = correctas >= 10 ? "#c9a227" : correctas >= 7 ? "#f59e0b" : "#dc2626";
  circle.style.background = `conic-gradient(${color} ${pct * 3.6}deg, #f5f5f5 0deg)`;
  document.getElementById("quiz-score-num").textContent = `${correctas}`;
  document.getElementById("quiz-score-num").style.color = color;

  const msgs = [
    { min:14, msg:"🏆 ¡Excelente! Dominas perfectamente todos los temas.", color:"#8a6510" },
    { min:11, msg:"🌟 ¡Muy bien! Tienes un gran dominio de los conceptos.", color:"#8a6510" },
    { min:8,  msg:"📚 ¡Buen resultado! Repasa los temas donde tuviste errores.", color:"#d97706" },
    { min:5,  msg:"💡 Sigue estudiando. Usa las calculadoras para practicar.", color:"#ea580c" },
    { min:0,  msg:"🔁 No te rindas. Repasa los temas y vuelve a intentarlo.", color:"#dc2626" },
  ];
  const msgObj = msgs.find(m => correctas >= m.min);
  const msgEl = document.getElementById("quiz-resultado-msg");
  msgEl.textContent = msgObj.msg;
  msgEl.style.color = msgObj.color;

  const letras = ["A", "B", "C", "D"];
  let detalleHtml = "";
  QUIZ_PREGUNTAS.forEach((p, i) => {
    const esCorrecta = quizRespuestas[i] === p.correcta;
    detalleHtml += `
      <div class="quiz-res-item ${esCorrecta ? "correcto" : "incorrecto"}">
        <div class="quiz-res-num">${esCorrecta ? "✓ CORRECTA" : "✗ INCORRECTA"} — Pregunta ${i + 1} (${p.tema})</div>
        <div class="quiz-res-pregunta">${p.enunciado}</div>
        <div class="quiz-res-badges">
          ${esCorrecta
            ? `<span class="quiz-res-badge"><i class="fa-solid fa-circle-check"></i> Tu respuesta: ${letras[quizRespuestas[i]]}. ${p.opciones[quizRespuestas[i]]}</span>`
            : `
              <span class="quiz-res-badge-tuya"><i class="fa-solid fa-circle-xmark"></i> Tu respuesta: ${quizRespuestas[i] !== null ? letras[quizRespuestas[i]] + ". " + p.opciones[quizRespuestas[i]] : "Sin respuesta"}</span>
              <span class="quiz-res-badge-correcta"><i class="fa-solid fa-circle-check"></i> Correcta: ${letras[p.correcta]}. ${p.opciones[p.correcta]}</span>
            `
          }
        </div>
      </div>`;
  });
  document.getElementById("quiz-resultado-detalle").innerHTML = detalleHtml;
}

function reiniciarQuiz() {
  document.getElementById("quiz-resultados").style.display = "none";
  document.getElementById("quiz-inicio").style.display = "block";
}

/* ══════════════════════════════════════════
   MODAL CONTACTO
   ✔ CORREGIDO: función única, sin duplicados,
     cierre robusto con y sin argumento de evento
══════════════════════════════════════════ */
function abrirContacto() {
  const modal = document.getElementById("contactoModal");
  modal.style.display = "flex";
  modal.style.zIndex  = "10000";
  document.body.style.overflow = "hidden"; /* evita scroll de fondo */
}

function cerrarContacto(event) {
  /* Se llama desde:
     1) El botón ✕  → sin argumento (event = undefined)
     2) Click en el overlay → event.target === el overlay
  */
  if (!event || event.target === document.getElementById("contactoModal")) {
    document.getElementById("contactoModal").style.display = "none";
    document.body.style.overflow = ""; /* restaura scroll */
  }
}

/* ══════════════════════════════════════════
   INICIO
══════════════════════════════════════════ */
window.onload = function() {
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) {
    const grid = document.createElement("div");
    grid.className = "sidebar-grid";
    sidebar.insertBefore(grid, sidebar.firstChild);
  }

  actualizarInputsGas();
  actualizarInputsBoyle();
  actualizarInputsCharles();
  actualizarInputsGay();
  actualizarInputsMolaridad();
  actualizarInputsMolalidad();
  actualizarInputsFraccion();
  actualizarInputsParcial();
  tpBuildLegend();
  tpBuildTable();
};