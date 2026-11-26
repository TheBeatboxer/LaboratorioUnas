const assert = require("assert");

const CATALOGO_SUSTANCIAS_SUNAT = [
  { denominacionOficial: "Ácido Sulfúrico", sinonimos: ["ACIDO SULFURICO", "SULFURIC ACID"], formulaQuimica: "H2SO4", norma: "DS_268" },
  { denominacionOficial: "Ácido Clorhídrico", sinonimos: ["ACIDO CLORHIDRICO", "ACIDO MURIATICO", "HYDROCHLORIC ACID"], formulaQuimica: "HCl", norma: "DS_268" },
  { denominacionOficial: "Ácido Nítrico", sinonimos: ["ACIDO NITRICO", "NITRIC ACID"], formulaQuimica: "HNO3", norma: "DS_268" },
  { denominacionOficial: "Hidróxido de Sodio", sinonimos: ["HIDROXIDO DE SODIO", "SODA CAUSTICA"], formulaQuimica: "NaOH", norma: "DS_268" },
  { denominacionOficial: "Permanganato de Potasio", sinonimos: ["PERMANGANATO DE POTASIO"], formulaQuimica: "KMnO4", norma: "DS_268" },
  { denominacionOficial: "Acetato de Etilo", sinonimos: ["ACETATO DE ETILO"], formulaQuimica: "C4H8O2", formulasAlternativas: ["CH3COOCH2CH3", "CH3COOC2H5"], norma: "DS_268" },
  { denominacionOficial: "Carbonato de Sodio", sinonimos: ["CARBONATO DE SODIO"], formulaQuimica: "Na2CO3", norma: "DS_268" },
  { denominacionOficial: "Cloruro de Amonio", sinonimos: ["CLORURO DE AMONIO"], formulaQuimica: "NH4Cl", norma: "DS_268" },
  { denominacionOficial: "Cloruro de Calcio", sinonimos: ["CLORURO DE CALCIO"], formulaQuimica: "CaCl2", norma: "DS_268" },
  { denominacionOficial: "Óxido de Calcio", sinonimos: ["OXIDO DE CALCIO", "CAL VIVA"], formulaQuimica: "CaO", norma: "DS_268" },
  { denominacionOficial: "Sulfato de Sodio", sinonimos: ["SULFATO DE SODIO"], formulaQuimica: "Na2SO4", norma: "DS_268" },
  { denominacionOficial: "Acetona", sinonimos: ["ACETONA"], formulaQuimica: "C3H6O", norma: "DS_268" },
  { denominacionOficial: "Amoníaco Anhidro / En Solución", sinonimos: ["AMONIACO", "HIDROXIDO DE AMONIO"], formulaQuimica: "NH3", norma: "DS_268" },
  // DL 1103
  { denominacionOficial: "Cianuro de Sodio", sinonimos: ["CIANURO DE SODIO"], formulaQuimica: "NaCN", norma: "DL_1103" },
  { denominacionOficial: "Cianuro de Potasio", sinonimos: ["CIANURO DE POTASIO"], formulaQuimica: "KCN", norma: "DL_1103" },
  { denominacionOficial: "Mercurio y sus Compuestos", sinonimos: ["MERCURIO", "SULFATO DE MERCURIO"], formulaQuimica: "Hg", formulasAlternativas: ["HgSO4", "HgO", "HgCl2"], norma: "DL_1103" },
];

function normalizarTextoParaBusqueda(texto) {
  return (texto || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizarFormula(formula) {
  return (formula || "")
    .toUpperCase()
    .replace(/[\s\-_()]/g, "");
}

function contieneTerminoExacto(textoCompleto, terminoBuscado) {
  const textoNorm = normalizarTextoParaBusqueda(textoCompleto);
  const terminoNorm = normalizarTextoParaBusqueda(terminoBuscado);
  if (!textoNorm || !terminoNorm) return false;
  const regexStr = `(^|\\s)${terminoNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|\\s)`;
  const regex = new RegExp(regexStr);
  return regex.test(textoNorm);
}

function detectarSustanciaFiscalizada(formula, nombre) {
  const formulaNorm = normalizarFormula(formula || "");

  for (const def of CATALOGO_SUSTANCIAS_SUNAT) {
    if (formulaNorm && normalizarFormula(def.formulaQuimica) === formulaNorm) {
      return { esFiscalizado: true, norma: def.norma, denominacionOficial: def.denominacionOficial };
    }
    if (formulaNorm && def.formulasAlternativas) {
      for (const alt of def.formulasAlternativas) {
        if (normalizarFormula(alt) === formulaNorm) {
          return { esFiscalizado: true, norma: def.norma, denominacionOficial: def.denominacionOficial };
        }
      }
    }
    if (contieneTerminoExacto(nombre, def.denominacionOficial)) {
      return { esFiscalizado: true, norma: def.norma, denominacionOficial: def.denominacionOficial };
    }
    for (const sinonimo of def.sinonimos) {
      if (contieneTerminoExacto(nombre, sinonimo)) {
        return { esFiscalizado: true, norma: def.norma, denominacionOficial: def.denominacionOficial };
      }
    }
  }

  return { esFiscalizado: false, norma: "NINGUNA" };
}

console.log("=== INICIANDO PRUEBAS DEL SPRINT S0 (OLA 3) ===");

const casos = [
  { formula: "H2SO4", nombre: "Ácido sulfúrico 98%", esperado: { esFiscalizado: true, norma: "DS_268" } },
  { formula: "HCl", nombre: "Ácido clorhídrico 37%", esperado: { esFiscalizado: true, norma: "DS_268" } },
  { formula: "HNO3", nombre: "Ácido Nítrico", esperado: { esFiscalizado: true, norma: "DS_268" } },
  { formula: "NaOH", nombre: "Hidróxido de sodio en lentejas", esperado: { esFiscalizado: true, norma: "DS_268" } },
  { formula: "KMnO4", nombre: "Permanganato de Potasio", esperado: { esFiscalizado: true, norma: "DS_268" } },
  { formula: "NaCN", nombre: "Cianuro de Sodio", esperado: { esFiscalizado: true, norma: "DL_1103" } },
  { formula: "KCN", nombre: "Cianuro de Potasio", esperado: { esFiscalizado: true, norma: "DL_1103" } },
  { formula: "Hg", nombre: "Mercurio metálico", esperado: { esFiscalizado: true, norma: "DL_1103" } },
  { formula: "HgSO4", nombre: "Sulfato de mercurio (II)", esperado: { esFiscalizado: true, norma: "DL_1103" } },
  { formula: "NaHCO3", nombre: "Bicarbonato de Sodio", esperado: { esFiscalizado: false, norma: "NINGUNA" } },
  { formula: "NaCl", nombre: "Cloruro de sodio", esperado: { esFiscalizado: false, norma: "NINGUNA" } },
  { formula: "CaCO3", nombre: "Carbonato de calcio (Cal agrícola)", esperado: { esFiscalizado: false, norma: "NINGUNA" } },
  { formula: "Na2CO3", nombre: "Carbonato de sodio anhidro", esperado: { esFiscalizado: true, norma: "DS_268" } },
];

for (const c of casos) {
  const res = detectarSustanciaFiscalizada(c.formula, c.nombre);
  assert.strictEqual(
    res.esFiscalizado,
    c.esperado.esFiscalizado,
    `Fallo en detección para ${c.formula} / ${c.nombre}: esperado ${c.esperado.esFiscalizado}, recibido ${res.esFiscalizado}`
  );
  assert.strictEqual(
    res.norma,
    c.esperado.norma,
    `Fallo en norma para ${c.formula} / ${c.nombre}: esperado ${c.esperado.norma}, recibido ${res.norma}`
  );
  console.log(`PASS: ${c.formula.padEnd(8)} | ${c.nombre.padEnd(36)} -> Fiscalizado: ${res.esFiscalizado} [${res.norma}]`);
}

// 2. Probar invariante de Kardex (RN-LAB-25: No negatividad)
function calcularSaldoKardex(saldoActual, tipo, cantidad) {
  const esEntrada = tipo === "ENTRADA_COMPRA" || tipo === "ENTRADA_AJUSTE";
  const delta = esEntrada ? cantidad : -cantidad;
  const nuevoSaldo = Number((saldoActual + delta).toFixed(4));
  if (nuevoSaldo < 0) {
    throw new Error("RN-LAB-25: Saldo insuficiente en el lote para realizar el movimiento.");
  }
  return nuevoSaldo;
}

assert.strictEqual(calcularSaldoKardex(5.0, "ENTRADA_COMPRA", 2.0), 7.0);
assert.strictEqual(calcularSaldoKardex(5.0, "SALIDA_ANALISIS", 1.2), 3.8);
assert.throws(() => calcularSaldoKardex(1.0, "SALIDA_ANALISIS", 1.5), /RN-LAB-25/);
console.log("PASS: Regla RN-LAB-25 (Kardex no negativo) validada exitosamente.");

// 3. Probar regla de morosos en préstamos (RN-LAB-32)
function validarSolicitantePrestamo(solicitanteDni, prestamos) {
  const morosos = prestamos.filter(
    (p) => p.solicitanteDni === solicitanteDni && (p.estado === "VENCIDO" || (p.estado === "ACTIVO" && new Date(p.fechaDevolucionPactada) < new Date()))
  );
  if (morosos.length > 0) {
    throw new Error("RN-LAB-32: El solicitante registra préstamos vencidos pendientes de devolución.");
  }
  return true;
}

const mockPrestamos = [
  { solicitanteDni: "11223344", estado: "VENCIDO", fechaDevolucionPactada: "2026-11-01" },
  { solicitanteDni: "55667788", estado: "ACTIVO", fechaDevolucionPactada: "2026-12-15" },
];

assert.strictEqual(validarSolicitantePrestamo("55667788", mockPrestamos), true);
assert.throws(() => validarSolicitantePrestamo("11223344", mockPrestamos), /RN-LAB-32/);
console.log("PASS: Regla RN-LAB-32 (Bloqueo a morosos) validada exitosamente.");

console.log("\nTODAS LAS PRUEBAS DEL SPRINT S0 PASARON CORRECTAMENTE!");
