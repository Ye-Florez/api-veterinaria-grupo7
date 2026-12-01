from django.conf import settings
from django.db import models

class ConCreador(models.Model):
    """Campo común: quién creó el registro. Lo llena la API con el usuario del token."""

    creado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="+",
    )

    class Meta:
        abstract = True

class Propietario(ConCreador):
    nombre = models.CharField(max_length=100)
    documento = models.CharField(max_length=20, unique=True)
    telefono = models.CharField(max_length=20)
    correo = models.EmailField(blank=True)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return f"{self.nombre} ({self.documento})"


class Mascota(ConCreador):
    class Especie(models.TextChoices):
        PERRO = "perro", "Perro"
        GATO = "gato", "Gato"
        AVE = "ave", "Ave"
        OTRO = "otro", "Otro"

    nombre = models.CharField(max_length=100)
    especie = models.CharField(max_length=10, choices=Especie.choices)
    raza = models.CharField(max_length=100, blank=True)
    fecha_nacimiento = models.DateField()
    propietario = models.ForeignKey(
        Propietario,
        on_delete=models.PROTECT,
        related_name="mascotas",
    )

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return f"{self.nombre} ({self.get_especie_display()})"


class Cita(ConCreador):
    class Estado(models.TextChoices):
        PROGRAMADA = "programada", "Programada"
        ATENDIDA = "atendida", "Atendida"
        CANCELADA = "cancelada", "Cancelada"

    mascota = models.ForeignKey(
        Mascota,
        on_delete=models.PROTECT,
        related_name="citas",
    )
    fecha_hora = models.DateTimeField()
    motivo = models.CharField(max_length=200)
    estado = models.CharField(
        max_length=12,
        choices=Estado.choices,
        default=Estado.PROGRAMADA,
    )
    costo = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    class Meta:
        ordering = ["fecha_hora"]

    def __str__(self):
        return f"{self.mascota.nombre} - {self.fecha_hora:%Y-%m-%d %H:%M} ({self.estado})"