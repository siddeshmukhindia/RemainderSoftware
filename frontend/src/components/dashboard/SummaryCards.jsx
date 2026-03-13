export default function SummaryCards({ data }) {
  const cards = [
    {
      label: "Expired",
      value: data.expired_documents,
      color: "#dc2626", // red
      bg: "#fee2e2",
    },
    {
      label: "Expiring in 15 Days",
      value: data.expiring_in_15_days,
      color: "#ea580c", // orange
      bg: "#ffedd5",
    },
    {
      label: "Expiring in 30 Days",
      value: data.expiring_in_30_days,
      color: "#ca8a04", // amber
      bg: "#fef3c7",
    },
    {
      label: "Expiring in 60 Days",
      value: data.expiring_in_60_days,
      color: "#2563eb", // blue
      bg: "#dbeafe",
    },
  ];

  return (
    <div style={styles.grid}>
      {cards.map((card) => (
        <div
          key={card.label}
          style={{
            ...styles.card,
            backgroundColor: card.bg,
            borderColor: card.color,
          }}
        >
          <div style={{ ...styles.value, color: card.color }}>
            {card.value}
          </div>
          <div style={styles.label}>{card.label}</div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  card: {
    padding: "20px",
    borderRadius: "10px",
    borderLeft: "5px solid",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  value: {
    fontSize: "28px",
    fontWeight: 700,
  },
  label: {
    fontSize: "14px",
    marginTop: "6px",
    color: "#374151",
  },
};
