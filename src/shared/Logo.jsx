
export default function Logo({ size = 50, inverted = false }) {
  const colors = {
    outer: inverted ? '#FFFFFF' : '#173A7E',
    inner: inverted ? '#CFE0FD' : '#2F66D0',
    symbol: inverted ? '#173A7E' : '#FFFFFF',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Logo PresenTech"
      style={{
        display: 'block',
        flexShrink: 0,
      }}
    >
      <path
        fill={colors.outer}
        d="M4 0h16v2h2v2h2v16h-2v2h-2v2H4v-2H2v-2H0V4h2V2h2z"
      />

      <path
        fill={colors.inner}
        d="M4 2h16v2h2v16h-2v2H4v-2H2V4h2z"
      />

      <path
        fill={colors.symbol}
        d="M9 5h6v4h4v6h-4v4H9v-4H5V9h4z"
      />
    </svg>
  );
}
