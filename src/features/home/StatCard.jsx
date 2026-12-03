export default function StatCard({ title, value, unit, foot, color, icon: Icon }) {
  const tone = title === 'Hadir' ? 'teal' : title === 'Terlambat' ? 'amber' : 'blue';
  return (
    <div className={`stat ${tone}`}>
      <div className="row between">
        <span className="stat-title">{title}</span>
        <Icon size={28} strokeWidth={2.4} color={color} />
      </div>
      <div className="stat-value">{value} <span className="unit">{unit}</span></div>
      <div className="stat-foot" style={{ color }}>{foot}</div>
    </div>
  );
}
