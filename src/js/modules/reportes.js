import { Store } from "../core/store.js";
import { ROLES } from "../core/config.js";
import { calcularResumenEstudiante, formatoPct } from "../core/attendanceRules.js";

let formatoSeleccionado = "PDF";

export async function renderizarReportes() {
  const lista = document.getElementById("listaReportes");
  if (!lista) return;
  const reportes = await Store.getReportes();
  lista.innerHTML = reportes.map((r) => `
    <div class="report-row">
      <div class="report-row-left">
        <span class="report-icon ${r.formato === "PDF" ? "pdf" : "xlsx"}">${r.formato}</span>
        <div><h4>${r.tipo}</h4><span class="meta">${r.fecha} · ${r.size}</span></div>
      </div>
    </div>`).join("") || `<p style="color:var(--text-muted);">Aún no se han generado reportes.</p>`;
}

export function seleccionarFormatoReporte(formato, botones) {
  formatoSeleccionado = formato;
  botones.pdf.classList.toggle("active", formato === "PDF");
  botones.excel.classList.toggle("active", formato === "Excel");
}

export async function generarReporte(tipo) {
  const [usuarios, registros] = await Promise.all([Store.getUsuarios(), Store.getRegistros()]);
  const estudiantes = usuarios.filter((u) => u.rol === ROLES.ESTUDIANTE && u.estado === "Activo" && !u.oculto);

  const lineas = [`GAAPI — Reporte: ${tipo}`, `Fecha de generación: ${new Date().toLocaleDateString("es-CO")}`, "", "Estudiante | Código | % Asistencia | Nota | Estado"];
  estudiantes.forEach((e) => {
    const r = calcularResumenEstudiante(registros[e.id] || {});
    lineas.push(`${e.nombre} | ${e.codigo} | ${formatoPct(r.pctAsistencia)} | ${r.nota.toFixed(1)} | ${r.estadoFinal}`);
  });

  const blob = new Blob([lineas.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${tipo.replace(/\s+/g, "_")}.txt`;
  a.click();
  URL.revokeObjectURL(url);

  const reportes = await Store.getReportes();
  reportes.unshift({ tipo, formato: formatoSeleccionado, fecha: new Date().toLocaleDateString("es-CO"), size: `${Math.floor(80 + Math.random() * 200)} KB` });
  await Store.saveReportes(reportes);
  renderizarReportes();
}
