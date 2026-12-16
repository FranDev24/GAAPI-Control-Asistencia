import { Store } from "../core/store.js";
import { ROLES } from "../core/config.js";
import { ESTADOS, calcularResumenEstudiante, formatoPct } from "../core/attendanceRules.js";
import { tienePermiso } from "../core/auth.js";

let fechaActual = new Date();

function isoDeHoy() {
  return fechaActual.toISOString().slice(0, 10);
}

export async function renderizarAsistencia(usuarioActual) {
  const esEstudiante = usuarioActual.rol === ROLES.ESTUDIANTE;
  const contenedor = document.getElementById("asistenciaContenido");
  if (!contenedor) return;

  const [usuarios, registros] = await Promise.all([Store.getUsuarios(), Store.getRegistros()]);

  if (esEstudiante) {
    contenedor.innerHTML = renderVistaEstudiante(usuarioActual, registros[usuarioActual.id] || {});
    return;
  }

  const puedeEditar = tienePermiso(usuarioActual, "gestionarAsistencia");
  const estudiantes = usuarios.filter((u) => u.rol === ROLES.ESTUDIANTE && u.estado === "Activo" && !u.oculto);

  contenedor.innerHTML = `
    <div class="control-panel">
      <div class="date-nav">
        <button class="btn-neon btn-sm" data-accion="fecha-prev">&lt;</button>
        <input type="text" readonly value="${fechaActual.toLocaleDateString("es-CO")}">
        <button class="btn-neon btn-sm" data-accion="fecha-next">&gt;</button>
      </div>
      <span class="badge-count">${estudiantes.length} estudiantes</span>
    </div>
    <div class="table-container">
      <table>
        <thead>
          <tr><th style="text-align:left;">Estudiante</th><th style="text-align:center;">Estado</th><th style="text-align:center;">% Faltas</th><th style="text-align:center;">Estado final</th></tr>
        </thead>
        <tbody>
          ${estudiantes.map((e) => filaAsistencia(e, registros[e.id] || {}, puedeEditar)).join("")}
        </tbody>
      </table>
    </div>`;

  contenedor.querySelector('[data-accion="fecha-prev"]')?.addEventListener("click", () => cambiarFecha(-1, usuarioActual));
  contenedor.querySelector('[data-accion="fecha-next"]')?.addEventListener("click", () => cambiarFecha(1, usuarioActual));

  if (puedeEditar) {
    contenedor.querySelectorAll("[data-marcar]").forEach((btn) => {
      btn.addEventListener("click", () => marcarEstado(Number(btn.dataset.id), btn.dataset.marcar, usuarioActual));
    });
  }
}

function filaAsistencia(estudiante, historial, puedeEditar) {
  const resumen = calcularResumenEstudiante(historial);
  const hoy = historial[isoDeHoy()] || ESTADOS.NO_APLICA;
  const iniciales = estudiante.nombre.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  const botones = [ESTADOS.PRESENTE, ESTADOS.TARDE, ESTADOS.JUSTIFICADA, ESTADOS.INJUSTIFICADA]
    .map((e) => `<button class="status-btn ${hoy === e ? `active-${e}` : ""}" ${puedeEditar ? `data-marcar="${e}" data-id="${estudiante.id}"` : "disabled"}>${e}</button>`)
    .join("");

  return `
    <tr>
      <td><div class="student-cell"><div class="student-initials">${iniciales}</div><div class="student-meta"><strong>${estudiante.nombre}</strong><span class="sub">${estudiante.codigo}</span></div></div></td>
      <td><div class="status-btn-group">${botones}</div></td>
      <td><div class="falta-bar-wrap"><div class="falta-bar-track"><div class="falta-bar-fill" style="width:${Math.round(resumen.pctInasistencia * 100)}%;"></div></div><span class="falta-pct">${formatoPct(resumen.pctInasistencia)}</span></div></td>
      <td><span class="pill ${resumen.estadoFinal === "REPROBADO" ? "pill-bad" : resumen.estadoFinal === "EN RIESGO" ? "pill-warn" : "pill-ok"}">${resumen.estadoFinal}</span></td>
    </tr>`;
}

function renderVistaEstudiante(estudiante, historial) {
  const resumen = calcularResumenEstudiante(historial);
  const filas = Object.entries(historial)
    .filter(([, estado]) => estado !== ESTADOS.NO_APLICA)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([fecha, estado]) => `<tr><td>${fecha}</td><td><span class="pill ${estado === "P" ? "pill-ok" : estado === "I" ? "pill-bad" : "pill-warn"}">${estado}</span></td></tr>`)
    .join("");

  return `
    <div class="dashboard-grid" style="margin-bottom:1.2rem;">
      <div class="stat-card" style="border-left-color:#10b981;"><span class="stat-label">% ASISTENCIA CUMPLIDA</span><h3>${formatoPct(resumen.pctAsistencia)}</h3></div>
      <div class="stat-card" style="border-left-color:#ef4444;"><span class="stat-label">FALTAS INJUSTIFICADAS</span><h3>${resumen.injustificadas}</h3></div>
      <div class="stat-card" style="border-left-color:#f59e0b;"><span class="stat-label">TARDANZAS</span><h3>${resumen.tardanzas}</h3></div>
      <div class="stat-card" style="border-left-color:#3b82f6;"><span class="stat-label">NOTA POR ASISTENCIA</span><h3>${resumen.nota.toFixed(1)}</h3></div>
    </div>
    ${resumen.alerta ? `<div class="panel-card" style="border-left:4px solid var(--danger);"><strong style="color:var(--danger);">⚠ ${resumen.alerta}</strong></div>` : ""}
    <div class="table-container">
      <table><thead><tr><th style="text-align:left;">Fecha</th><th>Estado</th></tr></thead><tbody>${filas || `<tr><td colspan="2" style="padding:20px;color:var(--text-muted);">Aún no hay registros.</td></tr>`}</tbody></table>
    </div>
    <p class="footer-note" style="text-align:left;margin-top:0.8rem;">Solo puedes consultar tu asistencia. Si crees que hay un error, contacta a tu docente o al administrador.</p>`;
}

async function marcarEstado(estudianteId, estado, usuarioActual) {
  const registros = await Store.getRegistros();
  registros[estudianteId] = registros[estudianteId] || {};
  const iso = isoDeHoy();
  registros[estudianteId][iso] = registros[estudianteId][iso] === estado ? ESTADOS.NO_APLICA : estado;
  await Store.saveRegistros(registros);
  renderizarAsistencia(usuarioActual);
}

async function cambiarFecha(dias, usuarioActual) {
  fechaActual.setDate(fechaActual.getDate() + dias);
  renderizarAsistencia(usuarioActual);
}
