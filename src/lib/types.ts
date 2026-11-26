export type Rol = "ADMIN" | "TECNICO";

export type EstadoBien = "BUENO" | "REGULAR" | "MALO" | "FUERA_DE_SERVICIO";

export type Situacion =
  | "DISPONIBLE"
  | "EN_USO"
  | "EN_MANTENIMIENTO"
  | "PRESTADO"
  | "BAJA";

export type Movimiento = {
  id: string;
  tipo: "ALTA" | "EDICION" | "TRASLADO" | "CAMBIO_ESTADO" | "BAJA" | "PUBLICACION";
  detalle: string;
  usuario: string;
  fecha: string;
};

export type Bien = {
  id: string;
  codigo: string;
  token: string;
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
  createdAt: string;
  updatedAt: string;
  historial: Movimiento[];
};

export type Ambiente = {
  id: string;
  codigo: string;
  nombre: string;
  tipo: string;
  piso: string;
  descripcion: string;
  responsable: string;
  publico: boolean;
  createdAt: string;
};

// ==========================================
// Ola 1: Personas, Instituciones y Clientes
// ==========================================

export type TipoDocumento = "DNI" | "RUC" | "CE" | "PASAPORTE";

export type TipoPersona =
  | "PRODUCTOR"
  | "EMPRESA"
  | "ESTUDIANTE"
  | "INSTITUCION"
  | "OTRO";

export type Persona = {
  id: string;
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  telefono: string;
  email: string;
  direccion: string;
  tipo: TipoPersona;
  facultad: string; // estudiantes/practicantes UNAS
  institucionId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TipoInstitucion =
  | "UNIVERSIDAD"
  | "INSTITUTO"
  | "COLEGIO"
  | "EMPRESA"
  | "OG"
  | "OTRO";

export type Institucion = {
  id: string;
  ruc: string;
  razonSocial: string;
  tipo: TipoInstitucion;
  direccion: string;
  telefono: string;
  email: string;
  createdAt: string;
  updatedAt?: string;
};

// ==========================================
// Ola 1: Servicios y Precios
// ==========================================

export type Matriz = "SUELO" | "FOLIAR" | "AGUA" | "ABONO" | "ENMIENDA";

export type TramoPrecio = {
  desde: number;
  hasta: number | null; // null = sin límite superior
  precio: number;
};

export type Servicio = {
  id: string;
  codigo: string; // ej. SUE-CAR-01
  nombre: string;
  matriz: Matriz;
  grupo: string; // Paquetes, Básicos, Disponibles, Metales...
  metodo: string;
  unidad: string; // muestra, hora, día
  precioBase: number;
  tramos: TramoPrecio[]; // vacío = precio único
  activo: boolean;
  notas: string;
};

// ==========================================
// Ola 1: Órdenes y Cotizaciones
// ==========================================

export type TipoLinea =
  | "SERVICIO"
  | "MUESTREO"
  | "INTERPRETACION"
  | "ALQUILER"
  | "EAA"
  | "OTRO";

export type OrdenLinea = {
  id: string;
  tipo: TipoLinea;
  servicioId: string | null;
  descripcion: string;
  cantidad: number;
  precioUnitario: number; // congelado al confirmar
  subtotal: number;
};

export type EstadoOrden =
  | "BORRADOR"
  | "CONFIRMADA"
  | "EN_PROCESO"
  | "COMPLETADA"
  | "ANULADA";

export type Orden = {
  id: string;
  codigo: string; // ej. OS-2026-0001
  personaId: string;
  institucionId: string | null;
  fecha: string;
  estado: EstadoOrden;
  lineas: OrdenLinea[];
  subtotal: number;
  total: number;
  adelanto: number;
  saldo: number;
  observaciones: string;
  createdAt: string;
  updatedAt: string;
};

// ==========================================
// Ola 1: Muestras y Cadena de Custodia
// ==========================================

export type EstadoMuestra =
  | "RECIBIDA"
  | "EN_VERIFICACION"
  | "ACEPTADA"
  | "RECHAZADA"
  | "EN_ANALISIS"
  | "RESULTADO_LISTO"
  | "ENTREGADA"
  | "ANULADA";

export type Procedencia = {
  departamento: string;
  provincia: string;
  distrito: string;
  sector: string;
  utmEste: string;
  utmNorte: string;
  altitud: number | null;
};

export type Muestra = {
  id: string;
  codigo: string; // ej. M-SUE-2026-0001
  token: string; // QR interno / ficha interna
  ordenId: string;
  personaId: string;
  matriz: Matriz;
  tipoMuestra: string; // uno de los 15 tipos
  procedencia: Procedencia;
  codigoCampo: string;
  profundidad: string;
  area: string;
  fechaMuestreo: string;
  cultivoActual: string;
  cultivoAnterior: string;
  edadCultivo: string;
  datosMatriz: Record<string, string>;
  servicios: string[]; // servicioIds solicitados
  cantidadRecibida: string; // "800 g", "1 L"
  condicion: string; // íntegra, húmeda, derramada...
  estado: EstadoMuestra;
  observaciones: string;
  createdAt: string;
  updatedAt: string;
};

export type TipoEventoCustodia =
  | "RECEPCION"
  | "VERIFICACION"
  | "ACEPTACION"
  | "RECHAZO"
  | "ASIGNACION"
  | "ANALISIS"
  | "RESULTADO"
  | "ENTREGA"
  | "OBSERVACION";

export type EventoCustodia = {
  id: string;
  muestraId: string;
  tipo: TipoEventoCustodia;
  detalle: string;
  usuario: string;
  fecha: string;
};

// ==========================================
// Ola 2: Análisis, Resultados, QC, Informes y Pagos
// ==========================================

export type NivelInterpretacion =
  | "MUY_BAJO"
  | "BAJO"
  | "MEDIO"
  | "ALTO"
  | "MUY_ALTO"
  | "NORMAL";

export type ResultadoParametro = {
  codigoParametro: string;      // ej. "PH", "MO", "P_DISP", "K_DISP", "ARENA", "LIMO", "ARCILLA"
  nombreParametro: string;      // ej. "pH (1:2.5 en agua)"
  metodo: string;               // ej. "Potenciométrico", "Walkley-Black modificado"
  unidad: string;               // ej. "pH", "%", "ppm", "cmol(+)/kg"
  valorNumerico: number | null; // valor cuantitativo para fórmulas
  valorTexto: string;           // representación visible ej. "6.2", "< 0.01"
  interpretacion?: NivelInterpretacion;
  rangoReferencial?: string;    // ej. "5.5 - 6.5 (Adecuado)"
};

export type CalculosSuelo = {
  // Textura USDA
  porcentajeArena: number | null;
  porcentajeLimo: number | null;
  porcentajeArcilla: number | null;
  claseTextural: string | null;         // ej. "Franco Arcilloso"

  // Complejo de Cambio y Acidez
  sumaBases: number | null;             // Ca + Mg + K + Na (cmol(+)/kg)
  cice: number | null;                  // Suma de bases + Acidez cambiable (Al + H)
  cic: number | null;                   // CIC por Acetato de Amonio pH 7.0 (si pH > 5.5)
  saturacionBases: number | null;       // % de saturación de bases
  saturacionAluminio: number | null;    // % de saturación de aluminio cambiable
  alertaToxicidadAluminio: boolean;     // true si % SAl > 20%

  // Relaciones Catiónicas
  relacionCaMg: number | null;          // Ca / Mg
  relacionMgK: number | null;           // Mg / K
  relacionCaK: number | null;           // Ca / K
  relacionCaMgK: number | null;         // (Ca + Mg) / K

  // Materia Orgánica y Nitrógeno
  carbonoOrganico: number | null;       // MO / 1.724 (%)
  nitrogenoTotalEstimado: number | null;// MO * 0.05 (%)
};

export type EstadoAnalisis = "BORRADOR" | "EN_PROCESO" | "COMPLETADO";

export type AnalisisEnsayo = {
  id: string;
  muestraId: string;
  ordenId: string;
  matriz: Matriz;
  analista: string;
  fechaInicio: string;
  fechaFin: string | null;
  estado: EstadoAnalisis;
  resultados: ResultadoParametro[];
  calculos: CalculosSuelo | null;
  observacionesTecnicas: string;
  createdAt: string;
  updatedAt: string;
};

export type TipoQC = "DUPLICADO" | "BLANCO" | "ESTANDAR";
export type EstadoQC = "APROBADO" | "OBSERVADO" | "RECHAZADO";

export type ControlCalidad = {
  id: string;
  analisisId: string;
  muestraId: string;
  tipo: TipoQC;
  parametro: string;
  valorOriginal: number;
  valorControl: number;
  diferenciaPorcentual: number; // RPD: |V1-V2| / ((V1+V2)/2) * 100
  toleranciaMaxima: number;     // ej. 10.0 (%)
  estado: EstadoQC;
  analista: string;
  fecha: string;
  observaciones: string;
};

export type EstadoInforme = "BORRADOR" | "EMITIDO" | "ANULADO";

export type InformeEnsayo = {
  id: string;
  codigo: string;               // ej. "INF-2026-0001"
  token: string;                // Token para verificación QR pública
  muestraId: string;
  ordenId: string;
  version: number;              // 1, 2, ...
  fechaEmision: string;
  jefeLaboratorio: string;
  analistaResponsable: string;
  estado: EstadoInforme;
  interpretacionGeneral: string;
  recomendaciones: string;
  observaciones: string;
  createdAt: string;
  updatedAt: string;
};

export type MetodoPago = "BANCO_NACION" | "TRANSFERENCIA" | "EFECTIVO" | "CONVENIO";
export type TipoComprobante = "BOLETA" | "FACTURA" | "RECIBO_UNAS";

export type PagoRegistro = {
  id: string;
  ordenId: string;
  metodo: MetodoPago;
  numeroOperacion: string;       // Nro de voucher o transacción
  banco: string;                 // "Banco de la Nación", "BCP", etc.
  monto: number;                 // S/.
  fechaPago: string;
  tipoComprobante: TipoComprobante;
  numeroComprobante: string;
  archivoComprobanteUrl: string;
  registradoPor: string;
  createdAt: string;
};

// ==========================================
// Módulo de Reactivos y Kardex (Ola 3)
// ==========================================

export type GradoReactivo =
  | "ANALITICO_ACS"
  | "TECNICO"
  | "PURO"
  | "PATRON_PRIMARIO"
  | "OTRO";

export type Reactivo = {
  id: string;
  codLab: string;                 // ej. "REA-001" o código interno UNAS
  nombreQuimico: string;          // ej. "Ácido Sulfúrico"
  formulaQuimica: string;         // ej. "H2SO4"
  numeroCAS?: string;             // ej. "7664-93-9"
  grado: GradoReactivo;
  marcaFabricante: string;        // ej. "Merck", "Sigma-Aldrich", "Fermont"
  presentacion: string;           // ej. "Frasco x 1 L", "Frasco x 500 g"
  unidadMedida: string;           // "L", "mL", "kg", "g"
  ubicacionAlmacen: string;       // ej. "Vitrina de Ácidos - Estante 2"
  stockMinimoSeguridad: number;
  esFiscalizadoSUNAT: boolean;
  normaFiscalizacion?: "DS_268" | "DL_1103" | "NINGUNA";
  hojaSeguridadUrl?: string;      // MSDS / FDS
  observaciones?: string;
  createdAt: string;
  updatedAt: string;
};

export type EstadoLote = "VIGENTE" | "POR_VENCER" | "VENCIDO" | "AGOTADO";

export type LoteReactivo = {
  id: string;
  reactivoId: string;
  numeroLote: string;             // ej. "LT-2024-8841"
  fechaIngreso: string;
  fechaVencimiento: string | null;// Si es null, indica "NO INDICA" (observado en inventario 2022)
  cantidadInicial: number;
  cantidadDisponible: number;
  unidadMedida: string;
  costoUnitario?: number;
  proveedor?: string;
  estado: EstadoLote;
  createdAt: string;
};

export type TipoMovimientoKardex =
  | "ENTRADA_COMPRA"
  | "ENTRADA_AJUSTE"
  | "SALIDA_ANALISIS"
  | "SALIDA_DOCENCIA"
  | "SALIDA_PRESTAMO"
  | "SALIDA_MERMA"
  | "BAJA_VENCIMIENTO";

export type MovimientoKardex = {
  id: string;
  reactivoId: string;
  loteId: string;
  tipo: TipoMovimientoKardex;
  cantidad: number;               // Positivo (la resta se deduce del tipo)
  saldoResultante: number;        // Saldo posterior al movimiento (inmutable)
  unidadMedida: string;
  motivo: string;
  muestraId?: string;             // Si la salida fue para un ensayo analítico
  analisisId?: string;
  prestamoId?: string;
  responsable: string;            // Analista o técnico que ejecuta
  fecha: string;
  createdAt: string;
};

// ==========================================
// Módulo de Fiscalización SUNAT - RCBF (Ola 3)
// ==========================================

export type TipoOperacionSUNAT =
  | "INGRESO"
  | "CONSUMO_ANALISIS"
  | "CONSUMO_DOCENCIA"
  | "MERMA"
  | "DEVOLUCION";

export type RegistroOperacionSUNAT = {
  id: string;
  fechaOperacion: string;         // YYYY-MM-DD
  reactivoId: string;
  loteId: string;
  sustanciaNombre: string;        // Denominación oficial según DS 268 / DL 1103
  tipoOperacion: TipoOperacionSUNAT;
  cantidad: number;
  unidadMedida: "kg" | "L";
  referenciaDocumental: string;   // ej. "Guía Remisión 001-4421" o "Muestra M-SUE-2026-0001"
  usuarioResponsable: string;     // Técnico o analista con DNI
  declaradoMensual: boolean;
  mesDeclaracion?: string;        // ej. "2026-11"
  observaciones?: string;
  createdAt: string;
};

export type ConfiguracionRCBF = {
  numeroRegistro: string;
  fechaInscripcion: string;
  fechaVencimiento: string;       // vigencia 2 años
  establecimiento: string;
  responsableLegal: string;
  estado: "VIGENTE" | "POR_RENOVAR" | "SUSPENDIDO" | "VENCIDO";
};

// ==========================================
// Módulo de Préstamos de Materiales y Equipos (Ola 3)
// ==========================================

export type EstadoPrestamo = "ACTIVO" | "DEVUELTO" | "VENCIDO" | "CON_OBSERVACION";
export type CondicionBien = "BUENO" | "REGULAR" | "DETERIORADO" | "ROTO";

export type ItemPrestamo = {
  bienId?: string;
  nombreItem: string;             // ej. "Matraz Erlenmeyer 250 mL", "Balanza de precisión"
  cantidad: number;
  condicionSalida: CondicionBien;
  condicionRetorno?: CondicionBien;
  observaciones?: string;
};

export type PrestamoMaterial = {
  id: string;
  codigo: string;                 // ej. "PRES-2026-0001"
  solicitanteDni: string;
  solicitanteNombre: string;
  tipoUsuario: "ESTUDIANTE" | "TESISTA" | "DOCENTE" | "INVESTIGADOR";
  facultad: string;               // ej. "Agronomía", "Recursos Naturales Renovables"
  cursoOProyecto: string;         // ej. "Edafología Avanzada", "Tesis Cacao"
  items: ItemPrestamo[];
  fechaPrestamo: string;
  fechaDevolucionPactada: string;
  fechaDevolucionReal?: string;
  garantiaMonto?: number;         // ej. 300 S/ para tubos de ensayo
  garantiaDevuelta?: boolean;
  estado: EstadoPrestamo;
  entregadoPor: string;
  recibidoPor?: string;
  observacionesSalida?: string;
  observacionesRetorno?: string;
  createdAt: string;
  updatedAt: string;
};

// ==========================================
// Módulo de Servicios de Apoyo (Ola 3)
// ==========================================

export type RegistroAguaDestilada = {
  id: string;
  fecha: string;
  solicitanteDni: string;
  solicitanteNombre: string;
  facultadOArea: string;
  cursoOProyecto: string;
  cantidadLitros: number;
  motivoUso: string;
  despachadoPor: string;
  createdAt: string;
};

export type ParticipanteVisita = {
  dni: string;
  nombresApellidos: string;
  correoOpcional?: string;
};

export type VisitaGuiada = {
  id: string;
  codigo: string;                 // ej. "VIS-2026-0001"
  institucionNombre: string;      // ej. "I.E. Gómez Arias Dávila", "UNPRG Lambayeque"
  tipoInstitucion: "COLEGIO" | "INSTITUTO" | "UNIVERSIDAD" | "ASOCIACION";
  fechaVisita: string;
  numeroVisitantes: number;
  motivo: string;                 // ej. "Orientación vocacional", "Pasantía académica"
  docenteOResponsableVisita: string;
  responsableLaboratorio: string;
  participantes?: ParticipanteVisita[];
  observaciones?: string;
  createdAt: string;
};


// ==========================================
// Base de Datos Consolidada
// ==========================================

export type DB = {
  bienes: Bien[];
  ambientes: Ambiente[];
  categorias: string[];
  unidades: string[];
  personas: Persona[];
  instituciones: Institucion[];
  servicios: Servicio[];
  ordenes: Orden[];
  muestras: Muestra[];
  eventos: EventoCustodia[];
  analisis: AnalisisEnsayo[];
  controlesCalidad: ControlCalidad[];
  informes: InformeEnsayo[];
  pagos: PagoRegistro[];
  // Ola 3:
  reactivos: Reactivo[];
  lotesReactivos: LoteReactivo[];
  kardex: MovimientoKardex[];
  operacionesSUNAT: RegistroOperacionSUNAT[];
  configuracionRCBF?: ConfiguracionRCBF;
  prestamos: PrestamoMaterial[];
  aguaDestilada: RegistroAguaDestilada[];
  visitasGuiadas: VisitaGuiada[];
};

export type Session = {
  email: string;
  nombre: string;
  rol: Rol;
};

// ==========================================
// Constantes del Dominio
// ==========================================

export const ESTADOS: EstadoBien[] = [
  "BUENO",
  "REGULAR",
  "MALO",
  "FUERA_DE_SERVICIO",
];

export const SITUACIONES: Situacion[] = [
  "DISPONIBLE",
  "EN_USO",
  "EN_MANTENIMIENTO",
  "PRESTADO",
  "BAJA",
];

export const CATEGORIAS_BASE = [
  "Equipos de medición",
  "Equipos de análisis",
  "Material de vidrio",
  "Accesorios",
  "Consumibles",
  "Reactivos",
  "Herramientas",
  "Equipos de cómputo",
];

export const UNIDADES_BASE = [
  "unidad",
  "juego",
  "caja",
  "paquete",
  "kg",
  "g",
  "L",
  "mL",
];

export const MATRICES: Matriz[] = [
  "SUELO",
  "FOLIAR",
  "AGUA",
  "ABONO",
  "ENMIENDA",
];

export const TIPOS_DOCUMENTO: TipoDocumento[] = [
  "DNI",
  "RUC",
  "CE",
  "PASAPORTE",
];

export const TIPOS_PERSONA: TipoPersona[] = [
  "PRODUCTOR",
  "EMPRESA",
  "ESTUDIANTE",
  "INSTITUCION",
  "OTRO",
];

export const TIPOS_INSTITUCION: TipoInstitucion[] = [
  "UNIVERSIDAD",
  "INSTITUTO",
  "COLEGIO",
  "EMPRESA",
  "OG",
  "OTRO",
];

export const ESTADOS_ORDEN: EstadoOrden[] = [
  "BORRADOR",
  "CONFIRMADA",
  "EN_PROCESO",
  "COMPLETADA",
  "ANULADA",
];

export const ESTADOS_MUESTRA: EstadoMuestra[] = [
  "RECIBIDA",
  "EN_VERIFICACION",
  "ACEPTADA",
  "RECHAZADA",
  "EN_ANALISIS",
  "RESULTADO_LISTO",
  "ENTREGADA",
  "ANULADA",
];

export const NIVELES_INTERPRETACION: NivelInterpretacion[] = [
  "MUY_BAJO",
  "BAJO",
  "MEDIO",
  "ALTO",
  "MUY_ALTO",
  "NORMAL",
];

export const ESTADOS_ANALISIS: EstadoAnalisis[] = [
  "BORRADOR",
  "EN_PROCESO",
  "COMPLETADO",
];

export const TIPOS_QC: TipoQC[] = ["DUPLICADO", "BLANCO", "ESTANDAR"];

export const ESTADOS_QC: EstadoQC[] = ["APROBADO", "OBSERVADO", "RECHAZADO"];

export const ESTADOS_INFORME: EstadoInforme[] = [
  "BORRADOR",
  "EMITIDO",
  "ANULADO",
];

export const METODOS_PAGO: MetodoPago[] = [
  "BANCO_NACION",
  "TRANSFERENCIA",
  "EFECTIVO",
  "CONVENIO",
];

export const TIPOS_COMPROBANTE: TipoComprobante[] = [
  "BOLETA",
  "FACTURA",
  "RECIBO_UNAS",
];

export const GRADOS_REACTIVO: GradoReactivo[] = [
  "ANALITICO_ACS",
  "TECNICO",
  "PURO",
  "PATRON_PRIMARIO",
  "OTRO",
];

export const ESTADOS_LOTE: EstadoLote[] = [
  "VIGENTE",
  "POR_VENCER",
  "VENCIDO",
  "AGOTADO",
];

export const TIPOS_MOVIMIENTO_KARDEX: TipoMovimientoKardex[] = [
  "ENTRADA_COMPRA",
  "ENTRADA_AJUSTE",
  "SALIDA_ANALISIS",
  "SALIDA_DOCENCIA",
  "SALIDA_PRESTAMO",
  "SALIDA_MERMA",
  "BAJA_VENCIMIENTO",
];

export const TIPOS_OPERACION_SUNAT: TipoOperacionSUNAT[] = [
  "INGRESO",
  "CONSUMO_ANALISIS",
  "CONSUMO_DOCENCIA",
  "MERMA",
  "DEVOLUCION",
];

export const ESTADOS_PRESTAMO: EstadoPrestamo[] = [
  "ACTIVO",
  "DEVUELTO",
  "VENCIDO",
  "CON_OBSERVACION",
];

export const CONDICIONES_BIEN: CondicionBien[] = [
  "BUENO",
  "REGULAR",
  "DETERIORADO",
  "ROTO",
];

/**
 * Parámetros analíticos base por matriz con métodos de ensayo oficiales UNAS
 * y rangos de referencia agronómicos extraídos del Manual UNAS 2015.
 */
export const PARAMETROS_CATALOGO_DEFECTO: Record<
  Matriz,
  Array<{
    codigoParametro: string;
    nombreParametro: string;
    metodo: string;
    unidad: string;
    rangoReferencial: string;
  }>
> = {
  SUELO: [
    {
      codigoParametro: "PH",
      nombreParametro: "pH (1:2.5 en agua)",
      metodo: "Potenciometría (relación suelo:agua 1:2.5)",
      unidad: "pH",
      rangoReferencial: "5.5 - 6.8 (Adecuado)",
    },
    {
      codigoParametro: "CE",
      nombreParametro: "Conductividad Eléctrica (CE 1:2.5)",
      metodo: "Conductimetría",
      unidad: "dS/m",
      rangoReferencial: "< 2.0 (No salino)",
    },
    {
      codigoParametro: "MO",
      nombreParametro: "Materia Orgánica (MO)",
      metodo: "Walkley y Black modificado (digestión húmeda)",
      unidad: "%",
      rangoReferencial: "2.0 - 4.0 % (Medio)",
    },
    {
      codigoParametro: "P_DISP",
      nombreParametro: "Fósforo disponible (P)",
      metodo: "Olsen modificado (NaHCO3 0.5 M a pH 8.5) / UV-Vis",
      unidad: "ppm",
      rangoReferencial: "10 - 20 ppm (Medio)",
    },
    {
      codigoParametro: "K_DISP",
      nombreParametro: "Potasio disponible (K)",
      metodo: "Acetato de amonio 1N pH 7.0 / Fotometría de llama",
      unidad: "ppm",
      rangoReferencial: "100 - 200 ppm (Medio)",
    },
    {
      codigoParametro: "ARENA",
      nombreParametro: "Arena",
      metodo: "Bouyoucos (Hidrómetro)",
      unidad: "%",
      rangoReferencial: "Textura USDA",
    },
    {
      codigoParametro: "LIMO",
      nombreParametro: "Limo",
      metodo: "Bouyoucos (Hidrómetro)",
      unidad: "%",
      rangoReferencial: "Textura USDA",
    },
    {
      codigoParametro: "ARCILLA",
      nombreParametro: "Arcilla",
      metodo: "Bouyoucos (Hidrómetro)",
      unidad: "%",
      rangoReferencial: "Textura USDA",
    },
    {
      codigoParametro: "CA_CAMB",
      nombreParametro: "Calcio cambiable (Ca²⁺)",
      metodo: "Acetato de amonio 1N pH 7.0 / Absorción Atómica",
      unidad: "cmol(+)/kg",
      rangoReferencial: "4.0 - 10.0 cmol(+)/kg",
    },
    {
      codigoParametro: "MG_CAMB",
      nombreParametro: "Magnesio cambiable (Mg²⁺)",
      metodo: "Acetato de amonio 1N pH 7.0 / Absorción Atómica",
      unidad: "cmol(+)/kg",
      rangoReferencial: "1.0 - 3.0 cmol(+)/kg",
    },
    {
      codigoParametro: "K_CAMB",
      nombreParametro: "Potasio cambiable (K⁺)",
      metodo: "Acetato de amonio 1N pH 7.0 / Fotometría de llama",
      unidad: "cmol(+)/kg",
      rangoReferencial: "0.2 - 0.6 cmol(+)/kg",
    },
    {
      codigoParametro: "NA_CAMB",
      nombreParametro: "Sodio cambiable (Na⁺)",
      metodo: "Acetato de amonio 1N pH 7.0 / Fotometría de llama",
      unidad: "cmol(+)/kg",
      rangoReferencial: "< 0.5 cmol(+)/kg",
    },
    {
      codigoParametro: "AL_CAMB",
      nombreParametro: "Aluminio cambiable (Al³⁺)",
      metodo: "Extracción con KCl 1N / Titulación con NaOH 0.01N",
      unidad: "cmol(+)/kg",
      rangoReferencial: "< 1.0 cmol(+)/kg",
    },
    {
      codigoParametro: "H_CAMB",
      nombreParametro: "Hidrógeno cambiable (H⁺)",
      metodo: "Extracción con KCl 1N / Titulación diferencial",
      unidad: "cmol(+)/kg",
      rangoReferencial: "Acidez residual",
    },
    {
      codigoParametro: "CIC_7",
      nombreParametro: "Capacidad de Intercambio Catiónico (CIC a pH 7.0)",
      metodo: "Acetato de amonio 1N a pH 7.0 (para suelos con pH > 5.5)",
      unidad: "cmol(+)/kg",
      rangoReferencial: "15 - 25 cmol(+)/kg",
    },
    {
      codigoParametro: "CD",
      nombreParametro: "Cadmio total (Cd)",
      metodo: "Digestión ácida / Espectrofotometría de Absorción Atómica (EAA)",
      unidad: "ppm",
      rangoReferencial: "< 1.4 ppm (Norma ECA Suelo)",
    },
    {
      codigoParametro: "PB",
      nombreParametro: "Plomo total (Pb)",
      metodo: "Digestión ácida / Espectrofotometría de Absorción Atómica (EAA)",
      unidad: "ppm",
      rangoReferencial: "< 70 ppm (Norma ECA Suelo)",
    },
  ],
  FOLIAR: [
    {
      codigoParametro: "N_FOL",
      nombreParametro: "Nitrógeno Total (N)",
      metodo: "Micro-Kjeldahl",
      unidad: "%",
      rangoReferencial: "2.0 - 2.8 %",
    },
    {
      codigoParametro: "P_FOL",
      nombreParametro: "Fósforo (P)",
      metodo: "Calcinación vía seca / Colorimetría con metavanadato",
      unidad: "%",
      rangoReferencial: "0.15 - 0.25 %",
    },
    {
      codigoParametro: "K_FOL",
      nombreParametro: "Potasio (K)",
      metodo: "Digestión ácida / Absorción Atómica o Fotometría",
      unidad: "%",
      rangoReferencial: "1.2 - 2.0 %",
    },
    {
      codigoParametro: "CA_FOL",
      nombreParametro: "Calcio (Ca)",
      metodo: "Digestión ácida / Absorción Atómica",
      unidad: "%",
      rangoReferencial: "0.8 - 1.5 %",
    },
    {
      codigoParametro: "MG_FOL",
      nombreParametro: "Magnesio (Mg)",
      metodo: "Digestión ácida / Absorción Atómica",
      unidad: "%",
      rangoReferencial: "0.25 - 0.50 %",
    },
  ],
  AGUA: [
    {
      codigoParametro: "PH_AGU",
      nombreParametro: "pH",
      metodo: "Potenciometría directa",
      unidad: "pH",
      rangoReferencial: "6.5 - 8.4",
    },
    {
      codigoParametro: "CE_AGU",
      nombreParametro: "Conductividad Eléctrica (CE)",
      metodo: "Conductimetría directa a 25 °C",
      unidad: "uS/cm",
      rangoReferencial: "< 750 uS/cm (Apta riego)",
    },
    {
      codigoParametro: "RAS",
      nombreParametro: "Relación de Adsorción de Sodio (RAS)",
      metodo: "Cálculo matemático con Ca, Mg y Na",
      unidad: "-",
      rangoReferencial: "< 3.0 (Riesgo bajo)",
    },
  ],
  ABONO: [
    {
      codigoParametro: "HUMEDAD_ABO",
      nombreParametro: "Humedad a 105 °C",
      metodo: "Gravimétrico por desecación en estufa",
      unidad: "%",
      rangoReferencial: "30 - 45 %",
    },
    {
      codigoParametro: "MO_ABO",
      nombreParametro: "Materia Orgánica Total",
      metodo: "Calcinación en mufla a 550 °C",
      unidad: "%",
      rangoReferencial: "> 40 %",
    },
    {
      codigoParametro: "N_ABO",
      nombreParametro: "Nitrógeno Total (N)",
      metodo: "Kjeldahl",
      unidad: "%",
      rangoReferencial: "1.5 - 3.5 %",
    },
    {
      codigoParametro: "REL_CN",
      nombreParametro: "Relación C/N",
      metodo: "Cálculo matemático (Carbono Orgánico / N)",
      unidad: "-",
      rangoReferencial: "10 - 20 (Maduro)",
    },
  ],
  ENMIENDA: [
    {
      codigoParametro: "CAO",
      nombreParametro: "Óxido de Calcio (CaO)",
      metodo: "Titulación complexométrica con EDTA / EAA",
      unidad: "%",
      rangoReferencial: "> 40 %",
    },
    {
      codigoParametro: "MGO",
      nombreParametro: "Óxido de Magnesio (MgO)",
      metodo: "Titulación complexométrica con EDTA / EAA",
      unidad: "%",
      rangoReferencial: "5 - 15 %",
    },
    {
      codigoParametro: "ENV",
      nombreParametro: "Equivalente Químico en CaCO3 (Poder Neutralizante)",
      metodo: "Neutralización ácido-base con HCl en exceso",
      unidad: "%",
      rangoReferencial: "> 80 %",
    },
  ],
};
