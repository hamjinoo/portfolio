"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

/* ─── Mock Data ─── */
const priceHistory = [
  { date: "Feb 1", us: 299, competitor_a: 349, competitor_b: 279, competitor_c: 319 },
  { date: "Feb 3", us: 299, competitor_a: 339, competitor_b: 289, competitor_c: 319 },
  { date: "Feb 5", us: 289, competitor_a: 339, competitor_b: 289, competitor_c: 309 },
  { date: "Feb 7", us: 289, competitor_a: 329, competitor_b: 279, competitor_c: 309 },
  { date: "Feb 9", us: 279, competitor_a: 329, competitor_b: 269, competitor_c: 299 },
  { date: "Feb 11", us: 279, competitor_a: 319, competitor_b: 269, competitor_c: 299 },
  { date: "Feb 13", us: 269, competitor_a: 309, competitor_b: 259, competitor_c: 289 },
  { date: "Feb 15", us: 269, competitor_a: 299, competitor_b: 259, competitor_c: 289 },
  { date: "Feb 17", us: 259, competitor_a: 299, competitor_b: 249, competitor_c: 279 },
  { date: "Feb 18", us: 259, competitor_a: 289, competitor_b: 249, competitor_c: 275 },
];

const scrapeStats = [
  { hour: "00:00", success: 48, failed: 2 },
  { hour: "04:00", success: 45, failed: 1 },
  { hour: "08:00", success: 52, failed: 3 },
  { hour: "12:00", success: 50, failed: 1 },
  { hour: "16:00", success: 55, failed: 2 },
  { hour: "20:00", success: 47, failed: 0 },
];

const products = [
  {
    id: 1,
    name: "Sony WH-1000XM5",
    category: "Headphones",
    ourPrice: 259,
    competitors: [
      { name: "Amazon", price: 289, change: -3.0, lastChecked: "2 min ago", status: "active" },
      { name: "Best Buy", price: 249, change: -1.5, lastChecked: "5 min ago", status: "active" },
      { name: "Walmart", price: 275, change: 0, lastChecked: "8 min ago", status: "active" },
    ],
  },
  {
    id: 2,
    name: "MacBook Air M3",
    category: "Laptops",
    ourPrice: 1049,
    competitors: [
      { name: "Amazon", price: 1079, change: -2.1, lastChecked: "3 min ago", status: "active" },
      { name: "Best Buy", price: 1049, change: 0, lastChecked: "6 min ago", status: "active" },
      { name: "B&H Photo", price: 1029, change: -1.0, lastChecked: "12 min ago", status: "warning" },
    ],
  },
  {
    id: 3,
    name: "iPhone 16 Pro 256GB",
    category: "Phones",
    ourPrice: 1099,
    competitors: [
      { name: "Amazon", price: 1099, change: 0, lastChecked: "1 min ago", status: "active" },
      { name: "Best Buy", price: 1099, change: 0, lastChecked: "4 min ago", status: "active" },
      { name: "Walmart", price: 1089, change: -0.9, lastChecked: "15 min ago", status: "active" },
    ],
  },
  {
    id: 4,
    name: "Samsung 65\" QN90C QLED",
    category: "TVs",
    ourPrice: 1299,
    competitors: [
      { name: "Amazon", price: 1399, change: 2.5, lastChecked: "7 min ago", status: "active" },
      { name: "Best Buy", price: 1349, change: -1.0, lastChecked: "9 min ago", status: "active" },
      { name: "Costco", price: 1249, change: -3.5, lastChecked: "20 min ago", status: "error" },
    ],
  },
  {
    id: 5,
    name: 'LG C4 55" OLED',
    category: "TVs",
    ourPrice: 1199,
    competitors: [
      { name: "Amazon", price: 1249, change: -1.2, lastChecked: "4 min ago", status: "active" },
      { name: "Best Buy", price: 1199, change: 0, lastChecked: "11 min ago", status: "active" },
      { name: "Walmart", price: 1179, change: -2.0, lastChecked: "6 min ago", status: "active" },
    ],
  },
];

const alerts = [
  { id: 1, type: "price_drop", message: "Best Buy dropped Sony WH-1000XM5 to $249 (-$10)", time: "5 min ago", severity: "warning" },
  { id: 2, type: "undercut", message: "B&H Photo undercuts MacBook Air M3 at $1,029", time: "12 min ago", severity: "danger" },
  { id: 3, type: "scrape_fail", message: "Costco scraper failed — CAPTCHA detected", time: "20 min ago", severity: "danger" },
  { id: 4, type: "price_match", message: "Amazon now matches our iPhone 16 Pro price at $1,099", time: "1 hr ago", severity: "info" },
  { id: 5, type: "price_drop", message: "Walmart dropped LG C4 OLED to $1,179 (-$20)", time: "6 min ago", severity: "warning" },
];

const schedulers = [
  { name: "Amazon Scraper", schedule: "Every 15 min", lastRun: "2 min ago", nextRun: "13 min", status: "running", successRate: "98.2%" },
  { name: "Best Buy Scraper", schedule: "Every 30 min", lastRun: "5 min ago", nextRun: "25 min", status: "idle", successRate: "96.5%" },
  { name: "Walmart Scraper", schedule: "Every 30 min", lastRun: "8 min ago", nextRun: "22 min", status: "idle", successRate: "97.1%" },
  { name: "Costco Scraper", schedule: "Every 1 hr", lastRun: "20 min ago", nextRun: "40 min", status: "error", successRate: "82.3%" },
  { name: "B&H Photo Scraper", schedule: "Every 1 hr", lastRun: "12 min ago", nextRun: "48 min", status: "idle", successRate: "94.8%" },
];

/* ─── Components ─── */
function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="bg-surface border border-border rounded-lg p-3 shadow-xl text-xs">
      <p className="text-muted mb-1">{label}</p>
      {payload.map((e, i) => (
        <p key={i} style={{ color: e.color }} className="font-medium">
          {e.name}: ${e.value}
        </p>
      ))}
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const color =
    status === "running" || status === "active"
      ? "bg-success"
      : status === "error" || status === "danger"
      ? "bg-danger"
      : status === "warning"
      ? "bg-warning"
      : "bg-muted";

  return (
    <span className={`inline-block w-2 h-2 rounded-full ${color} ${status === "running" ? "animate-pulse-dot" : ""}`} />
  );
}

export default function PriceHawk() {
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "scrapers">("overview");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", ...new Set(products.map((p) => p.category))];
  const filtered = selectedCategory === "All" ? products : products.filter((p) => p.category === selectedCategory);

  const exportCSV = () => {
    const header = "Product,Our Price,Competitor,Competitor Price,Change %\n";
    const rows = products
      .flatMap((p) =>
        p.competitors.map(
          (c) => `"${p.name}",${p.ourPrice},"${c.name}",${c.price},${c.change}`
        )
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pricehawk-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/80 backdrop-blur-md z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              PriceHawk
            </span>
            <span className="text-xs text-muted bg-surface px-2 py-0.5 rounded-full">
              <StatusDot status="running" />{" "}
              <span className="ml-1">Live monitoring</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={exportCSV}
              className="px-3 py-1.5 text-xs border border-border rounded-lg hover:bg-surface transition-colors flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
            <div className="relative">
              <button className="p-2 rounded-lg hover:bg-surface transition-colors text-muted relative">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-danger" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6 flex gap-6">
          {(["overview", "products", "scrapers"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors capitalize ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {activeTab === "overview" && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Products Tracked", value: "156", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
                { label: "Competitors", value: "12", icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" },
                { label: "Scrapes Today", value: "2,847", icon: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" },
                { label: "Active Alerts", value: String(alerts.length), icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" },
              ].map((s, i) => (
                <div key={i} className="bg-surface rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted">{s.label}</span>
                    <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={s.icon} />
                    </svg>
                  </div>
                  <div className="text-2xl font-bold">{s.value}</div>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-surface rounded-xl border border-border p-5">
                <h2 className="font-semibold mb-1">Price History Comparison</h2>
                <p className="text-xs text-muted mb-4">Sony WH-1000XM5 — last 18 days</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={priceHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} domain={["dataMin - 20", "dataMax + 20"]} tickFormatter={(v) => `$${v}`} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Line type="monotone" dataKey="us" name="Our Price" stroke="#10b981" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="competitor_a" name="Amazon" stroke="#f59e0b" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                      <Line type="monotone" dataKey="competitor_b" name="Best Buy" stroke="#6366f1" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                      <Line type="monotone" dataKey="competitor_c" name="Walmart" stroke="#ef4444" strokeWidth={1.5} dot={false} strokeDasharray="4 2" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-surface rounded-xl border border-border p-5">
                <h2 className="font-semibold mb-1">Scrape Performance</h2>
                <p className="text-xs text-muted mb-4">Today&apos;s success/fail rate</p>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={scrapeStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="hour" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="success" name="Success" fill="#10b981" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="failed" name="Failed" fill="#ef4444" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Alerts */}
            <div className="bg-surface rounded-xl border border-border">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold">Recent Alerts</h2>
                <span className="text-xs text-muted">{alerts.length} active</span>
              </div>
              <div className="divide-y divide-border/50">
                {alerts.map((alert) => (
                  <div key={alert.id} className="px-4 py-3 flex items-center gap-3 hover:bg-surface-hover/50 transition-colors">
                    <StatusDot status={alert.severity} />
                    <span className="text-sm flex-1">{alert.message}</span>
                    <span className="text-xs text-muted">{alert.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "products" && (
          <>
            {/* Category Filter */}
            <div className="flex items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
                    selectedCategory === cat
                      ? "bg-primary text-white"
                      : "bg-surface border border-border text-muted hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Product Cards */}
            <div className="space-y-4">
              {filtered.map((product) => {
                const lowestCompetitor = product.competitors.reduce(
                  (min, c) => (c.price < min.price ? c : min),
                  product.competitors[0]
                );
                const isUndercut = lowestCompetitor.price < product.ourPrice;

                return (
                  <div
                    key={product.id}
                    className={`bg-surface rounded-xl border p-5 ${
                      isUndercut ? "border-danger/50" : "border-border"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{product.name}</h3>
                          <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full">
                            {product.category}
                          </span>
                          {isUndercut && (
                            <span className="text-xs bg-danger/10 text-danger px-2 py-0.5 rounded-full">
                              Undercut
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted mt-1">
                          Our price:{" "}
                          <span className="font-semibold text-foreground">
                            ${product.ourPrice}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      {product.competitors.map((comp, i) => (
                        <div
                          key={i}
                          className={`p-3 rounded-lg border ${
                            comp.price < product.ourPrice
                              ? "border-danger/30 bg-danger/5"
                              : "border-border bg-background/50"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">{comp.name}</span>
                            <StatusDot status={comp.status} />
                          </div>
                          <div className="flex items-end justify-between">
                            <span className="text-xl font-bold">${comp.price}</span>
                            <span
                              className={`text-xs ${
                                comp.change < 0
                                  ? "text-success"
                                  : comp.change > 0
                                  ? "text-danger"
                                  : "text-muted"
                              }`}
                            >
                              {comp.change > 0 ? "+" : ""}
                              {comp.change}%
                            </span>
                          </div>
                          <div className="text-xs text-muted mt-1">{comp.lastChecked}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === "scrapers" && (
          <div className="bg-surface rounded-xl border border-border">
            <div className="p-5 border-b border-border">
              <h2 className="font-semibold">Scraping Scheduler</h2>
              <p className="text-xs text-muted mt-1">Automated price collection jobs</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-muted border-b border-border">
                    <th className="text-left font-medium px-5 py-3">Scraper</th>
                    <th className="text-left font-medium px-5 py-3">Schedule</th>
                    <th className="text-left font-medium px-5 py-3">Last Run</th>
                    <th className="text-left font-medium px-5 py-3">Next Run</th>
                    <th className="text-left font-medium px-5 py-3">Success Rate</th>
                    <th className="text-left font-medium px-5 py-3">Status</th>
                    <th className="text-left font-medium px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schedulers.map((s, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-surface-hover/50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <StatusDot status={s.status} />
                          <span className="text-sm font-medium">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-sm text-muted">{s.schedule}</td>
                      <td className="px-5 py-3 text-sm text-muted">{s.lastRun}</td>
                      <td className="px-5 py-3 text-sm text-muted">{s.nextRun}</td>
                      <td className="px-5 py-3">
                        <span className={`text-sm font-medium ${
                          parseFloat(s.successRate) > 95 ? "text-success" :
                          parseFloat(s.successRate) > 90 ? "text-warning" : "text-danger"
                        }`}>
                          {s.successRate}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                          s.status === "running" ? "bg-success/10 text-success" :
                          s.status === "error" ? "bg-danger/10 text-danger" :
                          "bg-muted/10 text-muted"
                        }`}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2">
                          <button className="text-xs px-2 py-1 rounded bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
                            {s.status === "running" ? "Stop" : "Run Now"}
                          </button>
                          <button className="text-xs px-2 py-1 rounded bg-surface-hover text-muted hover:text-foreground transition-colors">
                            Logs
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
