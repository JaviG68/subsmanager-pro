---
name: firebase_auth_skill
description: Patrón completo de autenticación Firebase (email/password + Google) para SubsManager Pro. Carga cuando vayas a modificar AuthScreen, proveedores de login, manejo de sesión o logout.
---

# Firebase Auth Skill — SubsManager Pro

## Stack de Auth

- **SDK**: Firebase Compat 9.23.0 (`firebase-auth-compat.js`)
- **Proveedores**: Email/Password + Google OAuth (`GoogleAuthProvider`)
- **Inicialización**: `firebase.auth()` llamado tras `firebase.initializeApp(SafeConfig)`

## Patrón de Inicialización

```javascript
// En el scope global, fuera de componentes React
let auth, db;
try {
    const app = firebase.initializeApp(SafeConfig);
    auth = firebase.auth();
    db = firebase.firestore();
} catch (e) {
    console.error("Firebase init failed", e);
}
```

> ⚠️ El `try/catch` global es crítico. Si falla la init (config mock/inválida), `auth` queda `undefined`.  
> Todos los componentes deben verificar `if (!auth)` antes de usarlo.

## Patrón de Estado de Sesión (onAuthStateChanged)

El estado del usuario se gestiona en el componente `App` con `useEffect`:

```javascript
useEffect(() => {
    if (!auth) return setLoading(false); // <- Guard obligatorio
    return auth.onAuthStateChanged(u => {
        setUser(u);
        setLoading(false);
    });
}, []); // <- Sin dependencias, solo se suscribe una vez
```

**Nota**: `onAuthStateChanged` devuelve una función de unsuscribe que React usa en el cleanup.

## Patrón de Loading State

Mientras Firebase resuelve la sesión, mostrar loading blocker:

```javascript
if (loading) return (
    <div className="h-screen flex items-center justify-center bg-slate-950 text-indigo-500 font-black text-2xl animate-pulse">
        CARGANDO...
    </div>
);
```

## Componente AuthScreen

### Estado Local del Componente

```javascript
const [isLogin, setIsLogin] = useState(true);       // Modo login vs registro
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState('');
const [loading, setLoading] = useState(false);

// Detecta entorno file:// (Google Auth no funciona ahí)
const isLocalFile = window.location.protocol === 'file:';
```

### Handler Email/Password

```javascript
const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
        if (isLogin) {
            await auth.signInWithEmailAndPassword(email, password);
        } else {
            await auth.createUserWithEmailAndPassword(email, password);
        }
    } catch (e) {
        setError(e.message); // Firebase devuelve mensajes legibles
    } finally {
        setLoading(false); // SIEMPRE resetear loading
    }
};
```

### Handler Google OAuth

```javascript
const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        await auth.signInWithPopup(provider);
        // Firebase actualiza onAuthStateChanged automáticamente
    } catch (e) {
        setError(e.message);
    } finally {
        setLoading(false);
    }
};
```

> ⚠️ **Google Auth requiere HTTPS o localhost**. Si `window.location.protocol === 'file:'`,  
> mostrar warning y preferir email/password.

## Warning de Entorno Local

```jsx
{isLocalFile && (
    <div className="bg-amber-500/10 border border-amber-500/20 text-amber-400 p-4 rounded-2xl mb-6 text-[10px] font-bold flex items-center gap-3">
        <Icons.AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-500" />
        <span>MODO LOCAL: Google Auth requiere ejecutarse desde un servidor (http). 
        Usa 'python3 -m http.server' para probar.</span>
    </div>
)}
```

## Logout

```javascript
const handleLogout = () => auth.signOut();
// Firebase actualiza onAuthStateChanged → user = null → App muestra AuthScreen
```

## Display de Errores

```jsx
{error && (
    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl mb-6 text-xs font-bold flex items-center gap-3">
        <Icons.Trash2 className="w-4 h-4 flex-shrink-0" />
        {error}
    </div>
)}
```

## Reglas

- ❌ No auto-login ni bypass sin aprobación del humano
- ❌ No exponer config de Firebase en logs de consola
- ✅ Siempre validar con `if (!auth)` antes de llamar métodos de autenticación
- ✅ Siempre usar `finally { setLoading(false) }` para resetear estado de carga
