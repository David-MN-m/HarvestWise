import { CircleMarker, MapContainer, Polygon, Polyline, TileLayer, useMapEvents } from "react-leaflet";
import { Button } from "../ui/Button";
import { calculatePolygonAreaHectares, LatLngPoint } from "../../lib/area";

function ClickCapture({ onPointAdd }: { onPointAdd: (point: LatLngPoint) => void }) {
  useMapEvents({
    click(event) {
      onPointAdd({ lat: event.latlng.lat, lng: event.latlng.lng });
    }
  });
  return null;
}

export function FarmMapEditor({
  points,
  setPoints
}: {
  points: LatLngPoint[];
  setPoints: (points: LatLngPoint[]) => void;
}) {
  const areaHectares = calculatePolygonAreaHectares(points);

  return (
    <div className="surface" style={{ padding: "1rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0 }}>Plot Boundary Editor</h3>
          <p className="muted" style={{ margin: "0.35rem 0 0" }}>
            Click on the map to add boundary points. Minimum 3 points required.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Button variant="ghost" onClick={() => setPoints(points.slice(0, -1))} disabled={points.length === 0}>
            Undo
          </Button>
          <Button variant="danger" onClick={() => setPoints([])} disabled={points.length === 0}>
            Clear
          </Button>
        </div>
      </div>

      <div style={{ height: 360, marginTop: 12, borderRadius: 12, overflow: "hidden", border: "1px solid rgba(150,214,117,0.25)" }}>
        <MapContainer center={[6.5244, 3.3792]} zoom={13} style={{ width: "100%", height: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickCapture onPointAdd={(point) => setPoints([...points, point])} />
          {points.length > 1 ? <Polyline positions={points} pathOptions={{ color: "#7bcf4d" }} /> : null}
          {points.length > 2 ? <Polygon positions={points} pathOptions={{ color: "#87d757", fillOpacity: 0.25 }} /> : null}
          {points.map((point, index) => (
            <CircleMarker key={`${point.lat}-${point.lng}-${index}`} center={[point.lat, point.lng]} radius={5} pathOptions={{ color: "#d7ffc4", fillColor: "#7fca48", fillOpacity: 0.95 }} />
          ))}
        </MapContainer>
      </div>

      <div style={{ marginTop: 10, display: "flex", gap: 14, flexWrap: "wrap" }}>
        <div className="muted">Points: {points.length}</div>
        <div className="muted">Estimated area: {areaHectares.toFixed(2)} ha</div>
      </div>
    </div>
  );
}
