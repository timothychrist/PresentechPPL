import StatusPill from '../../shared/StatusPill.jsx';

export default function MiniHistoryCard({ date, time, status, color, out }) {
  return (
    <div className="list-row">
      <div className="grow">
        <div className="date">{date}</div>
        <div className="times"><span>Masuk: {time}</span><span>Pulang: {out}</span></div>
      </div>
      <StatusPill text={status} color={color} dot={false} />
    </div>
  );
}
