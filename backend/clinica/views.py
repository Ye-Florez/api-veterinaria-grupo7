from django.db.models import ProtectedError
from drf_spectacular.utils import extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Cita, Mascota, Propietario
from .serializers import CitaSerializer, MascotaSerializer, PropietarioSerializer


class BaseViewSet(viewsets.ModelViewSet):
    # creado_por sale del token verificado, nunca del cuerpo de la petición.
    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)

    # Si el registro tiene otros asociados (PROTECT), responde 409 en vez de 500.
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "No se puede borrar porque tiene registros asociados."},
                status=status.HTTP_409_CONFLICT,
            )


class PropietarioViewSet(BaseViewSet):
    queryset = Propietario.objects.select_related("creado_por")
    serializer_class = PropietarioSerializer
    search_fields = ["nombre", "documento"]
    ordering_fields = ["nombre"]


class MascotaViewSet(BaseViewSet):
    queryset = Mascota.objects.select_related("propietario", "creado_por")
    serializer_class = MascotaSerializer
    filterset_fields = ["especie", "propietario"]
    search_fields = ["nombre", "raza"]
    ordering_fields = ["nombre", "fecha_nacimiento"]

    @extend_schema(responses=CitaSerializer(many=True))
    @action(detail=True, methods=["get"], filter_backends=[], pagination_class=None)
    def historial(self, request, pk=None):
        mascota = self.get_object()
        citas = mascota.citas.select_related("mascota", "creado_por").order_by("fecha_hora")
        serializer = CitaSerializer(citas, many=True, context=self.get_serializer_context())
        return Response(serializer.data)


class CitaViewSet(BaseViewSet):
    queryset = Cita.objects.select_related("mascota", "creado_por")
    serializer_class = CitaSerializer
    filterset_fields = {
        "estado": ["exact"],
        "mascota": ["exact"],
        "fecha_hora": ["date__gte", "date__lte"],
    }
    search_fields = ["motivo", "mascota__nombre"]
    ordering_fields = ["fecha_hora", "costo"]
    ordering = ["fecha_hora"]

    @extend_schema(request=None)
    @action(detail=True, methods=["post"])
    def cancelar(self, request, pk=None):
        cita = self.get_object()  # aquí se revisa que sea quien la creó (403 si no)
        if cita.estado != Cita.Estado.PROGRAMADA:
            return Response(
                {"detail": f"La cita no se puede cancelar porque ya está {cita.estado}."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        cita.estado = Cita.Estado.CANCELADA
        cita.save(update_fields=["estado"])
        return Response(self.get_serializer(cita).data)


class YoView(APIView):
    """Devuelve el nombre y el correo de quien hace la petición."""

    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: {"type": "object", "properties": {
        "nombre": {"type": "string"}, "correo": {"type": "string"}}}})
    def get(self, request):
        return Response({"nombre": request.user.first_name, "correo": request.user.email})