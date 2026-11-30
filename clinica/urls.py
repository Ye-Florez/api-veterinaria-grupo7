from rest_framework.routers import DefaultRouter

from .views import CitaViewSet, MascotaViewSet, PropietarioViewSet

router = DefaultRouter()
router.register("propietarios", PropietarioViewSet)
router.register("mascotas", MascotaViewSet)
router.register("citas", CitaViewSet)

urlpatterns = router.urls