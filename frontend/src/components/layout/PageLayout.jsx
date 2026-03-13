import { Outlet } from "react-router-dom";
import TopNav from "./TopNav";

export default function PageLayout() {
  return (
    <div>
      <TopNav />
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  main: {
    padding: "24px",
    backgroundColor: "#f9fafb",
    minHeight: "calc(100vh - 60px)",
  },
};
