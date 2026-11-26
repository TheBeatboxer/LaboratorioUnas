const {
  listarReactivos,
  listarLotesReactivos,
  listarMovimientosKardex,
  registrarMovimientoKardex,
  obtenerConfiguracionRCBF,
  generarConsolidadoMensualSUNAT,
  marcarOperacionesDeclaradas,
  listarPrestamos,
  crearPrestamo,
  registrarDevolucionPrestamo,
  listarRegistrosAguaDestilada,
  registrarConsumoAguaDestilada,
  listarVisitasGuiadas,
  crearVisitaGuiada,
} = require("./dist/repo");
const { detectarSustanciaFiscalizada } = require("./dist/sunat-catalogo");

async function testOla3() {
  console.log("=== INICIANDO VALIDACIÓN COMPLETA DE OLA 3 (UNAS LIMS) ===\n");

  let passed = 0;
  let failed = 0;

  function assert(cond, name) {
    if (cond) {
      console.log(`  ✅ [PASS] ${name}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${name}`);
      failed++;
    }
  }

  // 1. Verificación de Reactivos y Catálogo SUNAT (RN-LAB-27)
  console.log("1. Catálogo de Reactivos y Detección Automática SUNAT (RN-LAB-27)");
  const reactivos = await listarReactivos();
  assert(reactivos.length >= 6, `Existen al menos 6 reactivos sembrados (encontrados: ${reactivos.length})`);

  const detH2SO4 = detectarSustanciaFiscalizada("H2SO4", "Ácido Sulfúrico 98%");
  assert(detH2SO4.esFiscalizado && detH2SO4.denominacionOficial === "Ácido Sulfúrico", "Detección H2SO4 como Ácido Sulfúrico");

  const detNaHCO3 = detectarSustanciaFiscalizada("NaHCO3", "Bicarbonato de Sodio");
  assert(!detNaHCO3.esFiscalizado, "Bicarbonato de Sodio (NaHCO3) NO se clasifica erróneamente como fiscalizado");

  // 2. Lotes y Semáforo de Vencimiento
  console.log("\n2. Lotes y Semáforos de Vencimiento");
  const lotes = await listarLotesReactivos();
  assert(lotes.length >= 6, `Lotes registrados: ${lotes.length}`);
  const loteVencido = lotes.find((l) => l.estado === "VENCIDO");
  assert(!!loteVencido, `Existe lote vencido correctamente clasificado: ${loteVencido?.numeroLote}`);

  // 3. Regla RN-LAB-25: Kardex no negativo
  console.log("\n3. Regla RN-LAB-25: Kardex Append-Only No Negativo");
  const loteActivo = lotes.find((l) => l.estado === "VIGENTE" && l.cantidadDisponible > 0);
  if (loteActivo) {
    let rechazoExitoso = false;
    try {
      await registrarMovimientoKardex({
        reactivoId: loteActivo.reactivoId,
        loteId: loteActivo.id,
        tipo: "SALIDA_DOCENCIA",
        cantidad: loteActivo.cantidadDisponible + 500, // Forzar saldo negativo
        unidadMedida: loteActivo.unidadMedida,
        motivo: "Prueba de Invariante",
        responsable: "Tester Test",
        fecha: "2026-11-26",
      });
    } catch (err) {
      rechazoExitoso = err.message.includes("Saldo insuficiente") || err.message.includes("RN-LAB-25");
    }
    assert(rechazoExitoso, "RN-LAB-25 bloquea exitosamente intento de saldo negativo en Kardex");
  }

  // 4. Regla RN-LAB-26: Candado de uso de reactivo vencido en análisis
  console.log("\n4. Regla RN-LAB-26: Bloqueo de Lote Vencido en Análisis");
  if (loteVencido) {
    let rechazoVencido = false;
    try {
      await registrarMovimientoKardex({
        reactivoId: loteVencido.reactivoId,
        loteId: loteVencido.id,
        tipo: "SALIDA_ANALISIS",
        cantidad: 0.1,
        unidadMedida: loteVencido.unidadMedida,
        motivo: "Prueba de Vencimiento",
        responsable: "Tester Test",
        fecha: "2026-11-26",
      });
    } catch (err) {
      rechazoVencido = err.message.includes("RN-LAB-26");
    }
    assert(rechazoVencido, "RN-LAB-26 bloquea el despacho de lote VENCIDO para SALIDA_ANALISIS");
  }

  // 5. Fiscalización SUNAT: RCBF y Balance de Masa Mensual (RN-LAB-29 y RN-LAB-30)
  console.log("\n5. Fiscalización SUNAT: RCBF y Balance de Masa (RN-LAB-29 / RN-LAB-30)");
  const rcbf = await obtenerConfiguracionRCBF();
  assert(!!rcbf.numeroRegistro, `RCBF configurado: ${rcbf.numeroRegistro}`);
  const mesActual = "2026-11";
  const consolidado = await generarConsolidadoMensualSUNAT(mesActual);
  assert(Array.isArray(consolidado) && consolidado.length > 0, `Consolidado mensual SUNAT generado con ${consolidado.length} sustancias`);

  // 6. Préstamos: Regla RN-LAB-32 (Bloqueo a Morosos)
  console.log("\n6. Préstamos de Materiales y Bloqueo a Morosos (RN-LAB-32)");
  const prestamos = await listarPrestamos();
  assert(prestamos.length >= 2, `Préstamos existentes: ${prestamos.length}`);

  // Test moroso: Juan Diego Pérez Gómez (DNI 48291034) tiene PRES-2026-0001 vencido
  let rechazoMoroso = false;
  try {
    await crearPrestamo({
      solicitanteDni: "48291034",
      solicitanteNombre: "Juan Diego Pérez Gómez",
      tipoUsuario: "TESISTA",
      facultad: "Agronomía",
      cursoOProyecto: "Nuevo Intento",
      items: [{ nombreItem: "Bureta 50 mL", cantidad: 1, condicionSalida: "BUENO" }],
      fechaPrestamo: "2026-11-26",
      fechaDevolucionPactada: "2026-12-05",
      entregadoPor: "Técnico Test",
    });
  } catch (err) {
    rechazoMoroso = err.message.includes("RN-LAB-32");
  }
  assert(rechazoMoroso, "RN-LAB-32 bloquea exitosamente nuevo préstamo a usuario moroso");

  // Test creación préstamo a usuario limpio
  const nuevoPrestamo = await crearPrestamo({
    solicitanteDni: "99887766",
    solicitanteNombre: "Carlos Alumno Ejemplo",
    tipoUsuario: "ESTUDIANTE",
    facultad: "Zootecnia",
    cursoOProyecto: "Bioquímica",
    items: [
      { nombreItem: "Tubos de Digestión Kjeldahl", cantidad: 6, condicionSalida: "BUENO" },
      { nombreItem: "Matraz Erlenmeyer 250 mL", cantidad: 2, condicionSalida: "BUENO" }
    ],
    fechaPrestamo: "2026-11-26",
    fechaDevolucionPactada: "2026-12-03",
    garantiaMonto: 300,
    entregadoPor: "Técnico Test",
  });
  assert(nuevoPrestamo.codigo.startsWith("PRES-2026-"), `Préstamo creado con correlativo oficial: ${nuevoPrestamo.codigo}`);

  // Test devolución e inspección física con rotura (RN-LAB-33 y RN-LAB-34)
  console.log("\n7. Retorno Formal con Inspección y Garantía (RN-LAB-33 y RN-LAB-34)");
  const prestamoDevuelto = await registrarDevolucionPrestamo(
    nuevoPrestamo.id,
    [
      { nombreItem: "Tubos de Digestión Kjeldahl", condicionRetorno: "ROTO", observaciones: "1 tubo trizado en montaje" },
      { nombreItem: "Matraz Erlenmeyer 250 mL", condicionRetorno: "BUENO" }
    ],
    "Técnico Receptor Test",
    "Devolución con daño parcial",
    false // Garantía retenida por rotura (RN-LAB-34)
  );
  assert(prestamoDevuelto.estado === "CON_OBSERVACION", "Préstamo con rotura pasa a estado CON_OBSERVACION (RN-LAB-33)");
  assert(prestamoDevuelto.garantiaDevuelta === false, "Garantía retenida correctamente por daño (RN-LAB-34)");

  // 8. Servicios de Apoyo: Agua Destilada (RN-LAB-35)
  console.log("\n8. Servicios de Apoyo: Suministro de Agua Destilada (RN-LAB-35)");
  const nuevaEntregaAgua = await registrarConsumoAguaDestilada({
    fecha: "2026-11-26",
    solicitanteDni: "77889900",
    solicitanteNombre: "Bach. Elena Vargas",
    facultadOArea: "Recursos Naturales",
    cursoOProyecto: "Tesis Calidad Hídrica",
    cantidadLitros: 10.0,
    motivoUso: "Aforos y patrones analíticos",
    despachadoPor: "Técnico Test",
  });
  assert(nuevaEntregaAgua.id.startsWith("agu-"), `Entrega de agua registrada: ${nuevaEntregaAgua.cantidadLitros} L a ${nuevaEntregaAgua.solicitanteNombre}`);

  // 9. Servicios de Apoyo: Visitas Guiadas (RN-LAB-36)
  console.log("\n9. Servicios de Apoyo: Visitas Guiadas Institucionales (RN-LAB-36)");
  const nuevaVisita = await crearVisitaGuiada({
    institucionNombre: "I.E. Túpac Amaru de Aucayacu",
    tipoInstitucion: "COLEGIO",
    fechaVisita: "2026-11-26",
    numeroVisitantes: 32,
    motivo: "Pasantía de ciencias ambientales",
    docenteOResponsableVisita: "Prof. Manuel Soto",
    responsableLaboratorio: "Dr. Roberto Sandoval",
  });
  assert(nuevaVisita.codigo.startsWith("VIS-2026-"), `Visita guiada creada con correlativo oficial: ${nuevaVisita.codigo}`);

  console.log(`\n==================================================`);
  console.log(`RESULTADO DE LA VALIDACIÓN OLA 3: ${passed} PASSED, ${failed} FAILED`);
  console.log(`==================================================\n`);

  if (failed > 0) process.exit(1);
}

testOla3().catch((e) => {
  console.error("Error inesperado en prueba:", e);
  process.exit(1);
});
