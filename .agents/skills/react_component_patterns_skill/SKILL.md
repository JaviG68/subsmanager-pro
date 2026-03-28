---
name: react_component_patterns_skill
description: Patrones de componentes React, design system y hooks de SubsManager Pro. Carga cuando vayas a añadir nuevos componentes, modificar el diseño visual, implementar nuevos hooks o cambiar la estructura de la UI.
---

# React Component Patterns Skill — SubsManager Pro

## Entorno de Ejecución React

- **Sin bundler**: React 18 cargado desde CDN como UMD global
- **JSX**: Transpilado en runtime por Babel Standalone (`<script type="text/babel">`)
- **Hooks disponibles**: Desestructurar desde `React` global:

```javascript
const { useState, useEffect, useMemo, useRef } = React;
```

> ⚠️ No usar `import`. Todo está en el scope global del script.

## Sistema de Iconos

### Patrón con Fallback SVG

```javascript
const getIcon = (name) => {
    const g = window.LucideReact || window.lucide || {};
    const Icon = g[name] || g[name.charAt(0).toUpperCase() + name.slice(1)];
    if (Icon) return Icon;
    // Fallback SVG si Lucide no carga
    return (props) => (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" 
             stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
    );
};

// Objeto global de iconos (añadir aquí nuevos iconos)
const Icons = {
    Plus: getIcon('Plus'), Trash2: getIcon('Trash2'), TrendingUp: getIcon('TrendingUp'),
    BrainCircuit: getIcon('BrainCircuit'), CreditCard: getIcon('CreditCard'),
    Calendar: getIcon('Calendar'), DollarSign: getIcon('DollarSign'),
    Activity: getIcon('Activity'), Landmark: getIcon('Landmark'),
    Target: getIcon('Target'), RefreshCw: getIcon('RefreshCw'), Wand2: getIcon('Wand2'),
    Mail: getIcon('Mail'), Sparkles: getIcon('Sparkles'), UploadCloud: getIcon('UploadCloud'),
    AlertCircle: getIcon('AlertCircle'), Bell: getIcon('Bell'), LogIn: getIcon('LogIn')
};
```

**Uso en JSX**: `<Icons.Bell className="w-6 h-6" />`

> Para añadir un nuevo icono, agregar al objeto `Icons` con `getIcon('NombreIconoLucide')`.

## Componentes Existentes

### `AuthScreen`
- **Props**: `{ onAuth }` (actualmente no usado, el auth se gestiona por `onAuthStateChanged`)
- **Responsabilidad**: Login/Signup con email y Google OAuth
- **Estado**: `isLogin`, `email`, `password`, `error`, `loading`, `isLocalFile`

### `App`
- **Props**: ninguna (componente raíz)
- **Responsabilidad**: Orquesta el estado global de auth, subs, métricas y recordatorios
- **Estado**: `user`, `subs`, `advice`, `loading`, `showAdd`, `form`
- **Datos derivados**: `metrics` y `reminders` con `useMemo`

## Anatomía de un Nuevo Componente

Plantilla para añadir un nuevo componente al fichero:

```javascript
// --- COMPONENTE NuevoComponente ---
function NuevoComponente({ propA, propB }) {
    const [localState, setLocalState] = useState(initialValue);

    useEffect(() => {
        // Efectos secundarios
    }, [propA]); // Dependencias explícitas

    const derivedData = useMemo(() => {
        // Cómputo derivado de props o estado
    }, [localState]);

    return (
        <div className="glass p-8 rounded-3xl">
            {/* Contenido JSX */}
        </div>
    );
}
```

> Añadir siempre el comentario `// --- COMPONENTE NombreComponente ---` para mantener la sección delimitada.

## Design System

### Clases Glass Morphism (tarjetas principales)

```jsx
<div className="glass p-8 rounded-3xl glow-indigo relative overflow-hidden group">
    {/* Icono decorativo de fondo */}
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Icons.DollarSign className="w-16 h-16" />
    </div>
    {/* Contenido */}
</div>
```

### Clases de Label Micro-UI

```jsx
<div className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">
    Etiqueta Descriptiva
</div>
```

### Botón Primario (acción principal)

```jsx
<button 
    disabled={loading}
    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white p-5 rounded-2xl font-black transition-all glow-indigo flex items-center justify-center gap-2 uppercase tracking-tight"
>
    {loading ? <Icons.RefreshCw className="w-5 h-5 animate-spin" /> : 'Texto Acción'}
</button>
```

### Botón Secundario (neutral)

```jsx
<button className="bg-slate-900 border border-slate-800 hover:border-indigo-500 text-white px-6 py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2">
    <Icons.Plus className="w-5 h-5 text-indigo-500" /> NUEVO
</button>
```

### Botón Destructivo (peligro / eliminar)

```jsx
<button className="text-slate-600 hover:text-red-500 transition-all p-3 rounded-xl hover:bg-red-500/10">
    <Icons.Trash2 className="w-5 h-5" />
</button>
```

### Input de Formulario

```jsx
<div className="space-y-2">
    <label className="text-[10px] font-black text-slate-500 uppercase ml-1 tracking-widest">
        Nombre del Campo
    </label>
    <input
        type="text"
        value={form.field}
        onChange={e => setForm({ ...form, field: e.target.value })}
        placeholder="Placeholder..."
        className="w-full bg-slate-950 border border-slate-800 p-4 rounded-2xl focus:border-indigo-500 outline-none transition-all"
        required
    />
</div>
```

### Panel Modal / Expandible

```jsx
{showPanel && (
    <div className="glass p-10 rounded-[2rem] mb-12 border-indigo-500/20 animate-in fade-in slide-in-from-top-4 duration-500">
        {/* Cabecera con acento visual */}
        <div className="flex items-center gap-3 mb-8">
            <div className="w-2 h-8 bg-indigo-500 rounded-full"></div>
            <h2 className="text-2xl font-black tracking-tighter">TÍTULO DEL PANEL</h2>
        </div>
        {/* Contenido */}
    </div>
)}
```

### Banner de Alerta (animado)

```jsx
{condition && (
    <div className="bg-indigo-600 p-6 rounded-[2rem] mb-12 flex flex-col md:flex-row items-center justify-between gap-6 animate-pulse border-4 border-indigo-400/30">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
                <Icons.Bell className="text-white w-6 h-6" />
            </div>
            <div>
                <h2 className="text-white font-black text-xl tracking-tighter">TÍTULO ALERTA</h2>
                <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest">Subtítulo descriptivo</p>
            </div>
        </div>
    </div>
)}
```

## Patrón de Estado Vacío (en tablas y listas)

```jsx
{items.length === 0 ? (
    <tr><td colSpan="4" className="p-24 text-center">
        <div className="flex flex-col items-center gap-4 opacity-20">
            <Icons.RefreshCw className="w-12 h-12" />
            <span className="text-xs font-black uppercase tracking-widest">Sin datos</span>
        </div>
    </td></tr>
) : (
    items.map(item => (/* fila de tabla */))
)}
```

## Renderizado de la App

```javascript
try {
    const root = ReactDOM.createRoot(document.getElementById('root'));
    root.render(<App />);
} catch (e) {
    // Fallback de error en caso de crash total
    document.getElementById('root').innerHTML = `
        <div class="p-20">
            <h1 class="text-red-500 font-black">FATAL RENDER ERROR</h1>
            <pre class="bg-slate-900 p-6 mt-4 rounded-3xl text-sm border border-red-500/30 text-red-300 overflow-x-auto">${e.stack}</pre>
        </div>`;
}
```

## Reglas

- ✅ Usar `useMemo` para todo cómputo derivado del estado
- ✅ Usar la nomenclatura `handle` prefix para event handlers (`handleSubmit`, `handleDelete`)
- ✅ Todo componente nuevo delimitado con comentario `// --- COMPONENTE Nombre ---`
- ✅ Añadir nuevos iconos al objeto global `Icons` usando `getIcon()`
- ❌ No usar `class` (HTML) en JSX → usar `className`
- ❌ No usar `for` (HTML) en JSX → usar `htmlFor`
- ❌ No crear componentes fuera del `<script type="text/babel">`
