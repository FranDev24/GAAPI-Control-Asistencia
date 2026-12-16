/**
 * router.js — Navegación entre vistas (SPA de una sola página, sin build tools).
 * Cada vista puede declarar un `onEnter` que se ejecuta al mostrarla.
 */

const vistas = {}; // { idVista: { onEnter } }

export function registrarVista(idVista, { onEnter } = {}) {
  vistas[idVista] = { onEnter };
}

export function irAVista(idVista, eventoNav) {
  if (eventoNav) eventoNav.preventDefault();

  document.querySelectorAll(".vista-seccion").forEach((s) => (s.style.display = "none"));
  const target = document.getElementById(idVista);
  if (target) target.style.display = "block";

  document.querySelectorAll(".sidebar-nav-item").forEach((li) => li.classList.remove("active"));
  const li = eventoNav?.currentTarget?.closest(".sidebar-nav-item")
    || document.querySelector(`.sidebar-nav-item[data-target="${idVista}"]`);
  li?.classList.add("active");

  vistas[idVista]?.onEnter?.();
}

/** Oculta del sidebar los ítems que el usuario actual no puede ver. */
export function aplicarVisibilidadMenu(usuario, tienePermisoFn) {
  document.querySelectorAll(".sidebar-nav-item[data-requiere]").forEach((li) => {
    const permiso = li.dataset.requiere;
    li.style.display = tienePermisoFn(usuario, permiso) ? "" : "none";
  });
}
