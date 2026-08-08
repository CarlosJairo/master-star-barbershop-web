# Master Star Barber Shop — Web

Frontend de **Master Star Barber Shop**, gestor de citas para barberías. Construido con React 18 + TypeScript (estricto) + Vite + TanStack Query + react-router-dom 7 + react-hook-form + zod.

## Requisitos

- Node.js ≥ 20
- La API en `http://localhost:3000` (ver [master-star-barbershop-api](../master-star-barbershop-api/README.md))

## Puesta en marcha

```bash
npm install        # instala dependencias
npm run dev        # arranca Vite en http://localhost:5173
```

Copia `.env.example` a `.env` y define `VITE_API_URL` apuntando a la API (por defecto `http://localhost:3000/api`).

### Acceso demo

Desde la pantalla de login usa el enlace **"Ingresar como demo"** o las credenciales del seed:

| Rol           | Email                     | Contraseña   |
| ------------- | ------------------------- | ------------ |
| Cliente       | `demo@masterstar.com`     | `Demo!12345` |
| Empleado      | `empleado@masterstar.com` | `Demo!12345` |
| Admin         | `admin@masterstar.com`    | `Demo!12345` |
| Admin (dueño) | `manager@masterstar.com`  | `Demo!12345` |

## Scripts

| Comando             | Descripción                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Servidor de desarrollo (puerto 5173) |
| `npm run build`     | Typecheck + build de producción      |
| `npm run preview`   | Previsualiza el build                |
| `npm run typecheck` | TypeScript estricto (src + config)   |
| `npm run lint`      | ESLint 9 flat (strict type-checked)  |
| `npm run format`    | Prettier (escribir)                  |
| `npm test`          | Vitest (flujos críticos)             |

## Variables de entorno

| Variable       | Requerida | Por defecto                 | Descripción      |
| -------------- | --------- | --------------------------- | ---------------- |
| `VITE_API_URL` | —         | `http://localhost:3000/api` | Base URL del API |

## Arquitectura

```
src/
├── app/             # providers (QueryClient, Auth), router, layout
├── features/        # un directorio por dominio (auth, client, admin, employee, appointments…)
│   └── <feature>/   # api.ts + hooks.ts + páginas + componentes
├── shared/
│   ├── constants/   # rutas, mensajes, storage, demo, roles (cero textos hardcodeados)
│   ├── lib/         # apiClient (axios), authStorage, queryKeys, utilidades
│   ├── styles/      # tokens.css (identidad de marca), global.css, app.css
│   ├── types/       # tipado de todas las respuestas del API
│   └── ui/          # Button, Input, Select, PasswordInput, ConfirmDialog, Alert, Badge, Loader, EmptyState, ErrorState, icons
└── test/            # setup de vitest
```

## Data fetching

- Un único cliente axios (`src/shared/lib/apiClient.ts`) con:
  - `baseURL` desde `VITE_API_URL` y `withCredentials: true`.
  - Interceptor de request que inyecta el access token (Bearer).
  - Interceptor de response que renueva el access token automáticamente (cola única) y limpia la sesión si expira.
- TanStack Query con claves centralizadas en `src/shared/lib/queryKeys.ts` y hooks por feature.

## Autenticación

- Access token y usuario en `localStorage` (`src/shared/lib/authStorage.ts`).
- `AuthContext` + hook `useAuth()` (login, registro, logout, sesión).
- Guardas de ruta: `GuestRoute` (visitantes) y `ProtectedRoute` (por rol) en `src/app/router/`.

## Rutas

| Ruta              | Acceso      | Descripción                 |
| ----------------- | ----------- | --------------------------- |
| `/` y `/registro` | Visitante   | Login / registro (con demo) |
| `/inicio`         | Autenticado | Home del cliente            |
| `/peluquerias`    | Cliente     | Listado de barberías        |
| `/citas`          | Cliente     | Mis citas                   |
| `/perfil`         | Cliente     | Perfil                      |
| `/admin/*`        | Admin       | Panel de administración     |
| `/empleado/*`     | Empleado    | Panel del empleado          |

## Tests

Flujos críticos cubiertos con Vitest + Testing Library (jsdom):

- Guards de rutas: redirección de visitantes, acceso por rol, redirección por rol no permitido.
- Login demo: el enlace "Ingresar como demo" inicia sesión con la cuenta de demostración.
- `AppHeader`: muestra el usuario autenticado y cierra sesión.

```bash
npm test
```

## UI/UX (F8)

- **Tema claro** global (tokens en `src/shared/styles/tokens.css`): superficie blanca, primario rojo de marca, acento azul. Poppins en toda la app (`@fontsource/poppins`).
- El fondo `fondo-login.png` se usa **solo** en login; el gradiente de marca queda reservado al registro de peluquería (el registro de usuario usa una composición de 2 columnas sin gradiente); el resto usa colores sólidos.
- **Registro rediseñado** (`RegisterPage`): composición de 2 columnas en desktop (marca oscura con logo en badge + beneficios, formulario blanco con grid teléfono/fecha), 1 columna en móvil; validación en vivo por campo, `PasswordInput` con mostrar/ocultar y botón con estado de loading.
- **Validación en vivo** con react-hook-form + zod en login, registro, `BarbershopForm` y `EmployeeForm`.
- **Ciudad con geolocalización**: `shared/lib/geo.ts` usa Geolocation + Nominatim para rellenar el campo `city` (el usuario puede escribirlo manualmente).
- **Disponibilidad dinámica**: `EmployeeSchedulePage` consulta los horarios por día (paso 30 min) enviando la duración acumulada de los servicios seleccionados; los slots pasados/ocupados aparecen deshabilitados y la reserva envía `scheduledFor`.
- **Flujo de reserva**: día strip de 14 días + franjas Mañana/Tarde/Noche en `EmployeeSchedulePage`.
- **Accesibilidad**: `ConfirmDialog` accesible reemplaza `window.confirm`; `aria-invalid`/`aria-describedby` en campos; `aria-pressed` en toggles; header responsive con menú hamburguesa (`aria-expanded`).

## Deploy

- **Vercel**: build (`npm run build`), definir `VITE_API_URL` apuntando a la API desplegada y configurar el CORS de la API con el origen de Vercel.
