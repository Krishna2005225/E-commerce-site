from django.urls import path, include
from django.views.generic import TemplateView
from django.views.static import serve
from django.conf import settings

FRONTEND_DIR = str(settings.BASE_DIR.parent / 'Frontend')

urlpatterns = [
    path('api/', include('urls')),
    path('', TemplateView.as_view(template_name='index.html'), name='home'),
    path('login.html', TemplateView.as_view(template_name='login.html'), name='login'),
    path('register.html', TemplateView.as_view(template_name='register.html'), name='register'),
    path('products.html', TemplateView.as_view(template_name='products.html'), name='products'),
    path('cart.html', TemplateView.as_view(template_name='cart.html'), name='cart'),
    path('checkout.html', TemplateView.as_view(template_name='checkout.html'), name='checkout'),
    path('orders.html', TemplateView.as_view(template_name='orders.html'), name='orders'),
    path('dashboard.html', TemplateView.as_view(template_name='dashboard.html'), name='dashboard'),
    path('static/<path:path>', serve, {'document_root': FRONTEND_DIR}),
]
