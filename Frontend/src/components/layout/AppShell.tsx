import { useState } from "react";
import { Outlet } from "react-router-dom";
import { FarmProvider } from "../../context/FarmContext";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell() {
  const [openSidebar, setOpenSidebar] = useState(false);

  return (
    <FarmProvider>
      <div className="app-shell">
        <div className="desktop-sidebar">
          <Sidebar />
        </div>

        <div className="app-shell__main">
          <Topbar onOpenMenu={() => setOpenSidebar(true)} />
          <div className="app-shell__content">
            <Outlet />
          </div>
        </div>
      </div>

      <div
        className={`mobile-overlay ${openSidebar ? "mobile-overlay--open" : ""}`}
        onClick={() => setOpenSidebar(false)}
        role="presentation"
      >
        <div style={{ width: 260, height: "100%" }} onClick={(e) => e.stopPropagation()}>
          <Sidebar onNavigate={() => setOpenSidebar(false)} />
        </div>
      </div>
    </FarmProvider>
  );
}
