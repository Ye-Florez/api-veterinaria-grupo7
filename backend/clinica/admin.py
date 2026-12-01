from django.contrib import admin

from .models import Cita, Mascota, Propietario


class ConCreadorAdmin(admin.ModelAdmin):
    readonly_fields = ["creado_por"]

    # Lo que se crea desde el admin queda a nombre del usuario del admin.
    def save_model(self, request, obj, form, change):
        if not change and obj.creado_por is None:
            obj.creado_por = request.user
        super().save_model(request, obj, form, change)


@admin.register(Propietario)
class PropietarioAdmin(ConCreadorAdmin):
    list_display = ["id", "nombre", "documento", "telefono", "correo", "creado_por"]
    search_fields = ["nombre", "documento"]


@admin.register(Mascota)
class MascotaAdmin(ConCreadorAdmin):
    list_display = ["id", "nombre", "especie", "raza", "fecha_nacimiento", "propietario", "creado_por"]
    list_filter = ["especie"]
    search_fields = ["nombre", "raza"]


@admin.register(Cita)
class CitaAdmin(ConCreadorAdmin):
    list_display = ["id", "mascota", "fecha_hora", "motivo", "estado", "costo", "creado_por"]
    list_filter = ["estado"]
    search_fields = ["motivo", "mascota__nombre"]