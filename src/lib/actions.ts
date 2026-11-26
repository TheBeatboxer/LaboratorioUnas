"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_USERS, SESSION_COOKIE, requireAdmin, requireSession } from "./auth";
import {
  actualizarAmbiente,
  actualizarAnalisis,
  actualizarBien,
  actualizarConfiguracionRCBF,
  actualizarInforme,
  actualizarInstitucion,
  actualizarPersona,
  actualizarReactivo,
  anularOrden,
  cambiarEstadoMuestra,
  cambiarEstadoOrden,
  cambiarPublicacion,
  crearAmbiente,
  crearAnalisis,
  crearBien,
  crearControlCalidad,
  crearInforme,
  crearInstitucion,
  crearLoteReactivo,
  crearMuestra,
  crearOrden,
  crearPersona,
  crearPrestamo,
  crearReactivo,
  crearVisitaGuiada,
  darDeBaja,
  eliminarControlCalidad,
  listarControlesCalidad,
  marcarOperacionesDeclaradas,
  obtenerAnalisisPorMuestra,
  obtenerInformePorMuestra,
  obtenerMuestra,
  obtenerOrden,
  registrarConsumoAguaDestilada,
  registrarDevolucionPrestamo,
  registrarEventoCustodia,
  registrarMovimientoKardex,
  registrarOperacionSUNAT,
  registrarPago,
  type AmbienteInput,
  type BienInput,
  type DevolucionItemInput,
  type InstitucionInput,
  type MuestraInput,
  type OrdenInput,
  type PersonaInput,
} from "./repo";
import { calcularRPD } from "./calculos";
import type {
  CalculosSuelo,
  CondicionBien,
  EstadoAnalisis,
  EstadoBien,
  EstadoMuestra,
  EstadoOrden,
  EstadoPrestamo,
  GradoReactivo,
  ItemPrestamo,
  Matriz,
  MetodoPago,
  ParticipanteVisita,
  ResultadoParametro,
  Situacion,
  TipoComprobante,
  TipoDocumento,
  TipoEventoCustodia,
  TipoInstitucion,
  TipoMovimientoKardex,
  TipoOperacionSUNAT,
  TipoPersona,
  TipoQC,
} from "./types";

/* ----------------------------- Sesión ----------------------------- */

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  const user = DEMO_USERS.find((u) => u.email === email && u.password === password);
  if (!user) redirect("/login?error=1");

  const session = { email: user.email, nombre: user.nombre, rol: user.rol };
  const store = await cookies();
  store.set(SESSION_COOKIE, Buffer.from(JSON.stringify(session)).toString("base64"), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  redirect("/admin");
}

export async function logoutAction() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/");
}

/* ----------------------------- Utilidades ----------------------------- */

function texto(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

function numero(fd: FormData, key: string): number | null {
  const raw = texto(fd, key);
  if (!raw) return null;
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function booleano(fd: FormData, key: string): boolean {
  const v = fd.get(key);
  return v === "on" || v === "true" || v === "1";
}

function revalidarBien(id?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/bienes");
  revalidatePath("/admin/ambientes");
  if (id) revalidatePath(`/admin/bienes/${id}`);
}

/* ----------------------------- Bienes ----------------------------- */

function leerBien(fd: FormData): BienInput {
  return {
    nombre: texto(fd, "nombre"),
    descripcion: texto(fd, "descripcion"),
    categoria: texto(fd, "categoria") || "Accesorios",
    marca: texto(fd, "marca"),
    modelo: texto(fd, "modelo"),
    numeroSerie: texto(fd, "numeroSerie"),
    ambienteId: texto(fd, "ambienteId") || null,
    estado: (texto(fd, "estado") || "BUENO") as EstadoBien,
    situacion: (texto(fd, "situacion") || "DISPONIBLE") as Situacion,
    cantidad: Math.max(1, numero(fd, "cantidad") ?? 1),
    unidad: texto(fd, "unidad") || "unidad",
    fechaAdquisicion: texto(fd, "fechaAdquisicion"),
    valorReferencial: numero(fd, "valorReferencial"),
    proveedor: texto(fd, "proveedor"),
    publicado: booleano(fd, "publicado"),
    observacionesPublicas: texto(fd, "observacionesPublicas"),
    observacionesInternas: texto(fd, "observacionesInternas"),
    fotoUrl: texto(fd, "fotoUrl"),
  };
}

export async function crearBienAction(formData: FormData) {
  const session = await requireSession();
  const input = leerBien(formData);
  if (!input.nombre) redirect("/admin/bienes/nuevo?error=1");

  const bien = await crearBien(input, session.nombre);
  revalidarBien(bien.id);
  redirect(`/admin/bienes/${bien.id}`);
}

export async function actualizarBienAction(formData: FormData) {
  const session = await requireSession();
  const id = texto(formData, "id");
  const input = leerBien(formData);
  if (!id) redirect("/admin/bienes");
  if (!input.nombre) redirect(`/admin/bienes/${id}?error=1`);

  await actualizarBien(id, input, session.nombre);
  revalidarBien(id);
  redirect(`/admin/bienes/${id}?ok=1`);
}

export async function publicarAction(formData: FormData) {
  const session = await requireAdmin();
  const id = texto(formData, "id");
  const publicado = booleano(formData, "publicado");
  if (!id) redirect("/admin/bienes");
  await cambiarPublicacion(id, publicado, session.nombre);
  revalidarBien(id);
  redirect(`/admin/bienes/${id}?ok=1`);
}

export async function bajaAction(formData: FormData) {
  const session = await requireAdmin();
  const id = texto(formData, "id");
  const motivo = texto(formData, "motivo");
  if (!id) redirect("/admin/bienes");
  if (!motivo) redirect(`/admin/bienes/${id}?error=motivo`);

  await darDeBaja(id, motivo, session.nombre);
  revalidarBien(id);
  redirect(`/admin/bienes/${id}?ok=baja`);
}

/* ----------------------------- Ambientes ----------------------------- */

function leerAmbiente(fd: FormData): AmbienteInput {
  return {
    codigo: texto(fd, "codigo").toUpperCase(),
    nombre: texto(fd, "nombre"),
    tipo: texto(fd, "tipo") || "Laboratorio",
    piso: texto(fd, "piso"),
    descripcion: texto(fd, "descripcion"),
    responsable: texto(fd, "responsable"),
    publico: booleano(fd, "publico"),
  };
}

export async function crearAmbienteAction(formData: FormData) {
  await requireSession();
  const input = leerAmbiente(formData);
  if (!input.nombre) redirect("/admin/ambientes?error=1");
  if (!input.codigo) input.codigo = `AMB-${Date.now().toString().slice(-3)}`;

  const ambiente = await crearAmbiente(input);
  revalidarBien();
  redirect(`/admin/ambientes/${ambiente.id}`);
}

export async function actualizarAmbienteAction(formData: FormData) {
  await requireSession();
  const id = texto(formData, "id");
  const input = leerAmbiente(formData);
  if (!id) redirect("/admin/ambientes");
  if (!input.nombre) redirect(`/admin/ambientes/${id}?error=1`);

  await actualizarAmbiente(id, input);
  revalidarBien();
  redirect(`/admin/ambientes/${id}?ok=1`);
}

export async function resetDemoAction() {
  const { resetDb } = await import("./db");
  await requireAdmin();
  await resetDb();
  revalidarBien();
  redirect("/admin?reset=1");
}

/* ----------------------------- Personas ----------------------------- */

function revalidarPersonas(id?: string) {
  revalidatePath("/admin/personas");
  if (id) revalidatePath(`/admin/personas/${id}`);
}

function leerPersona(fd: FormData): PersonaInput {
  return {
    tipoDocumento: (texto(fd, "tipoDocumento") || "DNI") as TipoDocumento,
    numeroDocumento: texto(fd, "numeroDocumento"),
    nombres: texto(fd, "nombres"),
    apellidos: texto(fd, "apellidos"),
    telefono: texto(fd, "telefono"),
    email: texto(fd, "email"),
    direccion: texto(fd, "direccion"),
    tipo: (texto(fd, "tipo") || "PRODUCTOR") as TipoPersona,
    facultad: texto(fd, "facultad"),
    institucionId: texto(fd, "institucionId") || null,
  };
}

export async function crearPersonaAction(formData: FormData) {
  await requireSession();
  const input = leerPersona(formData);

  if (!input.numeroDocumento || !input.nombres) {
    redirect(
      "/admin/personas/nuevo?error=" +
        encodeURIComponent("Documento y nombres son obligatorios."),
    );
  }

  if (input.tipoDocumento === "DNI" && !/^\d{8}$/.test(input.numeroDocumento)) {
    redirect(
      "/admin/personas/nuevo?error=" +
        encodeURIComponent(
          "El DNI debe tener exactamente 8 dígitos numéricos.",
        ),
    );
  }
  if (input.tipoDocumento === "RUC" && !/^\d{11}$/.test(input.numeroDocumento)) {
    redirect(
      "/admin/personas/nuevo?error=" +
        encodeURIComponent(
          "El RUC debe tener exactamente 11 dígitos numéricos.",
        ),
    );
  }

  let persona;
  try {
    persona = await crearPersona(input);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al registrar persona";
    redirect("/admin/personas/nuevo?error=" + encodeURIComponent(msg));
  }

  revalidarPersonas(persona.id);
  redirect(`/admin/personas/${persona.id}?creado=1`);
}

export async function actualizarPersonaAction(formData: FormData) {
  await requireSession();
  const id = texto(formData, "id");
  const input = leerPersona(formData);

  if (!id) redirect("/admin/personas");
  if (!input.numeroDocumento || !input.nombres) {
    redirect(
      `/admin/personas/${id}?error=` +
        encodeURIComponent("Documento y nombres son obligatorios."),
    );
  }

  if (input.tipoDocumento === "DNI" && !/^\d{8}$/.test(input.numeroDocumento)) {
    redirect(
      `/admin/personas/${id}?error=` +
        encodeURIComponent(
          "El DNI debe tener exactamente 8 dígitos numéricos.",
        ),
    );
  }

  try {
    await actualizarPersona(id, input);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al actualizar persona";
    redirect(`/admin/personas/${id}?error=` + encodeURIComponent(msg));
  }

  revalidarPersonas(id);
  redirect(`/admin/personas/${id}?ok=1`);
}

/* ----------------------------- Instituciones ----------------------------- */

function revalidarInstituciones(id?: string) {
  revalidatePath("/admin/instituciones");
  revalidatePath("/admin/personas");
  if (id) revalidatePath(`/admin/instituciones/${id}`);
}

function leerInstitucion(fd: FormData): InstitucionInput {
  return {
    ruc: texto(fd, "ruc"),
    razonSocial: texto(fd, "razonSocial"),
    tipo: (texto(fd, "tipo") || "EMPRESA") as TipoInstitucion,
    direccion: texto(fd, "direccion"),
    telefono: texto(fd, "telefono"),
    email: texto(fd, "email"),
  };
}

export async function crearInstitucionAction(formData: FormData) {
  await requireSession();
  const input = leerInstitucion(formData);

  if (!input.ruc || !input.razonSocial) {
    redirect(
      "/admin/instituciones?error=" +
        encodeURIComponent("RUC y Razón Social son obligatorios."),
    );
  }

  if (!/^\d{11}$/.test(input.ruc)) {
    redirect(
      "/admin/instituciones?error=" +
        encodeURIComponent("El RUC debe tener exactamente 11 dígitos numéricos."),
    );
  }

  let inst;
  try {
    inst = await crearInstitucion(input);
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar institución";
    redirect("/admin/instituciones?error=" + encodeURIComponent(msg));
  }

  revalidarInstituciones(inst.id);
  redirect(`/admin/instituciones?ok=1`);
}

export async function actualizarInstitucionAction(formData: FormData) {
  await requireSession();
  const id = texto(formData, "id");
  const input = leerInstitucion(formData);

  if (!id) redirect("/admin/instituciones");
  if (!input.ruc || !input.razonSocial) {
    redirect(
      `/admin/instituciones/${id}?error=` +
        encodeURIComponent("RUC y Razón Social son obligatorios."),
    );
  }

  try {
    await actualizarInstitucion(id, input);
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al actualizar institución";
    redirect(`/admin/instituciones/${id}?error=` + encodeURIComponent(msg));
  }

  revalidarInstituciones(id);
  redirect(`/admin/instituciones/${id}?ok=1`);
}

/* ----------------------------- Órdenes y Cotizaciones ----------------------------- */

function revalidarOrdenes(id?: string) {
  revalidatePath("/admin/ordenes");
  revalidatePath("/admin");
  if (id) revalidatePath(`/admin/ordenes/${id}`);
}

export async function crearOrdenAction(formData: FormData) {
  await requireSession();
  const personaId = texto(formData, "personaId");
  const institucionId = texto(formData, "institucionId") || null;
  const adelanto = numero(formData, "adelanto") ?? 0;
  const observaciones = texto(formData, "observaciones");
  const accion = texto(formData, "accion");
  const confirmar = accion === "CONFIRMAR" || booleano(formData, "confirmar");
  const rawLineas = texto(formData, "lineasJson");

  if (!personaId) {
    redirect(
      "/admin/ordenes/nueva?error=" +
        encodeURIComponent("Debe seleccionar un cliente."),
    );
  }

  let parsedLineas: OrdenInput["lineas"] = [];
  try {
    parsedLineas = JSON.parse(rawLineas || "[]");
  } catch {
    redirect(
      "/admin/ordenes/nueva?error=" +
        encodeURIComponent("Error al procesar las líneas de la orden."),
    );
  }

  if (parsedLineas.length === 0) {
    redirect(
      "/admin/ordenes/nueva?error=" +
        encodeURIComponent(
          "Debe agregar al menos un servicio o ítem a la cotización.",
        ),
    );
  }

  let orden;
  try {
    orden = await crearOrden({
      personaId,
      institucionId,
      lineas: parsedLineas,
      adelanto,
      observaciones,
      estado: confirmar ? "CONFIRMADA" : "BORRADOR",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al crear la orden";
    redirect("/admin/ordenes/nueva?error=" + encodeURIComponent(msg));
  }

  revalidarOrdenes(orden.id);
  redirect(`/admin/ordenes/${orden.id}?creado=1`);
}

export async function cambiarEstadoOrdenAction(formData: FormData) {
  await requireSession();
  const id = texto(formData, "id");
  const nuevoEstado = (texto(formData, "estado") || "CONFIRMADA") as EstadoOrden;

  if (!id) redirect("/admin/ordenes");
  try {
    await cambiarEstadoOrden(id, nuevoEstado);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al actualizar estado";
    redirect(`/admin/ordenes/${id}?error=` + encodeURIComponent(msg));
  }

  revalidarOrdenes(id);
  redirect(`/admin/ordenes/${id}?ok=1`);
}

export async function anularOrdenAction(formData: FormData) {
  await requireAdmin();
  const id = texto(formData, "id");
  const motivo = texto(formData, "motivo") || "Anulado por el administrador";

  if (!id) redirect("/admin/ordenes");
  try {
    await anularOrden(id, motivo);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al anular orden";
    redirect(`/admin/ordenes/${id}?error=` + encodeURIComponent(msg));
  }

  revalidarOrdenes(id);
  redirect(`/admin/ordenes/${id}?ok=1`);
}

/* ----------------------------- Muestras y Custodia ----------------------------- */

function revalidarMuestras(id?: string) {
  revalidatePath("/admin/muestras");
  revalidatePath("/admin");
  if (id) {
    revalidatePath(`/admin/muestras/${id}`);
    revalidatePath(`/admin/muestras/${id}/etiqueta`);
  }
}

export async function crearMuestraAction(formData: FormData) {
  const session = await requireSession();
  const ordenId = texto(formData, "ordenId");
  const personaId = texto(formData, "personaId");
  const matriz = (texto(formData, "matriz") || "SUELO") as Matriz;
  const tipoMuestra = texto(formData, "tipoMuestra") || "suelo";
  const codigoCampo = texto(formData, "codigoCampo");
  const departamento = texto(formData, "departamento") || "Huánuco";
  const provincia = texto(formData, "provincia") || "Leoncio Prado";
  const distrito = texto(formData, "distrito") || "Rupa-Rupa";
  const sector = texto(formData, "sector");
  const utmEste = texto(formData, "utmEste");
  const utmNorte = texto(formData, "utmNorte");
  const altitud = numero(formData, "altitud");
  const profundidad = texto(formData, "profundidad");
  const area = texto(formData, "area");
  const fechaMuestreo = texto(formData, "fechaMuestreo");
  const cultivoActual = texto(formData, "cultivoActual");
  const cultivoAnterior = texto(formData, "cultivoAnterior");
  const edadCultivo = texto(formData, "edadCultivo");
  const cantidadRecibida = texto(formData, "cantidadRecibida") || "800 g";
  const condicion = texto(formData, "condicion") || "Íntegra";
  const observaciones = texto(formData, "observaciones");
  const serviciosJson = texto(formData, "serviciosJson");

  let servicios: string[] = [];
  try {
    servicios = JSON.parse(serviciosJson || "[]");
  } catch {
    servicios = [];
  }

  if (!personaId) {
    redirect(
      "/admin/muestras/nueva?error=" +
        encodeURIComponent("Debe seleccionar un cliente responsable."),
    );
  }
  if (!distrito || !provincia || !departamento) {
    redirect(
      "/admin/muestras/nueva?error=" +
        encodeURIComponent(
          "La procedencia (departamento, provincia, distrito) es obligatoria.",
        ),
    );
  }

  let muestra;
  try {
    muestra = await crearMuestra({
      ordenId,
      personaId,
      matriz,
      tipoMuestra,
      procedencia: {
        departamento,
        provincia,
        distrito,
        sector,
        utmEste,
        utmNorte,
        altitud,
      },
      codigoCampo,
      profundidad,
      area,
      fechaMuestreo,
      cultivoActual,
      cultivoAnterior,
      edadCultivo,
      servicios,
      cantidadRecibida,
      condicion,
      observaciones,
      usuario: session.nombre || "Técnico de recepción",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al registrar muestra";
    redirect("/admin/muestras/nueva?error=" + encodeURIComponent(msg));
  }

  revalidarMuestras(muestra.id);
  redirect(`/admin/muestras/${muestra.id}?creado=1`);
}

export async function cambiarEstadoMuestraAction(formData: FormData) {
  const session = await requireSession();
  const id = texto(formData, "id");
  const nuevoEstado = texto(formData, "estado") as EstadoMuestra;
  const motivo = texto(formData, "motivo");

  if (!id) redirect("/admin/muestras");

  if (nuevoEstado === "RECHAZADA" && !motivo) {
    redirect(
      `/admin/muestras/${id}?error=` +
        encodeURIComponent(
          "Para rechazar una muestra debe indicar el motivo obligatorio (RN-LAB-04).",
        ),
    );
  }

  try {
    await cambiarEstadoMuestra(
      id,
      nuevoEstado,
      motivo || `Transición a ${nuevoEstado}`,
      session.nombre || "Técnico de laboratorio",
    );
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al cambiar estado de la muestra";
    redirect(`/admin/muestras/${id}?error=` + encodeURIComponent(msg));
  }

  revalidarMuestras(id);
  redirect(`/admin/muestras/${id}?ok=1`);
}

export async function agregarEventoCustodiaAction(formData: FormData) {
  const session = await requireSession();
  const muestraId = texto(formData, "muestraId");
  const detalle = texto(formData, "detalle");
  const tipo = (texto(formData, "tipo") || "OBSERVACION") as TipoEventoCustodia;

  if (!muestraId) redirect("/admin/muestras");
  if (!detalle) {
    redirect(
      `/admin/muestras/${muestraId}?error=` +
        encodeURIComponent("El detalle de la observación es obligatorio."),
    );
  }

  try {
    await registrarEventoCustodia(
      muestraId,
      tipo,
      detalle,
      session.nombre || "Técnico de laboratorio",
    );
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar evento de custodia";
    redirect(`/admin/muestras/${muestraId}?error=` + encodeURIComponent(msg));
  }

  revalidarMuestras(muestraId);
  redirect(`/admin/muestras/${muestraId}?ok=1`);
}

/* ----------------------------- Ola 2: Análisis y Ensayos ----------------------------- */

function revalidarAnalisis(muestraId?: string) {
  revalidatePath("/admin/analisis");
  revalidatePath("/admin/muestras");
  revalidatePath("/admin");
  if (muestraId) {
    revalidatePath(`/admin/analisis/${muestraId}`);
    revalidatePath(`/admin/muestras/${muestraId}`);
  }
}

export async function guardarResultadosAnalisisAction(formData: FormData) {
  const session = await requireSession();
  const muestraId = texto(formData, "muestraId");
  const analista =
    texto(formData, "analista") || session.nombre || "Técnico de Laboratorio";
  const estado = (texto(formData, "estado") || "EN_PROCESO") as EstadoAnalisis;
  const observacionesTecnicas = texto(formData, "observacionesTecnicas");
  const resultadosJson = texto(formData, "resultadosJson");
  const calculosJson = texto(formData, "calculosJson");

  if (!muestraId) redirect("/admin/analisis");

  let resultados: ResultadoParametro[] = [];
  try {
    resultados = JSON.parse(resultadosJson || "[]");
  } catch {
    resultados = [];
  }

  let calculos: CalculosSuelo | null = null;
  try {
    calculos = calculosJson ? JSON.parse(calculosJson) : null;
  } catch {
    calculos = null;
  }

  try {
    const analisisExistente = await obtenerAnalisisPorMuestra(muestraId);
    if (analisisExistente) {
      await actualizarAnalisis(analisisExistente.id, {
        analista,
        estado,
        resultados,
        calculos,
        observacionesTecnicas,
        fechaFin: estado === "COMPLETADO" ? new Date().toISOString() : null,
      });
    } else {
      const muestra = await obtenerMuestra(muestraId);
      if (!muestra) throw new Error("Muestra no encontrada.");
      await crearAnalisis({
        muestraId,
        ordenId: muestra.ordenId,
        matriz: muestra.matriz,
        analista,
        estado,
        resultados,
        calculos,
        observacionesTecnicas,
      });
    }

    // Gestionar transiciones de estado de la muestra en la cadena de custodia
    const muestra = await obtenerMuestra(muestraId);
    if (muestra && muestra.estado === "ACEPTADA") {
      await cambiarEstadoMuestra(
        muestraId,
        "EN_ANALISIS",
        `Inicio de captura de parámetros analíticos por ${analista}.`,
        session.nombre || "Técnico de laboratorio",
      );
    } else if (
      muestra &&
      estado === "COMPLETADO" &&
      muestra.estado === "EN_ANALISIS"
    ) {
      await cambiarEstadoMuestra(
        muestraId,
        "RESULTADO_LISTO",
        `Ensayos finalizados por ${analista}. Resultados listos para revisión y control de calidad.`,
        session.nombre || "Técnico de laboratorio",
      );
    }
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al guardar resultados del análisis";
    redirect(`/admin/analisis/${muestraId}?error=` + encodeURIComponent(msg));
  }

  revalidarAnalisis(muestraId);
  redirect(`/admin/analisis/${muestraId}?ok=1`);
}

/* ----------------------------- Ola 2: Control de Calidad y Supervisión ----------------------------- */

export async function crearControlCalidadAction(formData: FormData) {
  const session = await requireSession();
  const muestraId = texto(formData, "muestraId");
  const analisisId = texto(formData, "analisisId");
  const tipo = (texto(formData, "tipo") || "DUPLICADO") as TipoQC;
  const parametro = texto(formData, "parametro");
  const valorOriginal = numero(formData, "valorOriginal");
  const valorControl = numero(formData, "valorControl");
  const toleranciaMaxima = numero(formData, "toleranciaMaxima") ?? 10.0;
  const observaciones = texto(formData, "observaciones");

  if (!muestraId) redirect("/admin/analisis");
  if (!parametro) {
    redirect(
      `/admin/analisis/${muestraId}?error=` +
        encodeURIComponent("Debe seleccionar el parámetro para el control de calidad."),
    );
  }
  if (valorOriginal === null || valorControl === null) {
    redirect(
      `/admin/analisis/${muestraId}?error=` +
        encodeURIComponent("Debe ingresar tanto el valor de ensayo original como el de control."),
    );
  }

  try {
    const evaluacion = calcularRPD(valorOriginal, valorControl, toleranciaMaxima);
    const analista = session.nombre || "Analista de Control de Calidad";

    await crearControlCalidad({
      analisisId: analisisId || "",
      muestraId,
      tipo,
      parametro,
      valorOriginal,
      valorControl,
      diferenciaPorcentual: evaluacion.rpd,
      toleranciaMaxima,
      estado: evaluacion.estado,
      analista,
      fecha: new Date().toISOString(),
      observaciones: observaciones || evaluacion.mensaje,
    });

    // Registrar rastro en la cadena de custodia
    await registrarEventoCustodia(
      muestraId,
      "OBSERVACION",
      `Control de Calidad (${tipo}) registrado para ${parametro}: RPD=${evaluacion.rpd}% [${evaluacion.estado}].`,
      analista,
    );
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar control de calidad";
    redirect(`/admin/analisis/${muestraId}?error=` + encodeURIComponent(msg));
  }

  revalidarAnalisis(muestraId);
  redirect(`/admin/analisis/${muestraId}?qc_ok=1`);
}

export async function eliminarControlCalidadAction(formData: FormData) {
  await requireSession();
  const id = texto(formData, "id");
  const muestraId = texto(formData, "muestraId");

  if (!id || !muestraId) redirect("/admin/analisis");

  try {
    await eliminarControlCalidad(id);
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al eliminar control de calidad";
    redirect(`/admin/analisis/${muestraId}?error=` + encodeURIComponent(msg));
  }

  revalidarAnalisis(muestraId);
  redirect(`/admin/analisis/${muestraId}?qc_deleted=1`);
}

export async function validarAnalisisJefaturaAction(formData: FormData) {
  const session = await requireSession();
  const muestraId = texto(formData, "muestraId");
  const analisisId = texto(formData, "analisisId");
  const decision = texto(formData, "decision"); // "APROBAR" | "RECHAZAR"
  const observaciones = texto(formData, "observaciones");

  if (!muestraId) redirect("/admin/analisis");

  try {
    if (decision === "APROBAR") {
      // RN-LAB-19: Bloqueo de informe/validación si existe un QC RECHAZADO
      const qcs = await listarControlesCalidad({ muestraId });
      const fallasQC = qcs.filter((qc) => qc.estado === "RECHAZADO");
      if (fallasQC.length > 0) {
        throw new Error(
          `Bloqueo de Calidad (RN-LAB-19): No se puede validar el análisis porque existe(n) ${fallasQC.length} control(es) de calidad en estado RECHAZADO (${fallasQC.map((f) => f.parametro).join(", ")}). Requiere repetición de ensayo.`,
        );
      }

      await cambiarEstadoMuestra(
        muestraId,
        "RESULTADO_LISTO",
        `Validación técnica aprobada por jefatura (${session.nombre}): ${
          observaciones || "Resultados analíticos conformes."
        }`,
        session.nombre || "Jefe de Laboratorio",
      );

      if (analisisId) {
        await actualizarAnalisis(analisisId, { estado: "COMPLETADO" });
      }
    } else {
      // RECHAZAR / OBSERVAR
      await registrarEventoCustodia(
        muestraId,
        "OBSERVACION",
        `Análisis observado por jefatura (${session.nombre}): ${
          observaciones || "Requiere revisión técnica o repetición."
        }`,
        session.nombre || "Jefe de Laboratorio",
      );

      if (analisisId) {
        await actualizarAnalisis(analisisId, { estado: "EN_PROCESO" });
      }
    }
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al procesar validación de jefatura";
    redirect(`/admin/analisis/${muestraId}?error=` + encodeURIComponent(msg));
  }

  revalidarAnalisis(muestraId);
  redirect(`/admin/analisis/${muestraId}?supervision_ok=1`);
}

/* ----------------------------- Ola 2: Informes Oficiales y Pagos ----------------------------- */

function revalidarInformes(id?: string) {
  revalidatePath("/admin/informes");
  revalidatePath("/admin");
  if (id) {
    revalidatePath(`/admin/informes/${id}`);
  }
}

export async function generarInformeAction(formData: FormData) {
  const session = await requireSession();
  const muestraId = texto(formData, "muestraId");
  const jefeLaboratorio =
    texto(formData, "jefeLaboratorio") ||
    "Ing. Director del Laboratorio de Suelos UNAS";
  const analistaResponsable =
    texto(formData, "analistaResponsable") ||
    session.nombre ||
    "Analista de Laboratorio UNAS";
  const interpretacionGeneral = texto(formData, "interpretacionGeneral");
  const recomendaciones = texto(formData, "recomendaciones");
  const observaciones = texto(formData, "observaciones");

  if (!muestraId) redirect("/admin/muestras");

  let informeId = "";
  try {
    const muestra = await obtenerMuestra(muestraId);
    if (!muestra) throw new Error("Muestra no encontrada.");

    // RN-LAB-19: Bloqueo si hay QC RECHAZADO
    const qcs = await listarControlesCalidad({ muestraId });
    if (qcs.some((qc) => qc.estado === "RECHAZADO")) {
      throw new Error(
        "Bloqueo de Calidad (RN-LAB-19): No se puede emitir el informe oficial porque existen controles de calidad rechazados.",
      );
    }

    const informe = await crearInforme({
      muestraId,
      ordenId: muestra.ordenId,
      jefeLaboratorio,
      analistaResponsable,
      interpretacionGeneral,
      recomendaciones,
      observaciones,
    });

    // Marcar como EMITIDO
    await actualizarInforme(informe.id, { estado: "EMITIDO" });
    informeId = informe.id;

    // Registrar en custodia
    await registrarEventoCustodia(
      muestraId,
      "RESULTADO",
      `Informe Oficial de Ensayo ${informe.codigo} (v1) emitido oficialmente por ${session.nombre}. Firma digital y QR de validación registrados.`,
      session.nombre || "Jefe de Laboratorio",
    );
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al generar informe oficial";
    redirect(`/admin/analisis/${muestraId}?error=` + encodeURIComponent(msg));
  }

  revalidarInformes(informeId);
  revalidarMuestras(muestraId);
  redirect(`/admin/informes/${informeId}?emitido=1`);
}

export async function registrarPagoAction(formData: FormData) {
  const session = await requireSession();
  const ordenId = texto(formData, "ordenId");
  const metodo = (texto(formData, "metodo") || "BANCO_NACION") as MetodoPago;
  const numeroOperacion = texto(formData, "numeroOperacion");
  const banco = texto(formData, "banco") || "Banco de la Nación";
  const monto = numero(formData, "monto");
  const fechaPago =
    texto(formData, "fechaPago") || new Date().toISOString().split("T")[0];
  const tipoComprobante = (texto(formData, "tipoComprobante") ||
    "RECIBO_UNAS") as TipoComprobante;
  const numeroComprobante = texto(formData, "numeroComprobante");
  const archivoComprobanteUrl = texto(formData, "archivoComprobanteUrl");

  if (!ordenId) redirect("/admin/ordenes");
  if (!numeroOperacion) {
    redirect(
      `/admin/ordenes/${ordenId}?error=` +
        encodeURIComponent("El número de operación o voucher es obligatorio."),
    );
  }
  if (!monto || monto <= 0) {
    redirect(
      `/admin/ordenes/${ordenId}?error=` +
        encodeURIComponent("El monto del pago debe ser mayor a cero."),
    );
  }

  try {
    await registrarPago({
      ordenId,
      metodo,
      numeroOperacion,
      banco,
      monto,
      fechaPago,
      tipoComprobante,
      numeroComprobante,
      archivoComprobanteUrl,
      registradoPor: session.nombre || "Cajero de Ventanilla UNAS",
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al registrar pago";
    redirect(`/admin/ordenes/${ordenId}?error=` + encodeURIComponent(msg));
  }

  revalidarOrdenes(ordenId);
  redirect(`/admin/ordenes/${ordenId}?pago_ok=1`);
}

export async function entregarMuestraAction(formData: FormData) {
  const session = await requireSession();
  const muestraId = texto(formData, "muestraId");
  const motivoExoneracion = texto(formData, "motivoExoneracion") || "";

  if (!muestraId) redirect("/admin/muestras");

  try {
    const muestra = await obtenerMuestra(muestraId);
    if (!muestra) throw new Error("Muestra no encontrada.");

    if (muestra.ordenId) {
      const orden = await obtenerOrden(muestra.ordenId);
      // RN-LAB-20: Bloqueo de entrega si saldo > 0 salvo exoneración / convenio
      if (orden && orden.saldo > 0 && !motivoExoneracion.trim()) {
        throw new Error(
          `Bloqueo de Entrega (RN-LAB-20): La orden ${orden.codigo} presenta un saldo pendiente de S/ ${orden.saldo}. Registre el comprobante de pago completo del Banco de la Nación antes de entregar el informe, o especifique el motivo de convenio/exoneración.`,
        );
      }
    }

    const detalleEntrega = motivoExoneracion.trim()
      ? `Informe oficial entregado al cliente bajo excepción/convenio: ${motivoExoneracion}`
      : "Informe de Ensayo oficial y muestra entregados satisfactoriamente al cliente tras verificación de pago completo (Saldo S/ 0.00).";

    await cambiarEstadoMuestra(
      muestraId,
      "ENTREGADA",
      detalleEntrega,
      session.nombre || "Técnico de ventanilla",
    );
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al entregar muestra e informe";
    redirect(`/admin/muestras/${muestraId}?error=` + encodeURIComponent(msg));
  }

  revalidarMuestras(muestraId);
  redirect(`/admin/muestras/${muestraId}?entregada=1`);
}

/* ----------------------------- Ola 3: Reactivos, Lotes y Kardex ----------------------------- */

function revalidarReactivos(id?: string) {
  revalidatePath("/admin/reactivos");
  revalidatePath("/admin/reactivos/kardex");
  revalidatePath("/admin/sunat");
  revalidatePath("/admin/sunat/diario");
  revalidatePath("/admin");
  if (id) {
    revalidatePath(`/admin/reactivos/${id}`);
  }
}

export async function crearReactivoAction(formData: FormData) {
  await requireSession();
  const codLab = texto(formData, "codLab");
  const nombreQuimico = texto(formData, "nombreQuimico");
  const formulaQuimica = texto(formData, "formulaQuimica");
  const numeroCAS = texto(formData, "numeroCAS");
  const grado = (texto(formData, "grado") || "ANALITICO_ACS") as GradoReactivo;
  const marcaFabricante = texto(formData, "marcaFabricante") || "Merck";
  const presentacion = texto(formData, "presentacion") || "Frasco";
  const unidadMedida = texto(formData, "unidadMedida") || "kg";
  const ubicacionAlmacen =
    texto(formData, "ubicacionAlmacen") || "Vitrina de Reactivos Químicos";
  const stockMinimoSeguridad = numero(formData, "stockMinimoSeguridad") || 1;
  const hojaSeguridadUrl = texto(formData, "hojaSeguridadUrl");
  const observaciones = texto(formData, "observaciones");

  if (!nombreQuimico || !formulaQuimica) {
    redirect(
      "/admin/reactivos?error=" +
        encodeURIComponent("El nombre químico y la fórmula son obligatorios.")
    );
  }

  let reactivo;
  try {
    reactivo = await crearReactivo({
      codLab: codLab || `REA-${Math.floor(100 + Math.random() * 900)}`,
      nombreQuimico,
      formulaQuimica,
      numeroCAS,
      grado,
      marcaFabricante,
      presentacion,
      unidadMedida,
      ubicacionAlmacen,
      stockMinimoSeguridad,
      hojaSeguridadUrl,
      observaciones,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al registrar reactivo";
    redirect("/admin/reactivos?error=" + encodeURIComponent(msg));
  }

  revalidarReactivos(reactivo.id);
  redirect(`/admin/reactivos/${reactivo.id}?creado=1`);
}

export async function actualizarReactivoAction(formData: FormData) {
  await requireSession();
  const id = texto(formData, "id");
  if (!id) redirect("/admin/reactivos");

  const codLab = texto(formData, "codLab");
  const nombreQuimico = texto(formData, "nombreQuimico");
  const formulaQuimica = texto(formData, "formulaQuimica");
  const numeroCAS = texto(formData, "numeroCAS");
  const grado = (texto(formData, "grado") || "ANALITICO_ACS") as GradoReactivo;
  const marcaFabricante = texto(formData, "marcaFabricante");
  const presentacion = texto(formData, "presentacion");
  const unidadMedida = texto(formData, "unidadMedida");
  const ubicacionAlmacen = texto(formData, "ubicacionAlmacen");
  const stockMinimoSeguridad = numero(formData, "stockMinimoSeguridad");
  const hojaSeguridadUrl = texto(formData, "hojaSeguridadUrl");
  const observaciones = texto(formData, "observaciones");

  try {
    await actualizarReactivo(id, {
      ...(codLab && { codLab }),
      ...(nombreQuimico && { nombreQuimico }),
      ...(formulaQuimica && { formulaQuimica }),
      ...(numeroCAS !== undefined && { numeroCAS }),
      ...(grado && { grado }),
      ...(marcaFabricante && { marcaFabricante }),
      ...(presentacion && { presentacion }),
      ...(unidadMedida && { unidadMedida }),
      ...(ubicacionAlmacen && { ubicacionAlmacen }),
      ...(stockMinimoSeguridad !== null && { stockMinimoSeguridad }),
      ...(hojaSeguridadUrl !== undefined && { hojaSeguridadUrl }),
      ...(observaciones !== undefined && { observaciones }),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al actualizar reactivo";
    redirect(`/admin/reactivos/${id}?error=` + encodeURIComponent(msg));
  }

  revalidarReactivos(id);
  redirect(`/admin/reactivos/${id}?actualizado=1`);
}

export async function crearLoteReactivoAction(formData: FormData) {
  await requireSession();
  const reactivoId = texto(formData, "reactivoId");
  const numeroLote = texto(formData, "numeroLote");
  const fechaIngreso =
    texto(formData, "fechaIngreso") || new Date().toISOString().slice(0, 10);
  const fechaVencimientoRaw = texto(formData, "fechaVencimiento");
  const fechaVencimiento = fechaVencimientoRaw ? fechaVencimientoRaw : null;
  const cantidadInicial = numero(formData, "cantidadInicial");
  const unidadMedida = texto(formData, "unidadMedida") || "kg";
  const costoUnitario = numero(formData, "costoUnitario") || undefined;
  const proveedor = texto(formData, "proveedor");

  if (!reactivoId || !numeroLote || cantidadInicial === null || cantidadInicial <= 0) {
    redirect(
      `/admin/reactivos/${reactivoId || ""}?error=` +
        encodeURIComponent(
          "Complete el número de lote y cantidad inicial positiva."
        )
    );
  }

  try {
    await crearLoteReactivo({
      reactivoId,
      numeroLote,
      fechaIngreso,
      fechaVencimiento,
      cantidadInicial,
      cantidadDisponible: cantidadInicial,
      unidadMedida,
      costoUnitario,
      proveedor,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al registrar lote";
    redirect(`/admin/reactivos/${reactivoId}?error=` + encodeURIComponent(msg));
  }

  revalidarReactivos(reactivoId);
  redirect(`/admin/reactivos/${reactivoId}?lote_creado=1`);
}

export async function registrarMovimientoKardexAction(formData: FormData) {
  const session = await requireSession();
  const reactivoId = texto(formData, "reactivoId");
  const loteId = texto(formData, "loteId");
  const tipo = (texto(formData, "tipo") || "SALIDA_ANALISIS") as TipoMovimientoKardex;
  const cantidad = numero(formData, "cantidad");
  const unidadMedida = texto(formData, "unidadMedida") || "kg";
  const motivo = texto(formData, "motivo");
  const muestraId = texto(formData, "muestraId") || undefined;
  const origen = texto(formData, "origen") || "reactivo";

  if (!reactivoId || !loteId || cantidad === null || cantidad <= 0 || !motivo) {
    const redirectUrl =
      origen === "kardex"
        ? "/admin/reactivos/kardex"
        : `/admin/reactivos/${reactivoId}`;
    redirect(
      redirectUrl +
        "?error=" +
        encodeURIComponent(
          "Complete todos los campos del movimiento y especifique cantidad mayor a cero."
        )
    );
  }

  try {
    await registrarMovimientoKardex({
      reactivoId,
      loteId,
      tipo,
      cantidad,
      unidadMedida,
      motivo,
      muestraId,
      responsable: session.nombre || "Técnico de Laboratorio",
      fecha: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar movimiento";
    const redirectUrl =
      origen === "kardex"
        ? "/admin/reactivos/kardex"
        : `/admin/reactivos/${reactivoId}`;
    redirect(redirectUrl + "?error=" + encodeURIComponent(msg));
  }

  revalidarReactivos(reactivoId);
  const redirectUrl =
    origen === "kardex"
      ? "/admin/reactivos/kardex"
      : `/admin/reactivos/${reactivoId}`;
  redirect(redirectUrl + "?movimiento_ok=1");
}

/* ----------------------------- Ola 3: SUNAT y RCBF ----------------------------- */

function revalidarSUNAT() {
  revalidatePath("/admin/sunat");
  revalidatePath("/admin/sunat/diario");
  revalidatePath("/admin/sunat/mensual");
  revalidatePath("/admin/reactivos");
  revalidatePath("/admin");
}

export async function actualizarConfiguracionRCBFAction(formData: FormData) {
  await requireAdmin();
  const numeroRegistro = texto(formData, "numeroRegistro");
  const fechaInscripcion = texto(formData, "fechaInscripcion");
  const fechaVencimiento = texto(formData, "fechaVencimiento");
  const establecimiento = texto(formData, "establecimiento");
  const responsableLegal = texto(formData, "responsableLegal");

  try {
    await actualizarConfiguracionRCBF({
      ...(numeroRegistro && { numeroRegistro }),
      ...(fechaInscripcion && { fechaInscripcion }),
      ...(fechaVencimiento && { fechaVencimiento }),
      ...(establecimiento && { establecimiento }),
      ...(responsableLegal && { responsableLegal }),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al actualizar RCBF";
    redirect("/admin/sunat?error=" + encodeURIComponent(msg));
  }

  revalidarSUNAT();
  redirect("/admin/sunat?rcbf_ok=1");
}

export async function registrarOperacionSUNATAction(formData: FormData) {
  const session = await requireSession();
  const fechaOperacion =
    texto(formData, "fechaOperacion") || new Date().toISOString().slice(0, 10);
  const reactivoId = texto(formData, "reactivoId");
  const loteId = texto(formData, "loteId");
  const sustanciaNombre = texto(formData, "sustanciaNombre");
  const tipoOperacion = (texto(formData, "tipoOperacion") ||
    "CONSUMO_ANALISIS") as TipoOperacionSUNAT;
  const cantidad = numero(formData, "cantidad");
  const unidadMedida = (texto(formData, "unidadMedida") || "L") as "kg" | "L";
  const referenciaDocumental = texto(formData, "referenciaDocumental");
  const observaciones = texto(formData, "observaciones");

  if (
    !reactivoId ||
    !loteId ||
    !sustanciaNombre ||
    cantidad === null ||
    cantidad <= 0 ||
    !referenciaDocumental
  ) {
    redirect(
      "/admin/sunat/diario?error=" +
        encodeURIComponent(
          "Complete todos los campos obligatorios y una cantidad mayor a cero."
        )
    );
  }

  try {
    await registrarOperacionSUNAT({
      fechaOperacion,
      reactivoId,
      loteId,
      sustanciaNombre,
      tipoOperacion,
      cantidad,
      unidadMedida,
      referenciaDocumental,
      usuarioResponsable: session.nombre || "Técnico de Laboratorio",
      mesDeclaracion: fechaOperacion.slice(0, 7),
      observaciones,
    });
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar operación SUNAT";
    redirect("/admin/sunat/diario?error=" + encodeURIComponent(msg));
  }

  revalidarSUNAT();
  redirect("/admin/sunat/diario?op_ok=1");
}

export async function marcarOperacionesDeclaradasAction(formData: FormData) {
  await requireAdmin();
  const mes = texto(formData, "mes");
  if (!mes) redirect("/admin/sunat/mensual");

  let count = 0;
  try {
    count = await marcarOperacionesDeclaradas(mes);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error al declarar mes";
    redirect(`/admin/sunat/mensual?mes=${mes}&error=` + encodeURIComponent(msg));
  }

  revalidarSUNAT();
  redirect(`/admin/sunat/mensual?mes=${mes}&declarado_ok=${count}`);
}

/* ----------------------------- Ola 3: Préstamos de Materiales ----------------------------- */

function revalidarPrestamos(id?: string) {
  revalidatePath("/admin/prestamos");
  if (id) revalidatePath(`/admin/prestamos/${id}`);
}

export async function crearPrestamoAction(formData: FormData) {
  const session = await requireSession();
  const solicitanteDni = texto(formData, "solicitanteDni");
  const solicitanteNombre = texto(formData, "solicitanteNombre");
  const tipoUsuario = (texto(formData, "tipoUsuario") || "ESTUDIANTE") as
    | "ESTUDIANTE"
    | "TESISTA"
    | "DOCENTE"
    | "INVESTIGADOR";
  const facultad = texto(formData, "facultad") || "Agronomía";
  const cursoOProyecto = texto(formData, "cursoOProyecto") || "Práctica de Laboratorio";
  const fechaPrestamo =
    texto(formData, "fechaPrestamo") || new Date().toISOString().split("T")[0];
  const fechaDevolucionPactada = texto(formData, "fechaDevolucionPactada");
  const garantiaMonto = numero(formData, "garantiaMonto") || undefined;
  const observacionesSalida = texto(formData, "observacionesSalida");

  if (!solicitanteDni || !solicitanteNombre || !fechaDevolucionPactada) {
    redirect(
      "/admin/prestamos/nuevo?error=" +
        encodeURIComponent(
          "DNI, nombre del solicitante y fecha pactada de devolución son obligatorios."
        )
    );
  }

  // Parsear items
  const itemsJson = texto(formData, "itemsJson");
  let items: ItemPrestamo[] = [];
  if (itemsJson) {
    try {
      items = JSON.parse(itemsJson);
    } catch {
      items = [];
    }
  }

  // Fallback si no viene itemsJson: item único desde formulario clásico
  if (items.length === 0) {
    const itemNombre = texto(formData, "nombreItem");
    const cantidad = numero(formData, "cantidad") || 1;
    if (itemNombre) {
      items.push({
        nombreItem: itemNombre,
        cantidad,
        condicionSalida: "BUENO",
      });
    }
  }

  if (items.length === 0) {
    redirect(
      "/admin/prestamos/nuevo?error=" +
        encodeURIComponent("Debe agregar al menos un ítem o material al préstamo.")
    );
  }

  let nuevoPrestamoId = "";
  try {
    const nuevo = await crearPrestamo({
      solicitanteDni,
      solicitanteNombre,
      tipoUsuario,
      facultad,
      cursoOProyecto,
      items,
      fechaPrestamo,
      fechaDevolucionPactada,
      garantiaMonto,
      garantiaDevuelta: false,
      entregadoPor: session.nombre || "Responsable de Laboratorio",
      observacionesSalida,
    });
    nuevoPrestamoId = nuevo.id;
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar préstamo";
    redirect("/admin/prestamos/nuevo?error=" + encodeURIComponent(msg));
  }

  revalidarPrestamos(nuevoPrestamoId);
  redirect(`/admin/prestamos/${nuevoPrestamoId}?creado=1`);
}

export async function registrarDevolucionPrestamoAction(formData: FormData) {
  const session = await requireSession();
  const prestamoId = texto(formData, "prestamoId");
  const observacionesRetorno = texto(formData, "observacionesRetorno");
  const garantiaDevuelta =
    formData.get("garantiaDevuelta") === "true" ||
    formData.get("garantiaDevuelta") === "on";

  if (!prestamoId) redirect("/admin/prestamos");

  const devolucionJson = texto(formData, "devolucionJson");
  let itemsDevueltos: DevolucionItemInput[] = [];
  if (devolucionJson) {
    try {
      itemsDevueltos = JSON.parse(devolucionJson);
    } catch {
      itemsDevueltos = [];
    }
  }

  try {
    await registrarDevolucionPrestamo(
      prestamoId,
      itemsDevueltos,
      session.nombre || "Técnico Receptor",
      observacionesRetorno,
      garantiaDevuelta
    );
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al procesar devolución";
    redirect(`/admin/prestamos/${prestamoId}?error=` + encodeURIComponent(msg));
  }

  revalidarPrestamos(prestamoId);
  redirect(`/admin/prestamos/${prestamoId}?devuelto=1`);
}

/* ----------------------------- Ola 3: Servicios de Apoyo ----------------------------- */

function revalidarApoyo() {
  revalidatePath("/admin/apoyo");
}

export async function registrarConsumoAguaDestiladaAction(formData: FormData) {
  const session = await requireSession();
  const fecha =
    texto(formData, "fecha") || new Date().toISOString().split("T")[0];
  const solicitanteDni = texto(formData, "solicitanteDni") || "00000000";
  const solicitanteNombre = texto(formData, "solicitanteNombre");
  const facultadOArea = texto(formData, "facultadOArea") || "Laboratorio General";
  const cursoOProyecto = texto(formData, "cursoOProyecto") || "Investigación / Docencia";
  const cantidadLitros = numero(formData, "cantidadLitros");
  const motivoUso = texto(formData, "motivoUso") || "Lavado de material y preparación de soluciones";

  if (!solicitanteNombre || cantidadLitros === null || cantidadLitros <= 0) {
    redirect(
      "/admin/apoyo?error=" +
        encodeURIComponent(
          "El nombre del solicitante y una cantidad de litros mayor a 0 son obligatorios."
        )
    );
  }

  try {
    await registrarConsumoAguaDestilada({
      fecha,
      solicitanteDni,
      solicitanteNombre,
      facultadOArea,
      cursoOProyecto,
      cantidadLitros,
      motivoUso,
      despachadoPor: session.nombre || "Técnico de Laboratorio",
    });
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar entrega de agua";
    redirect("/admin/apoyo?error=" + encodeURIComponent(msg));
  }

  revalidarApoyo();
  redirect("/admin/apoyo?agua_ok=1");
}

export async function crearVisitaGuiadaAction(formData: FormData) {
  const session = await requireSession();
  const institucionNombre = texto(formData, "institucionNombre");
  const tipoInstitucion = (texto(formData, "tipoInstitucion") || "COLEGIO") as
    | "COLEGIO"
    | "INSTITUTO"
    | "UNIVERSIDAD"
    | "ASOCIACION";
  const fechaVisita =
    texto(formData, "fechaVisita") || new Date().toISOString().split("T")[0];
  const numeroVisitantes = numero(formData, "numeroVisitantes") || 1;
  const motivo = texto(formData, "motivo") || "Visita de orientación y demostración analítica";
  const docenteOResponsableVisita = texto(formData, "docenteOResponsableVisita");
  const observaciones = texto(formData, "observaciones");

  if (!institucionNombre || !docenteOResponsableVisita) {
    redirect(
      "/admin/apoyo?error=" +
        encodeURIComponent(
          "El nombre de la institución y el docente/responsable son obligatorios."
        )
    );
  }

  try {
    await crearVisitaGuiada({
      institucionNombre,
      tipoInstitucion,
      fechaVisita,
      numeroVisitantes,
      motivo,
      docenteOResponsableVisita,
      responsableLaboratorio: session.nombre || "Jefe de Laboratorio",
      observaciones,
    });
  } catch (err: unknown) {
    const msg =
      err instanceof Error ? err.message : "Error al registrar visita guiada";
    redirect("/admin/apoyo?error=" + encodeURIComponent(msg));
  }

  revalidarApoyo();
  redirect("/admin/apoyo?visita_ok=1");
}


