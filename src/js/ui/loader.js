/**
 * loader.js — Muestra el splash de arranque un momento y luego lo oculta.
 * El nombre "GAAPI" se pinta desde APP.NOMBRE (config.js), así que para
 * renombrar la app solo hay que editar esa constante.
 */
import { APP } from "../core/config.js";

export function mostrarSplash({ minDuracionMs = 1100 } = {}) {
  const splash = document.getElementById("splashScreen");
  const brand = document.getElementById("splashBrandText");
  if (brand) brand.textContent = APP.NOMBRE;

  const inicio = Date.now();
  return function ocultarSplash() {
    const transcurrido = Date.now() - inicio;
    const espera = Math.max(0, minDuracionMs - transcurrido);
    setTimeout(() => splash?.classList.add("oculto"), espera);
  };
}
