import { Store } from "../core/store.js";
import { REGLAS } from "../core/attendanceRules.js";

export async function cargarConfiguracion() {
  const config = (await Store.getConfig()) || {
    umbralAlerta: REGLAS.UMBRAL_ALERTA_INJUSTIFICADAS,
    tardanzasPorFalta: REGLAS.TARDANZAS_POR_FALTA,
    nombreInstitucion: "Universidad Mariana",
    periodo: "2026-II",
  };
  const $ = (id) => document.getElementById(id);
  if ($("cfgUmbralAlerta")) $("cfgUmbralAlerta").value = config.umbralAlerta;
  if ($("cfgTardanzasPorFalta")) $("cfgTardanzasPorFalta").value = config.tardanzasPorFalta;
  if ($("cfgNombreInstitucion")) $("cfgNombreInstitucion").value = config.nombreInstitucion;
  if ($("cfgPeriodo")) $("cfgPeriodo").value = config.periodo;
  return config;
}

export async function guardarConfiguracion() {
  const $ = (id) => document.getElementById(id);
  const config = {
    umbralAlerta: Number($("cfgUmbralAlerta").value) || REGLAS.UMBRAL_ALERTA_INJUSTIFICADAS,
    tardanzasPorFalta: Number($("cfgTardanzasPorFalta").value) || REGLAS.TARDANZAS_POR_FALTA,
    nombreInstitucion: $("cfgNombreInstitucion").value.trim() || "Universidad Mariana",
    periodo: $("cfgPeriodo").value.trim() || "2026-II",
  };
  await Store.saveConfig(config);
  alert("Configuración guardada.");
}
