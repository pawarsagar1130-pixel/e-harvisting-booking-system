from rest_framework import viewsets, permissions, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Harvester
from .serializers import HarvesterSerializer

class IsProviderOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role in ['PROVIDER', 'ADMIN']

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.provider == request.user or request.user.role == 'ADMIN'

class HarvesterViewSet(viewsets.ModelViewSet):
    queryset = Harvester.objects.all().order_by('-created_at')
    serializer_class = HarvesterSerializer
    permission_classes = [IsProviderOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    
    # Filtering parameters
    filterset_fields = ['machine_type', 'is_available']
    search_fields = ['machine_name', 'address', 'machine_type']
    ordering_fields = ['price_per_hour', 'created_at']

    def perform_create(self, serializer):
        serializer.save(provider=self.request.user)

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Custom filtering via query parameters
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        lat = self.request.query_params.get('lat')
        lng = self.request.query_params.get('lng')
        radius = self.request.query_params.get('radius', 50) # default 50km
        
        if min_price:
            queryset = queryset.filter(price_per_hour__gte=min_price)
        if max_price:
            queryset = queryset.filter(price_per_hour__lte=max_price)
            
        # Basic radius filtering (Bounding box approximation for SQLite/MySQL without PostGIS)
        if lat and lng:
            try:
                lat = float(lat)
                lng = float(lng)
                radius = float(radius)
                # 1 degree of lat ~ 111km, 1 degree of lng ~ 111km * cos(lat)
                lat_offset = radius / 111.0
                lng_offset = radius / (111.0 * __import__('math').cos(__import__('math').radians(lat)))
                
                queryset = queryset.filter(
                    location_lat__range=(lat - lat_offset, lat + lat_offset),
                    location_lng__range=(lng - lng_offset, lng + lng_offset)
                )
            except ValueError:
                pass
                
        return queryset
