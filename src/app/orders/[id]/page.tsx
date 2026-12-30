"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, User, Mail, FileText } from "lucide-react";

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
  email: string;
  service: string;
  receivedOn: string;
  stage: string;
  stageSince: string;
  dueDate: string | null;
  history: HistoryItem[];
};

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchOrder() {
      try {
        const response = await fetch(`/api/orders/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Order not found");
        }

        setOrder(data.order);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchOrder();
  }, [id]);

  function formatDate(date: string | null) {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  if (loading) {
    return <main style={{ padding: 40 }}>Loading order details...</main>;
  }

  if (error || !order) {
    return (
      <main style={{ padding: 40 }}>
        <p>{error || "Order not found"}</p>
        <button onClick={() => router.push("/")}>Back to Orders</button>
      </main>
    );
  }

  return (
    <main style={{ padding: 32, maxWidth: 1000, margin: "auto" }}>
      <Link
        href="/"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 24,
          textDecoration: "none",
        }}
      >
        <ArrowLeft size={18} />
        Back to Orders
      </Link>

      <h1>Order Details</h1>
      <h2>{order.reference}</h2>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginTop: 24,
        }}
      >
        <div>
          <User size={18} />
          <h3>Customer</h3>
          <p>{order.customerName}</p>
        </div>

        <div>
          <Mail size={18} />
          <h3>Email</h3>
          <p>{order.email}</p>
        </div>

        <div>
          <FileText size={18} />
          <h3>Service</h3>
          <p>{order.service}</p>
        </div>

        <div>
          <Clock size={18} />
          <h3>Current Stage</h3>
          <p>{order.stage.replaceAll("_", " ")}</p>
        </div>

        <div>
          <h3>Received On</h3>
          <p>{formatDate(order.receivedOn)}</p>
        </div>

        <div>
          <h3>Due Date</h3>
          <p>{formatDate(order.dueDate)}</p>
        </div>
      </section>

      <hr style={{ margin: "32px 0" }} />

      <h2>Order History</h2>

      {order.history?.length ? (
        <div style={{ marginTop: 20 }}>
          {order.history.map((item) => (
            <div
              key={item.id}
              style={{
                padding: 16,
                border: "1px solid #ddd",
                borderRadius: 8,
                marginBottom: 12,
              }}
            >
              <strong>{item.action.replaceAll("_", " ")}</strong>

              {item.fromStage && item.toStage && (
                <p>
                  {item.fromStage.replaceAll("_", " ")} →{" "}
                  {item.toStage.replaceAll("_", " ")}
                </p>
              )}

              <p>By: {item.actor}</p>

              {item.reason && <p>Reason: {item.reason}</p>}

              <small>{formatDate(item.createdAt)}</small>
            </div>
          ))}
        </div>
      ) : (
        <p>No history available for this order.</p>
      )}
    </main>
  );
}