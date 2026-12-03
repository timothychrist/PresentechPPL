export default function SummaryBox({ title, value, unit }) {
  return (
    <div className={`stat ${title === 'Total Hadir' ? 'teal' : title === 'Terlambat' ? 'amber' : 'blue'}`}>
      <div className="stat-title">{title}</div>
      <div className="stat-value">{value} <span className="unit">{unit}</span></div>
    </div>
  );
}
