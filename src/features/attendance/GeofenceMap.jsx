const COLS = [0, 20.2, 40.8, 60.8, 81.3];
const ROWS = [0, 21.2, 42.4, 63.6, 84.8];

// Peta bergaya blok: grid bangunan, area geofence 50m, titik POI.
export default function GeofenceMap({ height = 300 }) {
  return (
    <div className="map" style={{ height }} role="img" aria-label="Peta geofence Kantor Pusat radius 50 meter">
      <svg width="100%" height="100%" aria-hidden="true">
        {ROWS.map((y) => COLS.map((x) => (
          <rect key={`${x}-${y}`} x={`${x}%`} y={`${y}%`} width={x === 0 || x > 80 ? '17%' : '17.3%'} height="15.4%" rx="3" fill="#B9D3FA" />
        )))}
        <circle cx="50%" cy="52%" r="52" fill="#9CC0F8" fillOpacity="0.4" stroke="#4A7FDB" strokeWidth="2" />
        <g fill="#2456C8" stroke="#173A7E" strokeWidth="2">
          <svg x="17.4%" y="29%" overflow="visible"><rect x="-5" y="-5" width="10" height="10" /></svg>
          <svg x="80.7%" y="74%" overflow="visible"><rect x="-5" y="-5" width="10" height="10" /></svg>
        </g>
      </svg>
      <svg className="map-pin" width="40" height="52" viewBox="0 0 40 52" aria-hidden="true">
        <path d="M20 0C9 0 1 8 1 19c0 12 14 24 19 33 5-9 19-21 19-33C39 8 31 0 20 0z" fill="#173A7E" />
        <circle cx="20" cy="18" r="8" fill="#fff" />
      </svg>
      <span className="map-label">Kantor Pusat (50m)</span>
    </div>
  );
}
