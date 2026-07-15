import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

client = MongoClient(os.getenv('MONGODB_URI'))
db = client[os.getenv('MONGODB_NAME', 'ecommerce_db')]

categories = [
    {'category_id': 1, 'category_name': 'Electronics', 'description': 'Smartphones, Laptops, Gadgets & more'},
    {'category_id': 2, 'category_name': 'Fashion', 'description': 'Clothing, Shoes, Accessories'},
    {'category_id': 3, 'category_name': 'Home and Living', 'description': 'Furniture, Decor, Kitchen'},
    {'category_id': 4, 'category_name': 'Sports', 'description': 'Sports Equipment & Fitness'},
    {'category_id': 5, 'category_name': 'Beauty', 'description': 'Skincare, Makeup, Fragrances'},
]

products = [
    {
        'product_id': 1, 'product_name': 'Samsung Galaxy S25 Ultra',
        'category': 'Electronics', 'brand': 'Samsung', 'price': 129999, 'stock': 50,
        'image_url': 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&h=400&fit=crop',
        'description': 'Latest Samsung flagship with S Pen and 200MP camera'
    },
    {
        'product_id': 2, 'product_name': 'Apple MacBook Air M3',
        'category': 'Electronics', 'brand': 'Apple', 'price': 114900, 'stock': 30,
        'image_url': 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
        'description': 'Ultra-thin laptop with M3 chip, 15-hour battery'
    },
    {
        'product_id': 3, 'product_name': 'Sony WH-1000XM5 Headphones',
        'category': 'Electronics', 'brand': 'Sony', 'price': 29990, 'stock': 100,
        'image_url': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop',
        'description': 'Premium noise-cancelling wireless headphones'
    },
    {
        'product_id': 4, 'product_name': 'Apple iPhone 16 Pro',
        'category': 'Electronics', 'brand': 'Apple', 'price': 134900, 'stock': 40,
        'image_url': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=400&fit=crop',
        'description': 'Latest iPhone with A18 Pro chip and titanium design'
    },
    {
        'product_id': 5, 'product_name': 'Casio G-Shock Watch',
        'category': 'Electronics', 'brand': 'Casio', 'price': 12995, 'stock': 75,
        'image_url': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
        'description': 'Rugged sports watch with shock resistance'
    },
    {
        'product_id': 6, 'product_name': 'Nike Air Max 270',
        'category': 'Fashion', 'brand': 'Nike', 'price': 12995, 'stock': 60,
        'image_url': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
        'description': 'Iconic running shoes with Max Air unit'
    },
    {
        'product_id': 7, 'product_name': 'Adidas Ultraboost Light',
        'category': 'Fashion', 'brand': 'Adidas', 'price': 16999, 'stock': 45,
        'image_url': 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&h=400&fit=crop',
        'description': 'Lightweight performance running shoes'
    },
    {
        'product_id': 8, 'product_name': 'Ray-Ban Aviator Sunglasses',
        'category': 'Fashion', 'brand': 'Ray-Ban', 'price': 8990, 'stock': 80,
        'image_url': 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=400&fit=crop',
        'description': 'Classic aviator style with polarized lenses'
    },
    {
        'product_id': 9, 'product_name': 'Levi\'s 511 Slim Jeans',
        'category': 'Fashion', 'brand': 'Levi\'s', 'price': 3999, 'stock': 120,
        'image_url': 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=400&fit=crop',
        'description': 'Classic slim-fit denim jeans'
    },
    {
        'product_id': 10, 'product_name': 'Nike Dri-FIT T-Shirt',
        'category': 'Fashion', 'brand': 'Nike', 'price': 2495, 'stock': 200,
        'image_url': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
        'description': 'Moisture-wicking performance t-shirt'
    },
    {
        'product_id': 11, 'product_name': 'IKEA KALLAX Shelf Unit',
        'category': 'Home and Living', 'brand': 'IKEA', 'price': 4990, 'stock': 35,
        'image_url': 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=400&h=400&fit=crop',
        'description': 'Versatile storage shelf for any room'
    },
    {
        'product_id': 12, 'product_name': 'Dyson V15 Vacuum Cleaner',
        'category': 'Home and Living', 'brand': 'Dyson', 'price': 52900, 'stock': 20,
        'image_url': 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=400&fit=crop',
        'description': 'Cordless vacuum with laser dust detection'
    },
    {
        'product_id': 13, 'product_name': 'Philips Air Fryer XXL',
        'category': 'Home and Living', 'brand': 'Philips', 'price': 14995, 'stock': 25,
        'image_url': 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&h=400&fit=crop',
        'description': 'Rapid Air technology for healthy frying'
    },
    {
        'product_id': 14, 'product_name': 'Yoga Mat Premium',
        'category': 'Sports', 'brand': 'Boldfit', 'price': 1299, 'stock': 150,
        'image_url': 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop',
        'description': 'Non-slip exercise mat with carrying strap'
    },
    {
        'product_id': 15, 'product_name': 'Adjustable Dumbbell Set',
        'category': 'Sports', 'brand': 'Kobo', 'price': 8999, 'stock': 30,
        'image_url': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=400&fit=crop',
        'description': '5-25 kg adjustable dumbbell pair'
    },
    {
        'product_id': 16, 'product_name': 'Cricket Bat Kashmir Willow',
        'category': 'Sports', 'brand': 'SG', 'price': 2499, 'stock': 40,
        'image_url': 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400&h=400&fit=crop',
        'description': 'Professional grade cricket bat'
    },
    {
        'product_id': 17, 'product_name': 'MAC Ruby Woo Lipstick',
        'category': 'Beauty', 'brand': 'MAC', 'price': 1950, 'stock': 90,
        'image_url': 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&h=400&fit=crop',
        'description': 'Iconic matte red lipstick'
    },
    {
        'product_id': 18, 'product_name': 'Dior Sauvage Eau de Parfum',
        'category': 'Beauty', 'brand': 'Dior', 'price': 9500, 'stock': 50,
        'image_url': 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=400&h=400&fit=crop',
        'description': 'Long-lasting men\'s fragrance'
    },
    {
        'product_id': 19, 'product_name': 'CeraVe Moisturizing Cream',
        'category': 'Beauty', 'brand': 'CeraVe', 'price': 1250, 'stock': 200,
        'image_url': 'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=400&h=400&fit=crop',
        'description': 'Hydrating face and body moisturizer'
    },
    {
        'product_id': 20, 'product_name': 'Samsung 55" 4K Smart TV',
        'category': 'Electronics', 'brand': 'Samsung', 'price': 54990, 'stock': 15,
        'image_url': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=400&fit=crop',
        'description': 'Crystal UHD 4K smart television'
    },
]

def seed():
    db.categories.drop()
    db.products.drop()
    db.customers.drop()
    db.cart.drop()
    db.orders.drop()

    db.categories.insert_many(categories)
    print(f'Inserted {len(categories)} categories')

    db.products.insert_many(products)
    print(f'Inserted {len(products)} products')

    db.categories.create_index('category_name', unique=True)
    db.products.create_index('product_name')
    db.customers.create_index('email', unique=True)
    db.cart.create_index('customer_id')
    db.orders.create_index('customer_id')

    print('Database seeded successfully!')

if __name__ == '__main__':
    seed()
