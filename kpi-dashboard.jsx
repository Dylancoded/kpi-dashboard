import { useState, useEffect, useRef } from "react";

const kpiData = {
  revenue: { value: 2847500, prev: 2410000, label: "Total Revenue", unit: "$", suffix: "" },
  customers: { value: 14823, prev: 12100, label: "Active Customers", unit: "", suffix: "" },
  churn: { value: 2.4, prev: 3.1, label: "Churn Rate", unit: "", suffix: "%" },
  nps: { value: 72, prev: 65, label: "NPS Score", unit: "", suffix: "" },
};

const sparklineData = {
  revenue: [1800, 1950, 2100, 1900, 2300, 2200, 2500, 2600, 2400, 2700, 2750, 2847],
  customers: [9800, 10200, 10800, 11100, 11500, 11900, 12400, 12900, 13100, 13700, 14200, 14823],
  churn: [4.1, 3.8, 3.5, 3.7, 3.4, 3.2, 3.0, 2.9, 2.7, 2.6, 2.5, 2.4],
  nps: [55, 58, 60, 57, 62, 65, 64, 67, 69, 70, 71, 72],
};

const monthlySales = [
  { month: "Jan", value: 185 }, { month: "Feb", value: 220 }, { month: "Mar", value: 195 },
  { month: "Apr", value: 260 }, { month: "May", value: 310 }, { month: "Jun", value: 285 },
  { month: "Jul", value: 340 }, { month: "Aug", value: 380 }, { month: "Sep", value: 355 },
  { month: "Oct", value: 420 }, { month: "Nov", value: 450 }, { month: "Dec", value: 395 },
];

const channels = [
  { name: "Organic Search", value: 38, color: "#00ff88" },
  { name: "Paid Ads", value: 27, color: "#0099ff" },
  { name: "Referral", value: 18, color: "#ff6b35" },
  { name: "Direct", value: 17, color: "#ffdd57" },
];

const topProducts = [
  { name: "Enterprise Suite", revenue: 1240000, growth: 18 },
  { name: "Pro Plan", revenue: 830000, growth: 12 },
  { name: "Starter Pack", revenue: 420000, growth: 31 },
  { name: "Add-ons", revenue: 357500, growth: -4 },
];

function useCountUp(target, duration = 1500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target]);
  return count;
}

function Sparkline({ data, color = "#00ff88", negative = false }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 120, h = 40, pad = 4;
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x},${y}`;
  }).join(" ");
  const area = `M${pad},${h - pad} L${pts.split(" ").join(" L")} L${w - pad},${h - pad} Z`;
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sg-${color.replace("#","")})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function KPICard({ id, data, sparkline, delay = 0 }) {
  const pct = ((data.value - data.prev) / data.prev * 100);
  const isNeg = id === "churn";
  const positive = isNeg ? pct < 0 : pct > 0;
  const color = positive ? "#00ff88" : "#ff4d4d";
  const countTarget = typeof data.value === "float" ? data.value : Math.round(data.value);
  const displayed = useCountUp(data.value, 1200);

  const fmt = (v) => {
    if (data.unit === "$") return `$${v >= 1000000 ? (v/1000000).toFixed(2)+"M" : v >= 1000 ? (v/1000).toFixed(0)+"K" : v}`;
    if (data.suffix === "%") return `${typeof v === "number" && !Number.isInteger(v) ? v.toFixed(1) : v}%`;
    return v.toLocaleString();
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.03)",
      border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "16px",
      padding: "24px",
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      backdropFilter: "blur(12px)",
      animation: `fadeUp 0.6s ease ${delay}ms both`,
      transition: "border-color 0.2s, transform 0.2s",
      cursor: "default",
    }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = "translateY(-3px)"; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <span style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Mono', monospace" }}>{data.label}</span>
        <span style={{
          background: positive ? "rgba(0,255,136,0.1)" : "rgba(255,77,77,0.1)",
          color,
          fontSize: "11px",
          padding: "3px 8px",
          borderRadius: "20px",
          fontFamily: "'DM Mono', monospace",
          fontWeight: 600,
        }}>
          {positive ? "▲" : "▼"} {Math.abs(pct).toFixed(1)}%
        </span>
      </div>
      <div style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "clamp(32px, 4vw, 48px)", letterSpacing: "0.02em", color: "#fff", lineHeight: 1 }}>
        {data.unit}{fmt(displayed)}{!data.unit ? data.suffix : ""}
      </div>
      <Sparkline data={sparkline} color={color} negative={isNeg} />
    </div>
  );
}

function BarChart() {
  const max = Math.max(...monthlySales.map(d => d.value));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: "120px", padding: "0 4px" }}>
      {monthlySales.map((d, i) => (
        <div key={d.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "6px", height: "100%" }}>
          <div style={{ flex: 1, width: "100%", display: "flex", alignItems: "flex-end" }}>
            <div style={{
              width: "100%",
              height: `${(d.value / max) * 100}%`,
              background: i === monthlySales.length - 1
                ? "linear-gradient(180deg, #00ff88, #00cc6a)"
                : "rgba(255,255,255,0.12)",
              borderRadius: "4px 4px 2px 2px",
              transition: "height 0.8s cubic-bezier(0.34,1.56,0.64,1)",
              animation: `barGrow 0.8s ease ${i * 60}ms both`,
            }} />
          </div>
          <span style={{ fontSize: "9px", color: "rgba(255,255,255,0.3)", fontFamily: "'DM Mono', monospace", letterSpacing: "0.05em" }}>{d.month}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart() {
  const total = channels.reduce((s, c) => s + c.value, 0);
  let cumulative = 0;
  const r = 60, cx = 80, cy = 80, stroke = 18;
  const circumference = 2 * Math.PI * r;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
      <svg width="160" height="160">
        {channels.map((c, i) => {
          const pct = c.value / total;
          const offset = circumference * (1 - cumulative);
          cumulative += pct;
          const dasharray = `${circumference * pct - 2} ${circumference * (1 - pct) + 2}`;
          return (
            <circle key={c.name}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={c.color}
              strokeWidth={stroke}
              strokeDasharray={dasharray}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform={`rotate(-90 ${cx} ${cy})`}
              style={{ animation: `donutFade 0.8s ease ${i * 150}ms both` }}
            />
          );
        })}
        <text x={cx} y={cy - 6} textAnchor="middle" fill="white" fontSize="20" fontFamily="'Bebas Neue', cursive" letterSpacing="0.05em">100%</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill="rgba(255,255,255,0.35)" fontSize="9" fontFamily="'DM Mono', monospace">TRAFFIC</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {channels.map(c => (
          <div key={c.name} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "10px", height: "10px", borderRadius: "2px", background: c.color, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)", fontFamily: "'DM Mono', monospace" }}>{c.name}</div>
              <div style={{ fontSize: "13px", color: "#fff", fontFamily: "'Bebas Neue', cursive", letterSpacing: "0.05em" }}>{c.value}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const now = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080c10; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes barGrow { from { transform: scaleY(0); transform-origin: bottom; } to { transform: scaleY(1); } }
        @keyframes donutFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
      `}</style>
      <div style={{
        minHeight: "100vh",
        background: "#080c10",
        fontFamily: "'DM Sans', sans-serif",
        color: "#fff",
        padding: "clamp(16px, 3vw, 40px)",
        backgroundImage: "radial-gradient(ellipse at 20% 0%, rgba(0,100,255,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(0,255,136,0.04) 0%, transparent 60%)",
      }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px", animation: "fadeUp 0.5s ease both" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
              <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#00ff88", animation: "pulse 2s infinite" }} />
              <span style={{ fontSize: "11px", letterSpacing: "0.15em", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}>Live Dashboard</span>
            </div>
            <h1 style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "clamp(28px, 5vw, 48px)", letterSpacing: "0.05em", lineHeight: 1, background: "linear-gradient(135deg, #fff 60%, rgba(255,255,255,0.4))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Performance Overview
            </h1>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", fontFamily: "'DM Mono', monospace", marginBottom: "4px" }}>{now}</div>
            <div style={{ display: "flex", gap: "6px" }}>
              {["overview", "sales", "channels"].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)} style={{
                  background: activeTab === tab ? "rgba(0,255,136,0.1)" : "rgba(255,255,255,0.04)",
                  border: `1px solid ${activeTab === tab ? "rgba(0,255,136,0.3)" : "rgba(255,255,255,0.08)"}`,
                  color: activeTab === tab ? "#00ff88" : "rgba(255,255,255,0.4)",
                  padding: "6px 14px", borderRadius: "20px", cursor: "pointer",
                  fontSize: "11px", letterSpacing: "0.1em", textTransform: "capitalize",
                  fontFamily: "'DM Mono', monospace", transition: "all 0.2s",
                }}>
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "24px" }}>
          {Object.entries(kpiData).map(([id, data], i) => (
            <KPICard key={id} id={id} data={data} sparkline={sparklineData[id]} delay={i * 100} />
          ))}
        </div>

        {/* Lower Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "24px" }}>
          {/* Bar Chart */}
          <div style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "16px", padding: "24px",
            animation: "fadeUp 0.6s ease 400ms both",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "20px" }}>
              <span style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Mono', monospace" }}>Monthly Revenue</span>
              <span style={{ fontFamily: "'Bebas Neue', cursive", fontSize: "22px", color: "#00ff88", letterSpacing: "0.05em" }}>2024</span>
            </div>
            <BarChart />
          </div>

          {/* Donut */}
          <div style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "16px", padding: "24px",
            animation: "fadeUp 0.6s ease 500ms both",
          }}>
            <div style={{ marginBottom: "20px" }}>
              <span style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Mono', monospace" }}>Traffic Sources</span>
            </div>
            <DonutChart />
          </div>
        </div>

        {/* Top Products */}
        <div style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "16px", padding: "24px",
          animation: "fadeUp 0.6s ease 600ms both",
        }}>
          <span style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", fontFamily: "'DM Mono', monospace", display: "block", marginBottom: "20px" }}>Top Products</span>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {topProducts.map((p, i) => {
              const maxRev = topProducts[0].revenue;
              return (
                <div key={p.name} style={{ display: "grid", gridTemplateColumns: "180px 1fr 80px 70px", alignItems: "center", gap: "16px" }}>
                  <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>{p.name}</span>
                  <div style={{ height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "2px", overflow: "hidden" }}>
                    <div style={{
                      height: "100%", borderRadius: "2px",
                      background: p.growth >= 0 ? "#00ff88" : "#ff4d4d",
                      width: `${(p.revenue / maxRev) * 100}%`,
                      animation: `barGrow 1s ease ${i * 100 + 700}ms both`,
                    }} />
                  </div>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "rgba(255,255,255,0.6)", textAlign: "right" }}>
                    ${(p.revenue / 1000).toFixed(0)}K
                  </span>
                  <span style={{
                    fontFamily: "'DM Mono', monospace", fontSize: "11px", textAlign: "right",
                    color: p.growth >= 0 ? "#00ff88" : "#ff4d4d",
                  }}>
                    {p.growth >= 0 ? "+" : ""}{p.growth}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{ marginTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.15)", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em" }}>DATA REFRESHES EVERY 5 MIN</span>
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.15)", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em" }}>Q4 FY2024 — ALL FIGURES IN USD</span>
        </div>
      </div>
    </>
  );
}
