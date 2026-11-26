import fs from "node:fs/promises";
import path from "node:path";
import {
  seedAguaDestilada,
  seedAnalisis,
  seedConfiguracionRCBF,
  seedControlesCalidad,
  seedData,
  seedEventos,
  seedInformes,
  seedInstituciones,
  seedKardex,
  seedLotesReactivos,
  seedMuestras,
  seedOperacionesSUNAT,
  seedOrdenes,
  seedPagos,
  seedPersonas,
  seedPrestamos,
  seedReactivos,
  seedVisitasGuiadas,
} from "./seed";
import { SERVICIOS_SEED } from "./servicios-seed";
import { CATEGORIAS_BASE, UNIDADES_BASE } from "./types";
import type { DB } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

declare global {
  // eslint-disable-next-line no-var
  var __inventarioDb: DB | undefined;
}

/**
 * Normaliza cualquier estado previo de la base de datos JSON de forma idempotente,
 * garantizando que contenga todos los arrays y entidades de la Ola 1 y Ola 2 sin romper
 * los datos existentes de inventario.
 */
export function normalizar(db: Partial<DB>): DB {
  return {
    bienes: db.bienes ?? [],
    ambientes: db.ambientes ?? [],
    categorias: db.categorias?.length ? db.categorias : CATEGORIAS_BASE,
    unidades: db.unidades?.length ? db.unidades : UNIDADES_BASE,
    personas: db.personas?.length ? db.personas : seedPersonas,
    instituciones: db.instituciones?.length ? db.instituciones : seedInstituciones,
    servicios: db.servicios?.length ? db.servicios : SERVICIOS_SEED,
    ordenes: db.ordenes?.length ? db.ordenes : seedOrdenes,
    muestras: db.muestras?.length ? db.muestras : seedMuestras,
    eventos: db.eventos?.length ? db.eventos : seedEventos,
    analisis: db.analisis?.length ? db.analisis : seedAnalisis,
    controlesCalidad: db.controlesCalidad?.length ? db.controlesCalidad : seedControlesCalidad,
    informes: db.informes?.length ? db.informes : seedInformes,
    pagos: db.pagos?.length ? db.pagos : seedPagos,
    // Ola 3:
    reactivos: db.reactivos?.length ? db.reactivos : seedReactivos,
    lotesReactivos: db.lotesReactivos?.length ? db.lotesReactivos : seedLotesReactivos,
    kardex: db.kardex?.length ? db.kardex : seedKardex,
    operacionesSUNAT: db.operacionesSUNAT?.length ? db.operacionesSUNAT : seedOperacionesSUNAT,
    configuracionRCBF: db.configuracionRCBF ?? seedConfiguracionRCBF,
    prestamos: db.prestamos?.length ? db.prestamos : seedPrestamos,
    aguaDestilada: db.aguaDestilada?.length ? db.aguaDestilada : seedAguaDestilada,
    visitasGuiadas: db.visitasGuiadas?.length ? db.visitasGuiadas : seedVisitasGuiadas,
  };
}

/**
 * Persistencia simple en archivo JSON.
 * La interfaz (readDb/writeDb) se mantiene separada de las páginas y acciones
 * para poder reemplazarla por PostgreSQL + Prisma sin tocar la UI.
 */
export async function readDb(): Promise<DB> {
  if (globalThis.__inventarioDb) return globalThis.__inventarioDb;

  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<DB>;
    const normalized = normalizar(parsed);
    globalThis.__inventarioDb = normalized;
    return normalized;
  } catch {
    const db = seedData();
    await writeDb(db);
    return db;
  }
}

export async function writeDb(db: DB): Promise<void> {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmp, DB_PATH);
  globalThis.__inventarioDb = db;
}

export async function resetDb(): Promise<void> {
  globalThis.__inventarioDb = undefined;
  try {
    await fs.unlink(DB_PATH);
  } catch {
    // archivo inexistente: no hay nada que borrar
  }
}
