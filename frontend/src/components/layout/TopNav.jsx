import { NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { Link } from "react-router-dom";
export default function TopNav() {
  const { user, setUser } = useAuth();

  const logout = () => {
    localStorage.clear();
    setUser(null);
    window.location.reload();
  };

  return (
    <header style={styles.header}>
      {/* Left: Company identity */}
      <div style={styles.left}>
        <div style={styles.logo}>🗂️</div>
        <span style={styles.companyName}>Ekatvam Systems</span>
      </div>

      {/* Right: Navigation + user */}
      <div style={styles.right}>
        <nav style={styles.nav}>
  <NavLink to="/" style={styles.navItem}>
    Dashboard
  </NavLink>

  <Link to="/documents" style={styles.navItem}>
    Documents
  </Link>

  <span style={styles.navItem}>Reminders</span>

  {user?.is_staff && (
    <span style={styles.navItem}>Settings</span>
  )}
</nav>


        <div style={styles.user}>
          {user ? (
             <span>
             {user.username}
              {user.is_staff && " (Admin)"}
            </span>
              ) : (
      <span style={{ color: "#9ca3af" }}>Loading user…</span>
              )}

         {user && (
  <button onClick={logout} style={styles.logoutBtn}>
    Logout
  </button>
)}

        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    height: "60px",
    backgroundColor: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 24px",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logo: {
    fontSize: "20px",
  },
  companyName: {
    fontWeight: 600,
    fontSize: "16px",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
  },
  nav: {
    display: "flex",
    gap: "16px",
  },
  navItem: {
    cursor: "pointer",
    fontSize: "14px",
    color: "#374151",
  },
  user: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "14px",
  },
  logoutBtn: {
    border: "none",
    background: "none",
    color: "#2563eb",
    cursor: "pointer",
    fontSize: "14px",
  },
};
