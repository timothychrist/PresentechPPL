
import { Bell, ChevronDown } from 'lucide-react';
import Avatar from '../../shared/Avatar.jsx';
import { useToast } from '../../core/Toast.jsx';

export default function Header({ title, subtitle, employee, onProfile }) {
  const toast = useToast();

  // Mengambil nama karyawan dari Firestore.
  const employeeName =
    employee?.name ||
    employee?.fullName ||
    'Pengguna';

  // Mengambil jabatan karyawan.
  const employeePosition =
    employee?.position ||
    (employee?.role === 'admin' ? 'Administrator' : 'Karyawan');

  return (
    <header className="header">
      <div className="grow">
        <h1>{title}</h1>
        <div className="muted sm">{subtitle}</div>
      </div>

      <button
        className="icon-btn"
        aria-label="Notifikasi"
        onClick={() => toast('Tidak ada notifikasi baru.')}
      >
        <Bell size={28} color="#fff" strokeWidth={2.2} />
      </button>

      <span className="header-sep" />

      <button
        className="user-chip"
        onClick={onProfile}
        aria-label="Buka profil"
      >
        <Avatar width={44} height={48} />

        <span className="user-chip-text">
          <b>
            {employeeName}
            <ChevronDown size={16} />
          </b>

          <span>{employeePosition}</span>
        </span>
      </button>
    </header>
  );
}
