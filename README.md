# DB Performance Monitor

A full-stack real-time benchmarking and monitoring dashboard that compares **Redis**, **MongoDB**, and **MySQL** side by side — measuring query speed, CPU usage, RAM consumption, and disk I/O.

![Dashboard Screenshot](screenshots/dashboard.png)

---

## What It Does

- Runs identical **write / read / delete** operations across all 3 databases simultaneously
- Measures **query execution time** in milliseconds for each operation
- Tracks **CPU %, RAM (MB), and Disk I/O** of each database process in real time using `psutil`
- Displays **live charts** that update every 3 seconds
- Highlights the **fastest database** per operation automatically
- Keeps a **benchmark history** of all runs in the current session

---

## Screenshots

### Dashboard — Live CPU & RAM Trends
![Dashboard](screenshots/dashboard.png)

### Benchmark Runner — Query Speed Comparison
![Benchmark](screenshots/benchmark.png)

### Live Metrics — Per-Process Stats
![Live Metrics](screenshots/metrics.png)

### Benchmark History
![History](screenshots/history.png)

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Python, FastAPI, uvicorn            |
| Metrics   | psutil (CPU, RAM, Disk I/O)         |
| Databases | Redis, MongoDB, MySQL               |
| Frontend  | React (Vite), Recharts, Axios       |
| DB Clients| redis-py, pymongo, mysql-connector  |

---

## Project Structure

```
db-monitor/
├── backend/
│   ├── connections.py   # connects to all 3 databases
│   ├── metrics.py       # tracks CPU/RAM/disk per DB process via psutil
│   ├── benchmark.py     # runs write/read/delete on all 3 DBs and measures time
│   └── main.py          # FastAPI endpoints
└── frontend/
    └── src/
        └── App.jsx      # full React dashboard (4 pages)
```

---

## Getting Started

### Prerequisites

Make sure the following are installed and running on your machine:

- Python 3.10+
- Node.js 18+
- Redis (running on `localhost:6379`)
- MongoDB (running on `localhost:27017`)
- MySQL (running on `localhost:3306`)

### Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install fastapi uvicorn psutil redis pymongo mysql-connector-python

uvicorn main:app --reload
```

Backend runs on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint           | Description                              |
|--------|--------------------|------------------------------------------|
| GET    | `/health`          | Checks all 3 DB connections              |
| POST   | `/benchmark/run`   | Runs full benchmark (write/read/delete)  |
| GET    | `/metrics/live`    | Returns current CPU/RAM for all 3 DBs    |

---

## Sample Benchmark Results

Results from a run of **1000 operations** on a local machine:

| Operation | Redis   | MongoDB | MySQL  |
|-----------|---------|---------|--------|
| Write     | 259ms   | 39ms    | 76ms   |
| Read      | 257ms   | 6ms     | 6ms    |
| Delete    | 243ms   | 9ms     | 20ms   |

> Redis appears slower here because we make 1000 individual network calls sequentially.
> In a pipelined or batch scenario, Redis would be significantly faster.
> This is an intentional design choice to illustrate the difference between use cases.

---

## Key Observations

- **MySQL** consistently wins on reads due to its query cache and indexed row retrieval
- **MongoDB** wins on bulk writes thanks to `insert_many` batching
- **Redis** is slower in sequential single-key operations but excels in caching and pub/sub scenarios
- **MongoDB** uses the most RAM at idle (~130MB), while Redis and MySQL stay under 30MB

---

## How Metrics Are Collected

Metrics are collected at the **OS process level** — not from inside the databases themselves.

1. At startup, `psutil` finds the PID of `redis-server.exe`, `mongod.exe`, and `mysqld.exe`
2. Every 3 seconds, CPU % and RAM usage are sampled from each process
3. Query execution time is measured using `time.perf_counter()` wrapped around each DB call in the backend
4. All data lives in backend memory and is served to the frontend via REST API

This approach gives a fair, external view of each database's resource consumption under identical workloads.

---

## Author

Built by **SILMI Hadjer** — Software Engineering student, Algeria.
