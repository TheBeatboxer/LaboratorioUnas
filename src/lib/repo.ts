import { readDb, writeDb } from "./db";
import { detectarSustanciaFiscalizada } from "./sunat-catalogo";
import type {
  Ambiente,
  AnalisisEnsayo,
  Bien,
  CalculosSuelo,
  CondicionBien,
  ConfiguracionRCBF,
  ControlCalidad,
  DB,
  EstadoAnalisis,
  EstadoBien,
  EstadoInforme,
  EstadoLote,
  EstadoMuestra,
  EstadoOrden,
  EstadoPrestamo,
  EstadoQC,
  EventoCustodia,
  InformeEnsayo,
  Institucion,
  ItemPrestamo,
  LoteReactivo,
  Matriz,
  MetodoPago,
  Movimiento,
  MovimientoKardex,
  Muestra,
  Orden,
  OrdenLinea,
  PagoRegistro,
  Persona,
  PrestamoMaterial,
  Procedencia,
  Reactivo,
  RegistroAguaDestilada,
  RegistroOperacionSUNAT,
  ResultadoParametro,
  Servicio,
  Situacion,
  TipoComprobante,
  TipoDocumento,
  TipoEventoCustodia,
  TipoInstitucion,
  TipoLinea,
  TipoMovimientoKardex,
  TipoOperacionSUNAT,
  TipoPersona,
  TipoQC,
  VisitaGuiada,
} from "./types";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function randomToken(length = 10): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

function nuevoId(prefijo: string): string {
  return `${prefijo}-${Date.now().toString(36)}-${randomToken(4)}`;
}

function movimiento(
  tipo: Movimiento["tipo"],
  detalle: string,
  usuario: string,
): Movimiento {
  return { id: nuevoId("mov"), tipo, detalle, usuario, fecha: new Date().toISOString() };
}

export function siguienteCodigo(db: DB): string {
  const year = new Date().getFullYear();
  const prefix = `LS-${year}-`;
  const max = db.bienes
    .filter((b) => b.codigo.startsWith(prefix))
    .reduce((acc, b) => {
      const n = Number.parseInt(b.codigo.slice(prefix.length), 10);
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

export function tokenUnico(db: DB): string {
  let token = randomToken();
  while (db.bienes.some((b) => b.token === token)) token = randomToken();
  return token;
}

/* ----------------------------- Consultas ----------------------------- */

export async function listarBienes(): Promise<Bien[]> {
  const db = await readDb();
  return [...db.bienes].sort((a, b) => a.codigo.localeCompare(b.codigo));
}

export async function listarAmbientes(): Promise<Ambiente[]> {
  const db = await readDb();
  return [...db.ambientes].sort((a, b) => a.codigo.localeCompare(b.codigo));
}

export async function obtenerBien(id: string): Promise<Bien | undefined> {
  const db = await readDb();
  return db.bienes.find((b) => b.id === id);
}

export async function obtenerBienPorToken(token: string): Promise<Bien | undefined> {
  const db = await readDb();
  return db.bienes.find((b) => b.token === token);
}

export async function obtenerAmbiente(id: string): Promise<Ambiente | undefined> {
  const db = await readDb();
  return db.ambientes.find((a) => a.id === id);
}

export async function listarCategorias(): Promise<string[]> {
  const db = await readDb();
  return db.categorias;
}

export async function listarUnidades(): Promise<string[]> {
  const db = await readDb();
  return db.unidades;
}

/* ----------------------------- Bienes ----------------------------- */

export type BienInput = {
  nombre: string;
  descripcion: string;
  categoria: string;
  marca: string;
  modelo: string;
  numeroSerie: string;
  ambienteId: string | null;
  estado: EstadoBien;
  situacion: Situacion;
  cantidad: number;
  unidad: string;
  fechaAdquisicion: string;
  valorReferencial: number | null;
  proveedor: string;
  publicado: boolean;
  observacionesPublicas: string;
  observacionesInternas: string;
  fotoUrl: string;
};

export async function crearBien(
  input: BienInput,
  usuario: string,
): Promise<Bien> {
  const db = await readDb();
  const now = new Date().toISOString();
  const bien: Bien = {
    ...input,
    id: nuevoId("bien"),
    codigo: siguienteCodigo(db),
    token: tokenUnico(db),
    createdAt: now,
    updatedAt: now,
    historial: [movimiento("ALTA", "Registro del bien en el inventario.", usuario)],
  };
  db.bienes.push(bien);
  await writeDb(db);
  return bien;
}

export async function actualizarBien(
  id: string,
  input: BienInput,
  usuario: string,
): Promise<Bien | undefined> {
  const db = await readDb();
  const bien = db.bienes.find((b) => b.id === id);
  if (!bien) return undefined;

  const movimientos: Movimiento[] = [];

  if (bien.ambienteId !== input.ambienteId) {
    const origen = db.ambientes.find((a) => a.id === bien.ambienteId)?.nombre ?? "Sin ambiente";
    const destino = db.ambientes.find((a) => a.id === input.ambienteId)?.nombre ?? "Sin ambiente";
    movimientos.push(
      movimiento("TRASLADO", `Traslado de "${origen}" a "${destino}".`, usuario),
    );
  }
  if (bien.estado !== input.estado || bien.situacion !== input.situacion) {
    movimientos.push(
      movimiento(
        "CAMBIO_ESTADO",
        `Estado: ${bien.estado} → ${input.estado}. Situación: ${bien.situacion} → ${input.situacion}.`,
        usuario,
      ),
    );
  }

  Object.assign(bien, input);
  bien.updatedAt = new Date().toISOString();
  bien.historial = [...movimientos, ...bien.historial];

  await writeDb(db);
  return bien;
}

export async function cambiarPublicacion(
  id: string,
  publicado: boolean,
  usuario: string,
): Promise<void> {
  const db = await readDb();
  const bien = db.bienes.find((b) => b.id === id);
  if (!bien) return;
  bien.publicado = publicado;
  bien.updatedAt = new Date().toISOString();
  bien.historial.unshift(
    movimiento(
      "PUBLICACION",
      publicado ? "Bien publicado en el catálogo público." : "Bien oculto del catálogo público.",
      usuario,
    ),
  );
  await writeDb(db);
}

export async function darDeBaja(id: string, motivo: string, usuario: string): Promise<void> {
  const db = await readDb();
  const bien = db.bienes.find((b) => b.id === id);
  if (!bien) return;
  bien.situacion = "BAJA";
  bien.publicado = false;
  bien.updatedAt = new Date().toISOString();
  bien.historial.unshift(
    movimiento("BAJA", `Baja del bien. Motivo: ${motivo}`, usuario),
  );
  await writeDb(db);
}

/* ----------------------------- Ambientes ----------------------------- */

export type AmbienteInput = {
  codigo: string;
  nombre: string;
  tipo: string;
  piso: string;
  descripcion: string;
  responsable: string;
  publico: boolean;
};

export async function crearAmbiente(input: AmbienteInput): Promise<Ambiente> {
  const db = await readDb();
  const ambiente: Ambiente = {
    ...input,
    id: nuevoId("amb"),
    createdAt: new Date().toISOString(),
  };
  db.ambientes.push(ambiente);
  await writeDb(db);
  return ambiente;
}

export async function actualizarAmbiente(
  id: string,
  input: AmbienteInput,
): Promise<Ambiente | undefined> {
  const db = await readDb();
  const ambiente = db.ambientes.find((a) => a.id === id);
  if (!ambiente) return undefined;
  Object.assign(ambiente, input);
  await writeDb(db);
  return ambiente;
}

/* ----------------------------- Personas ----------------------------- */

export type PersonaInput = {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  email: string;
  direccion: string;
  tipo: TipoPersona;
  facultad: string;
  institucionId: string | null;
};

export async function listarPersonas(query?: string): Promise<Persona[]> {
  const db = await readDb();
  let list = [...db.personas];
  if (query && query.trim()) {
    const q = query.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.nombres.toLowerCase().includes(q) ||
        p.apellidos.toLowerCase().includes(q) ||
        p.numeroDocumento.toLowerCase().includes(q) ||
        p.telefono.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q),
    );
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function obtenerPersona(id: string): Promise<Persona | undefined> {
  const db = await readDb();
  return db.personas.find((p) => p.id === id);
}

export async function crearPersona(input: PersonaInput): Promise<Persona> {
  const db = await readDb();
  const dup = db.personas.find(
    (p) =>
      p.tipoDocumento === input.tipoDocumento &&
      p.numeroDocumento === input.numeroDocumento,
  );
  if (dup) {
    throw new Error(
      `Ya existe una persona registrada con ${input.tipoDocumento} ${input.numeroDocumento}: ${dup.nombres} ${dup.apellidos}`,
    );
  }

  const now = new Date().toISOString();
  const persona: Persona = {
    ...input,
    id: nuevoId("per"),
    createdAt: now,
    updatedAt: now,
  };
  db.personas.unshift(persona);
  await writeDb(db);
  return persona;
}

export async function actualizarPersona(
  id: string,
  input: PersonaInput,
): Promise<Persona | undefined> {
  const db = await readDb();
  const persona = db.personas.find((p) => p.id === id);
  if (!persona) return undefined;

  const dup = db.personas.find(
    (p) =>
      p.id !== id &&
      p.tipoDocumento === input.tipoDocumento &&
      p.numeroDocumento === input.numeroDocumento,
  );
  if (dup) {
    throw new Error(
      `El ${input.tipoDocumento} ${input.numeroDocumento} ya está asignado a otra persona.`,
    );
  }

  Object.assign(persona, {
    ...input,
    updatedAt: new Date().toISOString(),
  });
  await writeDb(db);
  return persona;
}

/* ----------------------------- Instituciones ----------------------------- */

export type InstitucionInput = {
  ruc: string;
  razonSocial: string;
  tipo: TipoInstitucion;
  direccion: string;
  telefono: string;
  email: string;
};

export async function listarInstituciones(
  query?: string,
): Promise<Institucion[]> {
  const db = await readDb();
  let list = [...db.instituciones];
  if (query && query.trim()) {
    const q = query.toLowerCase().trim();
    list = list.filter(
      (ins) =>
        ins.razonSocial.toLowerCase().includes(q) ||
        ins.ruc.toLowerCase().includes(q) ||
        ins.email.toLowerCase().includes(q),
    );
  }
  return list.sort((a, b) => a.razonSocial.localeCompare(b.razonSocial));
}

export async function obtenerInstitucion(
  id: string,
): Promise<Institucion | undefined> {
  const db = await readDb();
  return db.instituciones.find((i) => i.id === id);
}

export async function crearInstitucion(
  input: InstitucionInput,
): Promise<Institucion> {
  const db = await readDb();
  const dup = db.instituciones.find((i) => i.ruc === input.ruc);
  if (dup) {
    throw new Error(
      `Ya existe una institución registrada con RUC ${input.ruc}: ${dup.razonSocial}`,
    );
  }

  const institucion: Institucion = {
    ...input,
    id: nuevoId("ins"),
    createdAt: new Date().toISOString(),
  };
  db.instituciones.push(institucion);
  await writeDb(db);
  return institucion;
}

export async function actualizarInstitucion(
  id: string,
  input: InstitucionInput,
): Promise<Institucion | undefined> {
  const db = await readDb();
  const inst = db.instituciones.find((i) => i.id === id);
  if (!inst) return undefined;

  const dup = db.instituciones.find((i) => i.id !== id && i.ruc === input.ruc);
  if (dup) {
    throw new Error(
      `El RUC ${input.ruc} ya está asignado a otra institución.`,
    );
  }

  Object.assign(inst, {
    ...input,
    updatedAt: new Date().toISOString(),
  });
  await writeDb(db);
  return inst;
}

/* ----------------------------- Servicios ----------------------------- */

export async function listarServicios(filtros?: {
  matriz?: Matriz;
  query?: string;
  soloActivos?: boolean;
}): Promise<Servicio[]> {
  const db = await readDb();
  let list = [...db.servicios];

  if (filtros?.matriz) {
    list = list.filter((s) => s.matriz === filtros.matriz);
  }
  if (filtros?.soloActivos) {
    list = list.filter((s) => s.activo);
  }
  if (filtros?.query && filtros.query.trim()) {
    const q = filtros.query.toLowerCase().trim();
    list = list.filter(
      (s) =>
        s.nombre.toLowerCase().includes(q) ||
        s.codigo.toLowerCase().includes(q) ||
        s.metodo.toLowerCase().includes(q) ||
        s.grupo.toLowerCase().includes(q),
    );
  }

  return list.sort((a, b) => a.codigo.localeCompare(b.codigo));
}

export async function obtenerServicio(id: string): Promise<Servicio | undefined> {
  const db = await readDb();
  return db.servicios.find((s) => s.id === id || s.codigo === id);
}

/**
 * Calcula el precio unitario según tramos por volumen (RN-LAB-06).
 * Si el servicio no tiene tramos configurados, retorna su precioBase.
 */
export function calcularPrecioUnitario(
  servicio: Servicio,
  cantidadTotal: number,
): number {
  if (!servicio.tramos || servicio.tramos.length === 0) {
    return servicio.precioBase;
  }
  for (const tramo of servicio.tramos) {
    if (
      cantidadTotal >= tramo.desde &&
      (tramo.hasta === null || cantidadTotal <= tramo.hasta)
    ) {
      return tramo.precio;
    }
  }
  return servicio.precioBase;
}

/* ----------------------------- Órdenes y Cotizaciones ----------------------------- */

export function siguienteCodigoOrden(db: DB): string {
  const year = new Date().getFullYear();
  const prefix = `OS-${year}-`;
  const max = db.ordenes
    .filter((o) => o.codigo.startsWith(prefix))
    .reduce((acc, o) => {
      const n = Number.parseInt(o.codigo.slice(prefix.length), 10);
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

export async function listarOrdenes(query?: string): Promise<Orden[]> {
  const db = await readDb();
  let list = [...db.ordenes];
  if (query && query.trim()) {
    const q = query.toLowerCase().trim();
    list = list.filter(
      (o) =>
        o.codigo.toLowerCase().includes(q) ||
        o.observaciones.toLowerCase().includes(q),
    );
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function obtenerOrden(id: string): Promise<Orden | undefined> {
  const db = await readDb();
  return db.ordenes.find((o) => o.id === id || o.codigo === id);
}

export type OrdenInput = {
  personaId: string;
  institucionId?: string | null;
  lineas: Array<{
    tipo: TipoLinea;
    servicioId?: string | null;
    descripcion: string;
    cantidad: number;
    precioUnitario: number;
  }>;
  adelanto?: number;
  observaciones?: string;
  estado?: EstadoOrden;
};

export async function crearOrden(input: OrdenInput): Promise<Orden> {
  const db = await readDb();
  const codigo = siguienteCodigoOrden(db);
  const now = new Date().toISOString();

  let subtotal = 0;
  const lineas: OrdenLinea[] = input.lineas.map((l) => {
    const cant = Math.max(1, l.cantidad);
    const precio = Math.max(0, l.precioUnitario);
    const lineaSubtotal = cant * precio;
    subtotal += lineaSubtotal;
    return {
      id: nuevoId("lin"),
      tipo: l.tipo,
      servicioId: l.servicioId ?? null,
      descripcion: l.descripcion,
      cantidad: cant,
      precioUnitario: precio,
      subtotal: lineaSubtotal,
    };
  });

  const total = subtotal;
  const adelanto = Math.max(0, input.adelanto ?? 0);
  const saldo = Math.max(0, total - adelanto);

  const orden: Orden = {
    id: nuevoId("ord"),
    codigo,
    personaId: input.personaId,
    institucionId: input.institucionId ?? null,
    fecha: now.slice(0, 10),
    estado: input.estado ?? "BORRADOR",
    lineas,
    subtotal,
    total,
    adelanto,
    saldo,
    observaciones: input.observaciones ?? "",
    createdAt: now,
    updatedAt: now,
  };

  db.ordenes.unshift(orden);
  await writeDb(db);
  return orden;
}

export async function cambiarEstadoOrden(
  id: string,
  nuevoEstado: EstadoOrden,
): Promise<Orden> {
  const db = await readDb();
  const orden = db.ordenes.find((o) => o.id === id);
  if (!orden) throw new Error("Orden no encontrada");

  if (orden.estado === "ANULADA") {
    throw new Error("No se puede modificar una orden anulada");
  }

  orden.estado = nuevoEstado;
  orden.updatedAt = new Date().toISOString();
  await writeDb(db);
  return orden;
}

export async function anularOrden(id: string, motivo: string): Promise<Orden> {
  const db = await readDb();
  const orden = db.ordenes.find((o) => o.id === id);
  if (!orden) throw new Error("Orden no encontrada");

  orden.estado = "ANULADA";
  orden.observaciones = orden.observaciones
    ? `${orden.observaciones} | Anulada: ${motivo}`
    : `Anulada: ${motivo}`;
  orden.updatedAt = new Date().toISOString();
  await writeDb(db);
  return orden;
}

/* ----------------------------- Muestras y Cadena de Custodia ----------------------------- */

export function siguienteCodigoMuestra(db: DB, matriz: Matriz): string {
  const matrizCodeMap: Record<Matriz, string> = {
    SUELO: "SUE",
    FOLIAR: "FOL",
    AGUA: "AGU",
    ABONO: "ABO",
    ENMIENDA: "ENM",
  };
  const prefixMatriz = matrizCodeMap[matriz] || "SUE";
  const year = new Date().getFullYear();
  const prefix = `M-${prefixMatriz}-${year}-`;

  const max = db.muestras
    .filter((m) => m.codigo.startsWith(prefix))
    .reduce((acc, m) => {
      const n = Number.parseInt(m.codigo.slice(prefix.length), 10);
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);

  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

export function tokenUnicoMuestra(db: DB): string {
  let token = randomToken();
  while (db.muestras.some((m) => m.token === token)) token = randomToken();
  return token;
}

export type MuestraInput = {
  ordenId: string;
  personaId: string;
  matriz: Matriz;
  tipoMuestra: string;
  procedencia: Procedencia;
  codigoCampo?: string;
  profundidad?: string;
  area?: string;
  fechaMuestreo?: string;
  cultivoActual?: string;
  cultivoAnterior?: string;
  edadCultivo?: string;
  datosMatriz?: Record<string, string>;
  servicios?: string[];
  cantidadRecibida: string;
  condicion: string;
  observaciones?: string;
  usuario: string;
};

export async function crearMuestra(input: MuestraInput): Promise<Muestra> {
  const db = await readDb();
  const codigo = siguienteCodigoMuestra(db, input.matriz);
  const token = tokenUnicoMuestra(db);
  const now = new Date().toISOString();

  if (!input.personaId) {
    throw new Error(
      "Toda muestra debe tener una persona identificada (RN-LAB-01).",
    );
  }
  if (
    !input.procedencia.departamento ||
    !input.procedencia.provincia ||
    !input.procedencia.distrito
  ) {
    throw new Error(
      "Debe especificarse la procedencia mínima (departamento, provincia, distrito) (RN-LAB-02).",
    );
  }

  const id = nuevoId("mue");
  const muestra: Muestra = {
    id,
    codigo,
    token,
    ordenId: input.ordenId,
    personaId: input.personaId,
    matriz: input.matriz,
    tipoMuestra: input.tipoMuestra || input.matriz.toLowerCase(),
    procedencia: input.procedencia,
    codigoCampo: input.codigoCampo ?? "",
    profundidad: input.profundidad ?? "",
    area: input.area ?? "",
    fechaMuestreo: input.fechaMuestreo || now.slice(0, 10),
    cultivoActual: input.cultivoActual ?? "",
    cultivoAnterior: input.cultivoAnterior ?? "",
    edadCultivo: input.edadCultivo ?? "",
    datosMatriz: input.datosMatriz ?? {},
    servicios: input.servicios ?? [],
    cantidadRecibida: input.cantidadRecibida || "800 g",
    condicion: input.condicion || "Íntegra",
    estado: "RECIBIDA",
    observaciones: input.observaciones ?? "",
    createdAt: now,
    updatedAt: now,
  };

  db.muestras.unshift(muestra);

  const primerEvento: EventoCustodia = {
    id: nuevoId("evc"),
    muestraId: id,
    tipo: "RECEPCION",
    detalle: `Muestra recibida en ventanilla del laboratorio. Cantidad: ${muestra.cantidadRecibida}. Condición: ${muestra.condicion}.`,
    usuario: input.usuario,
    fecha: now,
  };
  db.eventos.push(primerEvento);

  await writeDb(db);
  return muestra;
}

export async function cambiarEstadoMuestra(
  muestraId: string,
  nuevoEstado: EstadoMuestra,
  detalle: string,
  usuario: string,
): Promise<Muestra> {
  const db = await readDb();
  const muestra = db.muestras.find((m) => m.id === muestraId);
  if (!muestra) throw new Error("Muestra no encontrada");

  if (muestra.estado === "ANULADA") {
    throw new Error("No se puede modificar una muestra anulada");
  }

  const now = new Date().toISOString();
  muestra.estado = nuevoEstado;
  muestra.updatedAt = now;

  let tipoEvento: TipoEventoCustodia = "OBSERVACION";
  if (nuevoEstado === "RECIBIDA") tipoEvento = "RECEPCION";
  else if (nuevoEstado === "EN_VERIFICACION") tipoEvento = "VERIFICACION";
  else if (nuevoEstado === "ACEPTADA") tipoEvento = "ACEPTACION";
  else if (nuevoEstado === "RECHAZADA") tipoEvento = "RECHAZO";
  else if (nuevoEstado === "EN_ANALISIS") tipoEvento = "ANALISIS";
  else if (nuevoEstado === "RESULTADO_LISTO") tipoEvento = "RESULTADO";
  else if (nuevoEstado === "ENTREGADA") tipoEvento = "ENTREGA";

  const evento: EventoCustodia = {
    id: nuevoId("evc"),
    muestraId,
    tipo: tipoEvento,
    detalle: detalle || `Estado cambiado a ${nuevoEstado}`,
    usuario,
    fecha: now,
  };
  db.eventos.push(evento);

  await writeDb(db);
  return muestra;
}

export async function registrarEventoCustodia(
  muestraId: string,
  tipo: TipoEventoCustodia,
  detalle: string,
  usuario: string,
): Promise<EventoCustodia> {
  const db = await readDb();
  const muestra = db.muestras.find((m) => m.id === muestraId);
  if (!muestra) throw new Error("Muestra no encontrada");

  const now = new Date().toISOString();
  const evento: EventoCustodia = {
    id: nuevoId("evc"),
    muestraId,
    tipo,
    detalle,
    usuario,
    fecha: now,
  };
  db.eventos.push(evento);
  muestra.updatedAt = now;

  await writeDb(db);
  return evento;
}

export async function listarMuestras(filtros?: {
  matriz?: Matriz;
  estado?: EstadoMuestra;
  ordenId?: string;
  personaId?: string;
  query?: string;
}): Promise<Muestra[]> {
  const db = await readDb();
  let list = [...db.muestras];

  if (filtros?.matriz) {
    list = list.filter((m) => m.matriz === filtros.matriz);
  }
  if (filtros?.estado) {
    list = list.filter((m) => m.estado === filtros.estado);
  }
  if (filtros?.ordenId) {
    list = list.filter((m) => m.ordenId === filtros.ordenId);
  }
  if (filtros?.personaId) {
    list = list.filter((m) => m.personaId === filtros.personaId);
  }
  if (filtros?.query && filtros.query.trim()) {
    const q = filtros.query.toLowerCase().trim();
    list = list.filter(
      (m) =>
        m.codigo.toLowerCase().includes(q) ||
        m.codigoCampo.toLowerCase().includes(q) ||
        m.tipoMuestra.toLowerCase().includes(q) ||
        m.cultivoActual.toLowerCase().includes(q) ||
        m.procedencia.distrito.toLowerCase().includes(q) ||
        m.procedencia.provincia.toLowerCase().includes(q),
    );
  }

  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function obtenerMuestra(id: string): Promise<Muestra | undefined> {
  const db = await readDb();
  return db.muestras.find((m) => m.id === id || m.codigo === id || m.token === id);
}

export async function obtenerEventosCustodia(
  muestraId: string,
): Promise<EventoCustodia[]> {
  const db = await readDb();
  return db.eventos
    .filter((e) => e.muestraId === muestraId)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/* ----------------------------- Ola 2: Análisis y Ensayos ----------------------------- */

export function siguienteCodigoInforme(db: DB): string {
  const year = new Date().getFullYear();
  const prefix = `INF-${year}-`;
  const max = (db.informes || [])
    .filter((inf) => inf.codigo.startsWith(prefix))
    .reduce((acc, inf) => {
      const n = Number.parseInt(inf.codigo.slice(prefix.length), 10);
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
}

export function tokenInformeUnico(db: DB): string {
  let token = randomToken(12);
  while ((db.informes || []).some((inf) => inf.token === token)) token = randomToken(12);
  return token;
}

export async function listarAnalisis(filtros?: {
  muestraId?: string;
  ordenId?: string;
  estado?: EstadoAnalisis;
  matriz?: Matriz;
}): Promise<AnalisisEnsayo[]> {
  const db = await readDb();
  let list = [...(db.analisis || [])];
  if (filtros?.muestraId) list = list.filter((a) => a.muestraId === filtros.muestraId);
  if (filtros?.ordenId) list = list.filter((a) => a.ordenId === filtros.ordenId);
  if (filtros?.estado) list = list.filter((a) => a.estado === filtros.estado);
  if (filtros?.matriz) list = list.filter((a) => a.matriz === filtros.matriz);
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function obtenerAnalisis(id: string): Promise<AnalisisEnsayo | undefined> {
  const db = await readDb();
  return (db.analisis || []).find((a) => a.id === id);
}

export async function obtenerAnalisisPorMuestra(
  muestraId: string,
): Promise<AnalisisEnsayo | undefined> {
  const db = await readDb();
  return (db.analisis || []).find((a) => a.muestraId === muestraId);
}

export type CrearAnalisisInput = {
  muestraId: string;
  ordenId: string;
  matriz: Matriz;
  analista: string;
  estado?: EstadoAnalisis;
  resultados?: ResultadoParametro[];
  calculos?: CalculosSuelo | null;
  observacionesTecnicas?: string;
};

export async function crearAnalisis(input: CrearAnalisisInput): Promise<AnalisisEnsayo> {
  const db = await readDb();
  const now = new Date().toISOString();
  const nuevo: AnalisisEnsayo = {
    id: nuevoId("ans"),
    muestraId: input.muestraId,
    ordenId: input.ordenId,
    matriz: input.matriz,
    analista: input.analista.trim(),
    fechaInicio: now,
    fechaFin: null,
    estado: input.estado ?? "BORRADOR",
    resultados: input.resultados ?? [],
    calculos: input.calculos ?? null,
    observacionesTecnicas: input.observacionesTecnicas?.trim() ?? "",
    createdAt: now,
    updatedAt: now,
  };
  db.analisis = [nuevo, ...(db.analisis || [])];
  await writeDb(db);
  return nuevo;
}


export async function actualizarAnalisis(
  id: string,
  patch: Partial<Omit<AnalisisEnsayo, "id" | "muestraId" | "ordenId" | "createdAt">>,
): Promise<AnalisisEnsayo> {
  const db = await readDb();
  const idx = (db.analisis || []).findIndex((a) => a.id === id);
  if (idx === -1) throw new Error("Análisis no encontrado.");
  const now = new Date().toISOString();
  const actualizado: AnalisisEnsayo = {
    ...db.analisis[idx],
    ...patch,
    updatedAt: now,
  };
  db.analisis[idx] = actualizado;
  await writeDb(db);
  return actualizado;
}

/* ----------------------------- Ola 2: Control de Calidad (QC) ----------------------------- */

export async function listarControlesCalidad(filtros?: {
  analisisId?: string;
  muestraId?: string;
}): Promise<ControlCalidad[]> {
  const db = await readDb();
  let list = [...(db.controlesCalidad || [])];
  if (filtros?.analisisId) list = list.filter((qc) => qc.analisisId === filtros.analisisId);
  if (filtros?.muestraId) list = list.filter((qc) => qc.muestraId === filtros.muestraId);
  return list.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export type CrearQCInput = Omit<ControlCalidad, "id">;

export async function crearControlCalidad(input: CrearQCInput): Promise<ControlCalidad> {
  const db = await readDb();
  const nuevo: ControlCalidad = {
    ...input,
    id: nuevoId("qc"),
  };
  db.controlesCalidad = [nuevo, ...(db.controlesCalidad || [])];
  await writeDb(db);
  return nuevo;
}


export async function eliminarControlCalidad(id: string): Promise<boolean> {
  const db = await readDb();
  const inicial = (db.controlesCalidad || []).length;
  db.controlesCalidad = (db.controlesCalidad || []).filter((qc) => qc.id !== id);
  if (db.controlesCalidad.length !== inicial) {
    await writeDb(db);
    return true;
  }
  return false;
}

/* ----------------------------- Ola 2: Informes Oficiales ----------------------------- */

export async function listarInformes(filtros?: {
  muestraId?: string;
  ordenId?: string;
  estado?: EstadoInforme;
}): Promise<InformeEnsayo[]> {
  const db = await readDb();
  let list = [...(db.informes || [])];
  if (filtros?.muestraId) list = list.filter((i) => i.muestraId === filtros.muestraId);
  if (filtros?.ordenId) list = list.filter((i) => i.ordenId === filtros.ordenId);
  if (filtros?.estado) list = list.filter((i) => i.estado === filtros.estado);
  return list.sort((a, b) => b.fechaEmision.localeCompare(a.fechaEmision));
}

export async function obtenerInforme(id: string): Promise<InformeEnsayo | undefined> {
  const db = await readDb();
  return (db.informes || []).find((i) => i.id === id || i.codigo === id || i.token === id);
}

export async function obtenerInformePorMuestra(
  muestraId: string,
): Promise<InformeEnsayo | undefined> {
  const db = await readDb();
  return (db.informes || []).find((i) => i.muestraId === muestraId);
}

export type CrearInformeInput = {
  muestraId: string;
  ordenId: string;
  version?: number;
  jefeLaboratorio: string;
  analistaResponsable: string;
  interpretacionGeneral?: string;
  recomendaciones?: string;
  observaciones?: string;
};

export async function crearInforme(input: CrearInformeInput): Promise<InformeEnsayo> {
  const db = await readDb();
  const codigo = siguienteCodigoInforme(db);
  const token = tokenInformeUnico(db);
  const now = new Date().toISOString();
  const nuevo: InformeEnsayo = {
    id: nuevoId("inf"),
    codigo,
    token,
    muestraId: input.muestraId,
    ordenId: input.ordenId,
    version: input.version ?? 1,
    fechaEmision: now,
    jefeLaboratorio: input.jefeLaboratorio.trim(),
    analistaResponsable: input.analistaResponsable.trim(),
    estado: "BORRADOR",
    interpretacionGeneral: input.interpretacionGeneral?.trim() ?? "",
    recomendaciones: input.recomendaciones?.trim() ?? "",
    observaciones: input.observaciones?.trim() ?? "",
    createdAt: now,
    updatedAt: now,
  };
  db.informes = [nuevo, ...(db.informes || [])];
  await writeDb(db);
  return nuevo;
}


export async function actualizarInforme(
  id: string,
  patch: Partial<
    Omit<InformeEnsayo, "id" | "codigo" | "token" | "muestraId" | "ordenId" | "createdAt">
  >,
): Promise<InformeEnsayo> {
  const db = await readDb();
  const idx = (db.informes || []).findIndex((i) => i.id === id);
  if (idx === -1) throw new Error("Informe no encontrado.");
  const now = new Date().toISOString();
  const actualizado: InformeEnsayo = {
    ...db.informes[idx],
    ...patch,
    updatedAt: now,
  };
  db.informes[idx] = actualizado;
  await writeDb(db);
  return actualizado;
}

/* ----------------------------- Ola 2: Pagos y Comprobantes ----------------------------- */

export async function listarPagos(ordenId?: string): Promise<PagoRegistro[]> {
  const db = await readDb();
  let list = [...(db.pagos || [])];
  if (ordenId) list = list.filter((p) => p.ordenId === ordenId);
  return list.sort((a, b) => b.fechaPago.localeCompare(a.fechaPago));
}

export type RegistrarPagoInput = Omit<PagoRegistro, "id" | "createdAt">;

export async function registrarPago(input: RegistrarPagoInput): Promise<PagoRegistro> {
  const db = await readDb();
  const now = new Date().toISOString();
  const nuevo: PagoRegistro = {
    ...input,
    id: nuevoId("pag"),
    createdAt: now,
  };
  db.pagos = [nuevo, ...(db.pagos || [])];

  // Actualizar adelanto y saldo en la orden respectiva
  const ordenIdx = db.ordenes.findIndex((o) => o.id === input.ordenId);
  if (ordenIdx !== -1) {
    const orden = db.ordenes[ordenIdx];
    const nuevoAdelanto = (orden.adelanto || 0) + input.monto;
    const nuevoSaldo = Math.max(0, orden.total - nuevoAdelanto);
    db.ordenes[ordenIdx] = {
      ...orden,
      adelanto: nuevoAdelanto,
      saldo: nuevoSaldo,
      updatedAt: now,
    };
  }

  await writeDb(db);
  return nuevo;
}

/* ----------------------------- Ola 3: Reactivos y Lotes ----------------------------- */

export async function listarReactivos(): Promise<Reactivo[]> {
  const db = await readDb();
  return [...(db.reactivos || [])].sort((a, b) => a.nombreQuimico.localeCompare(b.nombreQuimico));
}

export async function obtenerReactivoPorId(id: string): Promise<Reactivo | undefined> {
  const db = await readDb();
  return (db.reactivos || []).find((r) => r.id === id);
}

export type CrearReactivoInput = Omit<
  Reactivo,
  "id" | "createdAt" | "updatedAt" | "esFiscalizadoSUNAT" | "normaFiscalizacion"
> & {
  esFiscalizadoSUNAT?: boolean;
  normaFiscalizacion?: "DS_268" | "DL_1103" | "NINGUNA";
};

export async function crearReactivo(input: CrearReactivoInput): Promise<Reactivo> {
  const db = await readDb();
  const now = new Date().toISOString();

  // RN-LAB-27: Detección automática de sustancias fiscalizadas
  const deteccion = detectarSustanciaFiscalizada(input.formulaQuimica, input.nombreQuimico);
  const esFiscalizado = input.esFiscalizadoSUNAT ?? deteccion.esFiscalizado;
  const norma = input.normaFiscalizacion ?? deteccion.norma;

  const nuevo: Reactivo = {
    ...input,
    id: nuevoId("rea"),
    esFiscalizadoSUNAT: esFiscalizado,
    normaFiscalizacion: norma,
    createdAt: now,
    updatedAt: now,
  };

  db.reactivos = [nuevo, ...(db.reactivos || [])];
  await writeDb(db);
  return nuevo;
}

export async function actualizarReactivo(
  id: string,
  patch: Partial<Omit<Reactivo, "id" | "createdAt">>
): Promise<Reactivo> {
  const db = await readDb();
  const idx = (db.reactivos || []).findIndex((r) => r.id === id);
  if (idx === -1) throw new Error("Reactivo no encontrado.");

  const actual = db.reactivos[idx];
  const formula = patch.formulaQuimica ?? actual.formulaQuimica;
  const nombre = patch.nombreQuimico ?? actual.nombreQuimico;
  const deteccion = detectarSustanciaFiscalizada(formula, nombre);

  const actualizado: Reactivo = {
    ...actual,
    ...patch,
    esFiscalizadoSUNAT: patch.esFiscalizadoSUNAT ?? deteccion.esFiscalizado,
    normaFiscalizacion: patch.normaFiscalizacion ?? deteccion.norma,
    updatedAt: new Date().toISOString(),
  };

  db.reactivos[idx] = actualizado;
  await writeDb(db);
  return actualizado;
}

/* ----------------------------- Ola 3: Lotes de Reactivos ----------------------------- */

export async function listarLotesReactivos(reactivoId?: string): Promise<LoteReactivo[]> {
  const db = await readDb();
  let list = [...(db.lotesReactivos || [])];
  if (reactivoId) list = list.filter((l) => l.reactivoId === reactivoId);
  return list.sort((a, b) =>
    (a.fechaVencimiento || "9999").localeCompare(b.fechaVencimiento || "9999")
  );
}

export async function obtenerLoteReactivoPorId(id: string): Promise<LoteReactivo | undefined> {
  const db = await readDb();
  return (db.lotesReactivos || []).find((l) => l.id === id);
}

export type CrearLoteInput = Omit<LoteReactivo, "id" | "createdAt" | "estado"> & {
  estado?: EstadoLote;
};

export async function crearLoteReactivo(input: CrearLoteInput): Promise<LoteReactivo> {
  const db = await readDb();
  const now = new Date().toISOString();

  // Calcular estado inicial según fecha de vencimiento
  let estado: EstadoLote = input.estado || "VIGENTE";
  if (input.fechaVencimiento) {
    const dias = Math.ceil(
      (new Date(input.fechaVencimiento).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (dias < 0) estado = "VENCIDO";
    else if (dias <= 30) estado = "POR_VENCER";
  }

  const nuevo: LoteReactivo = {
    ...input,
    id: nuevoId("lot"),
    estado,
    createdAt: now,
  };

  db.lotesReactivos = [nuevo, ...(db.lotesReactivos || [])];

  // Registrar movimiento inicial de Kardex
  const kar: MovimientoKardex = {
    id: nuevoId("kar"),
    reactivoId: input.reactivoId,
    loteId: nuevo.id,
    tipo: "ENTRADA_COMPRA",
    cantidad: input.cantidadInicial,
    saldoResultante: input.cantidadDisponible,
    unidadMedida: input.unidadMedida,
    motivo: `Ingreso inicial de lote ${input.numeroLote}`,
    responsable: "Responsable de Almacén Químico",
    fecha: input.fechaIngreso,
    createdAt: now,
  };
  db.kardex = [kar, ...(db.kardex || [])];

  await writeDb(db);
  return nuevo;
}

/* ----------------------------- Ola 3: Kardex y Movimientos ----------------------------- */

export async function listarKardex(
  reactivoId?: string,
  loteId?: string
): Promise<MovimientoKardex[]> {
  const db = await readDb();
  let list = [...(db.kardex || [])];
  if (reactivoId) list = list.filter((k) => k.reactivoId === reactivoId);
  if (loteId) list = list.filter((k) => k.loteId === loteId);
  return list.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export type RegistrarMovimientoKardexInput = Omit<
  MovimientoKardex,
  "id" | "createdAt" | "saldoResultante"
>;

export async function registrarMovimientoKardex(
  input: RegistrarMovimientoKardexInput
): Promise<MovimientoKardex> {
  const db = await readDb();
  const now = new Date().toISOString();

  const loteIdx = (db.lotesReactivos || []).findIndex((l) => l.id === input.loteId);
  if (loteIdx === -1) throw new Error("Lote de reactivo no encontrado.");
  const lote = db.lotesReactivos[loteIdx];

  const esEntrada = input.tipo === "ENTRADA_COMPRA" || input.tipo === "ENTRADA_AJUSTE";
  const delta = esEntrada ? input.cantidad : -input.cantidad;
  const nuevoSaldo = Number((lote.cantidadDisponible + delta).toFixed(4));

  // RN-LAB-25: Invariante de no negatividad
  if (nuevoSaldo < 0) {
    throw new Error(
      `Saldo insuficiente en el lote. Disponible: ${lote.cantidadDisponible} ${lote.unidadMedida}, requerido: ${input.cantidad} ${lote.unidadMedida}`
    );
  }

  // RN-LAB-26: Candado de reactivos vencidos en ensayos analíticos
  if (input.tipo === "SALIDA_ANALISIS" && lote.estado === "VENCIDO") {
    throw new Error(
      `Operación bloqueada (RN-LAB-26): No se permite el uso del lote ${lote.numeroLote} para ensayos analíticos porque se encuentra VENCIDO.`
    );
  }

  // Actualizar lote
  db.lotesReactivos[loteIdx] = {
    ...lote,
    cantidadDisponible: nuevoSaldo,
    estado: nuevoSaldo === 0 ? "AGOTADO" : lote.estado,
  };

  const nuevoMov: MovimientoKardex = {
    ...input,
    id: nuevoId("kar"),
    saldoResultante: nuevoSaldo,
    createdAt: now,
  };
  db.kardex = [nuevoMov, ...(db.kardex || [])];

  // RN-LAB-28: Hook automático para registro diario SUNAT si el reactivo es fiscalizado
  const reactivo = (db.reactivos || []).find((r) => r.id === input.reactivoId);
  if (reactivo && reactivo.esFiscalizadoSUNAT) {
    let tipoSunat: TipoOperacionSUNAT = "CONSUMO_ANALISIS";
    if (input.tipo === "ENTRADA_COMPRA" || input.tipo === "ENTRADA_AJUSTE") tipoSunat = "INGRESO";
    else if (input.tipo === "SALIDA_DOCENCIA" || input.tipo === "SALIDA_PRESTAMO")
      tipoSunat = "CONSUMO_DOCENCIA";
    else if (input.tipo === "SALIDA_MERMA" || input.tipo === "BAJA_VENCIMIENTO") tipoSunat = "MERMA";

    const fechaMov = (input.fecha && input.fecha.length >= 10) ? input.fecha : now.slice(0, 10);
    const operacionSunat: RegistroOperacionSUNAT = {
      id: nuevoId("sun"),
      fechaOperacion: fechaMov.slice(0, 10),
      reactivoId: reactivo.id,
      loteId: lote.id,
      sustanciaNombre: reactivo.nombreQuimico,
      tipoOperacion: tipoSunat,
      cantidad: input.cantidad,
      unidadMedida:
        reactivo.unidadMedida === "L" || reactivo.unidadMedida === "mL" ? "L" : "kg",
      referenciaDocumental: input.motivo || "Movimiento de Kardex",
      usuarioResponsable: input.responsable,
      declaradoMensual: false,
      mesDeclaracion: fechaMov.slice(0, 7),
      observaciones: `Registro automático generado por movimiento de Kardex ${input.tipo}`,
      createdAt: now,
    };
    db.operacionesSUNAT = [operacionSunat, ...(db.operacionesSUNAT || [])];
  }

  await writeDb(db);
  return nuevoMov;
}

/* ----------------------------- Ola 3: SUNAT y RCBF ----------------------------- */

export async function listarOperacionesSUNAT(
  mes?: string,
  reactivoId?: string
): Promise<RegistroOperacionSUNAT[]> {
  const db = await readDb();
  let list = [...(db.operacionesSUNAT || [])];
  if (mes) list = list.filter((op) => op.fechaOperacion.startsWith(mes));
  if (reactivoId) list = list.filter((op) => op.reactivoId === reactivoId);
  return list.sort((a, b) => b.fechaOperacion.localeCompare(a.fechaOperacion));
}

export type RegistrarOperacionSUNATInput = Omit<
  RegistroOperacionSUNAT,
  "id" | "createdAt" | "declaradoMensual"
>;

export async function registrarOperacionSUNAT(
  input: RegistrarOperacionSUNATInput
): Promise<RegistroOperacionSUNAT> {
  const db = await readDb();
  const now = new Date().toISOString();
  const nuevo: RegistroOperacionSUNAT = {
    ...input,
    id: nuevoId("sun"),
    declaradoMensual: false,
    createdAt: now,
  };
  db.operacionesSUNAT = [nuevo, ...(db.operacionesSUNAT || [])];
  await writeDb(db);
  return nuevo;
}

export async function obtenerConfiguracionRCBF(): Promise<ConfiguracionRCBF> {
  const db = await readDb();
  return (
    db.configuracionRCBF || {
      numeroRegistro: "2017-04-18-00412-UNAS",
      fechaInscripcion: "2025-03-15",
      fechaVencimiento: "2027-03-15",
      establecimiento: "Campus Universitario UNAS - Laboratorio de Suelos",
      responsableLegal: "Dr. Roberto Sandoval",
      estado: "VIGENTE",
    }
  );
}

export async function actualizarConfiguracionRCBF(
  patch: Partial<ConfiguracionRCBF>
): Promise<ConfiguracionRCBF> {
  const db = await readDb();
  const actual = await obtenerConfiguracionRCBF();
  const actualizada: ConfiguracionRCBF = {
    ...actual,
    ...patch,
  };
  db.configuracionRCBF = actualizada;
  await writeDb(db);
  return actualizada;
}

export type ItemConsolidadoSUNAT = {
  sustanciaNombre: string;
  unidadMedida: "kg" | "L";
  saldoInicial: number;
  ingresos: number;
  consumoAnalisis: number;
  consumoDocencia: number;
  mermas: number;
  totalEgresos: number;
  saldoFinal: number;
  stockFisicoActual: number;
  conforme: boolean;
};

export async function generarConsolidadoMensualSUNAT(
  mes: string
): Promise<ItemConsolidadoSUNAT[]> {
  const db = await readDb();
  const reactivosFiscalizados = (db.reactivos || []).filter(
    (r) => r.esFiscalizadoSUNAT
  );
  const operaciones = db.operacionesSUNAT || [];
  const lotes = db.lotesReactivos || [];

  return reactivosFiscalizados.map((r) => {
    const unidad: "kg" | "L" =
      r.unidadMedida === "L" || r.unidadMedida === "mL" ? "L" : "kg";

    // Operaciones previas para calcular Saldo Inicial
    const opsPrevias = operaciones.filter(
      (op) => op.reactivoId === r.id && op.fechaOperacion < `${mes}-01`
    );
    const ingresosPrevios = opsPrevias
      .filter(
        (op) => op.tipoOperacion === "INGRESO" || op.tipoOperacion === "DEVOLUCION"
      )
      .reduce((sum, op) => sum + op.cantidad, 0);
    const egresosPrevios = opsPrevias
      .filter(
        (op) => op.tipoOperacion !== "INGRESO" && op.tipoOperacion !== "DEVOLUCION"
      )
      .reduce((sum, op) => sum + op.cantidad, 0);
    const saldoInicial = Number(
      Math.max(0, ingresosPrevios - egresosPrevios).toFixed(4)
    );

    // Operaciones del mes seleccionado
    const opsMes = operaciones.filter(
      (op) => op.reactivoId === r.id && op.fechaOperacion.startsWith(mes)
    );
    const ingresos = Number(
      opsMes
        .filter(
          (op) => op.tipoOperacion === "INGRESO" || op.tipoOperacion === "DEVOLUCION"
        )
        .reduce((sum, op) => sum + op.cantidad, 0)
        .toFixed(4)
    );
    const consumoAnalisis = Number(
      opsMes
        .filter((op) => op.tipoOperacion === "CONSUMO_ANALISIS")
        .reduce((sum, op) => sum + op.cantidad, 0)
        .toFixed(4)
    );
    const consumoDocencia = Number(
      opsMes
        .filter((op) => op.tipoOperacion === "CONSUMO_DOCENCIA")
        .reduce((sum, op) => sum + op.cantidad, 0)
        .toFixed(4)
    );
    const mermas = Number(
      opsMes
        .filter((op) => op.tipoOperacion === "MERMA")
        .reduce((sum, op) => sum + op.cantidad, 0)
        .toFixed(4)
    );
    const totalEgresos = Number(
      (consumoAnalisis + consumoDocencia + mermas).toFixed(4)
    );
    const saldoFinal = Number(
      Math.max(0, saldoInicial + ingresos - totalEgresos).toFixed(4)
    );

    // Stock físico en lotes actuales
    const lotesR = lotes.filter((l) => l.reactivoId === r.id);
    const stockFisicoActual = Number(
      lotesR.reduce((sum, l) => sum + l.cantidadDisponible, 0).toFixed(4)
    );

    return {
      sustanciaNombre: r.nombreQuimico,
      unidadMedida: unidad,
      saldoInicial,
      ingresos,
      consumoAnalisis,
      consumoDocencia,
      mermas,
      totalEgresos,
      saldoFinal,
      stockFisicoActual,
      conforme: Math.abs(saldoFinal - stockFisicoActual) < 0.05,
    };
  });
}

export async function marcarOperacionesDeclaradas(mes: string): Promise<number> {
  const db = await readDb();
  let count = 0;
  db.operacionesSUNAT = (db.operacionesSUNAT || []).map((op) => {
    if (op.fechaOperacion.startsWith(mes) && !op.declaradoMensual) {
      count++;
      return {
        ...op,
        declaradoMensual: true,
        mesDeclaracion: mes,
      };
    }
    return op;
  });
  if (count > 0) {
    await writeDb(db);
  }
  return count;
}

/* ----------------------------- Ola 3: Préstamos de Materiales ----------------------------- */

export async function listarPrestamos(estado?: EstadoPrestamo): Promise<PrestamoMaterial[]> {
  const db = await readDb();
  let list = [...(db.prestamos || [])];
  if (estado) list = list.filter((p) => p.estado === estado);
  return list.sort((a, b) => b.fechaPrestamo.localeCompare(a.fechaPrestamo));
}

export async function obtenerPrestamoPorId(id: string): Promise<PrestamoMaterial | undefined> {
  const db = await readDb();
  return (db.prestamos || []).find((p) => p.id === id);
}

export type CrearPrestamoInput = Omit<
  PrestamoMaterial,
  "id" | "codigo" | "createdAt" | "updatedAt" | "estado"
>;

export async function crearPrestamo(input: CrearPrestamoInput): Promise<PrestamoMaterial> {
  const db = await readDb();
  const now = new Date().toISOString();

  // RN-LAB-32: Bloqueo a morosos con préstamos vencidos
  const prestamosMorosos = (db.prestamos || []).filter(
    (p) =>
      p.solicitanteDni === input.solicitanteDni &&
      (p.estado === "VENCIDO" ||
        (p.estado === "ACTIVO" && new Date(p.fechaDevolucionPactada) < new Date()))
  );
  if (prestamosMorosos.length > 0) {
    throw new Error(
      `Operación bloqueada (RN-LAB-32): El solicitante con DNI ${input.solicitanteDni} registra préstamos vencidos pendientes de devolución.`
    );
  }

  // Generar código correlativo
  const anio = new Date().getFullYear();
  const anioPrefix = `PRES-${anio}-`;
  const correlativos = (db.prestamos || [])
    .filter((p) => p.codigo?.startsWith(anioPrefix))
    .map((p) => {
      const parts = p.codigo.split("-");
      const num = parseInt(parts[2], 10);
      return isNaN(num) ? 0 : num;
    });
  const maxCorrelativo = correlativos.length > 0 ? Math.max(...correlativos) : 0;
  const codigo = `PRES-${anio}-${String(maxCorrelativo + 1).padStart(4, "0")}`;

  const nuevo: PrestamoMaterial = {
    ...input,
    id: nuevoId("pres"),
    codigo,
    estado: "ACTIVO",
    createdAt: now,
    updatedAt: now,
  };

  db.prestamos = [nuevo, ...(db.prestamos || [])];
  await writeDb(db);
  return nuevo;
}

export type DevolucionItemInput = {
  nombreItem: string;
  condicionRetorno: CondicionBien;
  observaciones?: string;
};

export async function registrarDevolucionPrestamo(
  id: string,
  itemsDevueltos: DevolucionItemInput[],
  recibidoPor: string,
  observacionesRetorno?: string,
  garantiaDevuelta?: boolean
): Promise<PrestamoMaterial> {
  const db = await readDb();
  const idx = (db.prestamos || []).findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Préstamo no encontrado.");
  const pres = db.prestamos[idx];
  const now = new Date().toISOString();

  let hayRotura = false;
  const itemsActualizados = pres.items.map((item) => {
    const dev = itemsDevueltos.find((d) => d.nombreItem === item.nombreItem);
    if (dev) {
      if (dev.condicionRetorno === "ROTO" || dev.condicionRetorno === "DETERIORADO")
        hayRotura = true;
      return {
        ...item,
        condicionRetorno: dev.condicionRetorno,
        observaciones: dev.observaciones || item.observaciones,
      };
    }
    return item;
  });

  const estadoFinal: EstadoPrestamo = hayRotura ? "CON_OBSERVACION" : "DEVUELTO";

  const actualizado: PrestamoMaterial = {
    ...pres,
    items: itemsActualizados,
    fechaDevolucionReal: now,
    estado: estadoFinal,
    recibidoPor,
    observacionesRetorno: observacionesRetorno || pres.observacionesRetorno,
    garantiaDevuelta: garantiaDevuelta ?? pres.garantiaDevuelta,
    updatedAt: now,
  };

  db.prestamos[idx] = actualizado;
  await writeDb(db);
  return actualizado;
}

/* ----------------------------- Ola 3: Agua Destilada y Visitas ----------------------------- */

export async function listarRegistrosAguaDestilada(): Promise<RegistroAguaDestilada[]> {
  const db = await readDb();
  return [...(db.aguaDestilada || [])].sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export type RegistrarAguaDestiladaInput = Omit<RegistroAguaDestilada, "id" | "createdAt">;

export async function registrarConsumoAguaDestilada(
  input: RegistrarAguaDestiladaInput
): Promise<RegistroAguaDestilada> {
  const db = await readDb();
  const now = new Date().toISOString();
  const nuevo: RegistroAguaDestilada = {
    ...input,
    id: nuevoId("agu"),
    createdAt: now,
  };
  db.aguaDestilada = [nuevo, ...(db.aguaDestilada || [])];
  await writeDb(db);
  return nuevo;
}

export async function listarVisitasGuiadas(): Promise<VisitaGuiada[]> {
  const db = await readDb();
  return [...(db.visitasGuiadas || [])].sort((a, b) => b.fechaVisita.localeCompare(a.fechaVisita));
}

export async function obtenerVisitaGuiadaPorId(id: string): Promise<VisitaGuiada | undefined> {
  const db = await readDb();
  return (db.visitasGuiadas || []).find((v) => v.id === id);
}

export type CrearVisitaGuiadaInput = Omit<VisitaGuiada, "id" | "codigo" | "createdAt">;

export async function crearVisitaGuiada(input: CrearVisitaGuiadaInput): Promise<VisitaGuiada> {
  const db = await readDb();
  const now = new Date().toISOString();

  const anio = new Date().getFullYear();
  const anioPrefix = `VIS-${anio}-`;
  const correlativos = (db.visitasGuiadas || [])
    .filter((v) => v.codigo?.startsWith(anioPrefix))
    .map((v) => {
      const parts = v.codigo.split("-");
      const num = parseInt(parts[2], 10);
      return isNaN(num) ? 0 : num;
    });
  const maxCorrelativo = correlativos.length > 0 ? Math.max(...correlativos) : 0;
  const codigo = `VIS-${anio}-${String(maxCorrelativo + 1).padStart(4, "0")}`;

  const nuevo: VisitaGuiada = {
    ...input,
    id: nuevoId("vis"),
    codigo,
    createdAt: now,
  };

  db.visitasGuiadas = [nuevo, ...(db.visitasGuiadas || [])];
  await writeDb(db);
  return nuevo;
}


/* ----------------------------- Estadísticas ----------------------------- */

export type Stats = {
  total: number;
  publicados: number;
  operativos: number;
  enMantenimiento: number;
  deBaja: number;
  sinAmbiente: number;
  porAmbiente: { ambiente: Ambiente | undefined; total: number }[];
  porCategoria: { categoria: string; total: number }[];
  recientes: { bien: Bien; movimiento: Movimiento }[];
};

export async function obtenerStats(): Promise<Stats> {
  const db = await readDb();
  const activos = db.bienes.filter((b) => b.situacion !== "BAJA");
  const porAmbiente = db.ambientes.map((ambiente) => ({
    ambiente,
    total: activos.filter((b) => b.ambienteId === ambiente.id).length,
  }));

  const catMap = new Map<string, number>();
  for (const b of activos) {
    catMap.set(b.categoria, (catMap.get(b.categoria) ?? 0) + 1);
  }

  const recientes = activos
    .flatMap((bien) => bien.historial.map((movimiento) => ({ bien, movimiento })))
    .sort((a, b) => b.movimiento.fecha.localeCompare(a.movimiento.fecha))
    .slice(0, 8);

  return {
    total: activos.length,
    publicados: activos.filter((b) => b.publicado).length,
    operativos: activos.filter((b) => b.situacion === "DISPONIBLE" || b.situacion === "EN_USO").length,
    enMantenimiento: activos.filter((b) => b.situacion === "EN_MANTENIMIENTO").length,
    deBaja: db.bienes.filter((b) => b.situacion === "BAJA").length,
    sinAmbiente: activos.filter((b) => !b.ambienteId).length,
    porAmbiente: porAmbiente.sort((a, b) => b.total - a.total),
    porCategoria: [...catMap.entries()]
      .map(([categoria, total]) => ({ categoria, total }))
      .sort((a, b) => b.total - a.total),
    recientes,
  };
}
