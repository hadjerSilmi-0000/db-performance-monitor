import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, Legend, AreaChart, Area
} from "recharts";

const API = "http://localhost:8000";

// ─── color tokens matching your Figma design ───────────────────────────────
const C = {
  bg:       "#0d1117",
  sidebar:  "#13181f",
  card:     "#161b24",
  border:   "#1e2733",
  purple:   "#7c3aed",
  purpleHover: "#6d28d9",
  teal:     "#2dd4bf",
  text:     "#e6edf3",
  muted:    "#8b949e",
  success:  "#3fb950",
  warning:  "#f0883e",
  danger:   "#f85149",
};

// ─── Sidebar ────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard",   label: "Dashboard" },
  { id: "benchmark",   label: "Benchmark" },
  { id: "metrics",     label: "Live Metrics" },
  { id: "history",     label: "History" },
];

function Sidebar({ active, onNav }) {
  return (
    <aside style={{
      width: 220, minHeight: "100vh", background: C.sidebar,
      borderRight: `1px solid ${C.border}`, display: "flex",
      flexDirection: "column", padding: "0", flexShrink: 0
    }}>
      {/* logo */}
      <div style={{ padding: "28px 24px 24px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 13, color: C.muted, marginBottom: 4, letterSpacing: 1, textTransform: "uppercase" }}>DB Monitor</div>
        <div style={{ fontSize: 15, color: C.text, fontWeight: 600 }}>Performance Suite</div>
      </div>
      {/* nav */}
      <nav style={{ padding: "16px 12px", flex: 1 }}>
        {NAV.map(item => (
          <button key={item.id} onClick={() => onNav(item.id)} style={{
            display: "block", width: "100%", textAlign: "left",
            padding: "10px 14px", marginBottom: 4, borderRadius: 8,
            border: "none", cursor: "pointer", fontSize: 14,
            background: active === item.id ? C.purple : "transparent",
            color: active === item.id ? "#fff" : C.muted,
            fontWeight: active === item.id ? 600 : 400,
            transition: "all 0.15s"
          }}>
            {item.label}
          </button>
        ))}
      </nav>
      {/* status footer */}
      <div style={{ padding: "16px 24px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 12, color: C.muted }}>All systems</div>
        <div style={{ fontSize: 13, color: C.success, fontWeight: 600, marginTop: 2 }}>Operational</div>
      </div>
    </aside>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, unit, color }) {
  return (
    <div style={{
      background: C.card, border: `1px solid ${C.border}`,
      borderRadius: 12, padding: "20px 24px", flex: 1, minWidth: 160
    }}>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 12 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: color || C.text }}>
        {value}<span style={{ fontSize: 14, fontWeight: 400, color: C.muted, marginLeft: 4 }}>{unit}</span>
      </div>
    </div>
  );
}

// ─── Section Header ──────────────────────────────────────────────────────────
function SectionHeader({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text, margin: 0 }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 13, color: C.muted, margin: "4px 0 0" }}>{subtitle}</p>}
    </div>
  );
}

// ─── Dashboard Page ───────────────────────────────────────────────────────────
function DashboardPage({ metrics, metricsHistory }) {
  const r = metrics?.redis;
  const m = metrics?.mongodb;
  const s = metrics?.mysql;

  return (
    <div>
      <SectionHeader
        title="SGBD Monitoring System"
        subtitle="Track and analyze your databases real-time performance metrics with ease."
      />

      {/* system health banner */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: 12, padding: "14px 20px", marginBottom: 24,
        display: "flex", alignItems: "center", gap: 10
      }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.success }} />
        <span style={{ fontSize: 13, color: C.success, fontWeight: 600 }}>Your system is Healthy</span>
      </div>

      {/* System Resource Overview */}
      <div style={{ marginBottom: 8 }}>
        <div style={{ fontSize: 15, fontWeight: 600, color: C.text, marginBottom: 16 }}>System Resource Overview</div>
        <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Redis CPU" value={r?.cpu_percent ?? "--"} unit="%" color={C.teal} />
          <StatCard label="Redis RAM" value={r?.ram_mb ?? "--"} unit="MB" color={C.teal} />
          <StatCard label="MongoDB CPU" value={m?.cpu_percent ?? "--"} unit="%" color={C.purple} />
          <StatCard label="MongoDB RAM" value={m?.ram_mb ?? "--"} unit="MB" color={C.purple} />
          <StatCard label="MySQL CPU" value={s?.cpu_percent ?? "--"} unit="%" color={C.warning} />
          <StatCard label="MySQL RAM" value={s?.ram_mb ?? "--"} unit="MB" color={C.warning} />
        </div>
      </div>

      {/* CPU/RAM trends chart */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: 12, padding: "20px 24px", marginBottom: 24
      }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 16 }}>
          CPU usage trends (live)
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={metricsHistory}>
            <defs>
              <linearGradient id="gradRedis" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.teal} stopOpacity={0.3} />
                <stop offset="95%" stopColor={C.teal} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradMongo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.purple} stopOpacity={0.3} />
                <stop offset="95%" stopColor={C.purple} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradMysql" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={C.warning} stopOpacity={0.3} />
                <stop offset="95%" stopColor={C.warning} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="time" stroke={C.muted} tick={{ fontSize: 11 }} />
            <YAxis stroke={C.muted} tick={{ fontSize: 11 }} unit="%" />
            <Tooltip
              contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }}
              labelStyle={{ color: C.muted }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: C.muted }} />
            <Area type="monotone" dataKey="redis_cpu" name="Redis CPU" stroke={C.teal} fill="url(#gradRedis)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="mongo_cpu" name="MongoDB CPU" stroke={C.purple} fill="url(#gradMongo)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="mysql_cpu" name="MySQL CPU" stroke={C.warning} fill="url(#gradMysql)" strokeWidth={2} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* RAM trends */}
      <div style={{
        background: C.card, border: `1px solid ${C.border}`,
        borderRadius: 12, padding: "20px 24px"
      }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 16 }}>
          RAM usage trends (live)
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={metricsHistory}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="time" stroke={C.muted} tick={{ fontSize: 11 }} />
            <YAxis stroke={C.muted} tick={{ fontSize: 11 }} unit="MB" />
            <Tooltip
              contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }}
              labelStyle={{ color: C.muted }}
            />
            <Legend wrapperStyle={{ fontSize: 12, color: C.muted }} />
            <Line type="monotone" dataKey="redis_ram" name="Redis RAM" stroke={C.teal} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="mongo_ram" name="MongoDB RAM" stroke={C.purple} strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="mysql_ram" name="MySQL RAM" stroke={C.warning} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── Benchmark Page ───────────────────────────────────────────────────────────
function BenchmarkPage({ onNewResult }) {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const runBenchmark = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${API}/benchmark/run`);
      setResults(res.data.results);
      onNewResult(res.data.results);
    } catch (e) {
      setError("Benchmark failed. Make sure the backend is running.");
    }
    setLoading(false);
  };

  const writeData = results ? [
    { name: "Redis",   time: results.write.redis },
    { name: "MongoDB", time: results.write.mongodb },
    { name: "MySQL",   time: results.write.mysql },
  ] : [];

  const readData = results ? [
    { name: "Redis",   time: results.read.redis },
    { name: "MongoDB", time: results.read.mongodb },
    { name: "MySQL",   time: results.read.mysql },
  ] : [];

  const deleteData = results ? [
    { name: "Redis",   time: results.delete.redis },
    { name: "MongoDB", time: results.delete.mongodb },
    { name: "MySQL",   time: results.delete.mysql },
  ] : [];

  const barColors = { Redis: C.teal, MongoDB: C.purple, MySQL: C.warning };

  const CustomBar = (props) => {
    const { x, y, width, height, name } = props;
    return <rect x={x} y={y} width={width} height={height} fill={barColors[name] || C.purple} rx={4} />;
  };

  return (
    <div>
      <SectionHeader
        title="Benchmark Runner"
        subtitle="Run identical operations across all 3 databases and compare performance."
      />

      {/* run button */}
      <div style={{ marginBottom: 28 }}>
        <button onClick={runBenchmark} disabled={loading} style={{
          background: loading ? C.border : C.purple,
          color: "#fff", border: "none", borderRadius: 8,
          padding: "12px 32px", fontSize: 15, fontWeight: 600,
          cursor: loading ? "not-allowed" : "pointer",
          transition: "background 0.15s"
        }}>
          {loading ? "Running benchmark..." : "Run Benchmark (1000 ops)"}
        </button>
        {error && <div style={{ color: C.danger, fontSize: 13, marginTop: 10 }}>{error}</div>}
      </div>

      {results && (
        <>
          {/* winner badges */}
          <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
            {[
              { op: "Write", data: results.write },
              { op: "Read",  data: results.read },
              { op: "Delete", data: results.delete },
            ].map(({ op, data }) => {
              const winner = Object.entries(data).reduce((a, b) => a[1] < b[1] ? a : b);
              return (
                <div key={op} style={{
                  background: C.card, border: `1px solid ${C.border}`,
                  borderRadius: 10, padding: "12px 20px"
                }}>
                  <div style={{ fontSize: 11, color: C.muted, textTransform: "uppercase", letterSpacing: 1 }}>{op} Winner</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: C.success, marginTop: 4 }}>
                    {winner[0].charAt(0).toUpperCase() + winner[0].slice(1)}
                    <span style={{ fontSize: 12, color: C.muted, fontWeight: 400, marginLeft: 6 }}>{winner[1]}ms</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* charts */}
          {[
            { title: "Write Performance (ms)", data: writeData },
            { title: "Read Performance (ms)",  data: readData },
            { title: "Delete Performance (ms)", data: deleteData },
          ].map(({ title, data }) => (
            <div key={title} style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 12, padding: "20px 24px", marginBottom: 20
            }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginBottom: 16 }}>{title}</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={data} barSize={48}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
                  <XAxis dataKey="name" stroke={C.muted} tick={{ fontSize: 13 }} />
                  <YAxis stroke={C.muted} tick={{ fontSize: 11 }} unit="ms" />
                  <Tooltip
                    contentStyle={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8 }}
                    formatter={(v) => [`${v}ms`, "Time"]}
                  />
                  <Bar dataKey="time" shape={<CustomBar />} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ))}

          {/* raw numbers table */}
          <div style={{
            background: C.card, border: `1px solid ${C.border}`,
            borderRadius: 12, overflow: "hidden"
          }}>
            <div style={{ padding: "16px 24px", borderBottom: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>Raw Results (ms)</div>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#0d1117" }}>
                  {["Operation", "Redis", "MongoDB", "MySQL"].map(h => (
                    <th key={h} style={{ padding: "12px 24px", textAlign: "left", fontSize: 12, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {["write", "read", "delete"].map(op => (
                  <tr key={op} style={{ borderTop: `1px solid ${C.border}` }}>
                    <td style={{ padding: "14px 24px", fontSize: 14, color: C.text, textTransform: "capitalize", fontWeight: 500 }}>{op}</td>
                    {["redis", "mongodb", "mysql"].map(db => {
                      const val = results[op][db];
                      const isMin = val === Math.min(...Object.values(results[op]));
                      return (
                        <td key={db} style={{ padding: "14px 24px", fontSize: 14, color: isMin ? C.success : C.text, fontWeight: isMin ? 700 : 400 }}>
                          {val}ms {isMin && <span style={{ fontSize: 11, color: C.success }}>(fastest)</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Live Metrics Page ────────────────────────────────────────────────────────
function MetricsPage({ metrics }) {
  const dbs = [
    { key: "redis",   label: "Redis",   color: C.teal },
    { key: "mongodb", label: "MongoDB", color: C.purple },
    { key: "mysql",   label: "MySQL",   color: C.warning },
  ];

  return (
    <div>
      <SectionHeader
        title="Live Metrics"
        subtitle="Real-time CPU, RAM and disk I/O for each database process. Updates every 3 seconds."
      />
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        {dbs.map(({ key, label, color }) => {
          const m = metrics?.[key];
          return (
            <div key={key} style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 12, padding: "24px", flex: 1, minWidth: 240
            }}>
              {/* header */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
                <span style={{ fontSize: 16, fontWeight: 700, color: C.text }}>{label}</span>
                {m?.pid && <span style={{ fontSize: 11, color: C.muted, marginLeft: "auto" }}>PID {m.pid}</span>}
              </div>
              {/* metrics */}
              {m?.error ? (
                <div style={{ color: C.danger, fontSize: 13 }}>{m.error}</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {[
                    { label: "CPU Usage",    value: `${m?.cpu_percent ?? "--"}%` },
                    { label: "RAM Usage",    value: `${m?.ram_mb ?? "--"} MB` },
                    { label: "Disk Read",    value: `${m?.disk_read_mb ?? "--"} MB` },
                    { label: "Disk Write",   value: `${m?.disk_write_mb ?? "--"} MB` },
                  ].map(({ label: l, value }) => (
                    <div key={l} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 13, color: C.muted }}>{l}</span>
                      <span style={{ fontSize: 14, fontWeight: 600, color }}>{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── History Page ─────────────────────────────────────────────────────────────
function HistoryPage({ history }) {
  if (!history.length) {
    return (
      <div>
        <SectionHeader title="Benchmark History" subtitle="Past benchmark runs will appear here." />
        <div style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 12, padding: "48px 24px", textAlign: "center",
          color: C.muted, fontSize: 14
        }}>
          No benchmarks run yet. Go to the Benchmark page and run your first test.
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        title="Benchmark History"
        subtitle={`${history.length} run(s) recorded this session.`}
      />
      {history.map((entry, idx) => (
        <div key={idx} style={{
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 12, marginBottom: 16, overflow: "hidden"
        }}>
          <div style={{
            padding: "14px 24px", borderBottom: `1px solid ${C.border}`,
            display: "flex", justifyContent: "space-between", alignItems: "center"
          }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>Run #{history.length - idx}</span>
            <span style={{ fontSize: 12, color: C.muted }}>{entry.timestamp}</span>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: C.bg }}>
                {["Operation", "Redis", "MongoDB", "MySQL"].map(h => (
                  <th key={h} style={{ padding: "10px 24px", textAlign: "left", fontSize: 12, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {["write", "read", "delete"].map(op => (
                <tr key={op} style={{ borderTop: `1px solid ${C.border}` }}>
                  <td style={{ padding: "12px 24px", fontSize: 13, color: C.text, textTransform: "capitalize" }}>{op}</td>
                  {["redis", "mongodb", "mysql"].map(db => {
                    const val = entry.results[op][db];
                    const isMin = val === Math.min(...Object.values(entry.results[op]));
                    return (
                      <td key={db} style={{ padding: "12px 24px", fontSize: 13, color: isMin ? C.success : C.text, fontWeight: isMin ? 600 : 400 }}>
                        {val}ms
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [metrics, setMetrics] = useState(null);
  const [metricsHistory, setMetricsHistory] = useState([]);
  const [benchmarkHistory, setBenchmarkHistory] = useState([]);

  // poll live metrics every 3 seconds
  const fetchMetrics = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/metrics/live`);
      const m = res.data.metrics;
      setMetrics(m);
      const now = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      setMetricsHistory(prev => [...prev.slice(-29), {
        time: now,
        redis_cpu:  m.redis?.cpu_percent  ?? 0,
        mongo_cpu:  m.mongodb?.cpu_percent ?? 0,
        mysql_cpu:  m.mysql?.cpu_percent  ?? 0,
        redis_ram:  m.redis?.ram_mb  ?? 0,
        mongo_ram:  m.mongodb?.ram_mb ?? 0,
        mysql_ram:  m.mysql?.ram_mb  ?? 0,
      }]);
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 3000);
    return () => clearInterval(interval);
  }, [fetchMetrics]);

  const handleNewResult = (results) => {
    setBenchmarkHistory(prev => [{
      results,
      timestamp: new Date().toLocaleString()
    }, ...prev]);
  };

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: C.bg, color: C.text,
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif"
    }}>
      <Sidebar active={page} onNav={setPage} />
      <main style={{ flex: 1, padding: "36px 40px", overflowY: "auto", maxWidth: "100%" }}>
        {page === "dashboard" && <DashboardPage metrics={metrics} metricsHistory={metricsHistory} />}
        {page === "benchmark" && <BenchmarkPage onNewResult={handleNewResult} />}
        {page === "metrics"   && <MetricsPage metrics={metrics} />}
        {page === "history"   && <HistoryPage history={benchmarkHistory} />}
      </main>
    </div>
  );
}