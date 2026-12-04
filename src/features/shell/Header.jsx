
import { Bell, ChevronDown } from 'lucide-react';

import Avatar from '../../shared/Avatar.jsx';
import { useToast } from '../../core/Toast.jsx';

export default function Header({ title, subtitle, employee, onProfile }) {
  const toast = useToast();

  const employeeName =
    employee?.name ||
    employee?.fullName ||
    'Pengguna';

  const employeePosition =
    employee?.position ||
    (employee?.role === 'admin' ? 'Administrator' : 'Karyawan');

  return (
    <header className="header">
      <div className="grow">
        <h1>{title || 'Beranda'}</h1>
        <div className="muted sm">
          {subtitle || 'Ringkasan layanan dan aktivitas Anda'}
        </div>
      </div>

      <button
        type="button"
        className="icon-btn"
        aria-label="Notifikasi"
        title="Notifikasi"
        onClick={() => toast('Tidak ada notifikasi baru.')}
      >
        <Bell
          size={28}
          color="#fff"
          strokeWidth={2.2}
          aria-hidden="true"
        />
      </button>

      <span className="header-sep" aria-hidden="true" />

      <button
        type="button"
        className="user-chip"
        onClick={onProfile}
        aria-label={`Buka profil ${employeeName}`}
        title="Buka profil"
      >
        <Avatar width={44} height={48} />

        <span className="user-chip-text">
          <b>
            <span>{employeeName}</span>
            <ChevronDown size={16} aria-hidden="true" />
          </b>

          <span>{employeePosition}</span>
        </span>
      </button>
    </header>
  );
}
