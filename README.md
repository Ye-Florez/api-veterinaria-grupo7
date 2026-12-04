# Clínica veterinaria · Grupo 7

Aplicación de Programación Web (UFPS) para registrar propietarios, mascotas y sus citas. Tiene una API en Django REST Framework, una página en React y login con Google mediante Firebase Authentication.

## URL públicas

| Pieza | URL |
|---|---|
| Página (Vercel) | https://clinica-vet-grupo7.vercel.app |
| API (Render) | https://api-veterinaria-grupo7.onrender.com/api/ |
| Documentación (Swagger) | https://api-veterinaria-grupo7.onrender.com/api/docs/ |
| Admin de Django | https://api-veterinaria-grupo7.onrender.com/admin/ |

La API está en el plan gratis de Render: si nadie la usa en 15 minutos se duerme, y la primera visita tarda cerca de un minuto.

## Integrantes

| Nombre | GitHub |
|---|---|
| Yelitz Saray Flórez Ortiz | [@Ye-Florez](https://github.com/Ye-Florez) |
| Karol Zulay Solano Gómez | [@karitop](https://github.com/karitop) |
| Juan de Jesús Rincón Rondón | [@Chucho1710](https://github.com/Chucho1710) |

## Estructura

```
backend/       API en Django y DRF (app clinica)
frontend/      Página en React con Vite
colecciones/   Colección de Bruno (clinica-vet)
evidencias/    Capturas de 401, 201 y 403 contra Render
render.yaml    Blueprint de Render (rootDir: backend)
AGENTS.md      Instrucciones del proyecto para agentes de IA
DECISIONES.md  Decisiones de seguridad del grupo
```

## Levantar el proyecto en tu equipo

Necesitas Python 3.13 y Node 22. En GitHub Codespaces ya vienen instalados.

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
export FIREBASE_PROJECT_ID=clinica-vet-grupo7   # Windows: $env:FIREBASE_PROJECT_ID="clinica-vet-grupo7"
python manage.py runserver
```

Queda en http://127.0.0.1:8000/api/. En local usa SQLite y `DEBUG` encendido.

### Frontend

En otra terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Llena `.env.local` con la configuración web del proyecto de Firebase y deja `VITE_API_URL` vacía: en desarrollo, Vite reenvía `/api` a Django. Queda en http://localhost:5173.

Para que el login con Google funcione en un Codespace, agrega su dominio (`<nombre>-5173.app.github.dev`) en Firebase → Authentication → Configuración → Dominios autorizados.

## Variables de entorno

Los archivos `.env.example` tienen solo los nombres. Los valores reales viven en los paneles de Render y Vercel, nunca en el repositorio.

| Variable | Dónde | Para qué |
|---|---|---|
| `SECRET_KEY` | Render (la genera Render) | Clave de Django |
| `DATABASE_URL` | Render (la conecta Render) | Base Postgres |
| `DJANGO_SUPERUSER_*` | Render | Usuario del admin |
| `FIREBASE_PROJECT_ID` | Render | Solo acepta tokens de este proyecto |
| `CORS_ALLOWED_ORIGINS` | Render | Dominio de la página en Vercel |
| `VITE_API_URL` | Vercel | URL de la API, sin `/` al final |
| `VITE_FIREBASE_*` | Vercel | Configuración web de Firebase |

## Despliegue

Cada merge a `main` despliega solo:

- **Render** construye desde `backend/` con `render.yaml` (`bash build.sh`: instala, `collectstatic`, `migrate`).
- **Vercel** construye desde `frontend/` (Root Directory) y `vercel.json` hace que cualquier ruta sirva `index.html`.

## Endpoints principales

| Método y ruta | Sesión | Qué hace |
|---|---|---|
| `GET /api/citas/` | No | Lista paginada con `?estado=`, `?mascota=`, `?fecha_hora__date__gte=`, `?search=`, `?ordering=` |
| `POST /api/citas/` | Sí | Crea una cita; `creado_por` sale del token |
| `PATCH/DELETE /api/citas/{id}/` | Sí, creador | Edita o borra |
| `POST /api/citas/{id}/cancelar/` | Sí, creador | Pasa la cita a cancelada |
| `GET /api/mascotas/{id}/historial/` | No | Todas las citas de la mascota |
| `GET /api/yo/` | Sí | Nombre y correo de quien hace la petición |

Lo mismo aplica a `/api/propietarios/` y `/api/mascotas/`. Sin token, crear responde 401; con el token de otra persona, editar responde 403.

La API limita las peticiones a 60 por minuto sin sesión y 120 con sesión. Al pasarse responde 429 y hay que esperar un minuto.

Las decisiones de seguridad están explicadas en [`DECISIONES.md`](DECISIONES.md).

## Probar la API

La colección de Bruno está en `colecciones/clinica-vet`. Ábrela en Bruno, elige el entorno **Render** y pon tu token en la variable secreta `token` (y el de otro integrante en `token2`). Los tokens no se guardan en los archivos de la colección.
