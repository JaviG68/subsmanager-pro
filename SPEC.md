# SPEC.md — SubsManager Pro

## 1. Visión General
SubsManager Pro es una herramienta de gestión financiera personal enfocada en la optimización de suscripciones recurrentes, utilizando IA para proporcionar consejos de ahorro y una interfaz premium de alto impacto visual.

## 2. Requerimientos Funcionales

### RF1: Autenticación de Usuarios
- Login con Email/Password (Firebase Auth).
- Login social con Google (Firebase Auth).
- Control de acceso: La aplicación solo es accesible tras el login.

### RF2: Gestión de Suscripciones (CRUD)
- Listado de suscripciones activas.
- Añadir nuevas suscripciones (Nombre, Importe, Ciclo, Próximo Cobro, Categoría).
- Editar suscripciones existentes.
- Eliminar suscripciones.

### RF3: Métricas y Visualización
- Panel de control con métricas clave:
  - Gasto Mensual (Normalizado si hay suscripciones anuales).
  - Contador de activos totales.
  - Estado del sistema (IA Status).
- Sistema de temas (Light/Dark Mode).

### RF4: Alertas e Inteligencia
- Sistema de alertas visuales para pagos inminentes (ventana de 3 días).
- Motor de Recomendaciones IA (Integración con Gemini): Análisis de suscripciones y consejos de ahorro.

## 3. Requerimientos No Funcionales

### RNF1: Diseño y UX
- Estética Premium: Uso de Glassmorphism, degradados vibrantes y tipografía moderna (Inter).
- Animaciones: Micro-interacciones suaves usando GSAP.
- Responsive: Adaptable a móviles y escritorio.

### RNF2: Seguridad y Rendimiento
- Privacidad: Los datos son personales y se almacenan en una infraestructura segura (Firestore).
- Velocidad: Carga rápida mediante el uso de CDNs para librerías core.
- Sin Build Step: Ejecución directa en navegador para máxima agilidad de desarrollo.
