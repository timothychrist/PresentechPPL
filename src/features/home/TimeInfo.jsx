export default function TimeInfo({ label, time, icon: Icon, color }) {
  return (
    <div className="time-info">
      <div className="time-label">{label}</div>
      <div className="row">
        <Icon size={24} strokeWidth={2.6} color={color} />
        <span className="time-value">{time === '--:--' ? '-- : --' : time}</span>
        <span className="time-zone">WIB</span>
      </div>
    </div>
  );
}
