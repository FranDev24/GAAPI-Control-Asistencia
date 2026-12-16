import { APP } from "./core/config.js";
import { Store } from "./core/store.js";
import { inicializarUsuarios, login, logout, restaurarSesion, getUsuarioActual, tienePermiso } from "./core/auth.js";
import { mostrarSplash } from "./ui/loader.js";
import { inicializarTema } from "./ui/theme.js";
import { irAVista, registrarVista, aplicarVisibilidadMenu } from "./ui/router.js";
import { renderizarDashboard } from "./modules/dashboard.js";
import { renderizarAsistencia } from "./modules/asistencia.js";
import { renderizarCalendario } from "./modules/calendario.js";
import { renderizarReportes, seleccionarFormatoReporte, generarReporte } from "./modules/reportes.js";
import { renderizarUsuarios, cambiarPestanaUsuarios, abrirModal, cerrarModal, guardarModal } from "./modules/usuarios.js";
import { cargarConfiguracion, guardarConfiguracion } from "./modules/configuracion.js";

document.title = `${APP.NOMBRE} — Control de Asistencia`;

const ocultarSplash = mostrarSplash();

async function iniciar() {
  await inicializarUsuarios();
  inicializarTema();
  wireLogin();
  wireLogout();
  wireNavegacion();
  wireUsuarios();
  wireReportes();
  wireConfiguracion();
  wireConexion();
  actualizarReloj();
  setInterval(actualizarReloj, 60000);

  const sesion = await restaurarSesion();
  if (sesion) {
    mostrarApp(sesion);
  } else {
    document.getElementById("loginScreen").style.display = "flex";
  }
  ocultarSplash();
}

/* --------------------------- LOGIN / LOGOUT --------------------------- */
function wireLogin() {
  document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const usuario = document.getElementById("loginUsuario").value;
    const password = document.getElementById("loginPassword").value;
    const resultado = await login(usuario, password);
    const errorEl = document.getElementById("loginError");
    if (!resultado.ok) {
      errorEl.textContent = resultado.error;
      return;
    }
    errorEl.textContent = "";
    mostrarApp(resultado.usuario);
  });
}

function wireLogout() {
  document.getElementById("btnLogout").addEventListener("click", (e) => {
    e.preventDefault();
    logout();
    document.getElementById("appLayout").style.display = "none";
    document.getElementById("loginScreen").style.display = "flex";
    document.getElementById("loginForm").reset();
  });
}

function mostrarApp(usuario) {
  document.getElementById("loginScreen").style.display = "none";
  document.getElementById("appLayout").style.display = "flex";

  const nombreMostrar = usuario.rol === "creador" ? "Administrador" : usuario.nombre || usuario.username;
  const rolLabel = { creador: "Administrador", administrador: "Administrador", docente: "Docente / Tutor", estudiante: "Estudiante" }[usuario.rol];
  const iniciales = nombreMostrar.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  document.getElementById("topbarAvatar").innerText = iniciales;
  document.getElementById("topbarUserName").innerText = nombreMostrar;
  document.getElementById("topbarUserRole").innerText = rolLabel;

  aplicarVisibilidadMenu(usuario, tienePermiso);
  irAVista("vista-inicio");
}

/* ------------------------------ NAVEGACIÓN ------------------------------ */
function wireNavegacion() {
  registrarVista("vista-inicio", { onEnter: () => renderizarDashboard(getUsuarioActual()) });
  registrarVista("vista-asistencia", { onEnter: () => renderizarAsistencia(getUsuarioActual()) });
  registrarVista("vista-calendario", { onEnter: renderizarCalendario });
  registrarVista("vista-reportes", { onEnter: renderizarReportes });
  registrarVista("vista-usuarios", { onEnter: () => renderizarUsuarios(getUsuarioActual()) });
  registrarVista("vista-configuracion", { onEnter: cargarConfiguracion });

  document.querySelectorAll("[data-ir]").forEach((link) => {
    link.addEventListener("click", (e) => irAVista(link.dataset.ir, e));
  });
}

/* ------------------------------- USUARIOS ------------------------------- */
function wireUsuarios() {
  document.querySelectorAll(".tab-user-btn").forEach((btn) => {
    btn.addEventListener("click", () => cambiarPestanaUsuarios(btn.dataset.rol));
  });
  document.getElementById("buscadorUsuarios")?.addEventListener("keyup", () => renderizarUsuarios(getUsuarioActual()));
  document.getElementById("btnAgregarUsuario")?.addEventListener("click", () => abrirModal(null));
  document.getElementById("btnCancelarModal")?.addEventListener("click", cerrarModal);
  document.getElementById("btnGuardarModal")?.addEventListener("click", guardarModal);
  document.getElementById("modalRol")?.addEventListener("change", (e) => {
    const wrap = document.getElementById("modalPermisosCompletosWrap");
    const actual = getUsuarioActual();
    const puedeOtorgar = actual?.rol === "administrador" || actual?.rol === "creador";
    wrap.style.display = puedeOtorgar && e.target.value === "docente" ? "block" : "none";
  });
}

/* ------------------------------- REPORTES -------------------------------- */
function wireReportes() {
  const btnPdf = document.getElementById("btnFormatPdf");
  const btnExcel = document.getElementById("btnFormatExcel");
  btnPdf?.addEventListener("click", () => seleccionarFormatoReporte("PDF", { pdf: btnPdf, excel: btnExcel }));
  btnExcel?.addEventListener("click", () => seleccionarFormatoReporte("Excel", { pdf: btnPdf, excel: btnExcel }));
  document.getElementById("btnGenerarReporte")?.addEventListener("click", () => {
    generarReporte(document.getElementById("reporteTipo").value);
  });
}

/* ----------------------------- CONFIGURACIÓN ----------------------------- */
function wireConfiguracion() {
  document.getElementById("btnGuardarConfig")?.addEventListener("click", guardarConfiguracion);
}

/* ------------------------------- UTILIDADES ------------------------------ */
function actualizarReloj() {
  const el = document.getElementById("topbarFecha");
  if (el) el.innerText = new Date().toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function wireConexion() {
  const badge = document.getElementById("connBadge");
  const actualizar = () => {
    if (!badge) return;
    const online = navigator.onLine;
    badge.classList.toggle("online", online);
    badge.classList.toggle("offline", !online);
    badge.lastChild.textContent = online ? "En línea" : "Sin conexión — guardando localmente";
  };
  window.addEventListener("online", actualizar);
  window.addEventListener("offline", actualizar);
  actualizar();
}

iniciar();
