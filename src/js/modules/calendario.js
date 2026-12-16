/**
 * calendario.js
 * FASE 2 — pendiente de construir en la próxima entrega:
 *   - Calendario dinámico: el docente marca el rango de fechas de una lista.
 *   - Jerarquía: Institución -> Servicio/Curso -> Estudiantes.
 *   - Los días fuera del rango quedan en "N" (No Aplica) automáticamente y
 *     el motor de reglas (attendanceRules.js) ya los excluye del cálculo.
 *   - Un docente puede tener varias listas activas (una por institución).
 *   - Aquí también vivirá el registro de asistencia por foto: geolocalización
 *     en tiempo real + validación contra el punto marcado en el mapa por el
 *     docente/administrador, con radio permisivo mínimo (ver GEOCERCA en
 *     config.js), y la ventana de horario en la que el estudiante puede
 *     registrarse ese día.
 *
 * Por ahora esta vista solo informa el estado del desarrollo para que el
 * menú y la navegación ya queden listos.
 */
export function renderizarCalendario() {
  const cont = document.getElementById("calendarioContenido");
  if (!cont) return;
  cont.innerHTML = `
    <div class="stub-view">
      <h3>📅 Calendario y listas — próxima fase</h3>
      <p>Aquí vas a crear listas de asistencia por institución → servicio → estudiante,
      con rango de fechas y registro por foto + geolocalización.</p>
      <p style="font-size:0.8rem;">La estructura de datos (<code>listas</code>) ya existe en <code>store.js</code>,
      lista para conectarse en la siguiente entrega.</p>
    </div>`;
}
