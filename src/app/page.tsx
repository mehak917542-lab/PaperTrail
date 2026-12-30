
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search, Plus, FileText, Clock3, CheckCircle2, AlertCircle,
  RefreshCw, ChevronDown, X, Menu
} from "lucide-react";

type Order = {
  id: string;
  reference: string;
  customerName: string;
  email: string;
  service: string;
  receivedOn: string;
  stage: string;
  stageSince: string;
  dueDate: string | null;
};

const stages = [
  "RECEIVED",
  "DOCS_PENDING",
  "SUBMITTED",
  "ISSUED",
  "DELIVERED",
  "ON_HOLD"
];

const stageLabel: Record<string, string> = {
  RECEIVED: "Received",
  DOCS_PENDING: "Docs pending",
  SUBMITTED: "Submitted",
  ISSUED: "Issued",
  DELIVERED: "Delivered",
  ON_HOLD: "On hold"
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

export default function Home() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    email: "",
    service: "POLICE_CERT",
    dueDate: ""
  });

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/orders", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error("Could not load orders. Check your database setup.");
      }

      const data = await response.json();
      setOrders(data.orders || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const visibleOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch = [
        order.reference,
        order.customerName,
        order.email,
        order.service
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesSearch && (filter === "ALL" || order.stage === filter);
    });
  }, [orders, search, filter]);

  const counts = {
    total: orders.length,
    active: orders.filter(
      (o) => !["DELIVERED", "ISSUED"].includes(o.stage)
    ).length,
    hold: orders.filter((o) => o.stage === "ON_HOLD").length,
    delivered: orders.filter((o) => o.stage === "DELIVERED").length
  };

  async function createOrder(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create order.");
      }

      setShowForm(false);

      setForm({
        customerName: "",
        email: "",
        service: "POLICE_CERT",
        dueDate: ""
      });

      await loadOrders();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Unable to create order.");
    } finally {
      setSaving(false);
    }
  }

  async function updateStage(id: string, stage: string) {
    const response = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ stage })
    });

    if (!response.ok) {
      const data = await response.json();
      alert(data.error || "Could not update stage.");
      return;
    }

    await loadOrders();
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <FileText size={20} />
          </div>
          <span>papertrail</span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <button className="nav-item active">
          <FileText size={18} />
          Orders
          <span>{orders.length}</span>
        </button>

        <Link href="/history" className="nav-item">
          <CheckCircle2 size={18} />
          Order history
        </Link>

        <div className="sidebar-bottom">
          <div className="avatar">PT</div>
          <div>
            <b>PaperTrail Admin</b>
            <small>Operations workspace</small>
          </div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="mobile-brand">
            <Menu size={20} />
            PaperTrail
          </div>

          <div className="breadcrumb">
            Workspace <span>/</span> <b>Orders</b>
          </div>

          <div className="top-actions">
            <span className="status-dot" />
            System operational
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">OPERATIONS OVERVIEW</div>
              <h1>Orders</h1>
              <p>Track and manage document service requests.</p>
            </div>

            <button
              className="primary-btn"
              onClick={() => setShowForm(true)}
            >
              <Plus size={17} />
              New order
            </button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total orders</span>
                <FileText size={18} />
              </div>
              <strong>{counts.total}</strong>
              <small>All recorded requests</small>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>In progress</span>
                <Clock3 size={18} />
              </div>
              <strong>{counts.active}</strong>
              <small>Currently being processed</small>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>On hold</span>
                <AlertCircle size={18} />
              </div>
              <strong>{counts.hold}</strong>
              <small>Need attention</small>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Delivered</span>
                <CheckCircle2 size={18} />
              </div>
              <strong>{counts.delivered}</strong>
              <small>Completed requests</small>
            </div>
          </div>

          <div className="list-heading">
            <div>
              <h2>All orders</h2>
              <p>Review and update your order pipeline.</p>
            </div>

            <button
              className="icon-btn"
              onClick={loadOrders}
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={17} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference, customer or email..."
              />
            </div>

            <div className="filter-wrap">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="ALL">All stages</option>
                {stages.map((s) => (
                  <option key={s} value={s}>
                    {stageLabel[s]}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>
          </div>

          <div className="table-card">
            {loading ? (
              <div className="empty-state">Loading orders...</div>
            ) : error ? (
              <div className="empty-state error">
                {error}
                <button onClick={loadOrders}>Try again</button>
              </div>
            ) : visibleOrders.length === 0 ? (
              <div className="empty-state">No orders found.</div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>REFERENCE</th>
                      <th>CUSTOMER</th>
                      <th>SERVICE</th>
                      <th>RECEIVED</th>
                      <th>STAGE</th>
                      <th>UPDATE STAGE</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleOrders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <Link
                            href={`/orders/${order.id}`}
                            className="reference"
                          >
                            {order.reference}
                          </Link>
                        </td>

                        <td>
                          <div className="customer">
                            {order.customerName}
                          </div>
                          <small className="muted">{order.email}</small>
                        </td>

                        <td>
                          <span className="service">
                            {order.service.replaceAll("_", " ")}
                          </span>
                        </td>

                        <td>{formatDate(order.receivedOn)}</td>

                        <td>
                          <span className={`stage stage-${order.stage.toLowerCase()}`}>
                            <i />
                            {stageLabel[order.stage] || order.stage}
                          </span>
                        </td>

                        <td>
                          <select
                            className="stage-select"
                            value={order.stage}
                            onChange={(e) =>
                              updateStage(order.id, e.target.value)
                            }
                          >
                            {stages.map((s) => (
                              <option key={s} value={s}>
                                {stageLabel[s]}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="table-footer">
              Showing {visibleOrders.length} of {orders.length} orders
            </div>
          </div>
        </div>
      </section>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
            }
          }}
        >
          <form className="modal" onSubmit={createOrder}>
            <div className="modal-head">
              <div>
                <h2>Create new order</h2>
                <p>Add a document service request.</p>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={18} />
              </button>
            </div>

            <label>
              Customer name
              <input
                required
                value={form.customerName}
                onChange={(e) =>
                  setForm({ ...form, customerName: e.target.value })
                }
                placeholder="e.g. Asha Menon"
              />
            </label>

            <label>
              Email address
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                placeholder="name@example.com"
              />
            </label>

            <label>
              Service
              <select
                value={form.service}
                onChange={(e) =>
                  setForm({ ...form, service: e.target.value })
                }
              >
                <option value="POLICE_CERT">Police certificate</option>
                <option value="APOSTILLE">Apostille</option>
                <option value="FINGERPRINT">Fingerprint</option>
              </select>
            </label>

            <label>
              Due date (optional)
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm({ ...form, dueDate: e.target.value })
                }
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button className="primary-btn" disabled={saving}>
                {saving ? "Creating..." : "Create order"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
