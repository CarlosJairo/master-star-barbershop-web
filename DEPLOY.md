# Despliegue del frontend en Vercel

Guía para publicar **master-star-barbershop-web** en [Vercel](https://vercel.com).

## Requisitos previos

- La API desplegada (ver [master-star-barbershop-api/DEPLOY.md](../master-star-barbershop-api/DEPLOY.md)).

## 1. Proyecto en Vercel

1. Importa el repo `master-star-barbershop-web` en Vercel.
   - **Framework preset**: `Vite` (auto-detected).
   - **Build command**: `npm run build` (default).
   - **Output directory**: `dist` (default).
   - **Node**: ≥ 20.
2. Variable de entorno:

   | Variable       | Valor                            |
   | -------------- | -------------------------------- |
   | `VITE_API_URL` | `https://<api>.onrender.com/api` |

3. Deploy. Vercel genera la URL de producción (`https://<proyecto>.vercel.app`).

## 2. CORS en la API

La API solo acepta el origen declarado en `CORS_ORIGIN`. Actualiza esa variable en Render con la URL de Vercel:

```
CORS_ORIGIN=https://<proyecto>.vercel.app
```

Y haz redeploy de la API (o usa los deploys automáticos al empujar a `main`).

## 3. Rutas SPA

`vercel.json` (incluido en este repo) redirige todas las rutas a `index.html`, de modo que react-router funciona en producción:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## 4. Verificación end-to-end

1. Abre la URL de Vercel → login.
2. Pulsa el enlace **"Ingresar como demo"** (`demo@masterstar.com` / `Demo!12345`).
3. Navega por clientes, empleados y admin; confirma que el refresh automático de sesión funciona tras ~15 min de inactividad.

## Notas

- `VITE_API_URL` es de solo lectura en build time: cualquier cambio exige redeploy.
- Las cookies de refresh usan `Secure` en producción (`NODE_ENV=production` en la API), así que solo funcionan sobre HTTPS (Vercel ya lo es).
