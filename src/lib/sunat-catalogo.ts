/**
 * Catálogo normativo oficial de Sustancias Químicas Fiscalizadas
 * para el Laboratorio de Suelos, Agua y Ecotoxicología UNAS.
 * 
 * Basado en:
 * 1. Decreto Supremo N° 268-2019-EF (Anexo 1: Insumos Químicos y Productos Fiscalizados).
 * 2. Decreto Legislativo N° 1103 (Medidas de control de insumos químicos para minería ilegal).
 * 3. Resolución de Superintendencia N° 255-2013/SUNAT (Normas sobre registro de operaciones).
 */

export type SustanciaSUNATDef = {
  denominacionOficial: string;
  sinonimos: string[];
  formulaQuimica: string;
  formulasAlternativas?: string[];
  numeroCAS?: string;
  norma: "DS_268" | "DL_1103";
  unidadMedidaDeclaracion: "kg" | "L";
  descripcionUsoComun: string;
};

export const CATALOGO_SUSTANCIAS_SUNAT: SustanciaSUNATDef[] = [
  // --- Decreto Supremo N° 268-2019-EF ---
  {
    denominacionOficial: "Ácido Sulfúrico",
    sinonimos: ["ACIDO SULFURICO", "SULFURIC ACID", "ACEITE DE VITRIOLO"],
    formulaQuimica: "H2SO4",
    numeroCAS: "7664-93-9",
    norma: "DS_268",
    unidadMedidaDeclaracion: "L",
    descripcionUsoComun: "Digestión húmeda Walkley-Black y Kjeldahl",
  },
  {
    denominacionOficial: "Ácido Clorhídrico",
    sinonimos: ["ACIDO CLORHIDRICO", "ACIDO MURIATICO", "HYDROCHLORIC ACID"],
    formulaQuimica: "HCl",
    numeroCAS: "7647-01-0",
    norma: "DS_268",
    unidadMedidaDeclaracion: "L",
    descripcionUsoComun: "Extracciones de micronutrientes y titulación de acidez",
  },
  {
    denominacionOficial: "Ácido Nítrico",
    sinonimos: ["ACIDO NITRICO", "NITRIC ACID", "AGUA FUERTE"],
    formulaQuimica: "HNO3",
    numeroCAS: "7697-37-2",
    norma: "DS_268",
    unidadMedidaDeclaracion: "L",
    descripcionUsoComun: "Digestión ácida para metales pesados y tejido foliar",
  },
  {
    denominacionOficial: "Hidróxido de Sodio",
    sinonimos: ["HIDROXIDO DE SODIO", "SODA CAUSTICA", "SODIUM HYDROXIDE"],
    formulaQuimica: "NaOH",
    numeroCAS: "1310-73-2",
    norma: "DS_268",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Destilación de nitrógeno Kjeldahl y titulación",
  },
  {
    denominacionOficial: "Permanganato de Potasio",
    sinonimos: ["PERMANGANATO DE POTASIO", "POTASSIUM PERMANGANATE"],
    formulaQuimica: "KMnO4",
    numeroCAS: "7722-64-7",
    norma: "DS_268",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Oxidante en análisis orgánico y DQO en aguas",
  },
  {
    denominacionOficial: "Acetato de Etilo",
    sinonimos: ["ACETATO DE ETILO", "ETHYL ACETATE"],
    formulaQuimica: "C4H8O2",
    formulasAlternativas: ["CH3COOCH2CH3", "CH3COOC2H5"],
    numeroCAS: "141-78-6",
    norma: "DS_268",
    unidadMedidaDeclaracion: "L",
    descripcionUsoComun: "Solvente de extracción orgánica",
  },
  {
    denominacionOficial: "Carbonato de Sodio",
    sinonimos: ["CARBONATO DE SODIO", "SOSA BARRILHA", "SODIUM CARBONATE"],
    formulaQuimica: "Na2CO3",
    numeroCAS: "497-19-8",
    norma: "DS_268",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Patrón primario y ajuste alcalino",
  },
  {
    denominacionOficial: "Cloruro de Amonio",
    sinonimos: ["CLORURO DE AMONIO", "AMMONIUM CHLORIDE"],
    formulaQuimica: "NH4Cl",
    numeroCAS: "12125-02-9",
    norma: "DS_268",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Buffer analítico y preparación de reactivos",
  },
  {
    denominacionOficial: "Cloruro de Calcio",
    sinonimos: ["CLORURO DE CALCIO", "CALCIUM CHLORIDE"],
    formulaQuimica: "CaCl2",
    numeroCAS: "10043-52-4",
    norma: "DS_268",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Medición de pH en cloruro de calcio (0.01 M)",
  },
  {
    denominacionOficial: "Óxido de Calcio",
    sinonimos: ["OXIDO DE CALCIO", "CAL VIVA", "CALCIUM OXIDE"],
    formulaQuimica: "CaO",
    numeroCAS: "1305-78-8",
    norma: "DS_268",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Enmienda analítica y caracterización de cales",
  },
  {
    denominacionOficial: "Sulfato de Sodio",
    sinonimos: ["SULFATO DE SODIO", "SULFATO DE SODIO ANHIDRO", "SODIUM SULFATE"],
    formulaQuimica: "Na2SO4",
    numeroCAS: "7757-82-6",
    norma: "DS_268",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Agente secante y catalizador",
  },
  {
    denominacionOficial: "Acetona",
    sinonimos: ["ACETONA", "PROPANONA", "DIMETILCETONA", "ACETONE"],
    formulaQuimica: "C3H6O",
    formulasAlternativas: ["CH3COCH3"],
    numeroCAS: "67-64-1",
    norma: "DS_268",
    unidadMedidaDeclaracion: "L",
    descripcionUsoComun: "Solvente de limpieza instrumental y extracción",
  },
  {
    denominacionOficial: "Amoníaco Anhidro / En Solución",
    sinonimos: ["AMONIACO", "HIDROXIDO DE AMONIO", "AMMONIA", "AMMONIUM HYDROXIDE"],
    formulaQuimica: "NH3",
    formulasAlternativas: ["NH4OH"],
    numeroCAS: "7664-41-7",
    norma: "DS_268",
    unidadMedidaDeclaracion: "L",
    descripcionUsoComun: "Ajuste de pH y buffer de acetato de amonio",
  },

  // --- Decreto Legislativo N° 1103 (Minería / Alto Riesgo) ---
  {
    denominacionOficial: "Cianuro de Sodio",
    sinonimos: ["CIANURO DE SODIO", "SODIUM CYANIDE"],
    formulaQuimica: "NaCN",
    numeroCAS: "143-33-9",
    norma: "DL_1103",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Reactivo de alta toxicidad para análisis específicos",
  },
  {
    denominacionOficial: "Cianuro de Potasio",
    sinonimos: ["CIANURO DE POTASIO", "POTASSIUM CYANIDE"],
    formulaQuimica: "KCN",
    numeroCAS: "151-50-8",
    norma: "DL_1103",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Reactivo analítico complejo controlado",
  },
  {
    denominacionOficial: "Mercurio y sus Compuestos",
    sinonimos: [
      "MERCURIO",
      "SULFATO DE MERCURIO",
      "OXIDO DE MERCURIO",
      "MERCURIC SULFATE",
      "MERCURY",
      "SOLUCION ESTANDAR DE MERCURIO",
    ],
    formulaQuimica: "Hg",
    formulasAlternativas: ["HgSO4", "HgO", "HgCl2"],
    numeroCAS: "7439-97-6",
    norma: "DL_1103",
    unidadMedidaDeclaracion: "kg",
    descripcionUsoComun: "Catalizador de digestión Kjeldahl y estándar EAA",
  },
];

/**
 * Normaliza cadenas preservando espacios simples y eliminando tildes y caracteres especiales.
 */
function normalizarTextoParaBusqueda(texto: string): string {
  return (texto || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Normaliza fórmulas químicas para comparar ignorando subíndices, cargas o espacios.
 */
function normalizarFormula(formula: string): string {
  return (formula || "")
    .toUpperCase()
    .replace(/[\s\-_()]/g, "");
}

/**
 * Verifica si un texto contiene un término o frase exacto respetando límites de palabras,
 * evitando falsos positivos (por ejemplo, "Bicarbonato de sodio" no debe coincidir con "Carbonato de sodio").
 */
function contieneTerminoExacto(textoCompleto: string, terminoBuscado: string): boolean {
  const textoNorm = normalizarTextoParaBusqueda(textoCompleto);
  const terminoNorm = normalizarTextoParaBusqueda(terminoBuscado);
  if (!textoNorm || !terminoNorm) return false;

  // Escapar caracteres regex en terminoNorm
  const regexStr = `(^|\\s)${terminoNorm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|\\s)`;
  const regex = new RegExp(regexStr);
  return regex.test(textoNorm);
}

export type DeteccionFiscalizada = {
  esFiscalizado: boolean;
  norma: "DS_268" | "DL_1103" | "NINGUNA";
  denominacionOficial?: string;
  unidadMedidaDeclaracion?: "kg" | "L";
  descripcionUso?: string;
};

/**
 * Regla RN-LAB-27: Detecta automáticamente si una sustancia química está fiscalizada
 * por SUNAT analizando su fórmula química o denominación comercial.
 */
export function detectarSustanciaFiscalizada(
  formula: string,
  nombre: string
): DeteccionFiscalizada {
  const formulaNorm = normalizarFormula(formula || "");

  for (const def of CATALOGO_SUSTANCIAS_SUNAT) {
    // 1. Comparación por fórmula química principal
    if (formulaNorm && normalizarFormula(def.formulaQuimica) === formulaNorm) {
      return {
        esFiscalizado: true,
        norma: def.norma,
        denominacionOficial: def.denominacionOficial,
        unidadMedidaDeclaracion: def.unidadMedidaDeclaracion,
        descripcionUso: def.descripcionUsoComun,
      };
    }

    // 2. Comparación por fórmulas alternativas
    if (formulaNorm && def.formulasAlternativas) {
      for (const alt of def.formulasAlternativas) {
        if (normalizarFormula(alt) === formulaNorm) {
          return {
            esFiscalizado: true,
            norma: def.norma,
            denominacionOficial: def.denominacionOficial,
            unidadMedidaDeclaracion: def.unidadMedidaDeclaracion,
            descripcionUso: def.descripcionUsoComun,
          };
        }
      }
    }

    // 3. Comparación por denominación oficial con límite de palabras
    if (contieneTerminoExacto(nombre, def.denominacionOficial)) {
      return {
        esFiscalizado: true,
        norma: def.norma,
        denominacionOficial: def.denominacionOficial,
        unidadMedidaDeclaracion: def.unidadMedidaDeclaracion,
        descripcionUso: def.descripcionUsoComun,
      };
    }

    // 4. Comparación por sinónimos con límite de palabras
    for (const sinonimo of def.sinonimos) {
      if (contieneTerminoExacto(nombre, sinonimo)) {
        return {
          esFiscalizado: true,
          norma: def.norma,
          denominacionOficial: def.denominacionOficial,
          unidadMedidaDeclaracion: def.unidadMedidaDeclaracion,
          descripcionUso: def.descripcionUsoComun,
        };
      }
    }
  }

  return {
    esFiscalizado: false,
    norma: "NINGUNA",
  };
}
