
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText, CheckCircle2, ArrowLeft } from "lucide-react";

type HistoryItem = {
  id: string;
  action: string;
  fromStage: string | null;
  toStage: string | null;
  actor: string;
  reason: string | null;
  createdAt: string;
};

type Order = {
  id: string;
  reference: string;
  customerName: string;
  history: HistoryItem[];
};

export default function HistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch("/api/orders", {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Could not load order history.");
        }

        const data = await response.json();
        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  const history = orders
    .flatMap((order) =>
      (order.history || []).map((item) => ({
        ...item,
        reference: order.reference,
        customerName: order.customerName
      }))
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

  function formatDate(value: string) {
    return new Date(value).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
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

        <Link href="/" className="nav-item">
          <FileText size={18} />
          Orders
        </Link>

        <Link href="/history" className="nav-item active">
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
          <div className="breadcrumb">
            Workspace <span>/</span> <b>Order history</b>
          </div>
          <div className="top-actions">
            <span className="status-dot" />
            System operational
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">ACTIVITY RECORDS</div>
              <h1>Order history</h1>
              <p>Track all recorded order activities and updates.</p>
            </div>

            <Link href="/" className="secondary-btn">
              <ArrowLeft size={17} />
              Back to orders
            </Link>
          </div>

          <div className="table-card">
            {loading ? (
              <div className="empty-state">Loading order history...</div>
            ) : error ? (
              <div className="empty-state error">{error}</div>
            ) : history.length === 0 ? (
              <div className="empty-state">
                No order history records found.
              </div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>DATE & TIME</th>
                      <th>REFERENCE</th>
                      <th>CUSTOMER</th>
                      <th>ACTION</th>
                      <th>STAGE CHANGE</th>
                      <th>ACTOR</th>
                      <th>REASON</th>
                    </tr>
                  </thead>

                  <tbody>
                    {history.map((item) => (
                      <tr key={item.id}>
                        <td>{formatDate(item.createdAt)}</td>
                        <td>
                          <b className="reference">{item.reference}</b>
                        </td>
                        <td>{item.customerName}</td>
                        <td>{item.action.replaceAll("_", " ")}</td>
                        <td>
                          {item.fromStage
                            ? `${item.fromStage} → ${item.toStage || "-"}`
                            : item.toStage || "-"}
                        </td>
                        <td>{item.actor}</td>
                        <td>{item.reason || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="table-footer">
              Total history records: {history.length}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
