# taski

Gestor de tareas para rastrear tus actividades, con **tres vistas** (tabla, kanban y calendario), prioridades, deadlines, etiquetas y buscador. Sin autenticación — abre y empieza a usar.

Construido con **Next.js (App Router)**, **Tailwind CSS v4** y **Supabase** (Postgres).

## Características

- 📋 **Vista de tabla** — lista ordenable con estado, prioridad, deadline y acciones rápidas.
- 🗂️ **Vista Kanban** — columnas Por hacer / En progreso / Completado con arrastrar y soltar.
- 📅 **Vista de calendario** — tus tareas ubicadas por fecha de deadline, navegación por mes.
- 🔍 **Buscador** — filtra por título, descripción o etiqueta en tiempo real.
- 🎯 **Prioridades** — baja, media, alta y urgente, con indicadores de color.
- ⏰ **Deadlines** — resaltado de vencidas y próximas a vencer.
- 🏷️ **Etiquetas** y filtros por estado / prioridad / orden.
- ⚡ **Tiempo real** — cambios sincronizados vía Supabase Realtime.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # completa con tus credenciales de Supabase
npm run dev
```

Abre http://localhost:3000

## Variables de entorno

| Variable | Descripción |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable / anon key |

## Esquema de base de datos

Tabla `public.tasks`:

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid | PK, `gen_random_uuid()` |
| `title` | text | requerido |
| `description` | text | |
| `status` | text | `todo` / `in_progress` / `done` |
| `priority` | text | `low` / `medium` / `high` / `urgent` |
| `deadline` | timestamptz | opcional |
| `tags` | text[] | |
| `position` | double precision | orden dentro de la columna kanban |
| `created_at` / `updated_at` | timestamptz | |

RLS habilitado con políticas públicas (app sin autenticación).

## Despliegue

Desplegado en **Vercel**. Configura las dos variables de entorno en el proyecto de Vercel y conéctalo a este repositorio.

---

Generado con [Claude Code](https://claude.com/claude-code).
