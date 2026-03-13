import { useState } from "react";
import { useAuth } from "../../auth/AuthContext";

export default function ExpiringTable({ documents }) {
  const { user } = useAuth();

  const [sortKey, setSortKey] = useState("days_left");
  const [sortOrder, setSortOrder] = useState("asc");

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const sortedDocs = [...documents].sort((a, b) => {
    const valA = a[sortKey];
    const valB = b[sortKey];

    if (valA < valB) return sortOrder === "asc" ? -1 : 1;
    if (valA > valB) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ column }) =>
    sortKey === column ? (sortOrder === "asc" ? " ▲" : " ▼") : "";

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Documents Requiring Attention</h2>

      <table style={styles.table}>
        <thead>
          <tr>
            <th>Actions</th>
            <th onClick={() => handleSort("title")}>
              Document<SortIcon column="title" />
            </th>
            <th onClick={() => handleSort("category")}>
              Category<SortIcon column="category" />
            </th>
            <th onClick={() => handleSort("document_type")}>
              Type<SortIcon column="document_type" />
            </th>
            <th>Reference</th>
            <th onClick={() => handleSort("expiry_date")}>
              Expiry Date<SortIcon column="expiry_date" />
            </th>
            <th onClick={() => handleSort("days_left")}>
              Days Left<SortIcon column="days_left" />
            </th>
          </tr>
        </thead>

        <tbody>
          {sortedDocs.map((doc) => (
            <tr key={doc.id}>
              {/* Actions */}
              <td style={styles.actions}>
                <a
                  href={doc.file_url}
                  target="_blank"
                  rel="noreferrer"
                  style={styles.actionBtn}
                >
                  View
                </a>

                {user?.is_staff && (
                  <button style={styles.editBtn}>Edit</button>
                )}
              </td>

              <td>{doc.title}</td>
              <td>{doc.category}</td>
              <td>{doc.document_type}</td>
              <td>{doc.reference_id}</td>
              <td>{doc.expiry_date}</td>
              <td
                style={
                  doc.days_left <= 15
                    ? styles.danger
                    : styles.warning
                }
              >
                {doc.days_left}
              </td>
            </tr>
          ))}

          {sortedDocs.length === 0 && (
            <tr>
              <td colSpan="7" style={styles.empty}>
                No documents requiring attention 🎉
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  container: {
    marginTop: "24px",
    background: "#ffffff",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  },
  heading: {
    marginBottom: "12px",
    fontSize: "16px",
    fontWeight: 600,
  },
 table: {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "14px",
  border: "1px solid #e5e7eb",
},

  actions: {
    display: "flex",
    gap: "8px",
  },
  actionBtn: {
    color: "#2563eb",
    textDecoration: "none",
    fontSize: "13px",
  },
  editBtn: {
    border: "none",
    background: "none",
    color: "#374151",
    cursor: "pointer",
    fontSize: "13px",
  },
  danger: {
    color: "#dc2626",
    fontWeight: 600,
  },
  warning: {
    color: "#ca8a04",
    fontWeight: 600,
  },
  empty: {
    textAlign: "center",
    padding: "20px",
    color: "#6b7280",
  },
};
