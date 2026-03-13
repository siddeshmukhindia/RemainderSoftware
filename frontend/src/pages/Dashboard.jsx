import { useEffect, useState } from "react";
import api from "../api/client";
import ExpiringTable from "../components/dashboard/ExpiringTable";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    api.get("dashboard/summary/").then(res => setSummary(res.data));
    api.get("documents/expiring/").then(res => setDocuments(res.data));
  }, []);

  if (!summary) return <div>Loading dashboard...</div>;

const filteredDocuments = documents.filter(doc => {
  const daysLeft = Number(doc.days_left); // 👈 FIX

  if (filter === "ALL") return true;

  if (filter === "EXPIRED") {
    return daysLeft < 0;
  }

  if (filter === "15") {
    return daysLeft >= 0 && daysLeft <= 15;
  }

  if (filter === "30") {
    return daysLeft >= 16 && daysLeft <= 30;
  }

  if (filter === "60") {
    return daysLeft >= 31 && daysLeft <= 60;
  }

  return true;
});


  return (
    <div>
      <h1>Dashboard</h1>

      <div style={styles.cards}>
        <Card
          label="All Documents"
          value={summary.total_documents}
          active={filter === "ALL"}
          onClick={() => setFilter("ALL")}
        />
        <Card
          label="Expired"
          value={summary.expired_documents}
          active={filter === "EXPIRED"}
          onClick={() => setFilter("EXPIRED")}
        />
        <Card
          label="Expiring in 15 Days"
          value={summary.expiring_in_15_days}
          active={filter === "15"}
          onClick={() => setFilter("15")}
        />
        <Card
          label="Expiring in 30 Days"
          value={summary.expiring_in_30_days}
          active={filter === "30"}
          onClick={() => setFilter("30")}
        />
        <Card
          label="Expiring in 60 Days"
          value={summary.expiring_in_60_days}
          active={filter === "60"}
          onClick={() => setFilter("60")}
        />
      </div>

      <ExpiringTable documents={filteredDocuments} />
    </div>
  );
}

function Card({ label, value, onClick, active }) {
  return (
    <div
      onClick={onClick}
      style={{
        ...styles.card,
        border: active ? "2px solid #2563eb" : "1px solid #e5e7eb",
        background: active ? "#eff6ff" : "#ffffff",
      }}
    >
      <div style={styles.cardLabel}>{label}</div>
      <div style={styles.cardValue}>{value}</div>
    </div>
  );
}

const styles = {
  cards: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: {
    padding: "16px",
    borderRadius: "10px",
    cursor: "pointer",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
    transition: "all 0.2s",
  },
  cardLabel: {
    fontSize: "13px",
    color: "#6b7280",
  },
  cardValue: {
    fontSize: "24px",
    fontWeight: 700,
    marginTop: "6px",
  },
};
