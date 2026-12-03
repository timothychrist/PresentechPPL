export default function Logo({ size = 50, inverted = false }) {
  const a = inverted ? '#fff' : '#173A7E';
  const b = inverted ? '#CFE0FD' : '#2F66D0';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path fill={a} d="M4 0h16v2h2v2h2v16h-2v2h-2v2H4v-2H2v-2H0V4h2V2h2z" />
      <path fill={b} d="M4 2h16v2h2v16h-2v2H4v-2H2V4h2z" />
      <path fill={inverted ? '#173A7E' : '#fff'} d="M9 5h6v4h4v6h-4v4H9v-4H5V9h4z" />
    </svg>
  );
}
