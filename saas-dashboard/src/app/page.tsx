"use client";

import { useState } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

/* ─── Mock Data ─── */
const revenueData = [
  { month: "Jul", revenue: 32000, users: 1200 },
  { month: "Aug", revenue: 38000, users: 1450 },
  { month: "Sep", revenue: 35000, users: 1380 },
  { month: "Oct", revenue: 42000, users: 1600 },
  { month: "Nov", revenue: 48000, users: 1850 },
  { month: "Dec", revenue: 52000, users: 2100 },
  { month: "Jan", revenue: 58000, users: 2400 },
  { month: "Feb", revenue: 64000, users: 2800 },
];

const dailySignups = [
  { day: "Mon", signups: 42, churns: 5 },
  { day: "Tue", signups: 38, churns: 3 },
  { day: "Wed", signups: 55, churns: 7 },
  { day: "Thu", signups: 47, churns: 4 },
  { day: "Fri", signups: 62, churns: 6 },
  { day: "Sat", signups: 28, churns: 2 },
  { day: "Sun", signups: 22, churns: 1 },
];

const planDistribution = [
  { name: "Free", value: 1200, color: "#94a3b8" },
  { name: "Starter", value: 680, color: "#06b6d4" },
  { name: "Pro", value: 520, color: "#6366f1" },
  { name: "Enterprise", value: 400, color: "#22c55e" },
];

const recentCustomers = [
  { name: "Acme Corp", email: "admin@acme.co", plan: "Enterprise", mrr: 299, status: "active" },
  { name: "TechStart Inc", email: "hello@techstart.io", plan: "Pro", mrr: 79, status: "active" },
  { name: "DesignHub", email: "team@designhub.com", plan: "Pro", mrr: 79, status: "active" },
  { name: "DataFlow AI", email: "ops@dataflow.ai", plan: "Enterprise", mrr: 299, status: "trial" },
  { name: "CloudBase", email: "info@cloudbase.dev", plan: "Starter", mrr: 29, status: "active" },
  { name: "Pixel Labs", email: "hi@pixellabs.co", plan: "Pro", mrr: 79, status: "churned" },
  { name: "Swift Deploy", email: "team@swiftdeploy.io", plan: "Starter", mrr: 29, status: "active" },
  { name: "NexGen AI", email: "contact@nexgen.ai", plan: "Enterprise", mrr: 299, status: "active" },
];

/* ─── Sidebar ─── */
const navItems = [
  { label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6", active: true },
  { label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
  { label: "Customers", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" },
  { label: "Revenue", icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" },
];

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-surface border-r border-border flex flex-col transition-all duration-300 z-40 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <div className="h-16 flex items-center justify-between px-4 border-b border-border">
        {!collapsed && (
          <span className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Analytix
          </span>
        )}
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-surface-hover transition-colors text-muted"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              item.active
                ? "bg-primary/10 text-primary"
                : "text-muted hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
            </svg>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className={`p-4 border-t border-border ${collapsed ? "hidden" : ""}`}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-xs font-bold">
            JK
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">Jinwoo Kim</div>
            <div className="text-xs text-muted truncate">admin@analytix.io</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* ─── Stat Card ─── */
function StatCard({
  title,
  value,
  change,
  changeType,
  icon,
}: {
  title: string;
  value: string;
  change: string;
  changeType: "up" | "down";
  icon: string;
}) {
  return (
    <div className="bg-surface rounded-xl border border-border p-5 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <span className="text-sm text-muted">{title}</span>
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
          </svg>
        </div>
      </div>
      <div className="text-2xl font-bold mb-1">{value}</div>
      <div className="flex items-center gap-1 text-xs">
        <span className={changeType === "up" ? "text-success" : "text-danger"}>
          {changeType === "up" ? "↑" : "↓"} {change}
        </span>
        <span className="text-muted">vs last month</span>
      </div>
    </div>
  );
}

/* ─── Chart Tooltip ─── */
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload) return null;
  return (
    <div className="bg-surface border border-border rounded-lg p-3 shadow-xl">
      <p className="text-xs text-muted mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: entry.color }}>
          {entry.name}: {typeof entry.value === "number" && entry.name.toLowerCase().includes("revenue")
            ? `$${entry.value.toLocaleString()}`
            : entry.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

/* ─── Page ─── */
export default function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [timeRange, setTimeRange] = useState("30d");

  return (
    <div className="min-h-screen">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main
        className={`transition-all duration-300 ${
          sidebarCollapsed ? "ml-16" : "ml-60"
        }`}
      >
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6 sticky top-0 bg-background/80 backdrop-blur-md z-30">
          <div>
            <h1 className="text-lg font-semibold">Dashboard</h1>
            <p className="text-xs text-muted">Welcome back, Jinwoo</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex bg-surface rounded-lg border border-border text-xs">
              {["7d", "30d", "90d"].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    timeRange === range
                      ? "bg-primary text-white"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
            <button className="relative p-2 rounded-lg hover:bg-surface transition-colors text-muted">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
            </button>
          </div>
        </header>

        <div className="p-6 space-y-6">
          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Monthly Revenue"
              value="$64,000"
              change="12.5%"
              changeType="up"
              icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
            <StatCard
              title="Active Users"
              value="2,800"
              change="8.2%"
              changeType="up"
              icon="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
            <StatCard
              title="Conversion Rate"
              value="3.24%"
              change="0.8%"
              changeType="up"
              icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
            />
            <StatCard
              title="Churn Rate"
              value="1.2%"
              change="0.3%"
              changeType="down"
              icon="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6"
            />
          </div>

          {/* Charts Row */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Revenue Chart */}
            <div className="lg:col-span-2 bg-surface rounded-xl border border-border p-5">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-semibold">Revenue & Users</h2>
                  <p className="text-xs text-muted mt-1">Monthly growth trend</p>
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                    <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" fill="url(#colorRevenue)" strokeWidth={2} />
                    <Area type="monotone" dataKey="users" name="Users" stroke="#06b6d4" fill="url(#colorUsers)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Plan Distribution */}
            <div className="bg-surface rounded-xl border border-border p-5">
              <h2 className="font-semibold mb-1">Plan Distribution</h2>
              <p className="text-xs text-muted mb-4">Active subscriptions</p>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={planDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {planDistribution.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#1e293b",
                        border: "1px solid #334155",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {planDistribution.map((plan) => (
                  <div key={plan.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: plan.color }} />
                      <span className="text-muted">{plan.name}</span>
                    </div>
                    <span className="font-medium">{plan.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Second Charts Row */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Daily Signups */}
            <div className="bg-surface rounded-xl border border-border p-5">
              <h2 className="font-semibold mb-1">Daily Signups vs Churns</h2>
              <p className="text-xs text-muted mb-4">This week</p>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailySignups} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="day" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="signups" name="Signups" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="churns" name="Churns" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* MRR Trend */}
            <div className="bg-surface rounded-xl border border-border p-5">
              <h2 className="font-semibold mb-1">MRR Trend</h2>
              <p className="text-xs text-muted mb-4">Monthly Recurring Revenue</p>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#22c55e" strokeWidth={2} dot={{ fill: "#22c55e", r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Customers Table */}
          <div className="bg-surface rounded-xl border border-border">
            <div className="p-5 border-b border-border flex items-center justify-between">
              <div>
                <h2 className="font-semibold">Recent Customers</h2>
                <p className="text-xs text-muted mt-1">Latest subscription activity</p>
              </div>
              <button className="px-3 py-1.5 text-xs bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors">
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-xs text-muted border-b border-border">
                    <th className="text-left font-medium px-5 py-3">Customer</th>
                    <th className="text-left font-medium px-5 py-3">Plan</th>
                    <th className="text-left font-medium px-5 py-3">MRR</th>
                    <th className="text-left font-medium px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCustomers.map((customer, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-surface-hover/50 transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-xs font-bold">
                            {customer.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                          </div>
                          <div>
                            <div className="text-sm font-medium">{customer.name}</div>
                            <div className="text-xs text-muted">{customer.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          customer.plan === "Enterprise"
                            ? "bg-success/10 text-success"
                            : customer.plan === "Pro"
                            ? "bg-primary/10 text-primary"
                            : "bg-accent/10 text-accent"
                        }`}>
                          {customer.plan}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-sm font-medium">${customer.mrr}/mo</td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 text-xs ${
                          customer.status === "active"
                            ? "text-success"
                            : customer.status === "trial"
                            ? "text-warning"
                            : "text-danger"
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            customer.status === "active"
                              ? "bg-success"
                              : customer.status === "trial"
                              ? "bg-warning"
                              : "bg-danger"
                          }`} />
                          {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
