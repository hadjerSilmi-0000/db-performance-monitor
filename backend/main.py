from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from benchmark import run_benchmark
from metrics import get_all_metrics

app = FastAPI()

# allow React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_methods=["*"],
    allow_headers=["*"]
)

# health check - confirms all 3 DBs are reachable
@app.get("/health")
def health():
    try:
        from connections import get_redis, get_mongo, get_mysql
        get_redis()
        get_mongo()
        get_mysql()
        return {"status": "ok", "message": "all 3 databases connected"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

# run the full benchmark and return results
@app.post("/benchmark/run")
def run():
    try:
        results = run_benchmark()
        return {"status": "ok", "results": results}
    except Exception as e:
        return {"status": "error", "message": str(e)}

# get current CPU/RAM of all 3 DB processes
@app.get("/metrics/live")
def live_metrics():
    try:
        metrics = get_all_metrics()
        return {"status": "ok", "metrics": metrics}
    except Exception as e:
        return {"status": "error", "message": str(e)}