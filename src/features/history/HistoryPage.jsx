
import { CalendarDays, Download, ShieldCheck } from 'lucide-react';

import { C } from '../../core/colors.js';
import { useToast } from '../../core/Toast.jsx';
import AppCard from '../../shared/AppCard.jsx';
import SummaryBox from './SummaryBox.jsx';
import HistoryTable from './HistoryTable.jsx';

const FILTERS = ['Semua', 'Hadir', 'Terlambat', 'Izin/Cuti'];

function toDate(value) {
  if (!value) return null;

  if (typeof value.toDate === 'function') {
    return value.toDate();
  }

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function getDateKey(record) {
  if (record.dateKey) return String(record.dateKey);

  const date = toDate(record.attendanceDate || record.checkInAt);

  if (!date) return '';

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}${values.month}${values.day}`;
}

function getMonthKey() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(new Date());

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}${values.month}`;
}

function getMonthLabel() {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

function formatDate(value) {
  const date = toDate(value);

  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatTime(value) {
  const date = toDate(value);

  if (!date) return '--:--';

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

function isLate(value) {
  const date = toDate(value);

  if (!date) return false;

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const values = {};

  parts.forEach((part) => {
    values[part.type] = Number(part.value);
  });

  return values.hour > 8 ||
    (values.hour === 8 && values.minute > 0);
}

function getStatus(record) {
  const savedStatus = String(record.status || '').toLowerCase();

  if (
    savedStatus.includes('izin') ||
    savedStatus.includes('cuti')
  ) {
    return 'Izin/Cuti';
  }

  if (
    savedStatus.includes('terlambat') ||
    savedStatus.includes('late')
  ) {
    return 'Terlambat';
  }

  if (!record.checkInAt) {
    return savedStatus ? record.status : 'Belum Lengkap';
  }

  return isLate(record.checkInAt) ? 'Terlambat' : 'Hadir';
}

function getColor(status) {
  if (status === 'Terlambat') return C.orange;
  if (status === 'Izin/Cuti') return C.blue;
  if (status === 'Hadir') return C.cyan;

  return C.muted;
}

function getTableDate(record) {
  const key = getDateKey(record);

  if (/^\d{8}$/.test(key)) {
    const year = Number(key.slice(0, 4));
    const month = Number(key.slice(4, 6));
    const day = Number(key.slice(6, 8));

    return new Date(year, month - 1, day);
  }

  return toDate(record.attendanceDate || record.checkInAt);
}

function makeRows(records) {
  return records.map((record) => {
    const date = getTableDate(record);
    const status = getStatus(record);

    const dayParts = date
      ? new Intl.DateTimeFormat('id-ID', {
          timeZone: 'Asia/Jakarta',
          weekday: 'short',
        }).format(date).toUpperCase()
      : '-';

    const number = date
      ? new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Jakarta',
          day: '2-digit',
        }).format(date)
      : '--';

    return {
      id: record.id,
      dateKey: getDateKey(record),
      day: dayParts,
      number,
      date: formatDate(date),
      checkIn: formatTime(record.checkInAt),
      checkOut: formatTime(record.checkOutAt),
      checkInAt: record.checkInAt,
      checkOutAt: record.checkOutAt,
      location:
        record.locationName ||
        record.officeName ||
        record.location?.name ||
        record.location?.address ||
        '',
      geofenceVerified:
        record.geofenceVerified === true ||
        record.locationVerified === true,
      status,
      color: getColor(status),
    };
  });
}

function escapeCsv(value) {
  const text = String(value ?? '');
  return `"${text.replace(/"/g, '""')}"`;
}

export default function HistoryPage({
  filter,
  onFilter,
  attendanceRecords = [],
  loading,
  dataError,
}) {
  const toast = useToast();

  const monthKey = getMonthKey();

  const monthlyRecords = attendanceRecords.filter((record) =>
    getDateKey(record).startsWith(monthKey)
  );

  const monthlyRows = makeRows(monthlyRecords);

  const allRows = makeRows(attendanceRecords);

  const shown = allRows.filter((record) => {
    if (filter === 'Semua') return true;

    return record.status === filter;
  });

  const presentCount = monthlyRows.filter(
    (record) =>
      record.status === 'Hadir' ||
      record.status === 'Terlambat'
  ).length;

  const lateCount = monthlyRows.filter(
    (record) => record.status === 'Terlambat'
  ).length;

  const attendanceRate = monthlyRows.length > 0
    ? Math.round(
        (presentCount / monthlyRows.length) * 100
      )
    : 0;

  const handleExport = () => {
    if (shown.length === 0) {
      toast('Tidak ada data untuk diekspor.');
      return;
    }

    const header = [
      'Tanggal',
      'Check-in',
      'Check-out',
      'Lokasi',
      'Status',
    ];

    const rows = shown.map((record) => [
      record.date,
      record.checkIn,
      record.checkOut,
      record.location || 'Tidak tersedia',
      record.status,
    ]);

    const csv = [
      header,
      ...rows,
    ]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n');

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `riwayat-presensi-${monthKey}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);

    toast('File riwayat presensi berhasil diekspor.');
  };

  return (
    <div className="stack">
      <div className="row between wrap gap12">
        <div className="row gap8">
          <CalendarDays size={18} color={C.navy} />

          <b>Periode Presensi</b>

          <span className="muted">
            {getMonthLabel()}
          </span>
        </div>

        <button
          className="btn btn-outlined"
          style={{ width: 'auto' }}
          onClick={handleExport}
          disabled={loading}
        >
          <Download size={16} />
          Export
        </button>
      </div>

      <div className="grid3">
        <SummaryBox
          title="Total Hadir"
          value={loading ? '—' : String(presentCount)}
          unit="Hari"
          color="#EAF7FA"
        />

        <SummaryBox
          title="Terlambat"
          value={loading ? '—' : String(lateCount)}
          unit="Hari"
          color="#FFF7E5"
        />

        <SummaryBox
          title="Kehadiran"
          value={loading ? '—' : `${attendanceRate}%`}
          unit="Rasio"
          color="#EEF2FF"
        />
      </div>

      <AppCard className="flush">
        <div className="table-toolbar">
          <div
            className="chips"
            role="group"
            aria-label="Filter riwayat"
          >
            {FILTERS.map((value) => (
              <button
                key={value}
                className={`chip ${
                  filter === value ? 'selected' : ''
                }`}
                aria-pressed={filter === value}
                onClick={() => onFilter(value)}
              >
                {value}
              </button>
            ))}
          </div>

          <span className="muted sm">
            {loading ? 'Memuat data...' : `${shown.length} data`}
          </span>
        </div>

        {dataError && (
          <div className="notice" style={{ margin: 16 }}>
            {dataError}
          </div>
        )}

        <HistoryTable
          rows={shown}
          loading={loading}
        />

        <div className="table-foot row gap8 xs muted">
          <ShieldCheck size={14} color={C.navy} />
          Status ditampilkan berdasarkan data presensi yang tersimpan.
        </div>
      </AppCard>
    </div>
  );
}
