export default function AppCard({ children, className = '', style }) {
  return <div className={`card ${className}`} style={style}>{children}</div>;
}
