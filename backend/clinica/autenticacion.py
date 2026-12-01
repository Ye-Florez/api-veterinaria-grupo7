import cachecontrol
import google.auth.exceptions
import google.auth.transport.requests
import requests
from django.conf import settings
from django.contrib.auth import get_user_model
from drf_spectacular.extensions import OpenApiAuthenticationExtension
from google.oauth2 import id_token
from rest_framework import authentication, exceptions

_sesion = cachecontrol.CacheControl(requests.session())
_peticion = google.auth.transport.requests.Request(session=_sesion)

class FirebaseAuthentication(authentication.BaseAuthentication):
    def authenticate(self, request):
        partes = authentication.get_authorization_header(request).split()

        if not partes or partes[0].lower() != b"bearer":
            return None
        if len(partes) != 2:
            raise exceptions.AuthenticationFailed("El header Authorization está mal formado.")

        proyecto = settings.FIREBASE_PROJECT_ID
        if not proyecto:
            raise exceptions.AuthenticationFailed("El servidor no tiene configurado FIREBASE_PROJECT_ID.")

        try:
            datos = id_token.verify_firebase_token(
                partes[1].decode(),
                _peticion,
                audience=proyecto,
                clock_skew_in_seconds=10,
            )
        except (ValueError, google.auth.exceptions.GoogleAuthError):
            raise exceptions.AuthenticationFailed("Token inválido o vencido.")

        if not datos or datos.get("iss") != f"https://securetoken.google.com/{proyecto}":
            raise exceptions.AuthenticationFailed("El token no es de este proyecto.")
        if not datos.get("sub"):
            raise exceptions.AuthenticationFailed("El token no identifica a un usuario.")
        if not datos.get("email_verified"):
            raise exceptions.AuthenticationFailed("El correo de la cuenta no está verificado.")

        usuario = self.obtener_o_crear_usuario(datos)
        return (usuario, datos)

    def obtener_o_crear_usuario(self, datos):
        Usuario = get_user_model()
        usuario, creado = Usuario.objects.get_or_create(username=datos["sub"])
        nombre = (datos.get("name") or "")[:150]
        correo = datos.get("email") or ""
        if creado:
            usuario.set_unusable_password()  # nunca podrá entrar con contraseña
        if creado or usuario.first_name != nombre or usuario.email != correo:
            usuario.first_name = nombre
            usuario.email = correo
            usuario.save()
        return usuario

    def authenticate_header(self, request):
        return 'Bearer realm="api"'


class FirebaseScheme(OpenApiAuthenticationExtension):
    target_class = "clinica.autenticacion.FirebaseAuthentication"
    name = "firebase"

    def get_security_definition(self, auto_schema):
        return {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}