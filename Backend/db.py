import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGODB_URI = os.getenv('MONGODB_URI')
MONGODB_NAME = os.getenv('MONGODB_NAME', 'ecommerce_db')

client = MongoClient(MONGODB_URI)
db = client[MONGODB_NAME]

customers_collection = db['customers']
categories_collection = db['categories']
products_collection = db['products']
cart_collection = db['cart']
orders_collection = db['orders']

customers_collection.create_index('email', unique=True)
categories_collection.create_index('category_name', unique=True)
products_collection.create_index('product_name')
cart_collection.create_index('customer_id')
orders_collection.create_index('customer_id')
