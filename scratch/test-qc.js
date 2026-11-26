// Test runner for QC and RN-LAB-19 logic
function calcularRPD(valorOriginal, valorControl, toleranciaMaxima = 10.0) {
  const promedio = (valorOriginal + valorControl) / 2;
  if (promedio === 0) return { rpd: 0, estado: "APROBADO" };
  const rpd = Math.round((Math.abs(valorOriginal - valorControl) / promedio) * 10000) / 100;
  if (rpd <= toleranciaMaxima) return { rpd, estado: "APROBADO" };
  if (rpd <= toleranciaMaxima + 5.0) return { rpd, estado: "OBSERVADO" };
  return { rpd, estado: "RECHAZADO" };
}

// 1. Tests de cálculo de RPD
const tests = [
  { v1: 4.85, v2: 4.85, expectedEstado: "APROBADO" },
  { v1: 4.85, v2: 4.88, expectedEstado: "APROBADO" },
  { v1: 7.5, v2: 7.8, expectedEstado: "APROBADO" },
  { v1: 10.0, v2: 11.2, expectedEstado: "OBSERVADO" }, // ~11.32%
  { v1: 10.0, v2: 13.0, expectedEstado: "RECHAZADO" }, // ~26.09%
];

for (const t of tests) {
  const res = calcularRPD(t.v1, t.v2);
  if (res.estado !== t.expectedEstado) {
    console.error(`FAIL: V1=${t.v1}, V2=${t.v2} -> Got ${res.estado}, expected ${t.expectedEstado}`);
    process.exit(1);
  }
  console.log(`PASS: V1=${t.v1}, V2=${t.v2} -> RPD=${res.rpd}% [${res.estado}]`);
}

// 2. Test de regla de bloqueo RN-LAB-19
function validarBloqueoJefatura(controles) {
  const fallas = controles.filter((c) => c.estado === "RECHAZADO");
  if (fallas.length > 0) {
    return { puedeAprobar: false, error: `Bloqueo RN-LAB-19: ${fallas.length} controles rechazados.` };
  }
  return { puedeAprobar: true };
}

const batchConforme = [{ estado: "APROBADO" }, { estado: "OBSERVADO" }];
const batchConFalla = [{ estado: "APROBADO" }, { estado: "RECHAZADO" }];

if (!validarBloqueoJefatura(batchConforme).puedeAprobar) {
  console.error("FAIL: batchConforme should be approved");
  process.exit(1);
}
console.log("PASS: batchConforme aprobado correctamente.");

if (validarBloqueoJefatura(batchConFalla).puedeAprobar) {
  console.error("FAIL: batchConFalla should be blocked");
  process.exit(1);
}
console.log("PASS: batchConFalla bloqueado correctamente por RN-LAB-19.");

console.log("\nALL QC TESTS PASSED SUCCESSFULLY!");
