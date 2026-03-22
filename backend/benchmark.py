import time
from connections import get_redis, get_mongo, get_mysql
from metrics import get_all_metrics

# number of operations to run per benchmark
OPERATIONS_COUNT = 1000

# sample data used across all 3 databases (same data for fair comparison)
SAMPLE_KEY = "bench_user"
SAMPLE_VALUE = "name=Hadjer,email=hadjer@test.com,age=22,city=Algiers"
SAMPLE_DATA = {
    "name": "Hadjer",
    "email": "hadjer@test.com",
    "age": 22,
    "city": "Algiers"
}

# ─────────────────────────────────────────────
# WRITE BENCHMARKS
# ─────────────────────────────────────────────

def benchmark_write_redis(client):
    # store as simple key-value string
    start = time.perf_counter()
    for i in range(OPERATIONS_COUNT):
        client.set(f"{SAMPLE_KEY}:{i}", SAMPLE_VALUE)
    end = time.perf_counter()
    return round((end - start) * 1000, 2)

def benchmark_write_mongo(client):
    db = client["bench_db"]
    collection = db["users"]
    collection.drop()  # clean before each run
    docs = [{**SAMPLE_DATA, "index": i} for i in range(OPERATIONS_COUNT)]
    start = time.perf_counter()
    collection.insert_many(docs)
    end = time.perf_counter()
    return round((end - start) * 1000, 2)

def benchmark_write_mysql(conn):
    cursor = conn.cursor()
    # create a fresh database and table for benchmarking
    cursor.execute("DROP DATABASE IF EXISTS bench_db")
    cursor.execute("CREATE DATABASE bench_db")
    cursor.execute("USE bench_db")
    cursor.execute("""
        CREATE TABLE users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100),
            email VARCHAR(100),
            age INT,
            city VARCHAR(100)
        )
    """)
    rows = [
        (SAMPLE_DATA["name"], SAMPLE_DATA["email"], SAMPLE_DATA["age"], SAMPLE_DATA["city"])
        for _ in range(OPERATIONS_COUNT)
    ]
    start = time.perf_counter()
    cursor.executemany("INSERT INTO users (name, email, age, city) VALUES (%s, %s, %s, %s)", rows)
    conn.commit()
    end = time.perf_counter()
    cursor.close()
    return round((end - start) * 1000, 2)

# ─────────────────────────────────────────────
# READ BENCHMARKS
# ─────────────────────────────────────────────

def benchmark_read_redis(client):
    start = time.perf_counter()
    for i in range(OPERATIONS_COUNT):
        client.get(f"{SAMPLE_KEY}:{i}")
    end = time.perf_counter()
    return round((end - start) * 1000, 2)

def benchmark_read_mongo(client):
    db = client["bench_db"]
    collection = db["users"]
    start = time.perf_counter()
    list(collection.find({}))
    end = time.perf_counter()
    return round((end - start) * 1000, 2)

def benchmark_read_mysql(conn):
    cursor = conn.cursor()
    cursor.execute("USE bench_db")
    start = time.perf_counter()
    cursor.execute("SELECT * FROM users")
    cursor.fetchall()
    end = time.perf_counter()
    cursor.close()
    return round((end - start) * 1000, 2)

# ─────────────────────────────────────────────
# DELETE BENCHMARKS
# ─────────────────────────────────────────────

def benchmark_delete_redis(client):
    start = time.perf_counter()
    for i in range(OPERATIONS_COUNT):
        client.delete(f"{SAMPLE_KEY}:{i}")
    end = time.perf_counter()
    return round((end - start) * 1000, 2)

def benchmark_delete_mongo(client):
    db = client["bench_db"]
    collection = db["users"]
    start = time.perf_counter()
    collection.delete_many({})
    end = time.perf_counter()
    return round((end - start) * 1000, 2)

def benchmark_delete_mysql(conn):
    cursor = conn.cursor()
    cursor.execute("USE bench_db")
    start = time.perf_counter()
    cursor.execute("DELETE FROM users")
    conn.commit()
    end = time.perf_counter()
    cursor.close()
    return round((end - start) * 1000, 2)

# ─────────────────────────────────────────────
# MAIN RUNNER
# ─────────────────────────────────────────────

def run_benchmark():
    # initialize all connections
    redis_client = get_redis()
    mongo_client = get_mongo()
    mysql_conn = get_mysql()

    results = {}

    # write benchmark
    results["write"] = {
        "redis":   benchmark_write_redis(redis_client),
        "mongodb": benchmark_write_mongo(mongo_client),
        "mysql":   benchmark_write_mysql(mysql_conn)
    }

    # collect metrics right after write (CPU/RAM under load)
    results["metrics_after_write"] = get_all_metrics()

    # read benchmark
    results["read"] = {
        "redis":   benchmark_read_redis(redis_client),
        "mongodb": benchmark_read_mongo(mongo_client),
        "mysql":   benchmark_read_mysql(mysql_conn)
    }

    # collect metrics right after read
    results["metrics_after_read"] = get_all_metrics()

    # delete benchmark
    results["delete"] = {
        "redis":   benchmark_delete_redis(redis_client),
        "mongodb": benchmark_delete_mongo(mongo_client),
        "mysql":   benchmark_delete_mysql(mysql_conn)
    }

    # close connections
    mongo_client.close()
    mysql_conn.close()

    return results

# quick test
if __name__ == "__main__":
    results = run_benchmark()
    for operation, data in results.items():
        print(f"\n{operation}:")
        for db, value in data.items():
            print(f"  {db}: {value}")