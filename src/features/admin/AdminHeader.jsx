
import { Bell, ChevronDown, LogOut } from 'lucide-react';

import Avatar from '../../shared/Avatar.jsx';
import { useToast } from '../../core/Toast.jsx';

export default function AdminHeader({
  title,
  subtitle,
  employee,
  onLogout,
  onProfile,
}) {
  const toast = useToast();

  const employeeName =
    employee?.name ||
    employee?.fullName ||
    'Administrator';

  const employeePosition =
    employee?.position ||
    'Administrator';

  return (
    <header className="header admin-header">
      <div className="admin-header-title">
        <h1>{title || 'Dashboard'}</h1>
        <div className="muted sm">
          {subtitle || 'Panel Administrasi PresenTech'}
        </div>
      </div>

      <div className="admin-header-actions">
        <button
          type="button"
          className="icon-btn admin-notification-btn"
          aria-label="Notifikasi"
          title="Notifikasi"
          onClick={() => toast('Tidak ada notifikasi baru.')}
        >
          <Bell
            size={25}
            color="#fff"
            strokeWidth={2.2}
          />
        </button>

        <span className="header-sep" />

        <button
          type="button"
          className="user-chip admin-user-chip"
          onClick={onProfile}
          aria-label="Informasi administrator"
        >
          <Avatar width={44} height={48} />

          <span className="user-chip-text">
            <b>
              <span>{employeeName}</span>
              <ChevronDown size={16} />
            </b>

            <span>{employeePosition}</span>
          </span>
        </button>

        <button
          type="button"
          className="admin-logout"
          onClick={onLogout}
          title="Keluar"
          aria-label="Keluar dari akun"
        >
          <LogOut size={21} />
        </button>
      </div>
    </header>
  );
}
