from django.contrib import admin

from .models import Cita, Mascota, Propietario


@admin.register(Propietario)
class PropietarioAdmin(admin.ModelAdmin):
    list_display = ["id", "nombre", "documento", "telefono", "correo"]
    search_fields = ["nombre", "documento"]


@admin.register(Mascota)
class MascotaAdmin(admin.ModelAdmin):
    list_display = ["id", "nombre", "especie", "raza", "fecha_nacimiento", "propietario"]
    list_filter = ["especie"]
    search_fields = ["nombre", "raza"]


@admin.register(Cita)
class CitaAdmin(admin.ModelAdmin):
    list_display = ["id", "mascota", "fecha_hora", "motivo", "estado", "costo"]
    list_filter = ["estado"]
    search_fields = ["motivo", "mascota__nombre"]