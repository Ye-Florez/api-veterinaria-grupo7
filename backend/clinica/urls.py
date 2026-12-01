from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import CitaViewSet, MascotaViewSet, PropietarioViewSet, YoView

router = DefaultRouter()
router.register("propietarios", PropietarioViewSet)
router.register("mascotas", MascotaViewSet)
router.register("citas", CitaViewSet)

urlpatterns = [
    path("yo/", YoView.as_view(), name="yo"),
    *router.urls,
]