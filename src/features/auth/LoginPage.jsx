
import { useState } from 'react';
import { Clock, Mail, Eye, EyeOff, Fingerprint, History, Lock, LogIn, MapPin } from 'lucide-react';
import { C } from '../../core/colors.js';
import { useToast } from '../../core/Toast.jsx';
import FieldLabel from '../../shared/FieldLabel.jsx';
import Logo from '../../shared/Logo.jsx';
import TextInput from '../../shared/TextInput.jsx';

const FEATURES = [
  { icon: MapPin, text: 'Validasi lokasi dengan geofence GPS' },
  { icon: Clock, text: 'Jam kerja tercatat dalam zona waktu WIB' },
  { icon: History, text: 'Rekap riwayat presensi secara digital' },
];

export default function LoginPage({ onLogin, loading = false }) {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [remember, setRemember] = useState(false);
  const [obscure, setObscure] = useState(true);

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email.trim() || !pass) {
      toast('Email dan kata sandi wajib diisi.');
      return;
    }

    onLogin(email.trim(), pass, remember);
  };

  return (
    <div className="login">
      <section className="login-brand">
        <svg className="login-grid" width="100%" height="100%" aria-hidden="true">
          {[20, 40, 60, 80].map((p) => (
            <g key={p} stroke="#fff" strokeOpacity="0.07" strokeWidth="1">
              <line x1={`${p}%`} x2={`${p}%`} y1="0" y2="100%" />
              <line x1="0" x2="100%" y1={`${p}%`} y2={`${p}%`} />
            </g>
          ))}
          <circle cx="72%" cy="70%" r="150" fill="#fff" fillOpacity="0.05" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" />
          <circle cx="72%" cy="70%" r="5" fill="#fff" />
        </svg>

        <div className="row gap12 brand-top">
          <Logo size={44} inverted />
          <span className="brand-name light">PresenTech</span>
        </div>

        <div className="brand-mid">
          <h2>Workforce Time &amp; Attendance System</h2>
          <ul>
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text}><Icon size={18} /> {text}</li>
            ))}
          </ul>
        </div>

        <div className="brand-foot">Versi Aplikasi v1.0.0 • Universitas Esa Unggul Kelompok 7</div>
      </section>

      <section className="login-form-side">
        <div className="login-form">
          <h1>Masuk ke akun Anda</h1>
          <p className="muted">Gunakan email dan kata sandi untuk melanjutkan.</p>

          <form onSubmit={handleLogin}>
            <FieldLabel>Email</FieldLabel>
            <TextInput
              icon={Mail}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email Anda"
            />

            <div style={{ height: 20 }} />
            <FieldLabel>Kata Sandi</FieldLabel>
            <TextInput
              icon={Lock}
              type={obscure ? 'password' : 'text'}
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="Masukkan kata sandi akun"
              suffix={
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={obscure ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi'}
                  onClick={() => setObscure(!obscure)}
                >
                  {obscure ? <Eye size={19} color={C.muted} /> : <EyeOff size={19} color={C.muted} />}
                </button>
              }
            />

            <div className="row between" style={{ margin: '14px 0 22px' }}>
              <label className="row gap8 sm muted" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Ingat Saya
              </label>
              <button
                className="link-btn"
                type="button"
                onClick={() => toast('Hubungi administrator HR untuk reset kata sandi.')}
              >
                Lupa Kata Sandi?
              </button>
            </div>

            <button className="btn btn-filled btn-lg" type="submit" disabled={loading}>
              <LogIn size={18} /> {loading ? 'Memproses...' : 'Masuk ke PresenTech'}
            </button>
          </form>

          <div className="or-divider"><span>ATAU</span></div>

          <button
            className="btn btn-outlined btn-lg btn-soft"
            type="button"
            onClick={() => toast('Fitur biometrik akan tersedia setelah autentikasi perangkat dikonfigurasi.')}
          >
            <Fingerprint size={22} /> Masuk Cepat Biometrik
          </button>

          <p className="login-copy xs muted">Hak Cipta Terlindungi © 2026 PresenTech Team</p>
        </div>
      </section>
    </div>
  );
}
