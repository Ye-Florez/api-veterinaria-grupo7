# Decisiones de seguridad · Grupo 7

## Autenticación y permisos

- **Sin login propio.** El frontend manda el ID token de Firebase en `Authorization: Bearer`, nunca un correo. No usamos SimpleJWT porque la actividad pide que la API no reciba contraseñas.
- **Verificamos el token en el backend** con las llaves públicas de Google: firma, vencimiento, audiencia, emisor, `sub` y `email_verified`. No detecta un token revocado antes de vencer; lo aceptamos porque dura una hora como máximo.
- **El usuario es el UID de Firebase, no el correo**, y no tiene contraseña usable.
- **401 y 403 separados.** Token falta, es inválido o venció: 401, aunque la ruta sea pública. Token válido pero el registro no es suyo: 403.
- **Leer es público; escribir pide sesión.** Editar, borrar y cancelar solo lo hace quien creó el registro (`has_object_permission`). `creado_por` lo pone el servidor y `estado` solo cambia con `cancelar`. La API decide: ocultar botones es solo comodidad.
- **Bearer y no cookie** en la API, así que no aplica CSRF. El admin conserva su sesión con CSRF.
- **El token en el navegador.** Nuestro código no lo guarda: lo pide con `getIdToken()`. Firebase sí guarda la sesión en IndexedDB para que sobreviva al F5, y eso queda expuesto a XSS. No usamos `dangerouslySetInnerHTML` ni scripts de terceros.
- **Límite de peticiones**: 60 por minuto sin sesión y 120 con sesión (429).
- **Render**: `DEBUG` apagado (comprobado con una ruta inexistente), HTTPS, cookies `Secure` y CORS solo con nuestro dominio de Vercel. El admin no tiene límite de intentos, por eso su contraseña es larga y aleatoria.

## Qué es secreto y dónde quedó

| Valor | ¿Secreto? | Dónde |
|---|---|---|
| `SECRET_KEY`, `DATABASE_URL` | Sí | Render los genera |
| `DJANGO_SUPERUSER_PASSWORD` | Sí | Panel de Render |
| Tokens de los integrantes | Sí | Variables `secret` de Bruno, fuera del repo |
| `VITE_FIREBASE_*` | No, llega al navegador | Vercel y `.env.local` (ignorado por git) |
| `FIREBASE_PROJECT_ID`, `CORS_ALLOWED_ORIGINS` | No | Render |

`render.yaml` y los `.env.example` solo tienen nombres. Revisamos el historial y ningún commit tiene llaves, tokens ni `.env`.

## Qué le corregimos al agente

- No había límite de peticiones, que piden las diapositivas. Lo agregamos.
- Dijo que el token no quedaba en el navegador; Firebase sí lo guarda en IndexedDB.
- El login del admin fallaba por CSRF en el Codespace: faltaban esos orígenes en `CSRF_TRUSTED_ORIGINS`.
- En Windows, el proxy de Vite no llegaba a Django con `localhost`; lo cambiamos a `127.0.0.1`.
- No corrimos `npm audit fix --force`: bajaba Firebase a la versión 9 y rompía el código.
- En el rediseño con la skill `frontend-design` (leímos su `SKILL.md` antes de usarla): el plan ocultaba nuestro nombre en celular, y el requisito pide nombre y foto. También dejaba la hora partida en dos líneas, y un cambio en los títulos dañó el espaciado de otras páginas. Lo corregimos y limitamos la skill a estilos, sin tocar la API ni la sesión.
