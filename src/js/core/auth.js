/**
 * auth.js
 * Autenticación, roles y reglas de permisos de GAAPI.
 *
 * Jerarquía de permisos para eliminar/editar usuarios:
 *   - Al CREADOR nadie lo puede editar ni eliminar. Nunca aparece en ninguna lista.
 *   - Un ADMINISTRADOR puede editar/eliminar a cualquiera, EXCEPTO al creador.
 *   - Un DOCENTE puede editar/eliminar ESTUDIANTES siempre.
 *     Puede editar/eliminar a OTROS DOCENTES solo si un administrador le otorgó
 *     `permisosCompletos = true`.
 *     Un DOCENTE, tenga o no permisosCompletos, JAMÁS puede editar ni eliminar
 *     a un ADMINISTRADOR ni al CREADOR.
 *   - Un ESTUDIANTE no puede editar ni eliminar nada.
 */

import { Store } from "./store.js";
import { ROLES, PERMISOS_BASE } from "./config.js";

let sesionActual = null;

/**
 * Cuenta creador: se crea una sola vez, en el primer arranque, y queda oculta
 * (oculto: true) — se filtra de TODAS las listas, tablas, exportaciones y
 * estadísticas del sistema. No lleva nombre real ni datos personales, tal
 * como se pidió: el creador permanece anónimo dentro de la app.
 *
 * ⚠️ Cambia CREADOR_USUARIO / CREADOR_CLAVE antes de publicar la app.
 */
const CREADOR_USUARIO = "root.gaapi";
const CREADOR_CLAVE_INICIAL = "CambiaEstaClave#2026";

const USUARIOS_DEMO = [
  { id: 2, rol: ROLES.ADMIN, nombre: "Administrador General", codigo: "ADM-001", email: "admin@umariana.edu.co", username: "admin", password: "admin123", estado: "Activo", oculto: false },
  { id: 3, rol: ROLES.DOCENTE, nombre: "Dr. Narváez, Jorge", codigo: "DOC-101", email: "jnarvaez@umariana.edu.co", username: "jnarvaez", password: "doc123", estado: "Activo", oculto: false, permisosCompletos: false, institucion: "Hospital San José", servicio: "Radiología e Intervencionismo" },
  { id: 4, rol: ROLES.ESTUDIANTE, nombre: "Benavides Muñoz, Franchesco", codigo: "UM2026-01", email: "fbenavides@umariana.edu.co", username: "fbenavides", password: "est123", estado: "Activo", oculto: false, institucion: "Hospital San José", servicio: "Tomografía", semestre: "9no Sem." },
];

/** Crea la base de usuarios (creador oculto + demo) si aún no existe. */
export async function inicializarUsuarios() {
  let usuarios = await Store.getUsuarios();
  if (usuarios.length === 0) {
    const creador = {
      id: 1,
      rol: ROLES.CREADOR,
      username: CREADOR_USUARIO,
      password: CREADOR_CLAVE_INICIAL,
      estado: "Activo",
      oculto: true, // nunca se muestra en listados, tablas ni exportaciones
    };
    usuarios = [creador, ...USUARIOS_DEMO];
    await Store.saveUsuarios(usuarios);
  }
  return usuarios;
}

/** Lista de usuarios visible para la UI: siempre excluye al creador oculto. */
export async function listarUsuariosVisibles() {
  const usuarios = await Store.getUsuarios();
  return usuarios.filter((u) => !u.oculto);
}

export async function login(username, password) {
  const usuarios = await Store.getUsuarios();
  const user = usuarios.find(
    (u) => u.username?.toLowerCase() === username.trim().toLowerCase() && u.password === password && u.estado !== "Inactivo"
  );
  if (!user) return { ok: false, error: "Usuario o contraseña incorrectos." };

  sesionActual = user;
  sessionStorage.setItem("gaapi_session", String(user.id));
  return { ok: true, usuario: sesionPublica(user) };
}

export function logout() {
  sesionActual = null;
  sessionStorage.removeItem("gaapi_session");
}

export async function restaurarSesion() {
  const id = sessionStorage.getItem("gaapi_session");
  if (!id) return null;
  const usuarios = await Store.getUsuarios();
  const user = usuarios.find((u) => u.id === Number(id));
  if (!user) return null;
  sesionActual = user;
  return sesionPublica(user);
}

export function getUsuarioActual() {
  return sesionActual ? sesionPublica(sesionActual) : null;
}

/** Nunca exponer la contraseña al resto de la app / UI. */
function sesionPublica(user) {
  const { password, ...resto } = user;
  return resto;
}

/* ---------------------------- PERMISOS ---------------------------- */

export function tienePermiso(usuario, permiso) {
  if (!usuario) return false;
  const base = PERMISOS_BASE[usuario.rol]?.[permiso] ?? false;
  if (usuario.rol === ROLES.DOCENTE && usuario.permisosCompletos) {
    // Permisos ampliados por un administrador: nivel administrador para
    // funciones de la app (calendario, configuración, exportar, etc).
    // OJO: esto NO afecta a quién se puede editar/eliminar — esa jerarquía
    // se resuelve siempre en puedeEditarUsuario / puedeEliminarUsuario,
    // donde un docente nunca alcanza a un administrador ni al creador.
    return PERMISOS_BASE[ROLES.ADMIN]?.[permiso] ?? base;
  }
  return base;
}

export function puedeEditarUsuario(actor, objetivo) {
  if (!actor || !objetivo) return false;
  if (objetivo.rol === ROLES.CREADOR) return false; // nadie edita al creador
  if (actor.rol === ROLES.CREADOR || actor.rol === ROLES.ADMIN) return true;
  if (actor.rol === ROLES.DOCENTE) {
    if (objetivo.rol === ROLES.ADMIN) return false;
    if (objetivo.rol === ROLES.ESTUDIANTE) return true;
    if (objetivo.rol === ROLES.DOCENTE) return !!actor.permisosCompletos;
  }
  return false;
}

export function puedeEliminarUsuario(actor, objetivo) {
  // misma regla que editar: un administrador NUNCA puede eliminarse/editarse
  // fuera de este flujo, y el creador jamás es alcanzable.
  return puedeEditarUsuario(actor, objetivo);
}

export function esCuentaProtegida(usuario) {
  return usuario?.rol === ROLES.CREADOR;
}
