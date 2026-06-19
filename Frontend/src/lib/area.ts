export interface LatLngPoint {
  lat: number;
  lng: number;
}

export function polygonToGeoJson(points: LatLngPoint[]) {
  if (points.length < 3) return null;
  const closed = [...points, points[0]];
  return JSON.stringify({
    type: "Polygon",
    coordinates: [closed.map((p) => [p.lng, p.lat])]
  });
}

export function calculatePolygonAreaHectares(points: LatLngPoint[]) {
  if (points.length < 3) return 0;

  const lat0 = points.reduce((sum, p) => sum + p.lat, 0) / points.length;
  const radians = (lat0 * Math.PI) / 180;
  const earthRadiusM = 6_371_000;
  const metersPerDegLat = (Math.PI * earthRadiusM) / 180;
  const metersPerDegLng = ((Math.PI * earthRadiusM) / 180) * Math.cos(radians);

  const projected = points.map((point) => ({
    x: point.lng * metersPerDegLng,
    y: point.lat * metersPerDegLat
  }));

  let shoelace = 0;
  for (let i = 0; i < projected.length; i += 1) {
    const j = (i + 1) % projected.length;
    shoelace += projected[i].x * projected[j].y - projected[j].x * projected[i].y;
  }

  const areaSqMeters = Math.abs(shoelace) / 2;
  return areaSqMeters / 10_000;
}
