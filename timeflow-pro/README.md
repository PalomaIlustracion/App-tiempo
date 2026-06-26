# Timeflow Pro

Plataforma profesional para registrar, analizar y optimizar el tiempo dedicado a proyectos.

Stack: React 19 + TypeScript + Vite + TailwindCSS + Supabase + TanStack Query + Recharts. PWA instalable, modo oscuro, exportación a CSV/Excel/PDF, atajos de teclado y diseño responsive (móvil, tablet, escritorio).

---

## 1. Requisitos

- Node.js 20+
- Una cuenta gratuita en [supabase.com](https://supabase.com)
- Una cuenta gratuita en [netlify.com](https://netlify.com) (para desplegar)

---

## 2. Crear el proyecto de Supabase

1. Entra en [supabase.com](https://supabase.com) → **New Project**.
2. Elige nombre, contraseña de base de datos y región (recomendado: la más cercana a tus usuarios).
3. Espera ~2 minutos a que se aprovisione el proyecto.
4. Ve a **Project Settings → API** y copia:
   - `Project URL` → será tu `VITE_SUPABASE_URL`
   - `anon public key` → será tu `VITE_SUPABASE_ANON_KEY`
5. Ve a **Authentication → Providers → Email** y asegúrate de que el proveedor de Email está activado (lo está por defecto). Si quieres confirmación de email obligatoria, actívala en **Authentication → Settings → Email Auth**.
6. Ve a **Authentication → URL Configuration** y añade como "Redirect URLs":
   - `http://localhost:5173/*` (desarrollo)
   - `https://TU-DOMINIO.netlify.app/*` (producción, una vez desplegado)

---

## 3. Ejecutar el esquema SQL

1. En el panel de Supabase, ve a **SQL Editor → New query**.
2. Copia y pega el contenido completo de `supabase/schema.sql` y pulsa **Run**.
   - Esto crea todas las tablas (`profiles`, `projects`, `time_sessions`, `tags`, `session_tags`, `goals`, `settings`), los índices, los triggers (incluido el que crea automáticamente el perfil/objetivos/ajustes al registrarse un usuario) y **todas las políticas de Row Level Security**.
3. (Opcional) Datos de ejemplo: registra tu primer usuario desde la app, copia su `user_id` desde **Authentication → Users**, sustitúyelo en `supabase/seed.sql` y ejecútalo en el SQL Editor.

---

## 4. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita `.env` y pega tus credenciales:

```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anon_publica
```

---

## 5. Desarrollo local

```bash
npm install
npm run dev
```

La app estará disponible en `http://localhost:5173`.

---

## 6. Despliegue en Netlify

### Opción A — Desde el panel de Netlify (recomendado)
1. Sube este proyecto a un repositorio de GitHub/GitLab/Bitbucket.
2. En Netlify: **Add new site → Import an existing project** y selecciona el repositorio.
3. Build command: `npm run build` · Publish directory: `dist` (ya configurado en `netlify.toml`).
4. En **Site settings → Environment variables**, añade:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Despliega. Netlify detectará `netlify.toml` automáticamente (incluye los redirects SPA necesarios para React Router).

### Opción B — Netlify CLI
```bash
npm install -g netlify-cli
netlify deploy --build --prod
```

Recuerda añadir las variables de entorno con `netlify env:set VITE_SUPABASE_URL ...` antes de desplegar, o desde el panel web.

6. Una vez tengas tu dominio `https://tu-app.netlify.app`, vuelve a Supabase → **Authentication → URL Configuration** y añade ese dominio a las Redirect URLs (paso 2.6).

---

## 7. Instalar como PWA

Con la app abierta en Chrome/Edge (escritorio o Android) aparecerá un icono de instalación en la barra de direcciones, o la opción "Instalar aplicación" en el menú. En iPhone/iPad (Safari): botón Compartir → "Añadir a pantalla de inicio".

---

## 8. Atajos de teclado

| Tecla | Acción |
|---|---|
| `N` | Nuevo proyecto |
| `T` | Ir al temporizador |
| `S` | Nueva sesión manual |
| `/` | Buscar |
| `Esc` | Cerrar modal/búsqueda |

---

## 9. Estructura del proyecto

```
src/
  components/   UI y páginas por módulo (dashboard, projects, timer, sessions, calendar, statistics, goals, tags, auth, layout, ui...)
  context/      AuthContext, ThemeContext
  hooks/        Hooks de React Query y utilidades (useTimer, useDashboardStats...)
  services/     Llamadas a Supabase (projects, sessions, tags, goals, settings, export)
  lib/          Cliente de Supabase, queryClient, utilidades
  routes/       Definición de rutas (React Router)
  types/        Tipos TypeScript alineados con el esquema SQL
supabase/
  schema.sql    Esquema completo + RLS + triggers
  seed.sql      Datos de ejemplo opcionales
```

---

## 10. Próximos módulos sugeridos

El proyecto está preparado para escalar con: facturación y presupuestos por cliente, IA para sugerencias de productividad, app móvil con React Native reutilizando los mismos servicios de Supabase, e integraciones externas (Slack, Google Calendar, Zapier) mediante Edge Functions de Supabase.
