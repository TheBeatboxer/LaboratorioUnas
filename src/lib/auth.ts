import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Session } from "./types";

export const SESSION_COOKIE = "unas_session";

/** Usuarios de demostración. En producción: tabla de usuarios + Argon2id. */
export const DEMO_USERS: (Session & { password: string })[] = [
  {
    email: "admin@unas.edu.pe",
    password: "admin123",
    nombre: "Administrador del sistema",
    rol: "ADMIN",
  },
  {
    email: "tecnico@unas.edu.pe",
    password: "tecnico123",
    nombre: "Técnico de laboratorio",
    rol: "TECNICO",
  },
];

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as Session;
    if (!parsed?.email || !parsed?.rol) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function requireAdmin(): Promise<Session> {
  const session = await requireSession();
  if (session.rol !== "ADMIN") {
    throw new Error("No tiene permisos para realizar esta acción.");
  }
  return session;
}
