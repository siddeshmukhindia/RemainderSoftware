import { useState, useEffect } from "react";
import api from "../api/client";

export default function UploadDocument({ onClose, onSuccess }) {
  const [title, setTitle] = useState("");
  const [referenceId, setReferenceId] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [file, setFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [documentTypes, setDocumentTypes] = useState([]);
  const [documentTypeId, setDocumentTypeId] = useState("");
  const [newDocumentType, setNewDocumentType] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    api.get("documents/categories/")
      .then((res) => {
        if (mounted) setCategories(res.data || []);
      })
      .catch(() => {
        // ignore - categories are optional
      });

    return () => (mounted = false);
  }, []);

  useEffect(() => {
    let mounted = true;
    if (!categoryId || categoryId === "__new") {
      setDocumentTypes([]);
      setDocumentTypeId("");
      return () => (mounted = false);
    }

    api.get(`documents/types/?category=${categoryId}`)
      .then((res) => {
        if (mounted) setDocumentTypes(res.data || []);
      })
      .catch(() => {
        if (mounted) setDocumentTypes([]);
      });

    return () => (mounted = false);
  }, [categoryId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file to upload");

    const fd = new FormData();
    fd.append("title", title);
    fd.append("reference_id", referenceId);
    if (issueDate) fd.append("issue_date", issueDate);
    if (expiryDate) fd.append("expiry_date", expiryDate);
    // if user provided a new category name, create it first
    let createdCategoryId = null;
    try {
      if (newCategory && newCategory.trim()) {
        const r = await api.post("documents/categories/", { name: newCategory.trim() });
        createdCategoryId = r.data && r.data.id;
        if (createdCategoryId) fd.append("category_id", createdCategoryId);
      } else if (categoryId) {
        fd.append("category_id", categoryId);
      }

      // handle new document type creation if requested
      if (newDocumentType && newDocumentType.trim()) {
        const catForType = createdCategoryId || categoryId;
        if (!catForType) {
          throw new Error("Please choose or create a category before adding a new document type.");
        }
        const r2 = await api.post("documents/types/", { name: newDocumentType.trim(), category_id: catForType });
        if (r2.data && r2.data.id) fd.append("document_type_id", r2.data.id);
      } else if (documentTypeId) {
        fd.append("document_type_id", documentTypeId);
      }

    } catch (err) {
      console.error("Failed to create category or type", err);
      alert(err.message || "Failed to create category/type");
      setLoading(false);
      return;
    }

    fd.append("file", file);

    setLoading(true);
    try {
      await api.post("documents/", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onSuccess && onSuccess();
      onClose && onClose();
    } catch (err) {
      console.error(err);
      alert("Upload failed. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "white", borderRadius: 8, width: 520, padding: 20 }}>
        <h3 style={{ marginTop: 0 }}>Upload Document</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label>Category</label>
            <div style={{ display: "flex", gap: 8 }}>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={{ flex: 1 }}>
                <option value="">(None)</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
                <option value="__new">+ Add new category...</option>
              </select>
              {categoryId === "__new" && (
                <input placeholder="New category name" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} style={{ flex: 1 }} />
              )}
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label>Document type</label>
            <div style={{ display: "flex", gap: 8 }}>
              <select
                value={documentTypeId}
                onChange={(e) => setDocumentTypeId(e.target.value)}
                style={{ flex: 1 }}
                disabled={categoryId === ""}
              >
                <option value="">(None)</option>
                {documentTypes.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
                <option value="__newType">+ Add new type...</option>
              </select>
              {documentTypeId === "__newType" && (
                <input placeholder="New type name" value={newDocumentType} onChange={(e) => setNewDocumentType(e.target.value)} style={{ flex: 1 }} />
              )}
            </div>
          </div>

          <div style={{ marginBottom: 8 }}>
            <label>Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ width: "100%" }}
              disabled={!(documentTypeId && (documentTypeId !== "__newType" || newDocumentType.trim()))}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <label>Reference ID</label>
            <input value={referenceId} onChange={(e) => setReferenceId(e.target.value)} style={{ width: "100%" }} />
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <div style={{ flex: 1 }}>
              <label>Issue Date</label>
              <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} style={{ width: "100%" }} />
            </div>
            <div style={{ flex: 1 }}>
              <label>Expiry Date</label>
              <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} style={{ width: "100%" }} />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label>File</label>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          </div>

          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" onClick={onClose} disabled={loading} style={{ padding: "8px 12px" }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ padding: "8px 12px", background: "#2563eb", color: "white", border: "none", borderRadius: 6 }}>
              {loading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
