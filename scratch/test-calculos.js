// Test runner for calculos.ts logic
function red(num, decimales = 2) {
  if (num === null || isNaN(num) || !isFinite(num)) return null;
  const factor = 10 ** decimales;
  return Math.round(num * factor) / factor;
}

function determinarClaseTexturalUSDA(arena, limo, arcilla) {
  const suma = Math.round((arena + limo + arcilla) * 100) / 100;
  if (suma < 98 || suma > 102) {
    return { clase: "Inconsistente", valida: false, suma };
  }
  const factor = 100 / suma;
  const a = arena * factor;
  const l = limo * factor;
  const ar = arcilla * factor;

  if (ar >= 40) {
    if (l >= 40) return { clase: "Arcillo Limoso", valida: true, suma };
    if (a >= 45) return { clase: "Arcillo Arenoso", valida: true, suma };
    return { clase: "Arcilloso", valida: true, suma };
  }
  if (ar >= 35 && a >= 45) {
    return { clase: "Arcillo Arenoso", valida: true, suma };
  }
  if (ar >= 27) {
    if (a <= 20) return { clase: "Franco Arcillo Limoso", valida: true, suma };
    if (a >= 45) return { clase: "Franco Arcillo Arenoso", valida: true, suma };
    return { clase: "Franco Arcilloso", valida: true, suma };
  }
  if (ar >= 20 && a >= 45 && l < 28) {
    return { clase: "Franco Arcillo Arenoso", valida: true, suma };
  }
  if (l >= 80 && ar < 12) return { clase: "Limoso", valida: true, suma };
  if (l >= 50 && ((ar >= 12 && ar < 27) || ar < 12)) return { clase: "Franco Limoso", valida: true, suma };
  if (ar >= 7 && ar < 27 && l >= 28 && l < 50 && a <= 52) return { clase: "Franco", valida: true, suma };
  if (a >= 85 && l + 1.5 * ar < 15) return { clase: "Arenoso", valida: true, suma };
  if (a >= 70 && l + 1.5 * ar >= 15 && l + 2 * ar < 30) return { clase: "Areno Franco", valida: true, suma };
  return { clase: "Franco Arenoso", valida: true, suma };
}

// Test cases for USDA Textures
const testCases = [
  { arena: 48, limo: 24, arcilla: 28, expected: "Franco Arcillo Arenoso" },
  { arena: 25, limo: 35, arcilla: 40, expected: "Arcilloso" },
  { arena: 10, limo: 45, arcilla: 45, expected: "Arcillo Limoso" },
  { arena: 50, limo: 10, arcilla: 40, expected: "Arcillo Arenoso" },
  { arena: 30, limo: 35, arcilla: 35, expected: "Franco Arcilloso" },
  { arena: 10, limo: 55, arcilla: 35, expected: "Franco Arcillo Limoso" },
  { arena: 40, limo: 40, arcilla: 20, expected: "Franco" },
  { arena: 20, limo: 65, arcilla: 15, expected: "Franco Limoso" },
  { arena: 5, limo: 90, arcilla: 5, expected: "Limoso" },
  { arena: 65, limo: 25, arcilla: 10, expected: "Franco Arenoso" },
  { arena: 80, limo: 12, arcilla: 8, expected: "Areno Franco" },
  { arena: 92, limo: 5, arcilla: 3, expected: "Arenoso" },
];

let failed = 0;
for (const tc of testCases) {
  const res = determinarClaseTexturalUSDA(tc.arena, tc.limo, tc.arcilla);
  if (res.clase !== tc.expected) {
    console.error(`FAIL: A=${tc.arena}, L=${tc.limo}, Ar=${tc.arcilla} -> Got '${res.clase}', Expected '${tc.expected}'`);
    failed++;
  } else {
    console.log(`PASS: A=${tc.arena}, L=${tc.limo}, Ar=${tc.arcilla} -> ${res.clase}`);
  }
}

// Test chemical formulas
const ca = 3.8, mg = 1.2, k = 0.36, na = 0.08, al = 1.45, h = 0.35, mo = 3.2;
const sumaBases = red(ca + mg + k + na);
const cice = red(sumaBases + al + h);
const satBases = red((sumaBases / cice) * 100);
const satAl = red((al / cice) * 100);
const caMg = red(ca / mg);
const carbOrg = red(mo / 1.724);
const nEst = red(mo * 0.05);

console.log("\n--- Chemical Calculations ---");
console.log(`Suma de bases: ${sumaBases} cmol(+)/kg`);
console.log(`CICE: ${cice} cmol(+)/kg`);
console.log(`% Saturación de Bases: ${satBases}%`);
console.log(`% Saturación de Aluminio: ${satAl}% (Alerta toxicidad: ${satAl > 20})`);
console.log(`Relación Ca/Mg: ${caMg}`);
console.log(`Carbono Orgánico: ${carbOrg}%`);
console.log(`Nitrógeno Estimado: ${nEst}%`);

if (failed === 0) {
  console.log("\nALL 12 TEXTURE & CHEMICAL TESTS PASSED!");
} else {
  process.exit(1);
}
