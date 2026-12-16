import { Store } from "../core/store.js";
import { ROLES } from "../core/config.js";
import { listarUsuariosVisibles, puedeEditarUsuario, puedeEliminarUsuario } from "../core/auth.js";

let rolActivo = ROLES.ESTUDIANTE;
let usuarioSesion = null;

export async function renderizarUsuarios(usuarioActual) {
  usuarioSesion = usuarioActual;
  const cont = document.getElementById("tablaUsuariosBody");
  if (!cont) return;

  const busqueda = document.getElementById("buscadorUsuarios")?.value.toLowerCase() || "";
  const usuarios = (await listarUsuariosVisibles()).filter(
    (u) => u.rol === rolActivo && (u.nombre?.toLowerCase().includes(busqueda) || u.codigo?.toLowerCase().includes(busqueda) || u.email?.toLowerCase().includes(busqueda))
  );

  if (usuarios.length === 0) {
    cont.innerHTML = `<tr><td colspan="6" style="padding:24px;color:var(--text-muted);">No se encontraron registros.</td></tr>`;
    return;
  }

  cont.innerHTML = usuarios.map((u) => {
    const iniciales = (u.nombre || u.username).split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();
    const editable = puedeEditarUsuario(usuarioActual, u);
    const eliminable = puedeEliminarUsuario(usuarioActual, u);
    return `
      <tr>
        <td><div class="student-cell"><div class="student-initials">${iniciales}</div><strong>${u.nombre}</strong></div></td>
        <td>${u.codigo || "-"}</td>
        <td>${u.servicio || u.institucion || "-"}</td>
        <td>${u.email || "-"}</td>
        <td><span class="pill ${u.estado === "Activo" ? "pill-ok" : "pill-muted"}">${u.estado}</span>${u.rol === ROLES.DOCENTE && u.permisosCompletos ? ' <span class="pill pill-warn">permisos ampliados</span>' : ""}</td>
        <td style="text-align:right;">
          <button class="action-icon-btn" title="Editar" data-editar="${u.id}" ${editable ? "" : "disabled"}>✎</button>
          <button class="action-icon-btn danger" title="Eliminar" data-eliminar="${u.id}" ${eliminable ? "" : "disabled"}>🗑</button>
        </td>
      </tr>`;
  }).join("");

  cont.querySelectorAll("[data-editar]:not(:disabled)").forEach((b) => b.addEventListener("click", () => abrirModal(Number(b.dataset.editar))));
  cont.querySelectorAll("[data-eliminar]:not(:disabled)").forEach((b) => b.addEventListener("click", () => eliminarUsuario(Number(b.dataset.eliminar))));
}

export function cambiarPestanaUsuarios(rol) {
  rolActivo = rol;
  document.querySelectorAll(".tab-user-btn").forEach((btn) => btn.classList.toggle("active", btn.dataset.rol === rol));
  renderizarUsuarios(usuarioSesion);
}

export async function abrirModal(id = null) {
  const modal = document.getElementById("modalUsuario");
  const usuarios = await Store.getUsuarios();
  const u = id ? usuarios.find((x) => x.id === id) : null;

  document.getElementById("modalUsuarioTitulo").innerText = u ? "Editar usuario" : "Agregar usuario";
  document.getElementById("modalNombre").value = u?.nombre || "";
  document.getElementById("modalCodigo").value = u?.codigo || "";
  document.getElementById("modalEmail").value = u?.email || "";
  document.getElementById("modalUsername").value = u?.username || "";
  document.getElementById("modalRol").value = u?.rol || rolActivo;
  document.getElementById("modalInstitucion").value = u?.institucion || "";
  document.getElementById("modalServicio").value = u?.servicio || "";
  modal.dataset.editId = id || "";

  const permisosWrap = document.getElementById("modalPermisosCompletosWrap");
  const puedeOtorgar = usuarioSesion?.rol === ROLES.ADMIN || usuarioSesion?.rol === ROLES.CREADOR;
  if (permisosWrap) {
    permisosWrap.style.display = puedeOtorgar && u?.rol === ROLES.DOCENTE ? "block" : "none";
    document.getElementById("modalPermisosCompletos").checked = !!u?.permisosCompletos;
  }
  modal.style.display = "flex";
}

export function cerrarModal() {
  document.getElementById("modalUsuario").style.display = "none";
}

export async function guardarModal() {
  const nombre = document.getElementById("modalNombre").value.trim();
  const codigo = document.getElementById("modalCodigo").value.trim();
  const username = document.getElementById("modalUsername").value.trim().toLowerCase();
  if (!nombre || !codigo || !username) { alert("Nombre, código y usuario son obligatorios."); return; }

  const usuarios = await Store.getUsuarios();
  const datos = {
    nombre, codigo, username,
    email: document.getElementById("modalEmail").value.trim(),
    rol: document.getElementById("modalRol").value,
    institucion: document.getElementById("modalInstitucion").value.trim() || "-",
    servicio: document.getElementById("modalServicio").value.trim() || "-",
    estado: "Activo",
    oculto: false,
  };

  const editId = Number(document.getElementById("modalUsuario").dataset.editId) || null;
  if (editId) {
    const u = usuarios.find((x) => x.id === editId);
    if (!puedeEditarUsuario(usuarioSesion, u)) { alert("No tienes permiso para editar este usuario."); return; }
    Object.assign(u, datos);
    if (u.rol === ROLES.DOCENTE && document.getElementById("modalPermisosCompletosWrap").style.display !== "none") {
      u.permisosCompletos = document.getElementById("modalPermisosCompletos").checked;
    }
  } else {
    const nuevoId = Math.max(...usuarios.map((u) => u.id)) + 1;
    usuarios.push({ id: nuevoId, password: "cambiar123", ...datos });
  }

  await Store.saveUsuarios(usuarios);
  cerrarModal();
  cambiarPestanaUsuarios(datos.rol);
}

async function eliminarUsuario(id) {
  const usuarios = await Store.getUsuarios();
  const u = usuarios.find((x) => x.id === id);
  if (!u || !puedeEliminarUsuario(usuarioSesion, u)) { alert("No tienes permiso para eliminar este usuario."); return; }
  if (!confirm(`¿Eliminar a ${u.nombre} del sistema?`)) return;

  await Store.saveUsuarios(usuarios.filter((x) => x.id !== id));
  const registros = await Store.getRegistros();
  delete registros[id];
  await Store.saveRegistros(registros);
  renderizarUsuarios(usuarioSesion);
}
