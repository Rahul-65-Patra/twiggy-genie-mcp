"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Package, RefreshCw, Loader2, AlertTriangle, CheckCircle2, XCircle, Clock, ShoppingBag, Truck, Search, Copy, ChevronLeft, ChevronRight, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import DashboardShell from "@/components/layout/DashboardShell";
import OrderTimeline from "@/components/commerce/OrderTimeline";
import { useAuth } from "@/context/AuthContext";
import { getOrders } from "@/lib/commerce";
import { money, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";

const ACTIVE = ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY"];
const FILTERS = ["All", "Active", "Delivered", "Cancelled"] as const;
type Filter = typeof FILTERS[number];
const statusOf = (order: Order) => String(order.status).toUpperCase().replace(/^CANCELED$/, "CANCELLED");
const dateOf = (order: Order) => new Date(order.createdAt).getTime();

function StatusBadge({ status }: { status: string }) {
  const delivered = status === "DELIVERED";
  const cancelled = status === "CANCELLED";
  const Icon = delivered ? CheckCircle2 : cancelled ? XCircle : Clock;
  const color = delivered ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : cancelled ? "bg-red-500/10 text-red-600 dark:text-red-400" : "bg-orange-500/10 text-orange-600 dark:text-orange-400";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${color}`}><Icon size={14} />{status.replaceAll("_", " ")}</span>;
}

export default function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState<Date | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(1);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef<Promise<void> | null>(null);
  const generation = useRef(0);
  const cancelLock = useRef(false);

  const refresh = useCallback((manual = false): Promise<void> => {
    if (!token) return Promise.resolve();
    if (inFlight.current) return inFlight.current;
    const version = generation.current;
    setRefreshing(true);
    const task = (async () => {
      try {
        const result = await getOrders(token);
        if (version !== generation.current) return;
        setOrders(result);
        setUpdated(new Date());
        setError("");
        if (manual) toast.success("Orders refreshed");
      } catch (err) {
        if (version !== generation.current) return;
        setError(errorMessage(err));
        if (manual) toast.error(errorMessage(err));
      } finally {
        if (version === generation.current) {
          setLoading(false);
          setRefreshing(false);
          inFlight.current = null;
        }
      }
    })();
    inFlight.current = task;
    return task;
  }, [token]);

  useEffect(() => {
    generation.current += 1;
    inFlight.current = null;
    setOrders([]);
    setUpdated(null);
    setError("");
    setLoading(Boolean(token));
    setRefreshing(false);
    setCancelId(null);
    setPage(1);
    void refresh();
    return () => { generation.current += 1; inFlight.current = null; };
  }, [token, refresh]);

  useEffect(() => {
    if (!autoRefresh || !token) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && !cancelLock.current) void refresh();
    }, 5000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, token, refresh]);

  const stats = useMemo(() => {
    const delivered = orders.filter(o => statusOf(o) === "DELIVERED");
    return { total: orders.length, active: orders.filter(o => ACTIVE.includes(statusOf(o))).length, delivered: delivered.length, cancelled: orders.filter(o => statusOf(o) === "CANCELLED").length, value: delivered.reduce((sum, o) => sum + o.total, 0) };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(o => {
      const status = statusOf(o);
      const matches = filter === "All" || (filter === "Active" ? ACTIVE.includes(status) : status === filter.toUpperCase());
      return matches && (!q || o.orderId.toLowerCase().includes(q) || o.items.some(item => item.name.toLowerCase().includes(q)));
    }).sort((a, b) => sort === "oldest" ? dateOf(a) - dateOf(b) : sort === "highest" ? b.total - a.total : sort === "lowest" ? a.total - b.total : dateOf(b) - dateOf(a));
  }, [orders, filter, search, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);
  useEffect(() => { setPage(p => Math.min(p, pages)); }, [pages]);

  async function cancelOrder() {
    if (!token || !cancelId || cancelLock.current) return;
    cancelLock.current = true;
    setBusy(true);
    const version = generation.current;
    try {
      await inFlight.current;
      const response = await fetch("/api/chat/checkout", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "cancel", orderId: cancelId, confirmed: true }), cache: "no-store"
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || result.success === false) throw new Error(typeof result?.error === "string" ? result.error : result?.error?.message ?? result?.message ?? "Cancellation failed");
      if (version !== generation.current) return;
      toast.success("Order cancelled");
      setCancelId(null);
      await refresh();
    } catch (err) {
      if (version === generation.current) toast.error(errorMessage(err));
    } finally { cancelLock.current = false; setBusy(false); }
  }

  async function copyId(id: string) {
    try { await navigator.clipboard.writeText(id); toast.success("Order ID copied"); }
    catch { toast.error("Unable to copy order ID"); }
  }

  const cards = [
    { label: "Total orders", value: stats.total, icon: ShoppingBag, color: "bg-orange-500/10 text-orange-600" },
    { label: "Active orders", value: stats.active, icon: Truck, color: "bg-blue-500/10 text-blue-600" },
    { label: "Delivered", value: stats.delivered, icon: CheckCircle2, color: "bg-emerald-500/10 text-emerald-600" },
    { label: "Cancelled", value: stats.cancelled, icon: XCircle, color: "bg-red-500/10 text-red-600" },
  ];
  const control = "rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-orange-500/40";

  return <DashboardShell>
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="surface-card relative overflow-hidden p-5 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs font-bold tracking-widest text-primary">YOUR ACTIVITY</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">My orders</h1><p className="mt-2 text-sm text-muted">Every delicious moment, all in one place.</p></div>
          <button type="button" disabled={!token || refreshing || busy} onClick={() => void refresh(true)} className="btn-secondary disabled:cursor-not-allowed disabled:opacity-60" aria-busy={refreshing}><RefreshCw size={18} className={refreshing ? "motion-safe:animate-spin" : ""} />{refreshing ? "Refreshing..." : "Refresh"}</button>
        </div>
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted">
          <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} className="accent-orange-600" /><span className={autoRefresh ? "font-semibold text-emerald-600 dark:text-emerald-400" : ""}>Auto refresh {autoRefresh ? "on · every 5 seconds" : "off"}</span></label>
          <span aria-live="polite">{updated ? `Last updated: ${updated.toLocaleTimeString("en-IN")}` : "Not updated yet"}</span>
        </div>
      </header>
      {error && <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400"><AlertTriangle size={18} /><span className="flex-1">{error}{updated ? " · Showing last loaded orders." : ""}</span><button type="button" disabled={refreshing} onClick={() => void refresh(true)} className="font-bold underline">Retry</button></div>}
      {loading ? <div role="status" className="flex justify-center gap-2 py-16 text-muted"><Loader2 className="animate-spin text-primary" />Loading orders...</div> : !token ? <div className="surface-card p-8 text-center"><p>Please sign in to view your orders.</p><Link href="/login" className="btn-primary mt-4">Sign in</Link></div> : <>
        <section aria-label="Order statistics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, color }) => <div key={label} className="surface-card p-4 transition-shadow hover:shadow-md sm:p-5"><div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold text-muted sm:text-sm">{label}</p><span className={`rounded-xl p-2 ${color}`}><Icon size={20} /></span></div><p className="mt-3 text-3xl font-black tabular-nums">{updated ? String(value).padStart(2, "0") : "—"}</p></div>)}
        </section>
        <section className="surface-card flex items-center justify-between gap-4 p-5"><div><p className="text-sm font-semibold text-muted">Delivered order value</p><p className="mt-1 text-3xl font-black">{updated ? money(stats.value) : "—"}</p><p className="mt-1 text-xs text-muted">Excludes cancelled and active orders · simulated orders</p></div><span className="rounded-2xl bg-orange-500/10 p-4 text-primary"><ReceiptText size={28} /></span></section>
        <section className="surface-card space-y-4 p-4 sm:p-5" aria-label="Order filters">
          <div className="flex flex-col gap-3 sm:flex-row"><label className="relative flex-1"><Search size={18} className="absolute left-3 top-3 text-muted" /><input aria-label="Search orders" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search order ID or food name" className={`${control} w-full pl-10`} /></label><select aria-label="Sort orders" value={sort} onChange={e => { setSort(e.target.value); setPage(1); }} className={control}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="highest">Highest amount</option><option value="lowest">Lowest amount</option></select></div>
          <div className="flex flex-wrap gap-2">{FILTERS.map(f => <button key={f} type="button" aria-pressed={filter === f} onClick={() => { setFilter(f); setPage(1); }} className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${filter === f ? "bg-orange-600 text-white" : "border border-border bg-background text-muted hover:text-foreground"}`}>{f}</button>)}</div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted"><span>{filtered.length} of {orders.length} orders</span><label className="flex items-center gap-2">Per page <select aria-label="Orders per page" value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }} className={control}>{[5,10,20].map(n => <option key={n} value={n}>{n}</option>)}</select></label></div>
        </section>
        {visible.length === 0 ? <section className="surface-card py-14 text-center"><Package size={48} className="mx-auto text-primary" /><h2 className="mt-4 text-xl font-black">{!updated && error ? "Orders unavailable" : orders.length ? "No matching orders" : "No orders yet"}</h2><p className="mt-2 text-sm text-muted">{!updated && error ? "Please retry loading your orders." : orders.length ? "Try a different search or filter." : "Your first delicious meal awaits."}</p>{orders.length ? <button type="button" className="btn-secondary mt-5" onClick={() => { setSearch(""); setFilter("All"); setPage(1); }}>Clear filters</button> : updated ? <Link href="/chat" className="btn-primary mt-5">Ask Genie</Link> : null}</section> : <div className="space-y-5">
          {visible.map(order => {
            const status = statusOf(order);
            return <article key={order.orderId} className="surface-card overflow-hidden p-5 transition-shadow hover:shadow-md sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4"><div className="flex min-w-0 flex-1 items-start gap-3"><span className="shrink-0 rounded-xl bg-orange-500/10 p-3 text-primary"><ShoppingBag size={22} /></span><div className="min-w-0"><div className="flex items-center gap-2"><h2 className="break-all text-sm font-black sm:text-base">#{order.orderId}</h2><button type="button" title="Copy order ID" aria-label="Copy order ID" onClick={() => void copyId(order.orderId)} className="shrink-0 rounded-lg p-1 text-muted hover:text-primary"><Copy size={15} /></button></div><p className="mt-1 text-xs text-muted">{new Date(order.createdAt).toLocaleString("en-IN")}</p></div></div><div className="text-right"><StatusBadge status={status} /><p className="mt-2 text-xl font-black">{money(order.total)}</p></div></div>
              <div className="my-5 space-y-3 border-y border-border py-4"><p className="text-xs font-bold uppercase tracking-wide text-muted">Order items · {order.items.reduce((n, item) => n + item.quantity, 0)}</p>{order.items.map((item, i) => <div key={`${item.dishId}-${i}`} className="flex justify-between gap-4 text-sm"><span className="min-w-0 break-words"><span className="mr-2 rounded-md bg-orange-500/10 px-2 py-1 text-xs font-bold text-primary">{item.quantity}×</span>{item.name}</span><span className="shrink-0 font-semibold">{money(item.quantity * item.unitPrice)}</span></div>)}</div>
              <OrderTimeline status={order.status} />
              {status === "DELIVERED" && <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400"><CheckCircle2 size={18} />Successfully delivered!</div>}
              {["PLACED", "ACCEPTED"].includes(status) && <button type="button" onClick={() => setCancelId(order.orderId)} className="mt-5 rounded-xl border border-red-500/20 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-500/10">Cancel order</button>}
            </article>;
          })}
        </div>}
        {filtered.length > 0 && <nav aria-label="Order pagination" className="surface-card flex flex-wrap items-center justify-between gap-3 p-4"><p className="text-xs text-muted">Showing {start + 1}–{Math.min(start + pageSize, filtered.length)} of {filtered.length} · Page {currentPage} of {pages}</p><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="btn-secondary disabled:opacity-40"><ChevronLeft size={18} /></button><span className="rounded-lg bg-orange-600 px-3 py-2 text-sm font-bold text-white">{currentPage}</span><button type="button" aria-label="Next page" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)} className="btn-secondary disabled:opacity-40"><ChevronRight size={18} /></button></div></nav>}
      </>}
    </div>
    {cancelId && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm"><section role="alertdialog" aria-modal="true" aria-labelledby="cancel-title" aria-describedby="cancel-description" className="surface-card w-full max-w-md p-7"><AlertTriangle size={36} className="text-red-500" /><h2 id="cancel-title" className="mt-4 text-2xl font-black">Cancel this order?</h2><p id="cancel-description" className="mt-3 break-words text-sm leading-6 text-muted">You are about to cancel order #{cancelId}. This action cannot be undone.</p><div className="mt-6 grid grid-cols-2 gap-3"><button type="button" disabled={busy} onClick={() => setCancelId(null)} className="btn-secondary">Keep order</button><button type="button" disabled={busy} onClick={() => void cancelOrder()} className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50">{busy && <Loader2 size={16} className="animate-spin" />}{busy ? "Cancelling..." : "Confirm cancel"}</button></div></section></div>}
  </DashboardShell>;
}
