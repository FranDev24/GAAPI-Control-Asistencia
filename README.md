# GAAPI — Sistema de Control de Asistencia (Universidad Mariana)

Sistema de control de asistencia para estudiantes en prácticas clínicas hospitalarias, con roles (administrador, docente, estudiante), reglas institucionales de calificación por asistencia, y arquitectura preparada para modo offline con sincronización automática.

## Cómo abrir el proyecto

1. Abre la carpeta `GAAPI/` completa en Visual Studio Code.
2. Instala la extensión **Live Server** (recomendada en `.vscode/extensions.json`).
3. Clic derecho sobre `src/index.html` → **Open with Live Server**.
4. Credenciales de demostración están en la propia pantalla de login.

No requiere `npm install` ni build: es HTML/CSS/JS puro con módulos ES (`type="module"`), así que corre igual en Live Server, GitHub Pages o cualquier hosting estático.

## Estructura

```
GAAPI/
├── .vscode/            Configuración recomendada del editor
├── lib/                 Librerías externas (vacío por ahora)
├── public/icons/        Imágenes y logos (escudo institucional)
└── src/
    ├── index.html        Punto de entrada
    ├── css/
    │   ├── base.css        Variables de tema + layout (sidebar, topbar)
    │   ├── components.css  Tarjetas, tablas, botones, modales
    │   ├── login.css        Pantalla de login
    │   ├── theme.css        Interruptor día/noche + filtro de cuidado visual
    │   └── loader.css       Splash de arranque
    └── js/
        ├── app.js           Orquestador: arranque, sesión, navegación
        ├── core/
        │   ├── config.js         Nombre de la app, roles, permisos base, geocerca
        │   ├── auth.js           Login, sesión, jerarquía de permisos
        │   ├── store.js          Capa de datos (hoy localStorage, mañana Firebase)
        │   └── attendanceRules.js  Motor de cálculo: % asistencia, nota, alertas
        ├── modules/          Un archivo por sección del menú
        └── ui/               Router, tema, loader (piezas de interfaz reutilizables)
```

## Roles y permisos (resumen)

| Acción | Creador | Administrador | Docente | Docente + permisos ampliados | Estudiante |
|---|---|---|---|---|---|
| Ver todo el sistema | ✅ | ✅ | ✅ | ✅ | ❌ (solo su propia asistencia) |
| Marcar asistencia | ✅ | ✅ | ✅ | ✅ | ❌ |
| Crear/editar estudiantes | ✅ | ✅ | ✅ | ✅ | ❌ |
| Editar/eliminar docentes | ✅ | ✅ | ❌ | ✅ | ❌ |
| Editar/eliminar administradores | ❌ (nadie) | ❌ (nadie, ni entre ellos, aplica solo al creador) | ❌ | ❌ | ❌ |
| Editar/eliminar al creador | ❌ (nadie, nunca) | ❌ | ❌ | ❌ | ❌ |
| Ver Configuración | ✅ | ✅ | ❌ | ✅ | ❌ |

La cuenta **creador** se genera una sola vez (ver `core/auth.js`, constantes `CREADOR_USUARIO` / `CREADOR_CLAVE_INICIAL` — cámbialas antes de publicar) y queda marcada `oculto: true`: el sistema la filtra de absolutamente todas las listas, tablas, buscadores y exportaciones.

## Motor de reglas de asistencia

Implementado en `core/attendanceRules.js`, replica exactamente la lógica de tu Excel institucional:

- Estados: `P` Presente, `T` Tarde, `J` Justificada, `I` Injustificada, `N` No aplica.
- Los días `N` **no cuentan** en el denominador ni en el porcentaje.
- Cada 3 tardanzas (`T`) se convierten automáticamente en 1 falta.
- % Asistencia cumplida = 1 − (Faltas totales ÷ Días programados).
- Nota final: 95–100% → 5.0 · 85–94% → 4.0 · 75–84% → 3.0 · 70–74% → 2.0 (en riesgo) · <70% → 1.0 (reprobado).
- El estudiante recibe una alerta automática desde 2 faltas injustificadas.

## Qué falta para la próxima entrega (Fase 2)

Estas piezas ya tienen su espacio reservado en el código (carpeta, módulo o estructura de datos), pero su lógica completa se construye en el siguiente paso, para no entregar algo a medias:

- **Calendario / Listas** (`modules/calendario.js`): crear listas por Institución → Servicio → Estudiante, con rango de fechas dinámico.
- **Registro por foto + geolocalización**: check-in del estudiante con cámara, validado contra el punto marcado en el mapa por el docente/administrador (radio permisivo mínimo de 5 km, configurable) y dentro de una ventana de horario activada por el docente.
- **Exportación real a PDF/Excel** (hoy genera un `.txt` de prueba con los mismos datos, como demostración funcional).
- **Firebase (Firestore)**: para que los datos se compartan entre todos los usuarios y se sincronicen automáticamente entre modo online y offline. Solo hay que reescribir `core/store.js` — el resto de la app no cambia.
- **PWA** (`manifest.json` + `service worker`) para que se pueda instalar como aplicación.

---
© 2026 Universidad Mariana — Desarrollado por **Franchesco David Benavides Muñoz** — Developer | Ingeniero de Software | Tecnólogo en Radiología.
