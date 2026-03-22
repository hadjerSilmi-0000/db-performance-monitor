import psutil

# Process names for each database on Windows
PROCESS_NAMES = {
    "redis": "redis-server.exe",
    "mongodb": "mongod.exe",
    "mysql": "mysqld.exe"
}

# Find the PID of a process by its name
def find_pid(process_name):
    for proc in psutil.process_iter(['pid', 'name']):
        if proc.info['name'] and proc.info['name'].lower() == process_name.lower():
            return proc.info['pid']
    return None

# Get CPU and RAM usage for a single database process
def get_process_metrics(db_name):
    process_name = PROCESS_NAMES.get(db_name)
    if not process_name:
        return {"error": f"Unknown database: {db_name}"}

    pid = find_pid(process_name)
    if not pid:
        return {"error": f"Process {process_name} not found, make sure {db_name} is running"}

    try:
        proc = psutil.Process(pid)

        # cpu_percent needs a small interval to calculate correctly
        cpu = proc.cpu_percent(interval=0.5)
        
        # memory_info().rss is the actual RAM used by the process in bytes
        ram_bytes = proc.memory_info().rss
        ram_mb = round(ram_bytes / 1024 / 1024, 2)

        # disk I/O counters - read and write bytes since process started
        io = proc.io_counters()
        disk_read_mb = round(io.read_bytes / 1024 / 1024, 2)
        disk_write_mb = round(io.write_bytes / 1024 / 1024, 2)

        return {
            "db": db_name,
            "pid": pid,
            "cpu_percent": cpu,
            "ram_mb": ram_mb,
            "disk_read_mb": disk_read_mb,
            "disk_write_mb": disk_write_mb
        }
    except Exception as e:
        return {"error": f"Failed to get metrics for {db_name}: {e}"}

# Get metrics for all 3 databases at once
def get_all_metrics():
    return {
        "redis": get_process_metrics("redis"),
        "mongodb": get_process_metrics("mongodb"),
        "mysql": get_process_metrics("mysql")
    }

# Quick test
if __name__ == "__main__":
    metrics = get_all_metrics()
    for db, data in metrics.items():
        print(f"{db}: {data}")