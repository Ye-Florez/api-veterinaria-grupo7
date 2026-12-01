from django.utils import timezone
from rest_framework import serializers

from .models import Cita, Mascota, Propietario


class PropietarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Propietario
        fields = ["id", "nombre", "documento", "telefono", "correo"]


class MascotaSerializer(serializers.ModelSerializer):
    propietario_nombre = serializers.CharField(source="propietario.nombre", read_only=True)

    class Meta:
        model = Mascota
        fields = [
            "id",
            "nombre",
            "especie",
            "raza",
            "fecha_nacimiento",
            "propietario",
            "propietario_nombre",
        ]

    def validate_fecha_nacimiento(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("La fecha de nacimiento no puede ser futura.")
        return value


class CitaSerializer(serializers.ModelSerializer):
    mascota_nombre = serializers.CharField(source="mascota.nombre", read_only=True)

    class Meta:
        model = Cita
        fields = [
            "id",
            "mascota",
            "mascota_nombre",
            "fecha_hora",
            "motivo",
            "estado",
            "costo",
        ]
        read_only_fields = ["estado"]

    def validate_costo(self, value):
        if value < 0:
            raise serializers.ValidationError("El costo no puede ser negativo.")
        return value

    def validate_fecha_hora(self, value):
        # Solo al crear: self.instance es None cuando es un POST
        if self.instance is None and value <= timezone.now():
            raise serializers.ValidationError("La fecha y hora de la cita debe estar en el futuro.")
        return value

    def validate(self, attrs):
        # En un PATCH puede faltar algún campo: se toma el que ya tenía la cita
        mascota = attrs.get("mascota", getattr(self.instance, "mascota", None))
        fecha_hora = attrs.get("fecha_hora", getattr(self.instance, "fecha_hora", None))

        choques = Cita.objects.filter(
            mascota=mascota,
            fecha_hora=fecha_hora,
            estado=Cita.Estado.PROGRAMADA,
        )
        if self.instance is not None:
            choques = choques.exclude(pk=self.instance.pk)

        if choques.exists():
            raise serializers.ValidationError(
                {"fecha_hora": "Esta mascota ya tiene una cita programada a esa hora."}
            )
        return attrs