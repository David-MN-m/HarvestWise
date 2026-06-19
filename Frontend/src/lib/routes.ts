export const ROUTE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/fields": "Fields",
  "/farms": "Farms",
  "/crops": "Crops",
  "/sensors": "Sensors",
  "/insights": "Insights",
  "/diagnose": "Crop Diagnose",
  "/alerts": "Alerts",
  "/reports": "Reports",
  "/settings": "Settings"
};

export function getPageTitle(pathname: string): string {
  const base = pathname.split("/").filter(Boolean)[0];
  const key = base ? `/${base}` : "/dashboard";
  return ROUTE_TITLES[key] ?? "HarvestWise";
}
