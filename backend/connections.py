import redis
import pymongo
import mysql.connector

# Redis connection
def get_redis():
    try:
        r = redis.Redis(host='localhost', port=6379, decode_responses=True)
        r.ping()
        print(" Redis connected")
        return r
    except Exception as e:
        print(f" Redis connection failed: {e}")
        return None

# MongoDB connection
def get_mongo():
    try:
        client = pymongo.MongoClient("mongodb://localhost:27017/", serverSelectionTimeoutMS=3000)
        client.server_info()
        print(" MongoDB connected")
        return client
    except Exception as e:
        print(f" MongoDB connection failed: {e}")
        return None

# MySQL connection
def get_mysql():
    try:
        conn = mysql.connector.connect(
            host="localhost",
            user="root",
            password="Hadjer2003/*" 
        )
        print(" MySQL connected")
        return conn
    except Exception as e:
        print(f" MySQL connection failed: {e}")
        return None

# Test all connections
if __name__ == "__main__":
    get_redis()
    get_mongo()
    get_mysql()