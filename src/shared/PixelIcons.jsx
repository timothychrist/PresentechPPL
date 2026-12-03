const Icon = ({ size = 24, d }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const RunIcon = (p) => (
  <Icon {...p} d="M10 0h3v3h-3zM6 3h5v2h1v2h3v2h-4V8h-1v2h2v2h1v4h-2v-3h-2v-2H8v2H6v2H1v-2h4v-2h1V9h1V5H5v3H3V5h1V4h2z" />
);
export const GridIcon = (p) => (
  <Icon {...p} d="M1 1h6v6H1zm2 2v2h2V3zM9 1h6v6H9zm2 2v2h2V3zM1 9h6v6H1zm2 2v2h2v-2zM9 9h6v6H9zm2 2v2h2v-2z" />
);
export const BarsIcon = (p) => (
  <Icon {...p} d="M0 7h4v8H0zm1 1v6h2V8zM6 1h4v14H6zm1 1v12h2V2zM12 9h4v6h-4zm1 1v4h2v-4z" />
);
