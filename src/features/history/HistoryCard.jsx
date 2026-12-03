import { Building2, Clock, ShieldCheck } from 'lucide-react';
import { C, t } from '../../core/colors.js';
import AppCard from '../../shared/AppCard.jsx';
import StatusPill from '../../shared/StatusPill.jsx';
import { Divider, Gap } from '../../shared/layout.jsx';

const HistoryTime = ({ label, value, color }) => (
  <div className="grow">
    <div style={t(8, C.muted)}>{label}</div>
    <div className="row" style={{ marginTop: 4, gap: 3 }}>
      <Clock size={11} color={color} />
      <span style={t(9, C.ink, 700)}>{value}</span>
    </div>
  </div>
);

export default function HistoryCard({ day, number, date, checkIn, checkOut, status, color }) {
  return (
    <AppCard>
      <div className="row">
        <div style={{ width: 34, padding: '6px 0', background: '#EEF2FF', borderRadius: 7, textAlign: 'center' }}>
          <div style={t(7, C.navy, 700)}>{day}</div>
          <div style={t(14, C.navy, 800)}>{number}</div>
        </div>
        <span className="grow" style={{ marginLeft: 9, ...t(11, C.ink, 800) }}>{date}</span>
        <StatusPill text={status} color={color} />
      </div>
      <Divider h={18} />
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <HistoryTime label="Check-in" value={checkIn} color={C.green} />
        <HistoryTime label="Check-out" value={checkOut} color={C.navy} />
        <HistoryTime label="Total Durasi" value="9j 11m" color={C.muted} />
      </div>
      <Gap h={9} />
      <div className="row">
        <Building2 size={11} color={C.muted} />
        <span style={{ marginLeft: 5, ...t(8, C.muted) }}>Kantor Utama</span>
        <div className="grow" />
        <ShieldCheck size={10} color={C.cyan} />
        <span style={{ marginLeft: 4, ...t(8, C.cyan, 700) }}>Geofence OK</span>
      </div>
    </AppCard>
  );
}
