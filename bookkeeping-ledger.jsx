import { useState, useEffect, useMemo, useRef } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from "recharts";

// ─── Icons (inline SVG components) ────────────────────────────────────────────
const Icon = ({ d, size = 20, stroke = "currentColor", fill = "none", strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const icons = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z",
  transactions: ["M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2", "M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"],
  analytics: ["M18 20V10", "M12 20V4", "M6 20v-6"],
  savings: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-4H9l3-3 3 3h-2v4zm0-8h-2V7h2v2z",
  settings: ["M12 15a3 3 0 100-6 3 3 0 000 6z", "M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"],
  plus: ["M12 5v14", "M5 12h14"],
  search: ["M11 17.25a6.25 6.25 0 110-12.5 6.25 6.25 0 010 12.5z", "M16 16l4.5 4.5"],
  edit: ["M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7", "M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"],
  trash: ["M3 6h18", "M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6", "M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2"],
  close: ["M18 6L6 18", "M6 6l12 12"],
  sun: ["M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42", "M12 17a5 5 0 100-10 5 5 0 000 10z"],
  moon: "M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z",
  download: ["M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4", "M7 10l5 5 5-5", "M12 15V3"],
  filter: ["M22 3H2l8 9.46V19l4 2v-8.54L22 3"],
  wallet: ["M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z", "M16 3H8a2 2 0 00-2 2v2h12V5a2 2 0 00-2-2z"],
  target: ["M12 22a10 10 0 100-20 10 10 0 000 20z", "M12 18a6 6 0 100-12 6 6 0 000 12z", "M12 14a2 2 0 100-4 2 2 0 000 4z"],
  warning: ["M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z", "M12 9v4M12 17h.01"],
  calendar: ["M8 2v3M16 2v3M3 8h18", "M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z"],
  menu: ["M3 12h18", "M3 6h18", "M3 18h18"],
  chevronDown: "M6 9l6 6 6-6",
  arrowUp: ["M12 19V5", "M5 12l7-7 7 7"],
  arrowDown: ["M12 5v14", "M5 12l7 7 7-7"],
};

// ─── Currency Formats ──────────────────────────────────────────────────────────
const CURRENCIES = {
  BDT: { symbol: "৳", name: "Bangladeshi Taka", locale: "bn-BD" },
  USD: { symbol: "$", name: "US Dollar", locale: "en-US" },
  EUR: { symbol: "€", name: "Euro", locale: "de-DE" },
  GBP: { symbol: "£", name: "British Pound", locale: "en-GB" },
  JPY: { symbol: "¥", name: "Japanese Yen", locale: "ja-JP" },
};

const formatCurrency = (amount, currency = "BDT") => {
  const c = CURRENCIES[currency];
  return `${c.symbol}${Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// ─── Categories ───────────────────────────────────────────────────────────────
const INCOME_CATS = ["Salary", "Freelance", "Business", "Investment", "Rental", "Gift", "Bonus", "Other Income"];
const EXPENSE_CATS = ["Food & Dining", "Transport", "Housing", "Shopping", "Health", "Entertainment", "Education", "Utilities", "Travel", "Subscriptions", "Personal Care", "Other Expense"];

const CAT_COLORS = {
  "Food & Dining": "#f97316", "Transport": "#3b82f6", "Housing": "#8b5cf6",
  "Shopping": "#ec4899", "Health": "#ef4444", "Entertainment": "#f59e0b",
  "Education": "#06b6d4", "Utilities": "#6366f1", "Travel": "#10b981",
  "Subscriptions": "#84cc16", "Personal Care": "#f43f5e", "Other Expense": "#94a3b8",
  "Salary": "#22c55e", "Freelance": "#16a34a", "Business": "#15803d",
  "Investment": "#4ade80", "Rental": "#86efac", "Gift": "#bbf7d0",
  "Bonus": "#34d399", "Other Income": "#6ee7b7",
};

// ─── Demo Data ─────────────────────────────────────────────────────────────────
const generateDemoData = () => {
  const now = new Date();
  const transactions = [];
  let id = 1;

  const addTx = (daysAgo, type, cat, amount, desc, notes = "") => {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    transactions.push({ id: id++, type, category: cat, amount, description: desc, notes, date: date.toISOString().split("T")[0] });
  };

  // This month
  addTx(0, "income", "Salary", 85000, "Monthly Salary", "Main job payment");
  addTx(1, "expense", "Food & Dining", 1250, "Lunch at restaurant", "Team lunch");
  addTx(2, "expense", "Transport", 650, "Ride share", "");
  addTx(3, "expense", "Shopping", 3200, "Clothing purchase", "Winter collection");
  addTx(4, "income", "Freelance", 12000, "Web design project", "Client: ABC Corp");
  addTx(5, "expense", "Health", 2500, "Doctor visit", "Regular checkup");
  addTx(6, "expense", "Entertainment", 800, "Netflix & Spotify", "Monthly subscriptions");
  addTx(7, "expense", "Utilities", 1800, "Electricity bill", "Monthly electricity");
  addTx(8, "expense", "Food & Dining", 950, "Grocery shopping", "Weekly groceries");
  addTx(9, "income", "Investment", 5500, "Stock dividends", "Q4 dividends");
  addTx(10, "expense", "Transport", 400, "CNG fare", "");
  addTx(11, "expense", "Education", 3000, "Online course", "React advanced course");
  addTx(12, "expense", "Food & Dining", 600, "Coffee shop", "Work from cafe");
  addTx(13, "expense", "Shopping", 1500, "Home decor", "");
  addTx(14, "expense", "Personal Care", 700, "Haircut & grooming", "");

  // Last month
  addTx(32, "income", "Salary", 85000, "Monthly Salary", "Main job payment");
  addTx(33, "expense", "Housing", 15000, "Apartment rent", "Monthly rent");
  addTx(34, "expense", "Food & Dining", 4200, "Restaurant & delivery", "");
  addTx(35, "expense", "Transport", 2100, "Fuel & ride share", "");
  addTx(36, "income", "Freelance", 8000, "Logo design", "");
  addTx(37, "expense", "Shopping", 5600, "Electronics", "New headphones");
  addTx(38, "expense", "Health", 1200, "Medicine", "");
  addTx(39, "expense", "Entertainment", 1500, "Movie & dining out", "");
  addTx(40, "expense", "Utilities", 2200, "Internet & utilities", "");
  addTx(41, "income", "Bonus", 10000, "Performance bonus", "Q3 bonus");
  addTx(42, "expense", "Travel", 12000, "Weekend trip", "Cox's Bazar trip");
  addTx(43, "expense", "Subscriptions", 500, "Cloud storage", "");

  // 2 months ago
  addTx(62, "income", "Salary", 85000, "Monthly Salary", "");
  addTx(63, "expense", "Housing", 15000, "Apartment rent", "");
  addTx(64, "expense", "Food & Dining", 3800, "Groceries & dining", "");
  addTx(65, "expense", "Transport", 1900, "Monthly commute", "");
  addTx(66, "income", "Rental", 8000, "Property rental income", "");
  addTx(67, "expense", "Shopping", 2300, "Books & stationery", "");
  addTx(68, "expense", "Health", 3500, "Dental checkup", "");
  addTx(69, "expense", "Education", 2000, "Professional certification", "");
  addTx(70, "expense", "Utilities", 1700, "Phone bill & internet", "");

  return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
};

const DEMO_SAVINGS_GOALS = [
  { id: 1, name: "Emergency Fund", target: 300000, saved: 125000, color: "#22c55e", icon: "🛡️" },
  { id: 2, name: "Vacation Fund", target: 80000, saved: 45000, color: "#3b82f6", icon: "✈️" },
  { id: 3, name: "New Laptop", target: 120000, saved: 72000, color: "#8b5cf6", icon: "💻" },
  { id: 4, name: "Investment Portfolio", target: 500000, saved: 180000, color: "#f59e0b", icon: "📈" },
];

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useState(true);
  const [activePage, setActivePage] = useState("dashboard");
  const [transactions, setTransactions] = useState(() => {
    try { const s = localStorage.getItem("ledger_txns"); return s ? JSON.parse(s) : generateDemoData(); }
    catch { return generateDemoData(); }
  });
  const [savingsGoals, setSavingsGoals] = useState(() => {
    try { const s = localStorage.getItem("ledger_goals"); return s ? JSON.parse(s) : DEMO_SAVINGS_GOALS; }
    catch { return DEMO_SAVINGS_GOALS; }
  });
  const [currency, setCurrency] = useState(() => localStorage.getItem("ledger_currency") || "BDT");
  const [budgetLimit, setBudgetLimit] = useState(() => Number(localStorage.getItem("ledger_budget")) || 50000);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTx, setEditTx] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCat, setFilterCat] = useState("all");
  const [filterPeriod, setFilterPeriod] = useState("all");

  useEffect(() => { localStorage.setItem("ledger_txns", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem("ledger_goals", JSON.stringify(savingsGoals)); }, [savingsGoals]);
  useEffect(() => { localStorage.setItem("ledger_currency", currency); }, [currency]);
  useEffect(() => { localStorage.setItem("ledger_budget", budgetLimit); }, [budgetLimit]);

  const fmt = (n) => formatCurrency(n, currency);

  // Computed stats
  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const totalIncome = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const monthIncome = thisMonth.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const monthExpense = thisMonth.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    let balance = 0;
    const withBalance = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date)).map(t => {
      balance += t.type === "income" ? t.amount : -t.amount;
      return { ...t, runningBalance: balance };
    }).reverse();
    return { totalIncome, totalExpense, balance, savings: totalIncome - totalExpense, monthIncome, monthExpense, monthSavings: monthIncome - monthExpense, withBalance };
  }, [transactions]);

  const budgetUsed = stats.monthExpense;
  const budgetPct = Math.min((budgetUsed / budgetLimit) * 100, 100);
  const overBudget = budgetUsed > budgetLimit;

  // Filtered transactions
  const filtered = useMemo(() => {
    const now = new Date();
    return stats.withBalance.filter(t => {
      const d = new Date(t.date);
      if (filterPeriod === "today") { const td = new Date(); return d.toDateString() === td.toDateString(); }
      if (filterPeriod === "week") { const w = new Date(now); w.setDate(now.getDate() - 7); return d >= w; }
      if (filterPeriod === "month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if (filterType !== "all" && t.type !== filterType) return false;
      if (filterCat !== "all" && t.category !== filterCat) return false;
      if (searchQ && !t.description.toLowerCase().includes(searchQ.toLowerCase()) && !t.category.toLowerCase().includes(searchQ.toLowerCase())) return false;
      return true;
    }).filter(t => {
      if (filterType !== "all" && t.type !== filterType) return false;
      if (filterCat !== "all" && t.category !== filterCat) return false;
      if (searchQ && !t.description.toLowerCase().includes(searchQ.toLowerCase()) && !t.category.toLowerCase().includes(searchQ.toLowerCase())) return false;
      return true;
    });
  }, [stats.withBalance, filterType, filterCat, filterPeriod, searchQ]);

  // Chart data
  const expensePieData = useMemo(() => {
    const cats = {};
    transactions.filter(t => t.type === "expense").forEach(t => { cats[t.category] = (cats[t.category] || 0) + t.amount; });
    return Object.entries(cats).map(([name, value]) => ({ name, value, color: CAT_COLORS[name] || "#94a3b8" }));
  }, [transactions]);

  const monthlyBarData = useMemo(() => {
    const months = {};
    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleString("default", { month: "short", year: "2-digit" });
      if (!months[key]) months[key] = { month: label, income: 0, expense: 0 };
      if (t.type === "income") months[key].income += t.amount;
      else months[key].expense += t.amount;
    });
    return Object.values(months).slice(-6).map(m => ({ ...m, savings: m.income - m.expense }));
  }, [transactions]);

  const addOrUpdate = (tx) => {
    if (tx.id) {
      setTransactions(prev => prev.map(t => t.id === tx.id ? tx : t));
    } else {
      setTransactions(prev => [{ ...tx, id: Date.now() }, ...prev]);
    }
  };

  const deleteTx = (id) => setTransactions(prev => prev.filter(t => t.id !== id));

  // Export functions
  const exportCSV = () => {
    const rows = [["Date", "Type", "Category", "Description", "Amount", "Notes", "Running Balance"]];
    stats.withBalance.forEach(t => rows.push([t.date, t.type, t.category, t.description, t.amount, t.notes || "", t.runningBalance]));
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ledger.csv"; a.click();
  };

  const th = dark ? {
    bg: "#0a0f1e", sidebar: "#0d1426", card: "#111827", card2: "#1a2235",
    border: "#1e2d45", text: "#f1f5f9", muted: "#64748b", accent: "#3b82f6",
    input: "#0d1426", hover: "#1e2d45", green: "#22c55e", red: "#ef4444",
    surface: "#151f35", glass: "rgba(17,24,39,0.8)"
  } : {
    bg: "#f0f4ff", sidebar: "#ffffff", card: "#ffffff", card2: "#f8faff",
    border: "#e2e8f0", text: "#0f172a", muted: "#64748b", accent: "#3b82f6",
    input: "#f8faff", hover: "#f1f5f9", green: "#16a34a", red: "#dc2626",
    surface: "#ffffff", glass: "rgba(255,255,255,0.9)"
  };

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Outfit', sans-serif; background: ${th.bg}; color: ${th.text}; transition: all 0.3s; }
    ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${th.border}; border-radius: 4px; }
    .mono { font-family: 'DM Mono', monospace; }
    @keyframes fadeIn { from { opacity:0; transform: translateY(12px); } to { opacity:1; transform: translateY(0); } }
    @keyframes slideIn { from { opacity:0; transform: translateX(-20px); } to { opacity:1; transform: translateX(0); } }
    @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes scaleIn { from { opacity:0; transform: scale(0.9); } to { opacity:1; transform: scale(1); } }
    .fade-in { animation: fadeIn 0.4s ease forwards; }
    .slide-in { animation: slideIn 0.3s ease forwards; }
    .scale-in { animation: scaleIn 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards; }
    input, select, textarea { outline: none; font-family: 'Outfit', sans-serif; }
    button { cursor: pointer; font-family: 'Outfit', sans-serif; }
  `;

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: icons.dashboard },
    { id: "transactions", label: "Transactions", icon: icons.transactions },
    { id: "analytics", label: "Analytics", icon: icons.analytics },
    { id: "savings", label: "Savings Goals", icon: icons.savings },
    { id: "settings", label: "Settings", icon: icons.settings },
  ];

  return (
    <>
      <style>{css}</style>
      <div style={{ display: "flex", minHeight: "100vh", background: th.bg, position: "relative" }}>

        {/* Sidebar Overlay Mobile */}
        {sidebarOpen && (
          <div onClick={() => setSidebarOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 40, backdropFilter: "blur(4px)" }} />
        )}

        {/* Sidebar */}
        <aside style={{
          width: 260, background: th.sidebar, borderRight: `1px solid ${th.border}`,
          display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, height: "100vh",
          zIndex: 50, transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
          transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
          "@media(min-width:768px)": { transform: "translateX(0)" }
        }} className="slide-in">
          {/* Logo */}
          <div style={{ padding: "24px 20px", borderBottom: `1px solid ${th.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#3b82f6,#6366f1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon d={icons.wallet} size={20} stroke="white" />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.5px" }}>LedgerPro</div>
                <div style={{ fontSize: 11, color: th.muted, fontWeight: 500 }}>Personal Finance</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: th.muted, letterSpacing: 1.5, padding: "0 8px 8px", textTransform: "uppercase" }}>Navigation</div>
            {navItems.map(item => {
              const active = activePage === item.id;
              return (
                <button key={item.id} onClick={() => { setActivePage(item.id); setSidebarOpen(false); }}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", borderRadius: 10, border: "none", marginBottom: 4, cursor: "pointer", transition: "all 0.2s", fontWeight: active ? 600 : 500, fontSize: 14, textAlign: "left", background: active ? `linear-gradient(135deg,rgba(59,130,246,0.15),rgba(99,102,241,0.1))` : "transparent", color: active ? th.accent : th.text, borderLeft: active ? `3px solid ${th.accent}` : "3px solid transparent" }}>
                  <Icon d={item.icon} size={18} stroke={active ? th.accent : th.muted} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Budget Warning in Sidebar */}
          {overBudget && (
            <div style={{ margin: "0 12px 12px", padding: "12px", background: "rgba(239,68,68,0.1)", borderRadius: 10, border: "1px solid rgba(239,68,68,0.3)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: th.red, fontSize: 12, fontWeight: 600 }}>
                <Icon d={icons.warning} size={14} stroke={th.red} />
                Budget Exceeded!
              </div>
              <div style={{ color: th.muted, fontSize: 11, marginTop: 4 }}>
                {fmt(budgetUsed)} / {fmt(budgetLimit)}
              </div>
            </div>
          )}

          {/* Dark Mode Toggle */}
          <div style={{ padding: "16px 12px", borderTop: `1px solid ${th.border}` }}>
            <button onClick={() => setDark(!dark)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: 10, border: `1px solid ${th.border}`, background: th.card, color: th.text, fontSize: 13, fontWeight: 500 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon d={dark ? icons.sun : icons.moon} size={16} stroke={dark ? "#f59e0b" : th.muted} />
                {dark ? "Light Mode" : "Dark Mode"}
              </span>
              <div style={{ width: 36, height: 20, borderRadius: 10, background: dark ? th.accent : th.border, position: "relative", transition: "all 0.3s" }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: "white", position: "absolute", top: 2, left: dark ? 18 : 2, transition: "all 0.3s" }} />
              </div>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div style={{ marginLeft: 0, flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

          {/* Top Bar */}
          <header style={{ background: th.glass, backdropFilter: "blur(12px)", borderBottom: `1px solid ${th.border}`, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 30 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <button onClick={() => setSidebarOpen(true)} style={{ background: "none", border: "none", color: th.text, display: "flex", padding: 4 }}>
                <Icon d={icons.menu} size={22} />
              </button>
              <div>
                <h1 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.5px" }}>
                  {navItems.find(n => n.id === activePage)?.label}
                </h1>
                <p style={{ fontSize: 12, color: th.muted }}>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <select value={currency} onChange={e => setCurrency(e.target.value)} style={{ background: th.card, border: `1px solid ${th.border}`, borderRadius: 8, padding: "6px 10px", color: th.text, fontSize: 13, fontWeight: 600 }}>
                {Object.keys(CURRENCIES).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={exportCSV} style={{ display: "flex", alignItems: "center", gap: 6, background: th.card, border: `1px solid ${th.border}`, borderRadius: 8, padding: "7px 14px", color: th.text, fontSize: 13, fontWeight: 500 }}>
                <Icon d={icons.download} size={15} />
                Export
              </button>
            </div>
          </header>

          {/* Page Content */}
          <main style={{ flex: 1, padding: "24px", maxWidth: 1400, width: "100%" }}>
            {activePage === "dashboard" && <Dashboard stats={stats} fmt={fmt} th={th} transactions={transactions} expensePieData={expensePieData} monthlyBarData={monthlyBarData} budgetLimit={budgetLimit} budgetPct={budgetPct} overBudget={overBudget} />}
            {activePage === "transactions" && <Transactions filtered={filtered} fmt={fmt} th={th} searchQ={searchQ} setSearchQ={setSearchQ} filterType={filterType} setFilterType={setFilterType} filterCat={filterCat} setFilterCat={setFilterCat} filterPeriod={filterPeriod} setFilterPeriod={setFilterPeriod} setEditTx={setEditTx} setShowAddModal={setShowAddModal} deleteTx={deleteTx} />}
            {activePage === "analytics" && <Analytics transactions={transactions} fmt={fmt} th={th} expensePieData={expensePieData} monthlyBarData={monthlyBarData} stats={stats} />}
            {activePage === "savings" && <SavingsPage goals={savingsGoals} setGoals={setSavingsGoals} fmt={fmt} th={th} currency={currency} />}
            {activePage === "settings" && <Settings dark={dark} setDark={setDark} currency={currency} setCurrency={setCurrency} budgetLimit={budgetLimit} setBudgetLimit={setBudgetLimit} th={th} fmt={fmt} setTransactions={setTransactions} setSavingsGoals={setSavingsGoals} />}
          </main>
        </div>

        {/* FAB */}
        <button onClick={() => { setEditTx(null); setShowAddModal(true); }}
          style={{ position: "fixed", bottom: 28, right: 28, width: 56, height: 56, borderRadius: 28, background: "linear-gradient(135deg,#3b82f6,#6366f1)", border: "none", color: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(59,130,246,0.5)", zIndex: 100, transition: "transform 0.2s, box-shadow 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(59,130,246,0.6)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(59,130,246,0.5)"; }}>
          <Icon d={icons.plus} size={24} strokeWidth={2.5} />
        </button>

        {/* Add/Edit Modal */}
        {(showAddModal || editTx) && (
          <TxModal tx={editTx} th={th} onClose={() => { setShowAddModal(false); setEditTx(null); }} onSave={(tx) => { addOrUpdate(tx); setShowAddModal(false); setEditTx(null); }} />
        )}
      </div>
    </>
  );
}

// ─── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ stats, fmt, th, transactions, expensePieData, monthlyBarData, budgetLimit, budgetPct, overBudget }) {
  const recentTx = transactions.slice(0, 5);

  const StatCard = ({ label, value, sub, color, icon, gradient }) => (
    <div className="fade-in" style={{ background: gradient || th.card, borderRadius: 16, padding: "20px 24px", border: `1px solid ${th.border}`, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -20, right: -20, width: 80, height: 80, borderRadius: "50%", background: `${color}15` }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: th.muted, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>{label}</div>
          <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-1px", color: color || th.text }} className="mono">{value}</div>
          {sub && <div style={{ fontSize: 12, color: th.muted, marginTop: 6 }}>{sub}</div>}
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon d={icon} size={20} stroke={color} />
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 }}>
        <StatCard label="Current Balance" value={fmt(stats.balance)} sub="All time" color={th.accent} icon={icons.wallet} />
        <StatCard label="Total Income" value={fmt(stats.totalIncome)} sub="All time" color={th.green} icon={icons.arrowUp} />
        <StatCard label="Total Expenses" value={fmt(stats.totalExpense)} sub="All time" color={th.red} icon={icons.arrowDown} />
        <StatCard label="Net Savings" value={fmt(stats.savings)} sub="All time" color="#f59e0b" icon={icons.target} />
      </div>

      {/* This Month Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        {[
          { label: "Month Income", val: stats.monthIncome, color: th.green },
          { label: "Month Expenses", val: stats.monthExpense, color: th.red },
          { label: "Month Savings", val: stats.monthSavings, color: "#6366f1" },
        ].map(({ label, val, color }) => (
          <div key={label} style={{ background: th.card, borderRadius: 12, padding: "16px 20px", border: `1px solid ${th.border}` }}>
            <div style={{ fontSize: 11, color: th.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 700, color, marginTop: 6 }} className="mono">{fmt(val)}</div>
          </div>
        ))}
      </div>

      {/* Budget Tracker */}
      <div style={{ background: th.card, borderRadius: 16, padding: 20, border: `1px solid ${th.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Monthly Budget</div>
            <div style={{ fontSize: 12, color: th.muted }}>Spending limit tracker</div>
          </div>
          <div style={{ fontSize: 13, color: overBudget ? th.red : th.green, fontWeight: 700 }}>
            {fmt(stats.monthExpense)} / {fmt(budgetLimit)}
          </div>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: th.border, overflow: "hidden" }}>
          <div style={{ height: "100%", borderRadius: 4, width: `${budgetPct}%`, background: overBudget ? `linear-gradient(90deg,${th.red},#f97316)` : `linear-gradient(90deg,${th.green},#3b82f6)`, transition: "width 0.6s ease" }} />
        </div>
        {overBudget && (
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, color: th.red, fontSize: 12, fontWeight: 600 }}>
            <Icon d={icons.warning} size={14} stroke={th.red} />
            Budget exceeded by {fmt(stats.monthExpense - budgetLimit)}
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Pie Chart */}
        <div style={{ background: th.card, borderRadius: 16, padding: 20, border: `1px solid ${th.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Expense Breakdown</div>
          <div style={{ fontSize: 12, color: th.muted, marginBottom: 16 }}>By category</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={expensePieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                {expensePieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: th.card2, border: `1px solid ${th.border}`, borderRadius: 8, color: th.text }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
            {expensePieData.slice(0, 6).map(d => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: th.muted }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: d.color }} />
                {d.name.split(" ")[0]}
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div style={{ background: th.card, borderRadius: 16, padding: 20, border: `1px solid ${th.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Income vs Expenses</div>
          <div style={{ fontSize: 12, color: th.muted, marginBottom: 16 }}>Last 6 months</div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyBarData} barSize={12} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke={th.border} vertical={false} />
              <XAxis dataKey="month" tick={{ fill: th.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: th.muted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ background: th.card, border: `1px solid ${th.border}`, borderRadius: 8, color: th.text }} />
              <Bar dataKey="income" fill={th.green} radius={[4, 4, 0, 0]} name="Income" />
              <Bar dataKey="expense" fill={th.red} radius={[4, 4, 0, 0]} name="Expense" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Transactions */}
      <div style={{ background: th.card, borderRadius: 16, padding: 20, border: `1px solid ${th.border}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Recent Transactions</div>
          <span style={{ fontSize: 12, color: th.accent, fontWeight: 600, cursor: "pointer" }}>View All →</span>
        </div>
        {recentTx.map((t, i) => <TxRow key={t.id} tx={t} fmt={fmt} th={th} mini />)}
      </div>
    </div>
  );
}

// ─── Transactions ──────────────────────────────────────────────────────────────
function Transactions({ filtered, fmt, th, searchQ, setSearchQ, filterType, setFilterType, filterCat, setFilterCat, filterPeriod, setFilterPeriod, setEditTx, setShowAddModal, deleteTx }) {
  const [confirmDelete, setConfirmDelete] = useState(null);

  const allCats = [...INCOME_CATS, ...EXPENSE_CATS];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Filters */}
      <div style={{ background: th.card, borderRadius: 16, padding: 20, border: `1px solid ${th.border}`, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        <div style={{ flex: "1 1 200px", position: "relative" }}>
          <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: th.muted }}>
            <Icon d={icons.search} size={16} />
          </div>
          <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search transactions..." style={{ width: "100%", padding: "9px 12px 9px 38px", borderRadius: 10, border: `1px solid ${th.border}`, background: th.input, color: th.text, fontSize: 13 }} />
        </div>
        {[["all", "All"], ["income", "Income"], ["expense", "Expense"]].map(([v, l]) => (
          <button key={v} onClick={() => setFilterType(v)} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${filterType === v ? th.accent : th.border}`, background: filterType === v ? `${th.accent}20` : "transparent", color: filterType === v ? th.accent : th.muted, fontSize: 13, fontWeight: 500 }}>{l}</button>
        ))}
        {[["all", "All Time"], ["today", "Today"], ["week", "This Week"], ["month", "This Month"]].map(([v, l]) => (
          <button key={v} onClick={() => setFilterPeriod(v)} style={{ padding: "8px 14px", borderRadius: 8, border: `1px solid ${filterPeriod === v ? th.accent : th.border}`, background: filterPeriod === v ? `${th.accent}20` : "transparent", color: filterPeriod === v ? th.accent : th.muted, fontSize: 12, fontWeight: 500 }}>{l}</button>
        ))}
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${th.border}`, background: th.input, color: th.text, fontSize: 13 }}>
          <option value="all">All Categories</option>
          {allCats.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Transactions List */}
      <div style={{ background: th.card, borderRadius: 16, border: `1px solid ${th.border}`, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${th.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>All Transactions</div>
          <div style={{ fontSize: 12, color: th.muted }}>{filtered.length} transactions</div>
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: 60, textAlign: "center", color: th.muted }}>
            <Icon d={icons.transactions} size={48} stroke={th.border} />
            <div style={{ marginTop: 16, fontSize: 15, fontWeight: 600 }}>No transactions found</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>Try adjusting your filters</div>
          </div>
        ) : (
          <div>
            {filtered.map((t, i) => (
              <TxRow key={t.id} tx={t} fmt={fmt} th={th}
                onEdit={() => { setEditTx(t); setShowAddModal(true); }}
                onDelete={() => setConfirmDelete(t.id)} />
            ))}
          </div>
        )}
      </div>

      {/* Confirm Delete */}
      {confirmDelete && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(4px)" }}>
          <div className="scale-in" style={{ background: th.card, borderRadius: 16, padding: 28, maxWidth: 360, width: "90%", border: `1px solid ${th.border}` }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Transaction?</div>
            <div style={{ fontSize: 14, color: th.muted, marginBottom: 24 }}>This action cannot be undone.</div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setConfirmDelete(null)} style={{ flex: 1, padding: "10px", borderRadius: 8, border: `1px solid ${th.border}`, background: "transparent", color: th.text, fontWeight: 600 }}>Cancel</button>
              <button onClick={() => { deleteTx(confirmDelete); setConfirmDelete(null); }} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: th.red, color: "white", fontWeight: 600 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Tx Row ───────────────────────────────────────────────────────────────────
function TxRow({ tx, fmt, th, onEdit, onDelete, mini }) {
  const isInc = tx.type === "income";
  const color = CAT_COLORS[tx.category] || th.muted;
  return (
    <div className="fade-in" style={{ display: "flex", alignItems: "center", padding: mini ? "12px 0" : "14px 20px", borderBottom: `1px solid ${th.border}`, gap: 14, transition: "background 0.15s" }}
      onMouseEnter={e => !mini && (e.currentTarget.style.background = th.hover)}
      onMouseLeave={e => !mini && (e.currentTarget.style.background = "transparent")}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: `${color}20`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <div style={{ fontSize: 16 }}>{isInc ? "💰" : "💸"}</div>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tx.description}</div>
        <div style={{ fontSize: 12, color: th.muted, marginTop: 2 }}>
          <span style={{ background: `${color}20`, color, padding: "1px 6px", borderRadius: 4, fontSize: 11, fontWeight: 600 }}>{tx.category}</span>
          <span style={{ marginLeft: 8 }}>{new Date(tx.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
        </div>
      </div>
      {!mini && tx.runningBalance !== undefined && (
        <div style={{ textAlign: "right", display: "none", flexDirection: "column" }}>
          <div style={{ fontSize: 11, color: th.muted }}>Balance</div>
          <div style={{ fontSize: 12, fontWeight: 600 }} className="mono">{fmt(tx.runningBalance)}</div>
        </div>
      )}
      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: isInc ? th.green : th.red }} className="mono">
          {isInc ? "+" : "-"}{fmt(tx.amount)}
        </div>
        {tx.notes && <div style={{ fontSize: 11, color: th.muted, maxWidth: 100, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tx.notes}</div>}
      </div>
      {!mini && (
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button onClick={onEdit} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${th.border}`, background: "transparent", color: th.muted, display: "flex", alignItems: "center", justifyContent: "center" }}
            onMouseEnter={e => e.currentTarget.style.color = th.accent}
            onMouseLeave={e => e.currentTarget.style.color = th.muted}>
            <Icon d={icons.edit} size={14} />
          </button>
          <button onClick={onDelete} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${th.border}`, background: "transparent", color: th.muted, display: "flex", alignItems: "center", justifyContent: "center" }}
            onMouseEnter={e => e.currentTarget.style.color = th.red}
            onMouseLeave={e => e.currentTarget.style.color = th.muted}>
            <Icon d={icons.trash} size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Add/Edit Modal ────────────────────────────────────────────────────────────
function TxModal({ tx, th, onClose, onSave }) {
  const [form, setForm] = useState(tx || { type: "expense", category: "Food & Dining", description: "", amount: "", date: new Date().toISOString().split("T")[0], notes: "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const cats = form.type === "income" ? INCOME_CATS : EXPENSE_CATS;

  const handleSave = () => {
    if (!form.description || !form.amount || !form.date) return;
    onSave({ ...form, amount: Number(form.amount) });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(6px)" }}>
      <div className="scale-in" style={{ background: th.card, borderRadius: 20, padding: 28, maxWidth: 460, width: "92%", border: `1px solid ${th.border}`, maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{tx ? "Edit Transaction" : "Add Transaction"}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: th.muted, display: "flex" }}>
            <Icon d={icons.close} size={20} />
          </button>
        </div>

        {/* Type Toggle */}
        <div style={{ display: "flex", background: th.input, borderRadius: 10, padding: 4, marginBottom: 20 }}>
          {["income", "expense"].map(t => (
            <button key={t} onClick={() => { set("type", t); set("category", t === "income" ? INCOME_CATS[0] : EXPENSE_CATS[0]); }}
              style={{ flex: 1, padding: "9px", borderRadius: 8, border: "none", fontWeight: 600, fontSize: 14, transition: "all 0.2s", background: form.type === t ? (t === "income" ? th.green : th.red) : "transparent", color: form.type === t ? "white" : th.muted, textTransform: "capitalize" }}>
              {t}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <FormField label="Description" th={th}>
            <input value={form.description} onChange={e => set("description", e.target.value)} placeholder="What was this for?" style={inputStyle(th)} />
          </FormField>

          <FormField label="Amount" th={th}>
            <input type="number" value={form.amount} onChange={e => set("amount", e.target.value)} placeholder="0.00" style={inputStyle(th)} />
          </FormField>

          <FormField label="Category" th={th}>
            <select value={form.category} onChange={e => set("category", e.target.value)} style={inputStyle(th)}>
              {cats.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </FormField>

          <FormField label="Date" th={th}>
            <input type="date" value={form.date} onChange={e => set("date", e.target.value)} style={inputStyle(th)} />
          </FormField>

          <FormField label="Notes (optional)" th={th}>
            <textarea value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="Add a note..." rows={2} style={{ ...inputStyle(th), resize: "vertical" }} />
          </FormField>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 10, border: `1px solid ${th.border}`, background: "transparent", color: th.text, fontWeight: 600, fontSize: 14 }}>Cancel</button>
          <button onClick={handleSave} style={{ flex: 1, padding: "12px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", fontWeight: 700, fontSize: 14 }}>
            {tx ? "Update" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}

const inputStyle = (th) => ({ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${th.border}`, background: th.input, color: th.text, fontSize: 14, fontFamily: "Outfit,sans-serif" });

function FormField({ label, children, th }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 600, color: th.muted, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

// ─── Analytics ────────────────────────────────────────────────────────────────
function Analytics({ transactions, fmt, th, expensePieData, monthlyBarData, stats }) {
  const topCategories = [...expensePieData].sort((a, b) => b.value - a.value).slice(0, 8);
  const totalExp = topCategories.reduce((s, c) => s + c.value, 0);

  const dailyData = useMemo(() => {
    const days = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now); d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      days[key] = { date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), income: 0, expense: 0 };
    }
    transactions.forEach(t => { if (days[t.date]) { days[t.date][t.type] += t.amount; } });
    return Object.values(days);
  }, [transactions]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Summary Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        {[
          { label: "Avg Monthly Income", val: fmt(stats.totalIncome / Math.max(monthlyBarData.length, 1)), color: th.green },
          { label: "Avg Monthly Expense", val: fmt(stats.totalExpense / Math.max(monthlyBarData.length, 1)), color: th.red },
          { label: "Savings Rate", val: `${stats.totalIncome > 0 ? ((stats.savings / stats.totalIncome) * 100).toFixed(1) : 0}%`, color: "#6366f1" },
          { label: "Total Transactions", val: transactions.length.toString(), color: th.accent },
        ].map(({ label, val, color }) => (
          <div key={label} style={{ background: th.card, borderRadius: 14, padding: "18px 20px", border: `1px solid ${th.border}` }}>
            <div style={{ fontSize: 11, color: th.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color, marginTop: 8 }} className="mono">{val}</div>
          </div>
        ))}
      </div>

      {/* 30-Day Line Chart */}
      <div style={{ background: th.card, borderRadius: 16, padding: 24, border: `1px solid ${th.border}` }}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>30-Day Cash Flow</div>
        <div style={{ fontSize: 12, color: th.muted, marginBottom: 20 }}>Daily income & expenses</div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke={th.border} vertical={false} />
            <XAxis dataKey="date" tick={{ fill: th.muted, fontSize: 10 }} axisLine={false} tickLine={false} interval={4} />
            <YAxis tick={{ fill: th.muted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: th.card, border: `1px solid ${th.border}`, borderRadius: 8, color: th.text }} />
            <Legend />
            <Line type="monotone" dataKey="income" stroke={th.green} strokeWidth={2.5} dot={false} name="Income" />
            <Line type="monotone" dataKey="expense" stroke={th.red} strokeWidth={2.5} dot={false} name="Expense" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Expense Categories Detail */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div style={{ background: th.card, borderRadius: 16, padding: 24, border: `1px solid ${th.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Top Expense Categories</div>
          {topCategories.map(cat => (
            <div key={cat.name} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: cat.color }} />
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{cat.name}</span>
                </div>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: th.muted }}>{((cat.value / totalExp) * 100).toFixed(1)}%</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: th.red }} className="mono">{fmt(cat.value)}</span>
                </div>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: th.border }}>
                <div style={{ height: "100%", borderRadius: 3, background: cat.color, width: `${(cat.value / totalExp) * 100}%`, transition: "width 0.6s ease" }} />
              </div>
            </div>
          ))}
        </div>

        <div style={{ background: th.card, borderRadius: 16, padding: 24, border: `1px solid ${th.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Monthly Savings Trend</div>
          <div style={{ fontSize: 12, color: th.muted, marginBottom: 16 }}>Income - Expenses per month</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyBarData} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke={th.border} vertical={false} />
              <XAxis dataKey="month" tick={{ fill: th.muted, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: th.muted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmt(v)} contentStyle={{ background: th.card, border: `1px solid ${th.border}`, borderRadius: 8, color: th.text }} />
              <Bar dataKey="savings" radius={[6, 6, 0, 0]} name="Savings">
                {monthlyBarData.map((entry, i) => (
                  <Cell key={i} fill={entry.savings >= 0 ? "#22c55e" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── Savings ──────────────────────────────────────────────────────────────────
function SavingsPage({ goals, setGoals, fmt, th, currency }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: "", target: "", saved: "", color: "#3b82f6", icon: "🎯" });
  const [addAmount, setAddAmount] = useState({});

  const addGoal = () => {
    if (!newGoal.name || !newGoal.target) return;
    setGoals(prev => [...prev, { ...newGoal, id: Date.now(), target: Number(newGoal.target), saved: Number(newGoal.saved || 0) }]);
    setNewGoal({ name: "", target: "", saved: "", color: "#3b82f6", icon: "🎯" });
    setShowAdd(false);
  };

  const addToGoal = (id) => {
    const amt = Number(addAmount[id] || 0);
    if (!amt) return;
    setGoals(prev => prev.map(g => g.id === id ? { ...g, saved: Math.min(g.saved + amt, g.target) } : g));
    setAddAmount(prev => ({ ...prev, [id]: "" }));
  };

  const deleteGoal = (id) => setGoals(prev => prev.filter(g => g.id !== id));

  const totalGoals = goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 16 }}>
        {[
          { label: "Total Goal Amount", val: fmt(totalGoals), color: th.accent },
          { label: "Total Saved", val: fmt(totalSaved), color: th.green },
          { label: "Remaining", val: fmt(totalGoals - totalSaved), color: th.red },
          { label: "Overall Progress", val: `${totalGoals > 0 ? ((totalSaved / totalGoals) * 100).toFixed(1) : 0}%`, color: "#f59e0b" },
        ].map(({ label, val, color }) => (
          <div key={label} style={{ background: th.card, borderRadius: 14, padding: "18px 20px", border: `1px solid ${th.border}` }}>
            <div style={{ fontSize: 11, color: th.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color, marginTop: 8 }} className="mono">{val}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontWeight: 700, fontSize: 17 }}>Savings Goals</div>
        <button onClick={() => setShowAdd(true)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 18px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", fontWeight: 600, fontSize: 14 }}>
          <Icon d={icons.plus} size={16} strokeWidth={2.5} />
          New Goal
        </button>
      </div>

      {/* Goals Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 }}>
        {goals.map(goal => {
          const pct = Math.min((goal.saved / goal.target) * 100, 100);
          const done = pct >= 100;
          return (
            <div key={goal.id} className="fade-in" style={{ background: th.card, borderRadius: 16, padding: 22, border: `1px solid ${th.border}`, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: th.border }}>
                <div style={{ height: "100%", width: `${pct}%`, background: goal.color, transition: "width 0.6s ease" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ fontSize: 28 }}>{goal.icon}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{goal.name}</div>
                    <div style={{ fontSize: 12, color: th.muted }}>{done ? "🎉 Goal achieved!" : `${pct.toFixed(1)}% complete`}</div>
                  </div>
                </div>
                <button onClick={() => deleteGoal(goal.id)} style={{ background: "none", border: "none", color: th.muted, display: "flex" }}
                  onMouseEnter={e => e.currentTarget.style.color = th.red}
                  onMouseLeave={e => e.currentTarget.style.color = th.muted}>
                  <Icon d={icons.trash} size={15} />
                </button>
              </div>

              <div style={{ margin: "16px 0 8px", display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 11, color: th.muted }}>Saved</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: goal.color }} className="mono">{fmt(goal.saved)}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: th.muted }}>Target</div>
                  <div style={{ fontSize: 18, fontWeight: 800 }} className="mono">{fmt(goal.target)}</div>
                </div>
              </div>

              <div style={{ height: 8, borderRadius: 4, background: th.border, marginBottom: 16 }}>
                <div style={{ height: "100%", borderRadius: 4, background: goal.color, width: `${pct}%`, transition: "width 0.6s ease" }} />
              </div>

              {!done && (
                <div style={{ display: "flex", gap: 8 }}>
                  <input type="number" value={addAmount[goal.id] || ""} onChange={e => setAddAmount(prev => ({ ...prev, [goal.id]: e.target.value }))} placeholder="Add amount..." style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: `1px solid ${th.border}`, background: th.input, color: th.text, fontSize: 13 }} />
                  <button onClick={() => addToGoal(goal.id)} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: goal.color, color: "white", fontWeight: 600, fontSize: 13 }}>Add</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(6px)" }}>
          <div className="scale-in" style={{ background: th.card, borderRadius: 20, padding: 28, maxWidth: 400, width: "92%", border: `1px solid ${th.border}` }}>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 20 }}>New Savings Goal</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <input value={newGoal.name} onChange={e => setNewGoal(p => ({ ...p, name: e.target.value }))} placeholder="Goal name (e.g. Vacation)" style={inputStyle(th)} />
              <input type="number" value={newGoal.target} onChange={e => setNewGoal(p => ({ ...p, target: e.target.value }))} placeholder="Target amount" style={inputStyle(th)} />
              <input type="number" value={newGoal.saved} onChange={e => setNewGoal(p => ({ ...p, saved: e.target.value }))} placeholder="Already saved (optional)" style={inputStyle(th)} />
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <span style={{ fontSize: 13, color: th.muted, fontWeight: 600 }}>Color:</span>
                {["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"].map(c => (
                  <button key={c} onClick={() => setNewGoal(p => ({ ...p, color: c }))} style={{ width: 24, height: 24, borderRadius: "50%", background: c, border: newGoal.color === c ? "3px solid white" : "none", outline: newGoal.color === c ? `2px solid ${c}` : "none" }} />
                ))}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["🎯", "✈️", "🏠", "💻", "🚗", "📈", "🎓", "💍", "🛡️", "🎸"].map(icon => (
                  <button key={icon} onClick={() => setNewGoal(p => ({ ...p, icon }))} style={{ fontSize: 20, background: newGoal.icon === icon ? `${th.accent}20` : "transparent", border: `1px solid ${newGoal.icon === icon ? th.accent : th.border}`, borderRadius: 8, padding: "4px 8px" }}>{icon}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
              <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${th.border}`, background: "transparent", color: th.text, fontWeight: 600 }}>Cancel</button>
              <button onClick={addGoal} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", fontWeight: 700 }}>Create Goal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────────────────────
function Settings({ dark, setDark, currency, setCurrency, budgetLimit, setBudgetLimit, th, fmt, setTransactions, setSavingsGoals }) {
  const [newBudget, setNewBudget] = useState(budgetLimit);
  const [resetConfirm, setResetConfirm] = useState(false);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 640 }}>
      {/* Preferences */}
      <div style={{ background: th.card, borderRadius: 16, padding: 24, border: `1px solid ${th.border}` }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 20 }}>Preferences</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Dark Mode</div>
              <div style={{ fontSize: 12, color: th.muted }}>Toggle between dark and light theme</div>
            </div>
            <button onClick={() => setDark(!dark)} style={{ width: 48, height: 26, borderRadius: 13, background: dark ? th.accent : th.border, border: "none", position: "relative", transition: "all 0.3s" }}>
              <div style={{ width: 20, height: 20, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: dark ? 25 : 3, transition: "all 0.3s" }} />
            </button>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Currency</div>
              <div style={{ fontSize: 12, color: th.muted }}>Display currency for all amounts</div>
            </div>
            <select value={currency} onChange={e => setCurrency(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: `1px solid ${th.border}`, background: th.input, color: th.text, fontSize: 14, fontWeight: 600 }}>
              {Object.entries(CURRENCIES).map(([k, v]) => <option key={k} value={k}>{k} — {v.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Budget */}
      <div style={{ background: th.card, borderRadius: 16, padding: 24, border: `1px solid ${th.border}` }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Monthly Budget Limit</div>
        <div style={{ fontSize: 13, color: th.muted, marginBottom: 20 }}>Set a spending target to get warned when you exceed it</div>
        <div style={{ display: "flex", gap: 12 }}>
          <input type="number" value={newBudget} onChange={e => setNewBudget(e.target.value)} style={{ flex: 1, ...inputStyle(th) }} />
          <button onClick={() => setBudgetLimit(Number(newBudget))} style={{ padding: "10px 20px", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#3b82f6,#6366f1)", color: "white", fontWeight: 700 }}>
            Save
          </button>
        </div>
        <div style={{ marginTop: 12, fontSize: 13, color: th.muted }}>Current limit: <span style={{ fontWeight: 700, color: th.text }}>{fmt(budgetLimit)}</span></div>
      </div>

      {/* Data Management */}
      <div style={{ background: th.card, borderRadius: 16, padding: 24, border: `1px solid ${th.border}` }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Data Management</div>
        <div style={{ fontSize: 13, color: th.muted, marginBottom: 20 }}>Manage your local data storage</div>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => { const d = JSON.parse(localStorage.getItem("ledger_txns") || "[]"); const blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "ledger-backup.json"; a.click(); }} style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${th.border}`, background: "transparent", color: th.text, fontWeight: 600, fontSize: 14 }}>
            Export Backup
          </button>
          <button onClick={() => setResetConfirm(true)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: `1px solid ${th.red}`, background: "rgba(239,68,68,0.1)", color: th.red, fontWeight: 600, fontSize: 14 }}>
            Reset All Data
          </button>
        </div>
      </div>

      {/* About */}
      <div style={{ background: th.card, borderRadius: 16, padding: 24, border: `1px solid ${th.border}` }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>About LedgerPro</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[["Version", "1.0.0"], ["Framework", "React + Recharts"], ["Storage", "Browser LocalStorage"], ["Currency Support", "BDT, USD, EUR, GBP, JPY"]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${th.border}` }}>
              <span style={{ fontSize: 14, color: th.muted }}>{k}</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {resetConfirm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, backdropFilter: "blur(6px)" }}>
          <div className="scale-in" style={{ background: th.card, borderRadius: 20, padding: 28, maxWidth: 360, width: "92%", border: `1px solid ${th.border}` }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: th.red }}>⚠️ Reset All Data</div>
            <div style={{ fontSize: 14, color: th.muted, marginBottom: 24 }}>This will permanently delete all transactions and savings goals. This cannot be undone.</div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => setResetConfirm(false)} style={{ flex: 1, padding: "10px", borderRadius: 8, border: `1px solid ${th.border}`, background: "transparent", color: th.text, fontWeight: 600 }}>Cancel</button>
              <button onClick={() => { localStorage.clear(); setTransactions(generateDemoData()); setSavingsGoals(DEMO_SAVINGS_GOALS); setResetConfirm(false); }} style={{ flex: 1, padding: "10px", borderRadius: 8, border: "none", background: th.red, color: "white", fontWeight: 700 }}>Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
