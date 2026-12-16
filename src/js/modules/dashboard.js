import { Store } from "../core/store.js";
import { ROLES } from "../core/config.js";
import { calcularResumenEstudiante } from "../core/attendanceRules.js";

export async function renderizarDashboard(usuarioActual) {
  const [usuarios, registros] = await Promise.all([Store.getUsuarios(), Store.getRegistros()]);
  const estudiantes = usuarios.filter((u) => u.rol === ROLES.ESTUDIANTE && u.estado === "Activo" && !u.oculto);

  let inhabilitados = 0;
  let sumaAsistencia = 0;
  estudiantes.forEach((e) => {
    const r = calcularResumenEstudiante(registros[e.id] || {});
    if (r.estadoFinal === "REPROBADO") inhabilitados++;
    sumaAsistencia += r.pctAsistencia;
  });
  const promedioAsistencia = estudiantes.length ? Math.round((sumaAsistencia / estudiantes.length) * 100) : 0;

  setTexto("statTotalEstudiantes", estudiantes.length);
  setTexto("statAsistenciaPromedio", `${promedioAsistencia}%`);
  setTexto("statInhabilitados", inhabilitados);
  setTexto("bienvenidaNombre", nombreVisible(usuarioActual));

  const instituciones = new Set(estudiantes.map((e) => e.institucion).filter(Boolean));
  setTexto("loginStatEstudiantes", estudiantes.length);
  setTexto("loginStatInstituciones", instituciones.size);
  setTexto("loginStatAsistencia", `${promedioAsistencia}%`);
}

function nombreVisible(usuario) {
  // El creador nunca muestra su nombre real (es anónimo por diseño).
  if (usuario?.rol === ROLES.CREADOR) return "Administrador";
  return usuario?.nombre?.split(",")[0] || usuario?.username || "Usuario";
}

function setTexto(id, valor) {
  const el = document.getElementById(id);
  if (el) el.innerText = valor;
}
