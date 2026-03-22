import redis
import pymongo
import mysql.connector
import os
from dotenv import load_dotenv

# load environment variables from .env file
load_dotenv()

# Redis connection - connects to default local instance
def get_redis():
    try:
        client = redis.Redis(host='localhost', port=6379, decode_responses=True)
        client.ping()
        return client
    except Exception as e:
        raise ConnectionError(f"Redis connection failed: {e}")

# MongoDB connection - connects to default local instance
def get_mongo():
    try:
        client = pymongo.MongoClient("mongodb://localhost:27017/", serverSelectionTimeoutMS=3000)
        client.server_info()
        return client
    except Exception as e:
        raise ConnectionError(f"MongoDB connection failed: {e}")

# MySQL connection - password loaded from .env file
def get_mysql():
    try:
        conn = mysql.connector.connect(
            host="localhost",
            user="root",
            password=os.getenv("MYSQL_PASSWORD")
        )
        return conn
    except Exception as e:
        raise ConnectionError(f"MySQL connection failed: {e}")

# test all connections
if __name__ == "__main__":
    get_redis()
    print("Redis connected")
    get_mongo()
    print("MongoDB connected")
    get_mysql()
    print("MySQL connected")