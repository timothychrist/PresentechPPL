
import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from 'firebase/firestore';

import { auth, db } from '../../firebase.js';

import Sidebar from '../shell/Sidebar.jsx';
import AdminHeader from './AdminHeader.jsx';
import QuizManagementPage from './QuizManagementPage.jsx';

import './admin.css';

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  ClipboardCheck,
  Users,
  UserX,
  LayoutDashboard,
} from 'lucide-react';

const PAGES = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Karyawan', icon: Users },
  { label: 'Presensi', icon: CalendarDays },
  { label: 'Bank Soal Kuis', icon: ClipboardCheck },
];

function getTodayLocalKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function asDate(value) {
  if (!value) return null;

  if (typeof value?.toDate === 'function') {
    return value.toDate();
  }

  if (value instanceof Date) return value;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTime(value) {
  const date = asDate(value);
  if (!date) return '-';

  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateTime(value) {
  const date = asDate(value);
  if (!date) return '-';

  return date.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function isToday(record) {
  return record?.dateKey === getTodayLocalKey();
}

function isLate(record) {
  const date = asDate(record?.checkInAt);
  if (!date) return false;

  return (
    date.getHours() > 8 ||
    (date.getHours() === 8 && date.getMinutes() > 0)
  );
}

function LoadingState() {
  return (
    <div className="admin-state">
      <div className="admin-spinner" />
      <span>Memuat data...</span>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="admin-state admin-error">
      <p>{message || 'Terjadi kesalahan saat memuat data.'}</p>
    </div>
  );
}

function PageHeading({ title, description }) {
  return (
    <div className="admin-page-heading">
      <div>
        <div className="admin-eyebrow">PRESENTECH ADMIN</div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, description, tone = '' }) {
  return (
    <div className={`admin-metric ${tone}`}>
      <div className="admin-metric-top">
        <span>{title}</span>
        <div className="admin-metric-icon">
          <Icon size={21} />
        </div>
      </div>

      <div className="admin-metric-value">{value}</div>

      {description && (
        <p className="admin-metric-note">{description}</p>
      )}
    </div>
  );
}

function StatusPill({ status }) {
  const normalized = String(status || '').toLowerCase();

  let className = 'admin-status';

  if (normalized === 'terlambat') {
    className += ' is-late';
  } else if (
    normalized === 'nonaktif' ||
    normalized === 'belum check-out'
  ) {
    className += ' is-inactive';
  } else if (normalized !== 'aktif' && normalized !== 'hadir') {
    className += ' is-pending';
  }

  return (
    <span className={className}>
      <span />
      {status || '-'}
    </span>
  );
}

function EmptyRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className="empty-table">
        {children}
      </td>
    </tr>
  );
}

function DashboardPage({
  employees,
  records,
  loading,
  error,
  onOpenAttendance,
}) {
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const activeEmployees = employees.filter(
    (employee) => employee.isActive === true
  );

  const todayRecords = records.filter(isToday);

  const presentCount = todayRecords.filter(
    (record) => Boolean(record.checkInAt)
  ).length;

  const lateCount = todayRecords.filter(isLate).length;

  const notCheckedOutCount = todayRecords.filter(
    (record) => record.checkInAt && !record.checkOutAt
  ).length;

  return (
    <div className="admin-page">
      <PageHeading
        title="Dashboard"
        description="Ringkasan aktivitas dan kehadiran karyawan."
      />

      <div className="admin-metrics">
        <MetricCard
          title="Total Karyawan Aktif"
          value={activeEmployees.length}
          icon={Users}
          description="Karyawan aktif"
        />

        <MetricCard
          title="Hadir Hari Ini"
          value={presentCount}
          icon={CheckCircle2}
          description="Sudah melakukan check-in"
          tone="tone-green"
        />

        <MetricCard
          title="Terlambat"
          value={lateCount}
          icon={Clock3}
          description="Check-in setelah pukul 08.00"
          tone="tone-orange"
        />

        <MetricCard
          title="Belum Check-out"
          value={notCheckedOutCount}
          icon={UserX}
          description="Masih memiliki presensi aktif"
          tone="tone-red"
        />
      </div>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Presensi Terbaru</h3>
            <p>Data kehadiran karyawan hari ini.</p>
          </div>

          <button
            type="button"
            className="secondary-btn"
            onClick={onOpenAttendance}
          >
            Lihat Semua
          </button>
        </div>

        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama Karyawan</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {todayRecords.length === 0 ? (
                <EmptyRow colSpan={4}>
                  Belum ada presensi hari ini.
                </EmptyRow>
              ) : (
                todayRecords.slice(0, 5).map((record) => (
                  <tr key={record.id}>
                    <td>{record.name || '-'}</td>
                    <td>
                      <span className="admin-time">
                        {formatTime(record.checkInAt)}
                      </span>
                    </td>
                    <td>
                      <span className="admin-time">
                        {formatTime(record.checkOutAt)}
                      </span>
                    </td>
                    <td>
                      <StatusPill
                        status={
                          isLate(record)
                            ? 'Terlambat'
                            : record.checkOutAt
                              ? 'Hadir'
                              : 'Belum check-out'
                        }
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function EmployeesPage({ employees, loading, error }) {
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="admin-page">
      <PageHeading
        title="Data Karyawan"
        description="Daftar karyawan yang terdaftar di PresenTech."
      />

      <section className="admin-panel">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {employees.length === 0 ? (
                <EmptyRow colSpan={4}>
                  Belum ada data karyawan.
                </EmptyRow>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.name || '-'}</td>
                    <td>{employee.email || '-'}</td>
                    <td>{employee.role || '-'}</td>
                    <td>
                      <StatusPill
                        status={
                          employee.isActive ? 'Aktif' : 'Nonaktif'
                        }
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function AttendancePage({ records, loading, error }) {
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="admin-page">
      <PageHeading
        title="Data Presensi"
        description="Pemantauan riwayat kehadiran seluruh karyawan."
      />

      <section className="admin-panel">
        <div className="table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Nama Karyawan</th>
                <th>Tanggal</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {records.length === 0 ? (
                <EmptyRow colSpan={5}>
                  Belum ada data presensi.
                </EmptyRow>
              ) : (
                records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.name || '-'}</td>
                    <td>{record.dateKey || '-'}</td>
                    <td>
                      <span className="admin-time">
                        {formatDateTime(record.checkInAt)}
                      </span>
                    </td>
                    <td>
                      <span className="admin-time">
                        {formatDateTime(record.checkOutAt)}
                      </span>
                    </td>
                    <td>
                      <StatusPill
                        status={
                          isLate(record)
                            ? 'Terlambat'
                            : record.checkOutAt
                              ? 'Hadir'
                              : 'Belum check-out'
                        }
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function AdminShell({ onLogout }) {
  const [tab, setTab] = useState(0);

  const [admin, setAdmin] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);

  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(true);

  const [errorEmployees, setErrorEmployees] = useState('');
  const [errorRecords, setErrorRecords] = useState('');

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return undefined;

    const unsubscribe = onSnapshot(
      doc(db, 'employees', uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setAdmin({
            id: snapshot.id,
            ...snapshot.data(),
          });
        }
      },
      (error) => {
        console.error('Gagal mengambil profil admin:', error);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const employeesQuery = query(
      collection(db, 'employees'),
      orderBy('name', 'asc')
    );

    const unsubscribe = onSnapshot(
      employeesQuery,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setEmployees(data);
        setLoadingEmployees(false);
        setErrorEmployees('');
      },
      (error) => {
        console.error('Gagal mengambil data karyawan:', error);
        setErrorEmployees('Gagal memuat data karyawan.');
        setLoadingEmployees(false);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const recordsQuery = query(
      collection(db, 'attendances'),
      orderBy('dateKey', 'desc'),
      limit(200)
    );

    const unsubscribe = onSnapshot(
      recordsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        setRecords(data);
        setLoadingRecords(false);
        setErrorRecords('');
      },
      (error) => {
        console.error('Gagal mengambil data presensi:', error);
        setErrorRecords('Gagal memuat data presensi.');
        setLoadingRecords(false);
      }
    );

    return unsubscribe;
  }, []);

  const adminForHeader = admin || {
    name: auth.currentUser?.displayName || 'Admin',
    email: auth.currentUser?.email || '',
    position: 'Administrator',
  };

  const openAttendance = () => setTab(2);

  const renderActivePage = () => {
    switch (tab) {
      case 1:
        return (
          <EmployeesPage
            employees={employees}
            loading={loadingEmployees}
            error={errorEmployees}
          />
        );

      case 2:
        return (
          <AttendancePage
            records={records}
            loading={loadingRecords}
            error={errorRecords}
          />
        );

      case 3:
        return <QuizManagementPage />;

      case 0:
      default:
        return (
          <DashboardPage
            employees={employees}
            records={records}
            loading={loadingEmployees || loadingRecords}
            error={errorEmployees || errorRecords}
            onOpenAttendance={openAttendance}
          />
        );
    }
  };

  const pageTitle = PAGES[tab]?.label || 'Dashboard';

  return (
    <div className="shell admin-shell">
      <Sidebar
        items={PAGES}
        tab={tab}
        onSelect={setTab}
      />

      <div className="main admin-main">
        <AdminHeader
          title={pageTitle}
          subtitle="Panel Administrasi PresenTech"
          employee={adminForHeader}
          onLogout={onLogout}
          onProfile={() => {}}
        />

        <main className="shell-body admin-content">
          <section className="tab">
            <div className="tab-inner admin-tab-inner">
              {renderActivePage()}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
