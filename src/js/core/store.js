/**
 * store.js
 * Capa de datos de GAAPI. Hoy guarda en localStorage; expone una API async
 * (Promises) a propósito, para que el día que conectemos Firebase/Firestore
 * solo haya que reescribir ESTE archivo — el resto de la app no cambia.
 */

const PREFIJO = "gaapi_";

function leer(clave, porDefecto) {
  try {
    const raw = localStorage.getItem(PREFIJO + clave);
    return raw ? JSON.parse(raw) : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(clave, valor) {
  localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
}

export const Store = {
  async getUsuarios() {
    return leer("usuarios", []);
  },
  async saveUsuarios(usuarios) {
    escribir("usuarios", usuarios);
    return usuarios;
  },

  async getRegistros() {
    // { [usuarioId]: { "YYYY-MM-DD": "P" } }
    return leer("registros", {});
  },
  async saveRegistros(registros) {
    escribir("registros", registros);
    return registros;
  },

  async getListas() {
    // listas de asistencia creadas por el docente (institución > servicio > estudiantes)
    return leer("listas", []);
  },
  async saveListas(listas) {
    escribir("listas", listas);
    return listas;
  },

  async getConfig() {
    return leer("config", null);
  },
  async saveConfig(config) {
    escribir("config", config);
    return config;
  },

  async getReportes() {
    return leer("reportes", []);
  },
  async saveReportes(reportes) {
    escribir("reportes", reportes);
    return reportes;
  },

  // Cola de sincronización para modo offline (fase 2, cuando se conecte Firebase).
  // Todo lo que se hace sin conexión se apila aquí y se reintenta al volver la señal.
  async encolarPendiente(accion) {
    const cola = leer("cola_sync", []);
    cola.push({ ...accion, ts: Date.now() });
    escribir("cola_sync", cola);
    return cola;
  },
  async getColaPendiente() {
    return leer("cola_sync", []);
  },
  async vaciarColaPendiente() {
    escribir("cola_sync", []);
  },
};
