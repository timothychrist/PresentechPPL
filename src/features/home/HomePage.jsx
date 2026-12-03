
import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  Clock,
  LocateFixed,
  LogIn,
  LogOut,
  MapPin,
  Target,
} from 'lucide-react';

import { C } from '../../core/colors.js';
import AppCard from '../../shared/AppCard.jsx';
import StatusPill from '../../shared/StatusPill.jsx';
import GeofenceMap from '../attendance/GeofenceMap.jsx';
import StatCard from './StatCard.jsx';
import MiniHistoryCard from './MiniHistoryCard.jsx';
import TimeInfo from './TimeInfo.jsx';
import Avatar from '../../shared/Avatar.jsx';
import { BarsIcon, GridIcon, RunIcon } from '../../shared/PixelIcons.jsx';

// Mengubah Firestore Timestamp atau nilai tanggal menjadi Date.
function toDate(value) {
  if (!value) return null;

  if (typeof value.toDate === 'function') {
    return value.toDate();
  }

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

// Mengambil tanggal dari data presensi.
function getAttendanceDate(record) {
  const timestampDate = toDate(
    record.attendanceDate || record.checkInAt
  );

  if (timestampDate) return timestampDate;

  if (record.dateKey && /^\d{8}$/.test(record.dateKey)) {
    const year = Number(record.dateKey.slice(0, 4));
    const month = Number(record.dateKey.slice(4, 6));
    const day = Number(record.dateKey.slice(6, 8));

    return new Date(year, month - 1, day);
  }

  return null;
}

// Format tanggal dengan bahasa Indonesia.
function formatDate(value) {
  const date = toDate(value);

  if (!date) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

// Format jam WIB.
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

// Mendapatkan YYYYMM berdasarkan waktu Jakarta.
function getCurrentMonthKey() {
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

function getCurrentMonthName() {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

// Menentukan apakah check-in melewati pukul 08.00 WIB.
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

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(new Date())
  );

  if (hour >= 4 && hour < 11) return 'Selamat Pagi,';
  if (hour >= 11 && hour < 15) return 'Selamat Siang,';
  if (hour >= 15 && hour < 18) return 'Selamat Sore,';

  return 'Selamat Malam,';
}

export default function HomePage({
  onPresensi,
  onViewAll,
  employee,
  attendanceRecords = [],
  todayAttendance,
  checkedIn,
  checkedOut,
  loading,
  dataError,
}) {
  const currentMonthKey = getCurrentMonthKey();

  const monthlyRecords = attendanceRecords.filter((record) => {
    const key = String(record.dateKey || '');
    return key.startsWith(currentMonthKey);
  });

  const presentRecords = monthlyRecords.filter(
    (record) => Boolean(record.checkInAt)
  );

  const lateRecords = presentRecords.filter(
    (record) => isLate(record.checkInAt)
  );

  const latestRecords = attendanceRecords.slice(0, 2);

  const employeeName = employee?.name || 'Karyawan';
  const department = employee?.department || 'Departemen belum diatur';

  const today = todayAttendance || null;

  const checkInTime = formatTime(today?.checkInAt);
  const checkOutTime = formatTime(today?.checkOutAt);

  const attendanceStatus = checkedOut
    ? 'Presensi hari ini selesai'
    : checkedIn
      ? 'Presensi masuk tercatat'
      : 'Belum melakukan presensi';

  return (
    <div className="two-col home">
      <div className="stack">
        <AppCard className="greet">
          <div className="row">
            <Avatar width={106} height={96} />

            <div className="grow">
              <div className="hello">
                <i /> {getGreeting()}
              </div>

              <div className="name">{employeeName}</div>

              <div className="major">{department}</div>
            </div>

            <div className="icon-tile big">
              <GridIcon size={30} />
            </div>
          </div>
        </AppCard>

        <AppCard className="today">
          <div className="row between wrap gap12 today-head">
            <div className="row today-date">
              <CalendarDays
                size={36}
                strokeWidth={2.4}
                color={C.navy}
              />

              <div>
                <div className="date">{formatDate(new Date())}</div>

                <div className="hours">
                  Jam Kerja: <b>08:00 – 17:00 WIB</b>
                </div>
              </div>
            </div>

            <span className="valid">
              {loading
                ? '● Memuat status presensi'
                : `● ${attendanceStatus}`}
            </span>
          </div>

          <div className="time-box">
            <TimeInfo
              label="Waktu Masuk"
              time={checkedIn ? checkInTime : '--:--'}
              icon={LogIn}
              color={C.green}
            />

            <TimeInfo
              label="Waktu Pulang"
              time={checkedOut ? checkOutTime : '--:--'}
              icon={LogOut}
              color={C.navy}
            />
          </div>

          <button
            className="btn btn-filled btn-lg"
            onClick={onPresensi}
          >
            <RunIcon size={26} />

            {checkedOut
              ? 'Presensi Selesai'
              : checkedIn
                ? 'Lihat Presensi Pulang'
                : 'Presensi Masuk'}
          </button>
        </AppCard>

        <div>
          <div className="row between section-title">
            <h3 className="row gap16">
              <BarsIcon size={28} />
              Ringkasan Bulan Ini ({getCurrentMonthName()})
            </h3>
          </div>

          <div className="grid3">
            <StatCard
              title="Hadir"
              value={loading ? '—' : String(presentRecords.length)}
              unit="Hari"
              foot="Total presensi tercatat"
              color={C.cyan}
              icon={CircleCheck}
            />

            <StatCard
              title="Terlambat"
              value={loading ? '—' : String(lateRecords.length)}
              unit="Hari"
              foot="Check-in setelah 08:00"
              color={C.orange}
              icon={Clock}
            />

            <StatCard
              title="Izin/Cuti"
              value="—"
              unit="Hari"
              foot="Data izin belum tersedia"
              color={C.blue}
              icon={CalendarDays}
            />
          </div>
        </div>
      </div>

      <div className="stack">
        <AppCard className="office">
          <div className="row gap12">
            <MapPin
              size={28}
              fill={C.navy}
              color={C.navy}
              className="solid-pin"
            />

            <h3 className="grow">Kantor Utama Esa Unggul</h3>

            <StatusPill
              text="Aktif"
              color={C.green}
              dot={false}
            />
          </div>

          <p className="address">
            Jl. Arjuna Utara No. 9, Kebon Jeruk, Jakarta Barat,
            DKI Jakarta 11510.
          </p>

          <GeofenceMap height={192} />

          <div className="hr" />

          <div className="row between sm">
            <span className="row gap8">
              <Target size={20} />
              Radius Validasi: 50 Meter
            </span>

            <span
              className="row gap8 strong"
              style={{ color: C.green }}
            >
              <LocateFixed size={22} />
              GPS diperiksa saat presensi
            </span>
          </div>
        </AppCard>

        <AppCard className="recent">
          <div className="row between">
            <h3 className="row gap12">
              <CalendarDays
                size={26}
                strokeWidth={2.4}
              />
              Riwayat Presensi Terbaru
            </h3>

            <button
              className="link-btn"
              onClick={onViewAll}
            >
              Lihat Semua
              <ArrowRight size={18} strokeWidth={2.8} />
            </button>
          </div>

          {loading ? (
            <div className="empty">Memuat riwayat presensi...</div>
          ) : latestRecords.length > 0 ? (
            latestRecords.map((record) => {
              const date = getAttendanceDate(record);
              const late = isLate(record.checkInAt);

              return (
                <MiniHistoryCard
                  key={record.id}
                  date={formatDate(date)}
                  time={formatTime(record.checkInAt)}
                  status={late ? 'Terlambat' : 'Hadir'}
                  color={late ? C.orange : C.green}
                  out={formatTime(record.checkOutAt)}
                />
              );
            })
          ) : (
            <div className="empty">
              Belum ada riwayat presensi.
            </div>
          )}
        </AppCard>

        {dataError && (
          <div className="notice">
            {dataError}
          </div>
        )}
      </div>
    </div>
  );
}
