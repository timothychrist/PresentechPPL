
import { Building2, Clock, ShieldCheck } from 'lucide-react';

import { C } from '../../core/colors.js';
import StatusPill from '../../shared/StatusPill.jsx';

const TimeCell = ({ value, color }) => (
  <span className="row gap8">
    <Clock size={14} color={color} />
    {value}
  </span>
);

function toDate(value) {
  if (!value) return null;

  if (typeof value.toDate === 'function') {
    return value.toDate();
  }

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDuration(checkInAt, checkOutAt) {
  const start = toDate(checkInAt);
  const end = toDate(checkOutAt);

  if (!start || !end) return '-';

  const difference = end.getTime() - start.getTime();

  if (difference < 0) return '-';

  const totalMinutes = Math.floor(difference / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}j ${minutes}m`;
}

export default function HistoryTable({
  rows = [],
  loading,
}) {
  return (
    <div className="table-scroll">
      <table className="table">
        <thead>
          <tr>
            <th>Tanggal</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Total Durasi</th>
            <th>Lokasi</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((record) => (
            <tr key={record.id || record.dateKey}>
              <td>
                <div className="row gap12">
                  <div className="day-badge">
                    <span>{record.day}</span>
                    <b>{record.number}</b>
                  </div>

                  <span className="strong">
                    {record.date}
                  </span>
                </div>
              </td>

              <td>
                <TimeCell
                  value={record.checkIn}
                  color={C.green}
                />
              </td>

              <td>
                <TimeCell
                  value={record.checkOut}
                  color={C.navy}
                />
              </td>

              <td>
                <TimeCell
                  value={formatDuration(
                    record.checkInAt,
                    record.checkOutAt
                  )}
                  color={C.muted}
                />
              </td>

              <td>
                <div className="row gap8">
                  <Building2 size={14} color={C.muted} />

                  {record.location || 'Tidak tersedia'}
                </div>

                {record.geofenceVerified && (
                  <div
                    className="row gap8 xs strong"
                    style={{
                      color: C.green,
                      marginTop: 3,
                    }}
                  >
                    <ShieldCheck size={12} />
                    Geofence terverifikasi
                  </div>
                )}
              </td>

              <td>
                <StatusPill
                  text={record.status}
                  color={record.color}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {loading && (
        <div className="empty">
          Memuat riwayat presensi...
        </div>
      )}

      {!loading && rows.length === 0 && (
        <div className="empty">
          Tidak ada catatan presensi untuk filter ini.
        </div>
      )}
    </div>
  );
}
