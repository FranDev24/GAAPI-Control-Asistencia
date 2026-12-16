/**
 * attendanceRules.js
 * Motor de reglas de asistencia y calificación de GAAPI.
 * Basado en el formato institucional "Control de Asistencia Universidad Mariana":
 *   P = Presente | T = Tarde | J = Ausencia Justificada | I = Ausencia Injustificada | N = No Aplica
 *
 * Reglas (tomadas directamente del Excel de referencia):
 *   1) Cada 3 "T" (tardanzas) se convierten automáticamente en 1 falta adicional.
 *   2) Faltas Totales = Justificadas + Injustificadas + (tardanzas convertidas)
 *   3) Los días marcados "N" (No Aplica) NUNCA cuentan en el denominador (días programados)
 *      ni afectan el porcentaje ni la nota.
 *   4) % Asistencia Cumplida = 1 - (Faltas Totales / Días Programados)
 *   5) Nota final (escala institucional):
 *        95% - 100%  -> 5.0   (Aprobado)
 *        85% -  94%  -> 4.0   (Aprobado)
 *        75% -  84%  -> 3.0   (Aprobado)
 *        70% -  74%  -> 2.0   (Riesgo)
 *        <     70%   -> 1.0   (Reprobado)
 */

export const ESTADOS = Object.freeze({
  PRESENTE: "P",
  TARDE: "T",
  JUSTIFICADA: "J",
  INJUSTIFICADA: "I",
  NO_APLICA: "N",
});

export const REGLAS = Object.freeze({
  TARDANZAS_POR_FALTA: 3, // cada 3 T -> 1 falta
  UMBRAL_ALERTA_INJUSTIFICADAS: 2, // avisar al estudiante desde 2 faltas injustificadas
  ESCALA: [
    { minPct: 0.95, nota: 5.0, estado: "APROBADO" },
    { minPct: 0.85, nota: 4.0, estado: "APROBADO" },
    { minPct: 0.75, nota: 3.0, estado: "APROBADO" },
    { minPct: 0.70, nota: 2.0, estado: "EN RIESGO" },
    { minPct: 0.00, nota: 1.0, estado: "REPROBADO" },
  ],
});

/**
 * Calcula el resumen de asistencia de UN estudiante a partir de su historial de estados.
 * @param {Object<string,string>} historial  { "2026-08-13": "P", "2026-08-14": "N", ... }
 * @returns {Object} resumen con conteos, porcentajes, nota y alertas.
 */
export function calcularResumenEstudiante(historial = {}) {
  const dias = Object.entries(historial).filter(([, estado]) => estado !== ESTADOS.NO_APLICA);

  const diasProgramados = dias.length;
  const tardanzas = dias.filter(([, e]) => e === ESTADOS.TARDE).length;
  const justificadas = dias.filter(([, e]) => e === ESTADOS.JUSTIFICADA).length;
  const injustificadas = dias.filter(([, e]) => e === ESTADOS.INJUSTIFICADA).length;

  const tardanzasConvertidas = Math.floor(tardanzas / REGLAS.TARDANZAS_POR_FALTA);
  const faltasTotales = justificadas + injustificadas + tardanzasConvertidas;

  const pctInasistencia = diasProgramados > 0 ? faltasTotales / diasProgramados : 0;
  const pctAsistencia = diasProgramados > 0 ? 1 - pctInasistencia : 1;

  const tramo = REGLAS.ESCALA.find((t) => pctAsistencia >= t.minPct) || REGLAS.ESCALA[REGLAS.ESCALA.length - 1];

  const faltanParaPerder = Math.max(0, REGLAS.UMBRAL_ALERTA_INJUSTIFICADAS + 1 - injustificadas);
  const alerta =
    injustificadas >= REGLAS.UMBRAL_ALERTA_INJUSTIFICADAS
      ? `Atención: llevas ${injustificadas} falta(s) injustificada(s). Con ${faltanParaPerder === 0 ? "una más" : `${faltanParaPerder} más`} podrías perder la práctica.`
      : null;

  return {
    diasProgramados,
    tardanzas,
    justificadas,
    injustificadas,
    tardanzasConvertidas,
    faltasTotales,
    pctInasistencia: redondear(pctInasistencia),
    pctAsistencia: redondear(pctAsistencia),
    nota: tramo.nota,
    estadoFinal: tramo.estado,
    alerta,
  };
}

function redondear(n) {
  return Math.round(n * 1000) / 1000; // 3 decimales, igual que el Excel
}

/** Formatea un porcentaje 0..1 como texto "97%" */
export function formatoPct(valor01) {
  return `${Math.round(valor01 * 100)}%`;
}
