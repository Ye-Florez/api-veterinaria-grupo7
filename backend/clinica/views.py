from django.db.models import ProtectedError
from drf_spectacular.utils import extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from .models import Cita, Mascota, Propietario
from .serializers import CitaSerializer, MascotaSerializer, PropietarioSerializer

class BorradoProtegidoMixin:
    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "No se puede borrar porque tiene registros asociados."},
                status=status.HTTP_409_CONFLICT,
            )

class PropietarioViewSet(BorradoProtegidoMixin, viewsets.ModelViewSet):
    queryset = Propietario.objects.all()
    serializer_class = PropietarioSerializer
    search_fields = ["nombre", "documento"]
    ordering_fields = ["nombre"]

class MascotaViewSet(BorradoProtegidoMixin, viewsets.ModelViewSet):
    queryset = Mascota.objects.select_related("propietario")
    serializer_class = MascotaSerializer
    filterset_fields = ["especie", "propietario"]
    search_fields = ["nombre", "raza"]
    ordering_fields = ["nombre", "fecha_nacimiento"]

    @extend_schema(responses=CitaSerializer(many=True))
    @action(detail=True, methods=["get"], filter_backends=[], pagination_class=None)
    def historial(self, request, pk=None):
        mascota = self.get_object()
        citas = mascota.citas.select_related("mascota").order_by("fecha_hora")
        serializer = CitaSerializer(citas, many=True)
        return Response(serializer.data)

class CitaViewSet(viewsets.ModelViewSet):
    queryset = Cita.objects.select_related("mascota")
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
        cita = self.get_object()
        if cita.estado != Cita.Estado.PROGRAMADA:
            return Response(
                {"detail": f"La cita no se puede cancelar porque ya está {cita.estado}."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        cita.estado = Cita.Estado.CANCELADA
        cita.save(update_fields=["estado"])
        return Response(self.get_serializer(cita).data)

class YoView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(responses={200: {"type": "object", "properties": {
        "nombre": {"type": "string"}, "correo": {"type": "string"}}}})
    def get(self, request):
        return Response({"nombre": request.user.first_name, "correo": request.user.email})