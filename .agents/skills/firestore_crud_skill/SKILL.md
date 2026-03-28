---
name: firestore_crud_skill
description: Patrón CRUD de Firestore para suscripciones en SubsManager Pro. Carga cuando vayas a modificar queries, el schema de datos, la lógica de recordatorios o la sincronización en tiempo real.
---

# Firestore CRUD Skill — SubsManager Pro

## SDK y Configuración

- **SDK**: Firebase Firestore Compat 9.23.0 (`firebase-firestore-compat.js`)
- **Instancia global**: `db = firebase.firestore()` (inicializado en scope global)
- **App ID**: Variable global `AppId` (nunca hardcodear)

## Schema del Documento de Suscripción

**Path completo**: `artifacts/{AppId}/users/{userId}/subscriptions/{docId}`

```javascript
{
  name:      string,   // Nombre del proveedor. Ej: "Netflix", "AWS"
  amount:    number,   // Importe en euros (float). Ej: 12.99
  nextDate:  string,   // Fecha próximo cobro en formato "YYYY-MM-DD"
  cycle:     string,   // "monthly" (por defecto) | "annual"
  category:  string,   // "General" (por defecto) | categoría personalizada
  createdAt: string    // ISO 8601 String. Ej: "2026-03-19T15:00:00.000Z"
}
```

> El `docId` lo genera Firestore automáticamente con `.add()`. No usar IDs manuales.

## Leer (Tiempo Real con onSnapshot)

```javascript
useEffect(() => {
    // Guards obligatorios
    if (!user || user.isAnonymous || !db) return;

    const unsubscribe = db
        .collection('artifacts')
        .doc(AppId)
        .collection('users')
        .doc(user.uid)
        .collection('subscriptions')
        .onSnapshot(snapshot => {
            setSubs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });

    return unsubscribe; // Cleanup: desuscribirse al desmontar
}, [user]); // Re-suscribirse si cambia el usuario
```

**Importante**: El `id` del documento se añade manualmente con `{ id: doc.id, ...doc.data() }`.

## Crear (Add)

```javascript
await db
    .collection('artifacts')
    .doc(AppId)
    .collection('users')
    .doc(user.uid)
    .collection('subscriptions')
    .add({
        ...form,
        amount: parseFloat(form.amount), // Convertir a número
        createdAt: new Date().toISOString()
    });
```

> Llamado desde el `onSubmit` del formulario. Firebase asigna el ID automáticamente.

## Eliminar (Delete)

```javascript
await db
    .collection('artifacts')
    .doc(AppId)
    .collection('users')
    .doc(user.uid)
    .collection('subscriptions')
    .doc(subscriptionId) // El `id` del item del array de estado
    .delete();
```

> Llamado desde el botón de eliminar en cada fila de la tabla. El `onSnapshot` actualiza el estado automáticamente.

## Estado del Formulario (Valores por Defecto)

```javascript
const [form, setForm] = useState({
    name: '',
    amount: '',
    nextDate: '',
    cycle: 'monthly',    // Valor por defecto
    category: 'General'  // Valor por defecto
});

// Reset tras crear exitosamente:
setForm({ name: '', amount: '', nextDate: '', cycle: 'monthly', category: 'General' });
```

## Lógica de Métricas (useMemo)

```javascript
const metrics = useMemo(() => {
    let monthlyTotal = 0;
    subs.forEach(s => {
        const amount = parseFloat(s.amount) || 0;
        // Normalizar suscripciones anuales a mensual
        monthlyTotal += s.cycle === 'monthly' ? amount : amount / 12;
    });
    return {
        monthly: monthlyTotal.toFixed(2), // String con 2 decimales
        count: subs.length
    };
}, [subs]); // Recalcular solo cuando cambian las subs
```

## Lógica de Recordatorios (useMemo)

Alerta para suscripciones con vencimiento en los próximos 3 días:

```javascript
const reminders = useMemo(() => {
    const today = new Date();
    const limit = new Date();
    limit.setDate(today.getDate() + 3); // Ventana de 3 días

    return subs.filter(s => {
        const dueDate = new Date(s.nextDate);
        return dueDate >= today && dueDate <= limit;
    });
}, [subs]);
```

**Uso en UI**: 
- El banner de alertas se muestra si `reminders.length > 0`
- En la tabla, se usa `reminders.find(r => r.id === s.id)` para destacar filas individuales

## Reglas

- ✅ Siempre verificar `if (!user || !db)` antes de cualquier operación Firestore
- ✅ Siempre verificar `user.isAnonymous` — los usuarios anónimos no tienen datos en Firestore
- ✅ Usar `onSnapshot` para lectura (tiempo real), no `.get()` (one-shot)
- ✅ Convertir `amount` a `parseFloat()` al guardar, nunca guardar strings numéricos
- ❌ No crear subcolecciones fuera del path `artifacts/{AppId}/users/{uid}/...`
- ❌ No hacer queries directamente en el render, solo en `useEffect` o handlers
