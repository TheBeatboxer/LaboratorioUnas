import type {
  CalculosSuelo,
  EstadoQC,
  NivelInterpretacion,
  ResultadoParametro,
} from "./types";

/**
 * ------------------------------------------------------------------
 * Motor de Cálculos Químicos, Físicos y Texturales — LIMS UNAS
 * ------------------------------------------------------------------
 * Fórmulas y reglas científicas validadas con:
 * - Manual de Análisis Físico-Químico de Suelos UNAS (2015)
 * - Triángulo Textural USDA oficial (12 clases)
 * - Guía para Muestreo e Interpretación de Suelos MINAM / INIA
 * - Criterios de Suelos Ácidos Tropicales de Selva (Tingo María / Huánuco)
 */

/**
 * Determina la clase textural según el Triángulo Textural USDA
 * a partir de los porcentajes de Arena, Limo y Arcilla.
 *
 * @param arena Porcentaje de arena (%)
 * @param limo Porcentaje de limo (%)
 * @param arcilla Porcentaje de arcilla (%)
 */
export function determinarClaseTexturalUSDA(
  arena: number,
  limo: number,
  arcilla: number,
): { clase: string; valida: boolean; suma: number; mensaje?: string } {
  const suma = Math.round((arena + limo + arcilla) * 100) / 100;

  // Verificación de consistencia textural (RN-LAB-15): 100 ± 2%
  if (suma < 98 || suma > 102) {
    return {
      clase: "Inconsistente",
      valida: false,
      suma,
      mensaje: `La suma de Arena (${arena}%), Limo (${limo}%) y Arcilla (${arcilla}%) es ${suma}%. Debe sumar 100 ± 2%.`,
    };
  }

  // Normalización a base 100% para evitar distorsiones por redondeo de décimas
  const factor = 100 / suma;
  const a = arena * factor;
  const l = limo * factor;
  const ar = arcilla * factor;

  // 1. Arcilla >= 40%
  if (ar >= 40) {
    if (l >= 40) return { clase: "Arcillo Limoso", valida: true, suma };
    if (a >= 45) return { clase: "Arcillo Arenoso", valida: true, suma };
    return { clase: "Arcilloso", valida: true, suma };
  }

  // 2. Arcillo Arenoso límite (35 <= arcilla < 40 y arena >= 45)
  if (ar >= 35 && a >= 45) {
    return { clase: "Arcillo Arenoso", valida: true, suma };
  }

  // 3. Arcilla 27% a 40%
  if (ar >= 27) {
    if (a <= 20) return { clase: "Franco Arcillo Limoso", valida: true, suma };
    if (a >= 45) return { clase: "Franco Arcillo Arenoso", valida: true, suma };
    return { clase: "Franco Arcilloso", valida: true, suma };
  }

  // 4. Franco Arcillo Arenoso (arcilla 20-35%, limo < 28%, arena >= 45%)
  if (ar >= 20 && a >= 45 && l < 28) {
    return { clase: "Franco Arcillo Arenoso", valida: true, suma };
  }

  // 5. Limoso (limo >= 80% y arcilla < 12%)
  if (l >= 80 && ar < 12) {
    return { clase: "Limoso", valida: true, suma };
  }

  // 6. Franco Limoso (limo >= 50% con arcilla 12-27% o limo 50-80% con arcilla < 12%)
  if (l >= 50 && ((ar >= 12 && ar < 27) || ar < 12)) {
    return { clase: "Franco Limoso", valida: true, suma };
  }

  // 7. Franco (arcilla 7-27%, limo 28-50%, arena <= 52%)
  if (ar >= 7 && ar < 27 && l >= 28 && l < 50 && a <= 52) {
    return { clase: "Franco", valida: true, suma };
  }

  // 8. Arenoso (arena >= 85% y limo + 1.5*arcilla < 15%)
  if (a >= 85 && l + 1.5 * ar < 15) {
    return { clase: "Arenoso", valida: true, suma };
  }

  // 9. Areno Franco (arena 70-90% y limo + 1.5*arcilla >= 15% y limo + 2*arcilla < 30%)
  if (a >= 70 && l + 1.5 * ar >= 15 && l + 2 * ar < 30) {
    return { clase: "Areno Franco", valida: true, suma };
  }

  // 10. Franco Arenoso (resto del cuadrante arenoso)
  return { clase: "Franco Arenoso", valida: true, suma };
}

/**
 * Interpreta agronómicamente un resultado según las tablas oficiales del Manual UNAS 2015.
 */
export function interpretarParametroAgronomico(
  codigo: string,
  valor: number,
): { nivel: NivelInterpretacion; rangoTexto: string; descripcion: string } {
  switch (codigo) {
    case "PH":
      if (valor < 4.5)
        return {
          nivel: "MUY_BAJO",
          rangoTexto: "< 4.5",
          descripcion: "Extremadamente ácido. Severa toxicidad de Al/Mn.",
        };
      if (valor < 5.5)
        return {
          nivel: "BAJO",
          rangoTexto: "4.5 - 5.5",
          descripcion: "Fuertemente ácido. Típico de selva; requiere CICE y posible encalado.",
        };
      if (valor <= 6.8)
        return {
          nivel: "NORMAL",
          rangoTexto: "5.5 - 6.8",
          descripcion: "Ligeramente ácido. Rango óptimo para la mayoría de cultivos.",
        };
      if (valor <= 7.5)
        return {
          nivel: "MEDIO",
          rangoTexto: "6.9 - 7.5",
          descripcion: "Neutro a ligeramente alcalino.",
        };
      return {
        nivel: "ALTO",
        rangoTexto: "> 7.5",
        descripcion: "Alcalino / calcáreo. Posible fijación de micronutrientes.",
      };

    case "CE":
      if (valor < 1.0)
        return {
          nivel: "BAJO",
          rangoTexto: "< 1.0 dS/m",
          descripcion: "Efectos salinos despreciables (suelo no salino).",
        };
      if (valor <= 2.0)
        return {
          nivel: "NORMAL",
          rangoTexto: "1.0 - 2.0 dS/m",
          descripcion: "Ligeramente salino. Cultivos muy sensibles pueden afectarse.",
        };
      if (valor <= 4.0)
        return {
          nivel: "MEDIO",
          rangoTexto: "2.1 - 4.0 dS/m",
          descripcion: "Moderadamente salino. Rendimiento restringido en varios cultivos.",
        };
      return {
        nivel: "ALTO",
        rangoTexto: "> 4.0 dS/m",
        descripcion: "Salino. Solo cultivos tolerantes.",
      };

    case "MO":
      if (valor < 2.0)
        return {
          nivel: "BAJO",
          rangoTexto: "< 2.0 %",
          descripcion: "Pobre en materia orgánica. Respuesta alta a abonamiento.",
        };
      if (valor <= 4.0)
        return {
          nivel: "MEDIO",
          rangoTexto: "2.0 - 4.0 %",
          descripcion: "Nivel medio. Mantener con coberturas y reciclaje de biomasa.",
        };
      return {
        nivel: "ALTO",
        rangoTexto: "> 4.0 %",
        descripcion: "Alto contenido orgánico. Buena actividad biológica y estructura.",
      };

    case "P_DISP":
      if (valor < 7.0)
        return {
          nivel: "BAJO",
          rangoTexto: "< 7.0 ppm",
          descripcion: "Deficiente. Fertilización fosfatada indispensable.",
        };
      if (valor <= 14.0)
        return {
          nivel: "MEDIO",
          rangoTexto: "7.0 - 14.0 ppm",
          descripcion: "Medio. Nivel adecuado de mantenimiento.",
        };
      return {
        nivel: "ALTO",
        rangoTexto: "> 14.0 ppm",
        descripcion: "Alto contenido de fósforo disponible.",
      };

    case "K_DISP":
      if (valor < 100)
        return {
          nivel: "BAJO",
          rangoTexto: "< 100 ppm",
          descripcion: "Deficiente en potasio disponible.",
        };
      if (valor <= 200)
        return {
          nivel: "MEDIO",
          rangoTexto: "100 - 200 ppm",
          descripcion: "Nivel medio adecuado.",
        };
      return {
        nivel: "ALTO",
        rangoTexto: "> 200 ppm",
        descripcion: "Alto en potasio disponible.",
      };

    case "CA_CAMB":
      if (valor < 4.0)
        return { nivel: "BAJO", rangoTexto: "< 4.0 cmol(+)/kg", descripcion: "Bajo en calcio." };
      if (valor <= 10.0)
        return { nivel: "MEDIO", rangoTexto: "4.0 - 10.0 cmol(+)/kg", descripcion: "Medio / Adecuado." };
      return { nivel: "ALTO", rangoTexto: "> 10.0 cmol(+)/kg", descripcion: "Alto en calcio." };

    case "MG_CAMB":
      if (valor < 1.0)
        return { nivel: "BAJO", rangoTexto: "< 1.0 cmol(+)/kg", descripcion: "Bajo en magnesio." };
      if (valor <= 3.0)
        return { nivel: "MEDIO", rangoTexto: "1.0 - 3.0 cmol(+)/kg", descripcion: "Medio / Adecuado." };
      return { nivel: "ALTO", rangoTexto: "> 3.0 cmol(+)/kg", descripcion: "Alto en magnesio." };

    case "K_CAMB":
      if (valor < 0.2)
        return { nivel: "BAJO", rangoTexto: "< 0.2 cmol(+)/kg", descripcion: "Bajo." };
      if (valor <= 0.6)
        return { nivel: "MEDIO", rangoTexto: "0.2 - 0.6 cmol(+)/kg", descripcion: "Medio / Adecuado." };
      return { nivel: "ALTO", rangoTexto: "> 0.6 cmol(+)/kg", descripcion: "Alto." };

    case "AL_CAMB":
      if (valor < 0.5)
        return { nivel: "NORMAL", rangoTexto: "< 0.5 cmol(+)/kg", descripcion: "Sin toxicidad." };
      if (valor <= 1.5)
        return { nivel: "MEDIO", rangoTexto: "0.5 - 1.5 cmol(+)/kg", descripcion: "Toxicidad moderada." };
      return {
        nivel: "ALTO",
        rangoTexto: "> 1.5 cmol(+)/kg",
        descripcion: "Severa fitotoxicidad por aluminio en cultivos sensibles.",
      };

    default:
      return {
        nivel: "NORMAL",
        rangoTexto: "—",
        descripcion: "Valor registrado en laboratorio.",
      };
  }
}

function red(num: number | null, decimales = 2): number | null {
  if (num === null || Number.isNaN(num) || !Number.isFinite(num)) return null;
  const factor = 10 ** decimales;
  return Math.round(num * factor) / factor;
}

/**
 * Computa todos los cálculos automáticos de suelos a partir de la lista de resultados crudos.
 */
export function calcularPropiedadesSuelo(
  resultados: ResultadoParametro[],
): CalculosSuelo {
  const map = new Map<string, number>();
  for (const r of resultados) {
    if (r.valorNumerico !== null && !Number.isNaN(r.valorNumerico)) {
      map.set(r.codigoParametro, r.valorNumerico);
    }
  }

  // 1. Textura USDA
  const arena = map.get("ARENA") ?? null;
  const limo = map.get("LIMO") ?? null;
  const arcilla = map.get("ARCILLA") ?? null;

  let claseTextural: string | null = null;
  if (arena !== null && limo !== null && arcilla !== null) {
    const res = determinarClaseTexturalUSDA(arena, limo, arcilla);
    claseTextural = res.clase;
  }

  // 2. Bases cambiables (cmol(+)/kg)
  const ca = map.get("CA_CAMB") ?? null;
  const mg = map.get("MG_CAMB") ?? null;
  const k = map.get("K_CAMB") ?? null;
  const na = map.get("NA_CAMB") ?? null;

  let sumaBases: number | null = null;
  if (ca !== null || mg !== null || k !== null || na !== null) {
    sumaBases = (ca || 0) + (mg || 0) + (k || 0) + (na || 0);
  }

  // 3. Acidez cambiable (Al + H) y CICE
  const al = map.get("AL_CAMB") ?? null;
  const h = map.get("H_CAMB") ?? null;
  const pH = map.get("PH") ?? null;
  const cic7 = map.get("CIC_7") ?? null;

  let acidezCambiable: number | null = null;
  if (al !== null || h !== null) {
    acidezCambiable = (al || 0) + (h || 0);
  }

  let cice: number | null = null;
  if (sumaBases !== null) {
    cice = sumaBases + (acidezCambiable || 0);
  }

  // Bifurcación de CIC según pH (RN-LAB-14)
  const cic = pH !== null && pH > 5.5 ? cic7 : null;

  // 4. Saturaciones (%)
  const capacidadIntercambio = cic !== null && cic > 0 ? cic : cice;
  let saturacionBases: number | null = null;
  if (capacidadIntercambio !== null && capacidadIntercambio > 0 && sumaBases !== null) {
    saturacionBases = (sumaBases / capacidadIntercambio) * 100;
  }

  let saturacionAluminio: number | null = null;
  let alertaToxicidadAluminio = false;
  if (cice !== null && cice > 0 && al !== null) {
    saturacionAluminio = (al / cice) * 100;
    // RN-LAB-17: Saturación de Al > 20% enciende alerta
    if (saturacionAluminio > 20) {
      alertaToxicidadAluminio = true;
    }
  }

  // 5. Relaciones Catiónicas
  let relacionCaMg: number | null = null;
  if (ca !== null && mg !== null && mg > 0) {
    relacionCaMg = ca / mg;
  }

  let relacionMgK: number | null = null;
  if (mg !== null && k !== null && k > 0) {
    relacionMgK = mg / k;
  }

  let relacionCaK: number | null = null;
  if (ca !== null && k !== null && k > 0) {
    relacionCaK = ca / k;
  }

  let relacionCaMgK: number | null = null;
  if (ca !== null && mg !== null && k !== null && k > 0) {
    relacionCaMgK = (ca + mg) / k;
  }

  // 6. Materia Orgánica, Carbono y Nitrógeno (RN-LAB-18)
  const mo = map.get("MO") ?? null;
  let carbonoOrganico: number | null = null;
  let nitrogenoTotalEstimado: number | null = null;
  if (mo !== null) {
    carbonoOrganico = mo / 1.724; // Factor Van Bemmelen
    nitrogenoTotalEstimado = mo * 0.05; // 5% de MO
  }

  return {
    porcentajeArena: red(arena),
    porcentajeLimo: red(limo),
    porcentajeArcilla: red(arcilla),
    claseTextural,
    sumaBases: red(sumaBases),
    cice: red(cice),
    cic: red(cic),
    saturacionBases: red(saturacionBases),
    saturacionAluminio: red(saturacionAluminio),
    alertaToxicidadAluminio,
    relacionCaMg: red(relacionCaMg),
    relacionMgK: red(relacionMgK),
    relacionCaK: red(relacionCaK),
    relacionCaMgK: red(relacionCaMgK),
    carbonoOrganico: red(carbonoOrganico),
    nitrogenoTotalEstimado: red(nitrogenoTotalEstimado),
  };
}

/**
 * Calcula el Error Relativo Porcentual (RPD) para duplicados analíticos
 * de acuerdo a los criterios de aseguramiento de calidad del manual UNAS 2015.
 *
 * Fórmula: RPD = (|V1 - V2| / ((V1 + V2) / 2)) * 100
 * Criterios (RN-LAB-18):
 * - RPD <= 10.0%: APROBADO (Excelente precisión analítica)
 * - 10.0% < RPD <= 15.0%: OBSERVADO (Requiere justificación técnica)
 * - RPD > 15.0%: RECHAZADO (Supera tolerancia; repetición obligatoria del ensayo)
 */
export function calcularRPD(
  valorOriginal: number,
  valorControl: number,
  toleranciaMaxima = 10.0,
): {
  rpd: number;
  estado: EstadoQC;
  mensaje: string;
} {
  const promedio = (valorOriginal + valorControl) / 2;
  if (promedio === 0) {
    return {
      rpd: 0,
      estado: "APROBADO",
      mensaje: "Ambos valores son 0. Precisión idéntica.",
    };
  }

  const rpd =
    Math.round((Math.abs(valorOriginal - valorControl) / promedio) * 10000) / 100;

  if (rpd <= toleranciaMaxima) {
    return {
      rpd,
      estado: "APROBADO",
      mensaje: `RPD ${rpd}% ≤ ${toleranciaMaxima}%. Aceptado según tolerancia UNAS 2015.`,
    };
  }

  if (rpd <= toleranciaMaxima + 5.0) {
    return {
      rpd,
      estado: "OBSERVADO",
      mensaje: `RPD ${rpd}% entre ${toleranciaMaxima}% y ${
        toleranciaMaxima + 5.0
      }%. Observado; requiere justificación.`,
    };
  }

  return {
    rpd,
    estado: "RECHAZADO",
    mensaje: `RPD ${rpd}% > ${
      toleranciaMaxima + 5.0
    }%. Excede la tolerancia permitida. Repetición obligatoria.`,
  };
}
