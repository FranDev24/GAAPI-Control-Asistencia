/**
 * config.js
 * Constantes globales de GAAPI. Este es el único archivo que deberías tocar
 * para renombrar la app, cambiar el logo o ajustar reglas generales.
 */

export const APP = Object.freeze({
  // ⚠️ CAMBIAR AQUÍ el nombre visible de la app (splash / login) cuando quieras.
  NOMBRE: "GAAPI",
  // ⚠️ CAMBIAR AQUÍ cuando tengas el logo definitivo: ruta a /public/icons/logo.png
  // Mientras tanto se muestra el nombre en texto (ver src/js/ui/loader.js).
  LOGO_URL: null,
  ANIO: 2026,
});

export const ROLES = Object.freeze({
  CREADOR: "creador", // cuenta oculta, ver auth.js — nunca se lista ni se puede tocar
  ADMIN: "administrador",
  DOCENTE: "docente",
  ESTUDIANTE: "estudiante",
});

// Permisos base por rol. "docente" puede ampliarse por estudiante con
// usuario.permisosCompletos = true (otorgado únicamente por un administrador).
export const PERMISOS_BASE = Object.freeze({
  [ROLES.CREADOR]: {
    verTodo: true, gestionarAsistencia: true, crearUsuario: true, editarUsuario: true,
    eliminarUsuario: true, gestionarCalendario: true, exportar: true, verConfiguracion: true,
    editarConfiguracion: true,
  },
  [ROLES.ADMIN]: {
    verTodo: true, gestionarAsistencia: true, crearUsuario: true, editarUsuario: true,
    eliminarUsuario: true, gestionarCalendario: true, exportar: true, verConfiguracion: true,
    editarConfiguracion: true,
  },
  [ROLES.DOCENTE]: {
    verTodo: true, gestionarAsistencia: true, crearUsuario: true, editarUsuario: true,
    eliminarUsuario: false, // solo estudiantes por defecto — ver auth.puedeEliminarUsuario
    gestionarCalendario: true, exportar: true, verConfiguracion: false, editarConfiguracion: false,
  },
  [ROLES.ESTUDIANTE]: {
    verTodo: false, gestionarAsistencia: false, crearUsuario: false, editarUsuario: false,
    eliminarUsuario: false, gestionarCalendario: false, exportar: false, verConfiguracion: false,
    editarConfiguracion: false,
  },
});

// Geocerca para el registro de asistencia por foto (fase 2)
export const GEOCERCA = Object.freeze({
  RADIO_MINIMO_KM: 5, // radio permisivo mínimo alrededor del punto marcado en el mapa
});
