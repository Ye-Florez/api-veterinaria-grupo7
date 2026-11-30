from rest_framework import viewsets

from .models import Cita, Mascota, Propietario
from .serializers import CitaSerializer, MascotaSerializer, PropietarioSerializer


class PropietarioViewSet(viewsets.ModelViewSet):
    queryset = Propietario.objects.all()
    serializer_class = PropietarioSerializer
    search_fields = ["nombre", "documento"]
    ordering_fields = ["nombre"]


class MascotaViewSet(viewsets.ModelViewSet):
    queryset = Mascota.objects.select_related("propietario")
    serializer_class = MascotaSerializer
    filterset_fields = ["especie", "propietario"]
    search_fields = ["nombre", "raza"]
    ordering_fields = ["nombre", "fecha_nacimiento"]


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