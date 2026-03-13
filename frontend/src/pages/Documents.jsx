import { useEffect, useState } from "react";
import api from "../api/client";
import UploadDocument from "./UploadDocument";

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const loadDocuments = () => {
    api.get("documents/")
      .then(res => setDocuments(res.data))
      .catch(() => alert("Failed to load documents"));
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filtered = documents.filter((d) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (d.title || "").toString().toLowerCase().includes(q) ||
      (d.category || "").toString().toLowerCase().includes(q) ||
      (d.document_type || "").toString().toLowerCase().includes(q) ||
      (d.reference_id || "").toString().toLowerCase().includes(q) ||
      (d.uploaded_by || "").toString().toLowerCase().includes(q)
    );
  });

  const displayed = [...filtered].sort((a, b) => {
    if (!sortField) return 0;
    const av = (a[sortField] || "").toString();
    const bv = (b[sortField] || "").toString();
    if (sortField === "expiry_date") {
      // compare ISO dates
      const da = av ? new Date(av) : null;
      const db = bv ? new Date(bv) : null;
      if (!da && !db) return 0;
      if (!da) return sortDir === "asc" ? -1 : 1;
      if (!db) return sortDir === "asc" ? 1 : -1;
      return sortDir === "asc" ? da - db : db - da;
    }
    if (av < bv) return sortDir === "asc" ? -1 : 1;
    if (av > bv) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <div className="documents-page">
      {/* Embedded CSS */}
      <style>{`
        .documents-page {
          padding: 24px;
        }

        .documents-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .documents-title {
          font-size: 22px;
          font-weight: 600;
          color: #111827;
        }

        .btn {
          border-radius: 8px;
          padding: 10px 16px;
          font-size: 14px;
          cursor: pointer;
          border: none;
        }

        .btn-primary {
          background-color: #2563eb;
          color: #ffffff;
        }

        .btn-primary:hover {
          background-color: #1d4ed8;
        }

        .table-wrapper {
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .documents-table {
          width: 100%;
          border-collapse: collapse;
        }

        .documents-table th {
          background-color: #f9fafb;
          text-align: left;
          font-size: 13px;
          font-weight: 600;
          padding: 12px 14px;
          color: #374151;
          border-bottom: 1px solid #e5e7eb;
        }

        .documents-table td {
          padding: 12px 14px;
          font-size: 14px;
          color: #111827;
          border-bottom: 1px solid #e5e7eb;
        }

        .documents-table tr:hover td {
          background-color: #f9fafb;
        }

        .empty-state {
          text-align: center;
          color: #6b7280;
          padding: 24px;
        }

        .file-link {
          color: #2563eb;
          font-weight: 500;
          text-decoration: none;
        }

        .file-link:hover {
          text-decoration: underline;
        }
      `}</style>

      {/* Header */}
      <div className="documents-header">
        <h1 className="documents-title">Documents</h1>

        <button
          className="btn btn-primary"
          onClick={() => setShowUpload(true)}
        >
          + Upload Document
        </button>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <UploadDocument
          onClose={() => setShowUpload(false)}
          onSuccess={loadDocuments}
        />
      )}

      {/* Controls */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center" }}>
        <input
          placeholder="Search title, category, type, reference, uploader"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, padding: 8, borderRadius: 6, border: "1px solid #e5e7eb" }}
        />
        <button className="btn" onClick={() => { setSearch(""); setSortField(null); setSortDir("asc"); }}>
          Clear
        </button>
      </div>

      {/* Documents Table */}
      <div className="table-wrapper">
        <table className="documents-table">
          <thead>
            <tr>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("title")}>
                Title {sortField === "title" ? (sortDir === "asc" ? "▲" : "▼") : ""}
              </th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("category")}>
                Category {sortField === "category" ? (sortDir === "asc" ? "▲" : "▼") : ""}
              </th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("document_type")}>
                Type {sortField === "document_type" ? (sortDir === "asc" ? "▲" : "▼") : ""}
              </th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("reference_id")}>
                Reference {sortField === "reference_id" ? (sortDir === "asc" ? "▲" : "▼") : ""}
              </th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("expiry_date")}>
                Expiry {sortField === "expiry_date" ? (sortDir === "asc" ? "▲" : "▼") : ""}
              </th>
              <th style={{ cursor: "pointer" }} onClick={() => handleSort("uploaded_by")}>
                Uploaded by {sortField === "uploaded_by" ? (sortDir === "asc" ? "▲" : "▼") : ""}
              </th>
              <th>File</th>
            </tr>
          </thead>

          <tbody>
            {displayed.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-state">
                  No documents uploaded yet
                </td>
              </tr>
            ) : (
              displayed.map(doc => (
                <tr key={doc.id}>
                  <td>{doc.title}</td>
                  <td>{doc.category}</td>
                  <td>{doc.document_type}</td>
                  <td>{doc.reference_id}</td>
                  <td>{doc.expiry_date}</td>
                  <td>{doc.uploaded_by}</td>
                  <td>
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="file-link"
                    >
                      View
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
