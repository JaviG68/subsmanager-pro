# Guía de Buenas Prácticas en el Desarrollo Web con SDD

El **Spec-Driven Development (SDD)** o Desarrollo Guiado por Especificaciones es una metodología donde el desarrollador desplaza su foco de la escritura de código hacia la validación de la intención [1]. El humano especifica y el código se convierte en un artefacto transitorio generado por la IA [1].

### 1. Evitar el "Vibe Coding"
**No debes programar basándote únicamente en la intuición o copiando y pegando código generado rápidamente sin entenderlo** [2, 3]. El desarrollo profesional exige **diseñar y construir software de forma sistemática**, manteniendo la arquitectura, el control y las pruebas por encima del ruido tecnológico [4-6].

### 2. Aplicar la regla del "Human in the Loop" (HITL)
La IA no debe hacer todo de forma desatendida. **El humano debe ser parte del proceso**, actuando como el validador o director ("Tony Stark tiene la visión, Jarvis ejecuta con precisión") [7-9]. El objetivo de la IA es **amplificar la capacidad de decisión humana, no eliminarla** [7].

### 3. Gestión Estratégica del Contexto (Evitar la Amnesia y el Overload)
Las IAs tienen un límite en su ventana de contexto y pueden sufrir "amnesia" (compactación de memoria) o sobrecarga si se las satura de información en cada turno [10-13].
*   **Usa un archivo `AGENT.md` (o reglas globales)**: Define reglas del proyecto como el stack tecnológico, convenciones de código, patrones y prohibiciones en un archivo persistente que **no debe superar las 500 líneas** para evitar saturar el contexto [14-17].
*   **Utiliza "Skills" Modulares**: En lugar de un prompt monolítico, divide el conocimiento en módulos independientes o *skills* que el agente cargue bajo demanda mediante un *Skills Registry* [18-22].

### 4. Entornos Multi-Agente Seguros mediante Git Worktrees
Si utilizas varios agentes trabajando en paralelo sobre el mismo repositorio, **usa Git Worktrees** [23]. Esto permite que cada agente trabaje en una carpeta física independiente vinculada a diferentes ramas, **eliminando colisiones y sobreescrituras de código concurrente** [23-26].

### 5. El Testing no es opcional (Cero Deuda Técnica)
**El código generado por IA sin tests es "deuda técnica por diseño"** [27]. Es vital testear lo crítico: **autenticación, autorización, lógica de negocio principal y puntos de integración** [28, 29]. 

### 6. Automatizar la Seguridad y Revisiones (Code Review Automático)
La IA no conoce las ramificaciones de seguridad de tu negocio y puede introducir vulnerabilidades rápidamente [27, 30]. Delega la revisión de código a agentes de IA en cada *Pull Request* para detectar inyecciones SQL, datos sensibles expuestos o lógica insegura (por ejemplo, mediante *Claude Code Security Review*) [30-33].

---

# Estructura por Pasos (Pipeline SDD y CI/CD)

Para construir software con IA de forma robusta, debes seguir un flujo de orquestación estructurado (Pipeline SDD), seguido de un proceso seguro de despliegue [34, 35].

## Fase 1: Orquestación y Desarrollo (El Pipeline SDD)
1. **Exploración (Explorer)**: Un agente investiga y analiza la base de código actual para entender el contexto del problema de forma autónoma [35, 36].
2. **Propuesta (Proposer)**: La IA da una propuesta de qué es lo que se tiene que hacer [35, 36]. **Aquí ocurre la primera validación humana (*Human Gate*)**, donde el desarrollador aprueba o corrige el plan [7, 36].
3. **Especificación y Diseño (Spec Writer & Designer)**: Se ejecutan agentes en fases paralelas [34-36]. Uno escribe las especificaciones detalladas (requerimientos) y otro diseña la arquitectura a alto nivel [35, 37].
4. **Planificación de Tareas (Task Planner)**: Se crea una lista de tareas específicas y granulares que la IA deberá programar [35, 36, 38].
5. **Implementación (Implementer)**: Sub-agentes generan el código de forma efímera basándose en el diseño previo [13, 35, 36]. **Aquí ocurre otra validación humana crítica (*Human Gate*)** [7, 36].
6. **Verificación (Verifier)**: Un agente verifica que todo lo implementado cumpla con la especificación original y pase los tests [35, 36].
7. **Memoria y Archivo (Archiver / Engram)**: El sistema guarda lo aprendido (el qué, por qué, dónde y qué se aprendió) en una base de datos o memoria persistente (como *Engram*) para que la IA no pierda contexto en futuras sesiones de trabajo [7, 20, 34, 36, 39].

## Fase 2: Integración y Despliegue Continuo (CI/CD)
8. **Creación de Pull Request (PR)**: Todo código nuevo debe entrar a la rama principal obligatoriamente a través de un PR formal [40-42]. **Nunca se hace push directo a *main*** [40, 42].
9. **Validación Automática (CI)**: Al crear el PR, una herramienta (como *GitHub Actions*) debe ejecutar automáticamente varios flujos de trabajo [40, 43]:
   * Linters y convenciones de formato [40].
   * Tests unitarios y de integración [40, 42].
   * Revisiones de seguridad mediante IA [30-32].
   * *Si algo falla en estas comprobaciones, el PR se bloquea de inmediato y protege la rama principal* [40, 42, 44].
10. **Despliegue y Release Automático (CD)**: Una vez validado y aprobado el PR por el desarrollador, el código se integra a producción de forma automática [45, 46]. Herramientas de estandarización (como **Release Please**) se encargan de generar una nueva versión en el repositorio, actualizar dependencias y redactar las notas de la versión (*Release Notes*) usando inteligencia artificial [47-49].