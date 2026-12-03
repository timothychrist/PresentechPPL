
import { useEffect, useState } from 'react';

import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';

import { History, Home, MapPin, User } from 'lucide-react';

import { auth, db } from '../../firebase.js';
import { useToast } from '../../core/Toast.jsx';

import HomePage from '../home/HomePage.jsx';
import AttendancePage from '../attendance/AttendancePage.jsx';
import HistoryPage from '../history/HistoryPage.jsx';
import ProfilePage from '../profile/ProfilePage.jsx';

import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';

const PAGES = [
  {
    label: 'Beranda',
    icon: Home,
    title: 'Beranda',
    subtitle: 'Ringkasan layanan dan aktivitas Anda',
  },
  {
    label: 'Presensi',
    icon: MapPin,
    title: 'Presensi',
    subtitle: 'Catat waktu masuk dan pulang kerja',
  },
  {
    label: 'Riwayat',
    icon: History,
    title: 'Riwayat Presensi',
    subtitle: 'Riwayat kehadiran Anda',
  },
  {
    label: 'Profil',
    icon: User,
    title: 'Profil',
    subtitle: 'Informasi akun karyawan',
  },
];

// Mengambil tanggal berdasarkan zona waktu Jakarta.
function getTodayDateKey() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}${values.month}${values.day}`;
}

// Mengubah timestamp menjadi angka untuk sorting.
function getTimestampValue(value) {
  if (!value) return 0;

  if (typeof value.toMillis === 'function') {
    return value.toMillis();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  const parsed = new Date(value).getTime();

  return Number.isNaN(parsed) ? 0 : parsed;
}

export default function MainShell({ onLogout }) {
  const toast = useToast();

  const [tab, setTab] = useState(0);
  const [historyFilter, setHistoryFilter] = useState('Semua');

  const [employee, setEmployee] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);

  const [profileLoading, setProfileLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(true);

  const [dataError, setDataError] = useState('');
  const [attendanceSubmitting, setAttendanceSubmitting] = useState(false);

  const [zoom, setZoom] = useState(1);

  const currentUser = auth.currentUser;
  const uid = currentUser?.uid;

  // Mengatur ukuran tampilan.
  useEffect(() => {
    const fit = () => {
      const width = window.innerWidth;

      setZoom(
        width > 1100
          ? Math.min(1.35, Math.max(0.75, width / 1600))
          : 1
      );
    };

    fit();

    window.addEventListener('resize', fit);

    return () => {
      window.removeEventListener('resize', fit);
    };
  }, []);

  // Listener profil dan riwayat presensi.
  useEffect(() => {
    if (!uid) {
      setEmployee(null);
      setAttendanceRecords([]);
      setProfileLoading(false);
      setAttendanceLoading(false);
      setDataError('Sesi pengguna tidak ditemukan.');
      return;
    }

    setProfileLoading(true);
    setAttendanceLoading(true);
    setDataError('');

    const employeeRef = doc(db, 'employees', uid);

    const unsubscribeEmployee = onSnapshot(
      employeeRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setEmployee({
            uid: snapshot.id,
            ...snapshot.data(),
          });

          setDataError('');
        } else {
          setEmployee(null);
          setDataError('Data profil karyawan tidak ditemukan.');
        }

        setProfileLoading(false);
      },
      (error) => {
        console.error('Gagal memuat profil:', error);

        setEmployee(null);
        setDataError('Gagal mengambil data profil karyawan.');
        setProfileLoading(false);
      }
    );

    const attendanceQuery = query(
      collection(db, 'attendances'),
      where('uid', '==', uid)
    );

    const unsubscribeAttendance = onSnapshot(
      attendanceQuery,
      (snapshot) => {
        const records = snapshot.docs.map((attendanceDoc) => ({
          id: attendanceDoc.id,
          ...attendanceDoc.data(),
        }));

        records.sort((a, b) => {
          const dateA = String(a.dateKey || '');
          const dateB = String(b.dateKey || '');

          if (dateA !== dateB) {
            return dateB.localeCompare(dateA);
          }

          return (
            getTimestampValue(b.checkInAt || b.attendanceDate) -
            getTimestampValue(a.checkInAt || a.attendanceDate)
          );
        });

        setAttendanceRecords(records);
        setAttendanceLoading(false);
      },
      (error) => {
        console.error('Gagal memuat riwayat:', error);

        setAttendanceRecords([]);
        setDataError('Gagal mengambil data riwayat presensi.');
        setAttendanceLoading(false);
      }
    );

    return () => {
      unsubscribeEmployee();
      unsubscribeAttendance();
    };
  }, [uid]);

  // Data presensi hari ini.
  const todayDateKey = getTodayDateKey();

  const todayAttendance =
    attendanceRecords.find(
      (record) => record.dateKey === todayDateKey
    ) || null;

  const checkedIn = Boolean(todayAttendance?.checkInAt);
  const checkedOut = Boolean(todayAttendance?.checkOutAt);

  const dataLoading = profileLoading || attendanceLoading;

  // CHECK-IN tanpa pemeriksaan GPS/geofence.
  const checkIn = async (_location, note = '') => {
    if (!uid) {
      toast('Sesi login tidak ditemukan. Silakan login kembali.');
      return;
    }

    if (attendanceSubmitting) return;

    setAttendanceSubmitting(true);

    try {
      const dateKey = getTodayDateKey();
      const attendanceId = `${uid}_${dateKey}`;

      const attendanceRef = doc(db, 'attendances', attendanceId);
      const employeeRef = doc(db, 'employees', uid);

      await runTransaction(db, async (transaction) => {
        const employeeSnapshot = await transaction.get(employeeRef);
        const attendanceSnapshot = await transaction.get(attendanceRef);

        if (!employeeSnapshot.exists()) {
          throw new Error('Data karyawan tidak ditemukan.');
        }

        const employeeData = employeeSnapshot.data();

        if (employeeData.isActive !== true) {
          throw new Error('Akun karyawan tidak aktif.');
        }

        if (
          attendanceSnapshot.exists() &&
          attendanceSnapshot.data().checkInAt
        ) {
          throw new Error('Check-In hari ini sudah tercatat.');
        }

        const existingData = attendanceSnapshot.exists()
          ? attendanceSnapshot.data()
          : {};

        const payload = {
          uid,
          name: employeeData.name || currentUser.displayName || '',
          dateKey,
          attendanceDate: serverTimestamp(),
          checkInAt: serverTimestamp(),
          status: existingData.status || 'Hadir',
          updatedAt: serverTimestamp(),
          checkInNote: note || '',
        };

        if (!attendanceSnapshot.exists()) {
          payload.createdAt = serverTimestamp();
          transaction.set(attendanceRef, payload);
        } else {
          transaction.update(attendanceRef, payload);
        }
      });

      toast('Check-In berhasil disimpan ke Firebase.');
    } catch (error) {
      console.error('Check-In gagal:', error);

      toast(error.message || 'Check-In gagal disimpan.');
    } finally {
      setAttendanceSubmitting(false);
    }
  };

  // CHECK-OUT tanpa pemeriksaan GPS/geofence.
  const checkOut = async (_location, note = '') => {
    if (!uid) {
      toast('Sesi login tidak ditemukan. Silakan login kembali.');
      return;
    }

    if (attendanceSubmitting) return;

    setAttendanceSubmitting(true);

    try {
      const dateKey = getTodayDateKey();
      const attendanceId = `${uid}_${dateKey}`;

      const attendanceRef = doc(db, 'attendances', attendanceId);

      await runTransaction(db, async (transaction) => {
        const attendanceSnapshot = await transaction.get(attendanceRef);

        if (!attendanceSnapshot.exists()) {
          throw new Error('Data Check-In belum ditemukan.');
        }

        const attendanceData = attendanceSnapshot.data();

        if (!attendanceData.checkInAt) {
          throw new Error('Lakukan Check-In terlebih dahulu.');
        }

        if (attendanceData.checkOutAt) {
          throw new Error('Check-Out hari ini sudah tercatat.');
        }

        transaction.update(attendanceRef, {
          checkOutAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          checkOutNote: note || '',
        });
      });

      toast('Check-Out berhasil disimpan ke Firebase.');
    } catch (error) {
      console.error('Check-Out gagal:', error);

      toast(error.message || 'Check-Out gagal disimpan.');
    } finally {
      setAttendanceSubmitting(false);
    }
  };

  // Halaman aplikasi.
  const views = [
    <HomePage
    key="home"
    onPresensi={() => setTab(1)}
    onViewAll={() => setTab(2)}
    employee={employee}
    attendanceRecords={attendanceRecords}
    todayAttendance={todayAttendance}
    checkedIn={checkedIn}
    checkedOut={checkedOut}
    loading={dataLoading}
    dataError={dataError}
    />,

    <AttendancePage
      key="attendance"
      checkedIn={checkedIn}
      checkedOut={checkedOut}
      onCheckIn={checkIn}
      onCheckOut={checkOut}
    />,

    <HistoryPage
      key="history"
      filter={historyFilter}
      onFilter={setHistoryFilter}
      attendanceRecords={attendanceRecords}
      loading={attendanceLoading}
      dataError={dataError}
    />,

    <ProfilePage
      key="profile"
      onLogout={onLogout}
      employee={employee}
      loading={profileLoading}
      dataError={dataError}
    />,
  ];

  return (
    <div className="shell" style={{ '--z': zoom }}>
      <Sidebar
        items={PAGES}
        tab={tab}
        onSelect={setTab}
      />

      <div className="main">
        <Header
          title={PAGES[tab].title}
          subtitle={PAGES[tab].subtitle}
          employee={employee}
          onProfile={() => setTab(3)}
        />

        <main className="shell-body">
          {views.map((view, index) => (
            <section
              key={index}
              className="tab"
              hidden={tab !== index}
            >
              <div className="tab-inner">
                {view}
              </div>
            </section>
          ))}
        </main>
      </div>
    </div>
  );
}
