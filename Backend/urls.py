from django.urls import path
from views import (
    add_customer, get_customers, update_customer, delete_customer,
    add_category, get_categories, update_category, delete_category,
    add_product, get_products, update_product, delete_product,
    add_to_cart, get_cart, update_cart, delete_cart_item,
    add_order, get_orders, update_order, delete_order,
    login_customer,
)

urlpatterns = [
    path('customers/add/', add_customer),
    path('customers/', get_customers),
    path('customers/update/<str:id>/', update_customer),
    path('customers/delete/<str:id>/', delete_customer),

    path('categories/add/', add_category),
    path('categories/', get_categories),
    path('categories/update/<str:id>/', update_category),
    path('categories/delete/<str:id>/', delete_category),

    path('products/add/', add_product),
    path('products/', get_products),
    path('products/update/<str:id>/', update_product),
    path('products/delete/<str:id>/', delete_product),

    path('cart/add/', add_to_cart),
    path('cart/', get_cart),
    path('cart/update/<str:id>/', update_cart),
    path('cart/delete/<str:id>/', delete_cart_item),

    path('orders/add/', add_order),
    path('orders/', get_orders),
    path('orders/update/<str:id>/', update_order),
    path('orders/delete/<str:id>/', delete_order),

    path('login/', login_customer),
]
