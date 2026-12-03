
import { useEffect, useState } from 'react';
import {
  browserLocalPersistence,
  browserSessionPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { auth, db } from './firebase.js';
import { ToastProvider, useToast } from './core/Toast.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import MainShell from './features/shell/MainShell.jsx';

function AppContent() {
  const toast = useToast();

  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);

  // Mengambil dan memvalidasi profil pengguna dari Firestore.
  const loadUserProfile = async (firebaseUser) => {
    const employeeRef = doc(db, 'employees', firebaseUser.uid);
    const employeeSnap = await getDoc(employeeRef);

    if (!employeeSnap.exists()) {
      throw new Error('Profil pengguna tidak ditemukan di Firestore.');
    }

    const employeeData = employeeSnap.data();

    if (employeeData.isActive !== true) {
      throw new Error('Akun tidak aktif. Hubungi administrator HR.');
    }

    if (!['admin', 'employee'].includes(employeeData.role)) {
      throw new Error('Role akun tidak valid.');
    }

    setUser(firebaseUser);
    setRole(employeeData.role);
  };

  // Memeriksa sesi Firebase ketika aplikasi dibuka.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          setUser(null);
          setRole(null);
          return;
        }

        await loadUserProfile(firebaseUser);
      } catch (error) {
        console.error('Gagal memuat profil:', error);

        setUser(null);
        setRole(null);

        toast(error.message || 'Gagal memuat profil pengguna.');

        // Keluar jika profil tidak valid.
        await signOut(auth);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Login menggunakan email dan password.
  const handleLogin = async (email, password, remember) => {
    try {
      setLoginLoading(true);

      await setPersistence(
        auth,
        remember
          ? browserLocalPersistence
          : browserSessionPersistence
      );

      await signInWithEmailAndPassword(auth, email, password);

      toast('Login berhasil. Memuat dashboard...');
    } catch (error) {
      console.error('Login gagal:', error);

      const messages = {
        'auth/invalid-credential': 'Email atau kata sandi salah.',
        'auth/invalid-email': 'Format email tidak valid.',
        'auth/user-disabled': 'Akun ini dinonaktifkan.',
        'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi nanti.',
        'auth/network-request-failed': 'Koneksi internet bermasalah.',
      };

      toast(
        messages[error.code] ||
        error.message ||
        'Login gagal. Silakan coba kembali.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  // Logout dari Firebase Authentication.
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setRole(null);
      toast('Berhasil keluar dari PresenTech.');
    } catch (error) {
      console.error('Logout gagal:', error);
      toast('Gagal logout. Silakan coba kembali.');
    }
  };

  // Tampilan saat memeriksa sesi.
  if (loading) {
    return (
      <div className="login">
        <section className="login-form-side">
          <div className="login-form">
            <h1>PresenTech</h1>
            <p className="muted">Memeriksa sesi akun...</p>
          </div>
        </section>
      </div>
    );
  }

  // Pengguna belum login.
  if (!user) {
    return (
      <LoginPage
        onLogin={handleLogin}
        loading={loginLoading}
      />
    );
  }

  // Dashboard Admin.
  if (role === 'admin') {
    return (
      <div className="login">
        <section className="login-form-side">
          <div className="login-form">
            <h1>Dashboard Admin</h1>
            <p className="muted">
              Selamat datang, {user.email}.
            </p>
            <p className="muted">
              Autentikasi Admin berhasil. Modul dashboard Admin
              website akan kita bangun pada tahap berikutnya.
            </p>
            <button
              className="btn btn-filled btn-lg"
              onClick={handleLogout}
            >
              Keluar dari PresenTech
            </button>
          </div>
        </section>
      </div>
    );
  }

  // Dashboard Karyawan yang sudah tersedia.
  if (role === 'employee') {
    return <MainShell onLogout={handleLogout} />;
  }

  return null;
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
