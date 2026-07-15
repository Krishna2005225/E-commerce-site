import json
from datetime import datetime
from bson import ObjectId
from pymongo.errors import DuplicateKeyError
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from db import (
    customers_collection, categories_collection,
    products_collection, cart_collection, orders_collection
)


def json_response(data, status=200):
    return JsonResponse(data, status=status, safe=False)


def serialize(doc):
    if doc is None:
        return None
    doc['id'] = str(doc.pop('_id'))
    for key, val in doc.items():
        if isinstance(val, ObjectId):
            doc[key] = str(val)
        elif isinstance(val, datetime):
            doc[key] = val.isoformat()
    return doc


def parse_body(request):
    try:
        return json.loads(request.body)
    except json.JSONDecodeError:
        return {}


# ==================== CUSTOMER APIs ====================

@require_http_methods(["POST"])
def add_customer(request):
    data = parse_body(request)
    required = ['full_name', 'email', 'phone', 'address', 'password']
    for field in required:
        if field not in data:
            return json_response({'error': f'{field} is required'}, 400)

    if customers_collection.find_one({'email': data['email']}):
        return json_response({'error': 'Email already registered'}, 400)

    count = customers_collection.count_documents({}) + 1
    data['customer_id'] = count
    try:
        result = customers_collection.insert_one(data)
    except DuplicateKeyError:
        return json_response({'error': 'Customer already exists'}, 400)
    resp = {k: v for k, v in data.items() if k != '_id' and k != 'password'}
    resp['id'] = str(result.inserted_id)
    return json_response({'message': 'Customer registered', 'customer': resp}, 201)


@require_http_methods(["GET"])
def get_customers(request):
    customers = []
    for doc in customers_collection.find({}, {'password': 0}):
        customers.append(serialize(doc))
    return json_response({'customers': customers})


@require_http_methods(["PUT"])
def update_customer(request, id):
    data = parse_body(request)
    data.pop('password', None)
    data.pop('id', None)
    result = customers_collection.find_one_and_update(
        {'_id': ObjectId(id)}, {'$set': data}, return_document=True
    )
    if not result:
        return json_response({'error': 'Customer not found'}, 404)
    result = serialize(result)
    result.pop('password', None)
    return json_response({'message': 'Customer updated', 'customer': result})


@require_http_methods(["DELETE"])
def delete_customer(request, id):
    result = customers_collection.delete_one({'_id': ObjectId(id)})
    if result.deleted_count == 0:
        return json_response({'error': 'Customer not found'}, 404)
    return json_response({'message': 'Customer deleted'})


# ==================== CATEGORY APIs ====================

@require_http_methods(["POST"])
def add_category(request):
    data = parse_body(request)
    if 'category_name' not in data:
        return json_response({'error': 'category_name is required'}, 400)

    count = categories_collection.count_documents({}) + 1
    data['category_id'] = count
    try:
        result = categories_collection.insert_one(data)
    except DuplicateKeyError:
        return json_response({'error': 'Category already exists'}, 400)
    resp = {k: v for k, v in data.items() if k != '_id'}
    resp['id'] = str(result.inserted_id)
    return json_response({'message': 'Category created', 'category': resp}, 201)


@require_http_methods(["GET"])
def get_categories(request):
    categories = []
    for doc in categories_collection.find({}):
        categories.append(serialize(doc))
    return json_response({'categories': categories})


@require_http_methods(["PUT"])
def update_category(request, id):
    data = parse_body(request)
    data.pop('id', None)
    result = categories_collection.find_one_and_update(
        {'_id': ObjectId(id)}, {'$set': data}, return_document=True
    )
    if not result:
        return json_response({'error': 'Category not found'}, 404)
    return json_response({'message': 'Category updated', 'category': serialize(result)})


@require_http_methods(["DELETE"])
def delete_category(request, id):
    result = categories_collection.delete_one({'_id': ObjectId(id)})
    if result.deleted_count == 0:
        return json_response({'error': 'Category not found'}, 404)
    return json_response({'message': 'Category deleted'})


# ==================== PRODUCT APIs ====================

@require_http_methods(["POST"])
def add_product(request):
    data = parse_body(request)
    required = ['product_name', 'category', 'brand', 'price', 'stock', 'image_url', 'description']
    for field in required:
        if field not in data:
            return json_response({'error': f'{field} is required'}, 400)

    count = products_collection.count_documents({}) + 1
    data['product_id'] = count
    data['price'] = float(data['price'])
    data['stock'] = int(data['stock'])
    try:
        result = products_collection.insert_one(data)
    except DuplicateKeyError:
        return json_response({'error': 'Product already exists'}, 400)
    resp = {k: v for k, v in data.items() if k != '_id'}
    resp['id'] = str(result.inserted_id)
    return json_response({'message': 'Product added', 'product': resp}, 201)


@require_http_methods(["GET"])
def get_products(request):
    category = request.GET.get('category')
    search = request.GET.get('search')
    query = {}
    if category:
        query['category'] = category
    if search:
        query['product_name'] = {'$regex': search, '$options': 'i'}
    products = []
    for doc in products_collection.find(query):
        products.append(serialize(doc))
    return json_response({'products': products})


@require_http_methods(["PUT"])
def update_product(request, id):
    data = parse_body(request)
    data.pop('id', None)
    if 'price' in data:
        data['price'] = float(data['price'])
    if 'stock' in data:
        data['stock'] = int(data['stock'])
    result = products_collection.find_one_and_update(
        {'_id': ObjectId(id)}, {'$set': data}, return_document=True
    )
    if not result:
        return json_response({'error': 'Product not found'}, 404)
    return json_response({'message': 'Product updated', 'product': serialize(result)})


@require_http_methods(["DELETE"])
def delete_product(request, id):
    result = products_collection.delete_one({'_id': ObjectId(id)})
    if result.deleted_count == 0:
        return json_response({'error': 'Product not found'}, 404)
    return json_response({'message': 'Product deleted'})


# ==================== CART APIs ====================

@require_http_methods(["POST"])
def add_to_cart(request):
    data = parse_body(request)
    required = ['customer_id', 'product_id', 'quantity']
    for field in required:
        if field not in data:
            return json_response({'error': f'{field} is required'}, 400)

    product = products_collection.find_one({'product_id': int(data['product_id'])})
    if not product:
        return json_response({'error': 'Product not found'}, 404)

    customer = customers_collection.find_one({'customer_id': int(data['customer_id'])})
    if not customer:
        return json_response({'error': 'Customer not found'}, 404)

    existing = cart_collection.find_one({
        'customer_id': int(data['customer_id']),
        'product_id': int(data['product_id'])
    })

    qty = int(data['quantity'])
    price = product['price']
    total_price = price * qty

    if existing:
        new_qty = existing['quantity'] + qty
        cart_collection.update_one(
            {'_id': existing['_id']},
            {'$set': {'quantity': new_qty, 'total_price': price * new_qty}}
        )
    else:
        count = cart_collection.count_documents({}) + 1
        cart_item = {
            'cart_id': count,
            'customer_id': int(data['customer_id']),
            'customer_name': customer['full_name'],
            'product_id': int(data['product_id']),
            'product_name': product['product_name'],
            'quantity': qty,
            'price': price,
            'total_price': total_price,
            'image_url': product.get('image_url', '')
        }
        cart_collection.insert_one(cart_item)

    return json_response({'message': 'Added to cart'})


@require_http_methods(["GET"])
def get_cart(request):
    customer_id = request.GET.get('customer_id')
    query = {}
    if customer_id:
        query['customer_id'] = int(customer_id)
    items = []
    for doc in cart_collection.find(query):
        items.append(serialize(doc))
    return json_response({'cart_items': items})


@require_http_methods(["PUT"])
def update_cart(request, id):
    data = parse_body(request)
    qty = int(data.get('quantity', 1))
    item = cart_collection.find_one({'_id': ObjectId(id)})
    if not item:
        return json_response({'error': 'Cart item not found'}, 404)

    new_total = item['price'] * qty
    cart_collection.update_one(
        {'_id': ObjectId(id)},
        {'$set': {'quantity': qty, 'total_price': new_total}}
    )
    return json_response({'message': 'Cart updated'})


@require_http_methods(["DELETE"])
def delete_cart_item(request, id):
    result = cart_collection.delete_one({'_id': ObjectId(id)})
    if result.deleted_count == 0:
        return json_response({'error': 'Cart item not found'}, 404)
    return json_response({'message': 'Item removed from cart'})


# ==================== ORDER APIs ====================

@require_http_methods(["POST"])
def add_order(request):
    data = parse_body(request)
    required = ['customer_id', 'payment_method']
    for field in required:
        if field not in data:
            return json_response({'error': f'{field} is required'}, 400)

    customer = customers_collection.find_one({'customer_id': int(data['customer_id'])})
    if not customer:
        return json_response({'error': 'Customer not found'}, 404)

    cart_items = list(cart_collection.find({'customer_id': int(data['customer_id'])}))
    if not cart_items:
        return json_response({'error': 'Cart is empty'}, 400)

    total_amount = sum(item['total_price'] for item in cart_items)

    count = orders_collection.count_documents({}) + 1
    order = {
        'order_id': count,
        'customer_id': int(data['customer_id']),
        'customer_name': customer['full_name'],
        'order_date': datetime.utcnow().isoformat(),
        'total_amount': total_amount,
        'payment_method': data['payment_method'],
        'payment_status': 'Paid' if data['payment_method'] != 'Cash on Delivery' else 'Pending',
        'delivery_status': 'Processing',
        'items': [{
            'product_id': item['product_id'],
            'product_name': item['product_name'],
            'quantity': item['quantity'],
            'price': item['price'],
            'total_price': item['total_price']
        } for item in cart_items]
    }

    result = orders_collection.insert_one(order)
    order_id = str(result.inserted_id)
    order.pop('_id', None)
    order['id'] = order_id

    for item in cart_items:
        products_collection.update_one(
            {'product_id': item['product_id']},
            {'$inc': {'stock': -item['quantity']}}
        )

    cart_collection.delete_many({'customer_id': int(data['customer_id'])})

    return json_response({'message': 'Order placed', 'order': order}, 201)


@require_http_methods(["GET"])
def get_orders(request):
    customer_id = request.GET.get('customer_id')
    query = {}
    if customer_id:
        query['customer_id'] = int(customer_id)
    orders = []
    for doc in orders_collection.find(query):
        orders.append(serialize(doc))
    return json_response({'orders': orders})


@require_http_methods(["PUT"])
def update_order(request, id):
    data = parse_body(request)
    data.pop('id', None)
    result = orders_collection.find_one_and_update(
        {'_id': ObjectId(id)}, {'$set': data}, return_document=True
    )
    if not result:
        return json_response({'error': 'Order not found'}, 404)
    return json_response({'message': 'Order updated', 'order': serialize(result)})


@require_http_methods(["DELETE"])
def delete_order(request, id):
    result = orders_collection.delete_one({'_id': ObjectId(id)})
    if result.deleted_count == 0:
        return json_response({'error': 'Order not found'}, 404)
    return json_response({'message': 'Order deleted'})


# ==================== LOGIN ====================

@require_http_methods(["POST"])
def login_customer(request):
    data = parse_body(request)
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return json_response({'error': 'Email and password required'}, 400)

    customer = customers_collection.find_one({'email': email, 'password': password})
    if not customer:
        return json_response({'error': 'Invalid credentials'}, 401)

    result = serialize(customer)
    result.pop('password', None)
    return json_response({'message': 'Login successful', 'customer': result})
