import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { Bell, LogOut, Menu } from "lucide-react";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import { useFarm } from "../../hooks/useFarm";
import { useAuth } from "../../hooks/useAuth";
import { getPageTitle } from "../../lib/routes";
import { useQuery } from "@tanstack/react-query";
import { getAnalyticsOverview } from "../../api/analytics";

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { pathname } = useLocation();
  const { farms, selectedFarmId, setSelectedFarmId } = useFarm();
  const { user, logout } = useAuth();
  const title = getPageTitle(pathname);

  const overviewQuery = useQuery({
    queryKey: ["analytics-overview", selectedFarmId, "topbar"],
    queryFn: () => getAnalyticsOverview(selectedFarmId!),
    enabled: !!selectedFarmId
  });

  const unread = overviewQuery.data?.unreadNotificationCount ?? 0;
  const initials = (user?.fullName ?? user?.email ?? "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Button variant="ghost" onClick={onOpenMenu} className="mobile-menu-btn" style={{ padding: "0.45rem" }} title="Menu">
          <Menu size={20} />
        </Button>
        <h1 className="topbar__title">{title}</h1>
      </div>

      <div className="topbar__actions">
        <div className="topbar__farm-select">
          <Select
            value={selectedFarmId ?? ""}
            onChange={(event) => {
              if (event.target.value) setSelectedFarmId(event.target.value);
            }}
            aria-label="Select farm"
          >
            {farms.length === 0 ? <option value="">No farms</option> : null}
            {farms.map((farm) => (
              <option key={farm.id} value={farm.id}>
                {farm.name}
              </option>
            ))}
          </Select>
        </div>

        <Link to="/alerts" className="topbar__icon-btn" title="Alerts">
          <Bell size={18} />
          {unread > 0 ? <span className="topbar__badge" /> : null}
        </Link>

        <div className="topbar__avatar" title={user?.fullName ?? user?.email}>
          {initials}
        </div>

        <Button variant="ghost" onClick={logout} title="Logout" style={{ padding: "0.45rem" }}>
          <LogOut size={18} />
        </Button>
      </div>

      <style>{`
        .mobile-menu-btn { display: none; }
        @media (max-width: 1080px) {
          .mobile-menu-btn { display: grid; }
        }
      `}</style>
    </header>
  );
}
