# AGENT.md — SubsManager Pro

> **Metodología**: Spec-Driven Development (SDD) · Ver `buenas_practicas.md`
> **Regla de oro**: El humano aprueba antes de que el agente implemente.
> **Mandato crítico**: SIEMPRE revisar la carpeta `.agents/` y las `skills/` antes de generar o modificar código.

---

## 1. Resumen del Proyecto

**SubsManager Pro** es una aplicación web de gestión de suscripciones recurrentes.  
Permite a usuarios autenticados registrar, visualizar y recibir alertas de sus suscripciones de servicios digitales (Netflix, AWS, etc.), con análisis de gasto mensual y recomendaciones de IA.

- **Fichero principal**: `SubsManager.html` — artefacto único de despliegue (no requiere build).
- **Entorno**: Navegador moderno, ejecutado desde un servidor HTTP (nunca `file://` para Auth).
- **Repositorio**: Google Drive (`3. Manager de Suscripciones/`)

---

## 2. Stack Tecnológico

| Tecnología | Versión | Uso |
|---|---|---|
| React | 18 (CDN UMD) | UI framework |
| ReactDOM | 18 (CDN UMD) | Rendering |
| Babel Standalone | latest CDN | Transpila JSX en browser |
| TailwindCSS | latest CDN | Estilos utilitarios |
| Firebase App Compat | 9.23.0 | Inicialización Firebase |
| Firebase Auth Compat | 9.23.0 | Autenticación |
| Firebase Firestore Compat | 9.23.0 | Base de datos en tiempo real |

> ⚠️ **PROHIBIDO**: No usar módulos ES, bundlers (Webpack/Vite), ni `npm install` en este proyecto. Todo debe funcionar con `<script>` CDN en el HTML.

---

## 3. Arquitectura del Fichero Principal

`SubsManager.html` está organizado en secciones dentro de un único `<script type="text/babel">`:

```
SubsManager.html
├── <head>    → CDN scripts, estilos globales (glass, glow-indigo, scrollbar)
├── SafeConfig → Parsea __firebase_config (inyectado en runtime o mock)
├── Firebase init → auth, db (con try/catch, tolerante a fallos)
├── AppId      → __app_id o 'submanager-pro-prod' como fallback
├── Icons      → Sistema de iconos con fallback SVG (Lucide React)
├── Utilities  → fetchWithRetry, callGemini
├── AuthScreen → Componente de autenticación (email + Google)
└── App        → Componente principal de la aplicación
```

---

## 4. Schema de Datos (Firestore)

### Colección de Suscripciones

**Path**: `artifacts/{AppId}/users/{userId}/subscriptions/{docId}`

```
{
  name:      string   // Nombre del proveedor (ej. "Netflix")
  amount:    number   // Importe en euros
  nextDate:  string   // Fecha próximo cobro "YYYY-MM-DD"  
  cycle:     string   // "monthly" | "annual"
  category:  string   // "General" | otros
  createdAt: string   // ISO string fecha de creación
}
```

### Variables de Entorno (inyectadas en runtime)

- `__firebase_config`: objeto JSON con la config de Firebase (apiKey, authDomain, projectId, appId)
- `__app_id`: string identificador de la aplicación (ej. `"submanager-pro-prod"`)

> Ambas variables se inyectan por el entorno de ejecución (Firebase App Hosting / Canvas).  
> Si no están presentes, se usan valores mock que permiten arrancar sin crash.

---

## 5. Convenciones de Código

### Nomenclatura
- **Componentes React**: PascalCase → `AuthScreen`, `App`
- **Funciones utilitarias**: camelCase → `fetchWithRetry`, `callGemini`
- **Constantes globales**: PascalCase → `SafeConfig`, `AppId`, `Icons`
- **Handlers de eventos**: prefijo `handle` → `handleSubmit`, `handleLogout`, `handleGoogle`

### Patrones obligatorios
- Todo efecto secundario con Firebase va en `useEffect` con dependencia en `user` o `db`.
- Los datos derivados (métricas, recordatorios) se calculan con `useMemo`, nunca en el render.
- Siempre usar `try/catch` con `setError(e.message)` en operaciones async de Auth/Firestore.
- El estado de carga se gestiona con `loading: boolean` y se muestra un spinner hasta resolver.

### Patrones PROHIBIDOS
- ❌ No usar `var`. Solo `const` y `let`.
- ❌ No mutar estado directamente. Siempre usar el setter del hook.
- ❌ No hacer operaciones Firestore fuera de `useEffect` o handlers de evento.
- ❌ No hardcodear el `AppId` en queries. Siempre usar la variable `AppId`.
- ❌ No hacer login automático ni bypass de auth sin aprobación explícita del humano.

---

## 6. Design System

### Paleta de Colores (Tailwind)

| Token | Uso |
|---|---|
| `bg-slate-950` | Fondo principal de la app |
| `bg-slate-900` | Fondo de inputs y tarjetas secundarias |
| `bg-indigo-600` | Acción primaria, iconos de énfasis |
| `text-indigo-400/500` | Acentos, estados activos, subtítulos |
| `text-slate-500` | Labels, texto secundario |
| `border-slate-800` | Bordes de inputs y divisores |
| `text-red-400/500` | Errores, alertas destructivas |
| `text-emerald-500` | Estados positivos/trending |

### Clases personalizadas (definidas en `<style>`)

- `.glass`: Efecto glassmorphism (`bg rgba(15,23,42,0.6)` + `backdrop-filter: blur(12px)` + borde sutil)
- `.glow-indigo`: Sombra difusa índigo (`box-shadow: 0 0 20px rgba(99,102,241,0.15)`)

### Tipografía
- **Font family**: Inter, system-ui, -apple-system (definida en `body`)
- **Headings**: `font-black tracking-tighter` (peso 900 + tracking negativo)
- **Labels**: `text-[10px] font-black uppercase tracking-widest` (micro-labels)
- **Monospace** (importes): `font-mono`

### Bordes y Radios
- Botones principales: `rounded-2xl`
- Cards / modales: `rounded-3xl` o `rounded-[2rem]` / `rounded-[2.5rem]`

---

## 7. Pipeline SDD Orchestrator (IA 2026)

Este proyecto sigue estrictamente el flujo de orquestación de **Spec-Driven Development** (SDD) para garantizar la calidad y evitar la deriva técnica:

1.  **Exploración (Explorer):** Analizar el código actual y **REVISAR SIEMPRE `.agents/skills/`**.
2.  **Propuesta (Proposer):** Presentar una propuesta técnica detallada al humano (vía `implementation_plan.md`).
3.  **Human Gate #1:** El desarrollador humano **valida y aprueba** el plan antes de proceder.
4.  **Especificación y Diseño (Spec Writer & Designer):** Actualizar `SPEC.md` y `ARCHITECTURE.md` para reflejar el estado deseado.
5.  **Planificación (Task Planner):** Desglosar el trabajo en tareas granulares en `task.md`.
6.  **Implementación (Implementer):** Ejecutar la implementación del código basándose en los diseños previos.
7.  **Human Gate #2:** Revisión del código implementado y validación de la intención.
8.  **Verificación (Verifier):** Probar el código en el entorno real (servidor HTTP local).
9.  **Archivo (Archiver / Engram):** Consolidar lo aprendido en `AGENT.md` o en las *Skills* si se ha refinado un patrón técnico.

> [!IMPORTANT]
> **Sin aprobación humana en los Gates, no hay escritura de código productivo.**

---

## 8. Skills Registry

Carga el skill correspondiente usando `view_file` antes de implementar la funcionalidad:

| Skill | Cuándo cargarlo | Path |
|---|---|---|
| `firebase_auth_skill` | Al modificar AuthScreen, proveedores de login o sesión | `.agents/skills/firebase_auth_skill/SKILL.md` |
| `firestore_crud_skill` | Al modificar queries, schema o sincronización con Firestore | `.agents/skills/firestore_crud_skill/SKILL.md` |
| `react_component_patterns_skill` | Al añadir nuevos componentes, hooks o cambiar el design system | `.agents/skills/react_component_patterns_skill/SKILL.md` |

---

## 9. Reglas de Despliegue

1. Todo cambio en `SubsManager.html` debe ser revisado por el humano antes de su uso.
2. Para probar localmente: `python3 -m http.server 8080` desde el directorio del proyecto.
3. Para Firebase Hosting: copiar el HTML a `public/index.html` y ejecutar `firebase deploy`.
4. **Nunca** subir claves de API (Firebase config con `apiKey`) a repositorios públicos.
5. La config de Firebase se inyecta en runtime como `__firebase_config`. No hardcodear.

---

## 10. Testing Manual (Checklist)

Antes de dar por implementada cualquier feature, verificar:

- [ ] La app carga sin errores en la consola del navegador
- [ ] El login con email/password funciona
- [ ] El login con Google funciona (requiere servidor HTTP, no `file://`)
- [ ] Se pueden añadir suscripciones y persisten al recargar
- [ ] Las métricas (gasto mensual, contador) se actualizan correctamente
- [ ] Los recordatorios aparecen para fechas dentro de los próximos 3 días
- [ ] El logout funciona y vuelve a la pantalla de login
