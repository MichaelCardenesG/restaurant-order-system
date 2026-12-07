# Subir la app a Railway

La app queda en **3 servicios** dentro de un mismo proyecto de Railway:

| Servicio | Carpeta (Root Directory) | Qué es |
|---|---|---|
| **MySQL** | (plantilla de Railway) | Base de datos |
| **backend** | `/restaurant-system` | Spring Boot (usa su `Dockerfile`) |
| **frontend** | `/restaurant-frontend` | React + nginx (usa su `Dockerfile`) |

---

## 0. Antes de empezar

1. Copia estos archivos en tu repositorio de GitHub (`restaurant-order-system`), haz commit y push.
2. Comprueba en local que todo sigue funcionando:
   - Backend: `mvn spring-boot:run` (usa `localhost:3306`, usuario `root` sin contraseña por defecto;
     si tu MySQL local tiene contraseña, define la variable `MYSQLPASSWORD` o cámbiala en `application.properties`).
   - Frontend: `npm install` y `npm run dev`.

## 1. Crear el proyecto y la base de datos

1. Entra en https://railway.com y crea una cuenta (con GitHub es lo más fácil).
2. **New Project → Deploy MySQL**. Esto crea el servicio `MySQL`.

## 2. Backend

1. En el proyecto: **+ Create → GitHub Repo →** elige `restaurant-order-system`.
2. Entra al servicio → **Settings**:
   - **Root Directory:** `/restaurant-system`
   - Cámbiale el nombre a `backend` (opcional, pero ayuda).
   - **Networking → Generate Domain** (te dará algo como `backend-production-xxxx.up.railway.app`).
3. Pestaña **Variables** → agrega:

```
MYSQLHOST=${{MySQL.MYSQLHOST}}
MYSQLPORT=${{MySQL.MYSQLPORT}}
MYSQLDATABASE=${{MySQL.MYSQLDATABASE}}
MYSQLUSER=${{MySQL.MYSQLUSER}}
MYSQLPASSWORD=${{MySQL.MYSQLPASSWORD}}
JWT_SECRET=<una cadena aleatoria de 40+ caracteres>
ADMIN_USERNAME=<tu usuario admin>
ADMIN_PASSWORD=<una contraseña fuerte>
CAMARERO_USERNAME=<usuario de camarero>
CAMARERO_PASSWORD=<contraseña de camarero>
COCINA_USERNAME=<usuario de cocina>
COCINA_PASSWORD=<contraseña de cocina>
FRONTEND_URL=https://<dominio-del-frontend>.up.railway.app
```

> `FRONTEND_URL` lo completas en el paso 3 cuando tengas el dominio del frontend.
> Va **sin barra al final**. Si quieres permitir varios, sepáralos con coma.

## 3. Frontend

1. **+ Create → GitHub Repo →** el mismo repositorio otra vez.
2. **Settings:**
   - **Root Directory:** `/restaurant-frontend`
   - Nombre: `frontend`
   - **Networking → Generate Domain**.
3. **Variables:**

```
VITE_API_URL=https://${{backend.RAILWAY_PUBLIC_DOMAIN}}
```

4. Vuelve al **backend** y pon en `FRONTEND_URL` el dominio del frontend (`https://...up.railway.app`).
   Railway redesplegará el backend.

## 4. Probar

- `https://<frontend>/admin/login` → entra con tu usuario y crea mesas, categorías y productos.
- Abre `/camarero` y `/cocina` en dos pestañas y manda un pedido: debe aparecer al instante.
- Si algo falla: pestaña **Deployments → View logs** del servicio.

## Problemas comunes

| Síntoma | Causa probable |
|---|---|
| Error de CORS en la consola del navegador | `FRONTEND_URL` mal escrito, con `/` al final o con `http` en vez de `https` |
| El frontend llama a `localhost:8080` | `VITE_API_URL` no estaba definida al construir: defínela y redespliega el frontend |
| El backend no arranca: `JWT_SECRET must be at least 32 characters` | Pon una clave más larga |
| El backend no conecta a MySQL | Revisa las 5 variables `MYSQL*` (deben referenciar al servicio llamado `MySQL`) |

## Controlar el gasto

- En **Workspace → Usage** pon un límite de uso para no pasar de lo que quieras pagar.
- El backend ya limita la memoria de Java (`MaxRAMPercentage=75`) y usa un pool de 5 conexiones.

---

## Qué se cambió en el código

- `restaurant-frontend/src/config.js`: la URL del backend sale de `VITE_API_URL` (antes `localhost:8080` en 6 archivos).
- `restaurant-system/src/main/resources/application.properties`: puerto, base de datos y secretos por variables de entorno, con valores por defecto para local. Ya no tiene contraseñas, así que se sube a Git.
- `JwtService` / `AuthController`: la clave JWT y el usuario/contraseña de admin vienen de variables de entorno.
- `SecurityConfig` / `CorsConfig` / `WebSocketConfig`: los orígenes permitidos vienen de `FRONTEND_URL` (antes solo `localhost:5173`, y el WebSocket aceptaba cualquiera).
- `Dockerfile` en cada carpeta + `nginx.conf.template` para que `/cocina`, `/camarero`, etc. no den 404 al recargar.

## Pantallas y acceso

| Pantalla | Login | Quién entra |
|---|---|---|
| `/mesa` | No (pública) | Clientes desde la tableta de la mesa |
| `/camarero` | `/camarero/login` | Usuario CAMARERO o ADMIN |
| `/cocina` | `/cocina/login` | Usuario COCINA o ADMIN |
| `/admin` | `/admin/login` | Solo ADMIN |

La sesión dura 24 horas o hasta pulsar "Cerrar sesión".
En local, sin variables, los usuarios son `admin/admin123`, `camarero/camarero123` y `cocina/cocina123`.
