/**
 * theme.js — Controla el modo día/noche y el nivel de filtro de cuidado
 * visual nocturno. Se guarda en localStorage para persistir entre sesiones.
 */

export function inicializarTema() {
  const toggle = document.getElementById("themeSwitch");
  const temaGuardado = localStorage.getItem("gaapi_theme") || "light";
  const eyeCareGuardado = localStorage.getItem("gaapi_eye_care") || "normal";

  document.documentElement.setAttribute("data-theme", temaGuardado);
  document.documentElement.setAttribute("data-eye-care", eyeCareGuardado);
  if (toggle) toggle.checked = temaGuardado === "dark";

  toggle?.addEventListener("change", () => {
    const tema = toggle.checked ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", tema);
    localStorage.setItem("gaapi_theme", tema);
  });
}

/** Permite alternar el nivel de filtro nocturno: "normal" | "alto" */
export function setNivelCuidadoVisual(nivel) {
  document.documentElement.setAttribute("data-eye-care", nivel);
  localStorage.setItem("gaapi_eye_care", nivel);
}
