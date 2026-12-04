# Proyecto

Clínica veterinaria (variante A, grupo 7). Propietarios, mascotas y citas.

- `backend/`: API en Django 6.1 y Django REST Framework. App `clinica`.
- `frontend/`: página en React con Vite y React Router.
- Login con Google mediante Firebase Authentication. La API no recibe contraseñas ni tiene endpoint de login.
- Producción: API en Render (Postgres), página en Vercel.

# Comandos

Backend (desde la raíz):

```bash
cd backend
export FIREBASE_PROJECT_ID=clinica-vet-grupo7
python manage.py migrate
python manage.py runserver
python manage.py check
```

Frontend (desde la raíz, en otra terminal):

```bash
cd frontend
npm install
npm run dev     # puerto 5173, reenvía /api a Django
npm run build   # lo mismo que corre Vercel
npm run lint
```

# Dónde está cada cosa

- `backend/clinica/autenticacion.py`: verifica el token de Firebase y crea el usuario de Django.
- `backend/clinica/permisos.py`: solo quien creó un registro puede editarlo, borrarlo o cancelarlo.
- `backend/clinica/views.py`: ViewSets, acciones `historial` y `cancelar`, `/api/yo/`.
- `backend/clinica/serializers.py`: campos explícitos y validaciones de la variante.
- `frontend/src/api.js`: única puerta a la API. Agrega el token y traduce los errores.
- `frontend/src/context/AuthContext.jsx`: la sesión. Se lee con `useAuth()`.
- `frontend/src/componentes/RutaProtegida.jsx`: manda al login y devuelve a la ruta de origen.

# Convenciones

- Mensajes de la API y textos de la página en español.
- Serializadores con `fields` explícitos. Nunca `"__all__"`.
- Las páginas piden datos con `api()` de `src/api.js`, nunca con `fetch` directo.
- Toda página que pide datos muestra carga, error y vacío con los componentes de `src/componentes/Estado.jsx`.
- La sesión se lee con `useAuth()`. No pasar el usuario por props.
- Sin librerías nuevas sin preguntar al grupo.
- Una rama por tarea, commits pequeños, PR revisado por otro integrante.

# Diseño

- Tipografía del sistema (`system-ui`).
- Acento verde azulado `#0f766e` (oscuro `#115e59`), grises neutros, peligro `#b91c1c`.
- Espaciado en múltiplos de 4 px, bordes redondeados de 8 px.
- Las variables están en `:root` de `frontend/src/index.css`. Usar esas, no colores sueltos.
- Cada campo con su `label`, foco visible con teclado, botones desactivados mientras envían.
- Revisar cada página en ancho de celular.

# Seguridad

Reglas tomadas de las clases de autenticación y permisos y de login federado con Google. Revisa todo cambio contra ellas: no aceptes el camino más corto si rompe una.

## Identidad (autenticación)

- Nunca confiar en lo que el cliente dice de sí mismo. El frontend manda el ID token de Firebase, no un correo ni un id de usuario ("enfoque A" de la clase: inseguro).
- El backend verifica el token antes de cualquier otra cosa, en `clinica/autenticacion.py`: firma RS256 con las llaves públicas de Google, `exp`, audiencia (`FIREBASE_PROJECT_ID`), emisor `securetoken.google.com/<proyecto>`, `sub` presente y `email_verified`. No quitar ninguna de esas revisiones ni decodificar el token sin verificar la firma.
- El usuario de Django se identifica por el `sub` (UID de Firebase), no por el correo. Se crea con contraseña inutilizable (`set_unusable_password`).
- La API no recibe contraseñas ni tiene endpoint de login propio. No agregar `/api/token/` ni SimpleJWT: la actividad pide verificar el token de Firebase directamente.
- Un token inválido o vencido responde 401 aunque la ruta sea pública. El 401 lleva `WWW-Authenticate: Bearer`.
- La verificación local no detecta tokens revocados antes de su `exp`. Es una decisión aceptada (ver `DECISIONES.md`). No agregar credenciales de administrador de Firebase al backend para cambiarlo sin hablarlo con el grupo.

## Permisos (autorización)

- 401 = no sé quién eres. 403 = sé quién eres y no te dejo. No mezclarlos.
- Configuración global: `IsAuthenticatedOrReadOnly` + `EsCreadorOSoloLectura`. Leer es público; crear, editar, borrar y la acción `cancelar` piden sesión.
- `creado_por` lo pone el servidor en `perform_create` con `request.user`. Nunca leerlo del cuerpo ni dejarlo editable en el serializador.
- `has_object_permission` solo corre cuando la vista llama a `get_object()`. Toda acción nueva de detalle debe usar `self.get_object()`, no `Model.objects.get(pk=...)`.
- Las reglas viven en la API. Ocultar un botón en React no protege nada: Bruno llama al endpoint igual.
- No usar `AllowAny` ni `permission_classes = []` en vistas que escriben.
- `estado` de la cita es de solo lectura: solo cambia con la acción `cancelar`.

## Configuración (OWASP A02)

- `SECRET_KEY` la genera Render. Con ella se firman las sesiones del admin; nunca va en el repositorio.
- `DEBUG` apagado en Render: una ruta inexistente debe mostrar un "Not Found" simple, nunca la página amarilla de Django. Con `DEBUG` apagado: `SESSION_COOKIE_SECURE` y `CSRF_COOKIE_SECURE` encendidos.
- Todo viaja por HTTPS (Render y Vercel). Nunca apuntar producción a `http://`.
- `CORS_ALLOWED_ORIGINS` solo con `https://clinica-vet-grupo7.vercel.app`. Nunca `CORS_ALLOW_ALL_ORIGINS`.
- El admin sigue con su sesión y cookie (protegido por CSRF). La API no usa `SessionAuthentication`, así que el token Bearer no queda expuesto a CSRF.
- Throttling de DRF activo: 60 peticiones por minuto sin sesión y 120 con sesión (responde 429). No quitarlo ni subirlo sin motivo.
- El throttling de DRF no cubre `/admin/`: la contraseña del superusuario en Render debe ser larga y aleatoria.

## El token en el navegador

- Nuestro código no guarda el token: lo pide con `getIdToken()` en cada petición, y Firebase lo renueva antes de que venza (dura 1 hora).
- Firebase sí guarda la sesión en IndexedDB del navegador para que sobreviva al F5 (requisito 10). JavaScript puede leerla, así que el riesgo es XSS, como con `localStorage`.
- Por eso: nunca `dangerouslySetInnerHTML`, nunca construir HTML con datos de la API, y no agregar scripts de terceros sin revisarlos.
- El token no se imprime en consola, no se guarda en archivos ni en la colección de Bruno (variables `secret`).

## Secretos

- Ningún secreto en el repositorio: ni en el código, ni en `render.yaml`, ni en `.bru`, ni en commits anteriores. Los `.env.example` llevan solo los nombres.
- La configuración web de Firebase (`VITE_FIREBASE_*`) no es secreta, porque llega al navegador de todos, pero igual va en variables de entorno.
- Son secretos: `SECRET_KEY`, `DATABASE_URL`, `DJANGO_SUPERUSER_PASSWORD` y cualquier token de usuario.
- Nunca pegar en una conversación con el agente un token, una contraseña ni el contenido de un `.env`.
- Antes de cada commit, leer el `git diff` completo (la skill `revisar-antes-de-commit` lo hace).
- Si cambias algo de esta sección, actualiza también `DECISIONES.md`.
