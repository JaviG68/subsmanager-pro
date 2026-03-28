# ARCHITECTURE.md — SubsManager Pro

## 1. Stack Tecnológico (No-Build Architecture)
La aplicación utiliza una arquitectura basada en CDNs para eliminar la necesidad de herramientas de compilación, facilitando el desarrollo agéntico directo.

- **Frontend**: React 18 (UMD), Tailwind CSS (JIT CDN), GSAP 3.
- **Backend / BaaS**: Firebase 9 (Compat Mode).
- **IA**: Google Gemini 2.0 Flash (vía REST API).

## 2. Estructura del Artefacto
El proyecto se centraliza en `SubsManager.html`, organizado internamente mediante componentes React:

- **Root Component**: `App`.
- **Modulares**: `AuthScreen`, `Dashboard`, `SubscriptionTable`, `AIRecommendations`.
- **Servicios**: `SafeConfig` (Configuración), `FirestoreService` (Mock/Live).

## 3. Modelo de Datos (Firestore)
Estructura jerárquica para escalabilidad y aislamiento:

```
/artifacts/{AppId}/users/{userId}/subscriptions/{docId}
```

### Campos de Suscripción:
- `name` (string): Identificador del servicio.
- `amount` (number): Coste de la suscripción.
- `cycle` (string): `monthly`, `bimonthly`, `quarterly`, `yearly`.
- `nextDate` (string): Fecha ISO "YYYY-MM-DD".
- `category` (string): Categoría asignada.
- `createdAt` (timestamp).

## 4. Patrones de Diseño
- **Glassmorphism**: Capas de contenido sobre fondo oscuro con desenfoque de fondo y bordes translúcidos.
- **Motion Design**: Uso de GSAP Context para animaciones de entrada y transiciones de estado.
- **SDD Orchestration**: Desarrollo dirigido por especificaciones, donde cada cambio se valida contra `SPEC.md`.
- **Error Boundaries (Lvl 1)**: Uso de try/catch en todas las llamadas a Firebase para evitar caídas del renderizado.
