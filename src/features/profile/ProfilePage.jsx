
import { useState } from 'react';
import {
  Briefcase,
  Building2,
  Contact,
  LogOut,
  Mail,
  ShieldCheck,
} from 'lucide-react';

import { C } from '../../core/colors.js';
import AppCard from '../../shared/AppCard.jsx';
import Dialog from '../../shared/Dialog.jsx';
import StatusPill from '../../shared/StatusPill.jsx';
import Avatar from '../../shared/Avatar.jsx';
import ProfileRow from './ProfileRow.jsx';

export default function ProfilePage({
  onLogout,
  employee,
  loading,
  dataError,
}) {
  const [askLogout, setAskLogout] = useState(false);

  const name = employee?.name || 'Nama belum tersedia';
  const nim = employee?.nim || '-';
  const email = employee?.email || '-';
  const department = employee?.department || '-';
  const position = employee?.position || '-';
  const role = employee?.role || 'employee';
  const isActive = employee?.isActive === true;

  const roleLabel = role === 'admin' ? 'Administrator' : 'Karyawan';

  return (
    <div className="two-col narrow-left">
      <div className="stack">
        <AppCard>
          <div className="col center-col">
            <Avatar width={112} height={100} />

            <div
              className="name"
              style={{
                textAlign: 'center',
                marginTop: 14,
              }}
            >
              {loading ? 'Memuat profil...' : name}
            </div>

            <div
              className="muted"
              style={{
                margin: '4px 0 14px',
                textAlign: 'center',
              }}
            >
              {roleLabel} • {department}
            </div>

            <StatusPill
              text={
                loading
                  ? 'Memuat Status'
                  : isActive
                    ? 'Akun Aktif'
                    : 'Akun Tidak Aktif'
              }
              color={loading ? C.orange : isActive ? C.green : C.orange}
            />

            {dataError && (
              <p className="muted sm" style={{ marginTop: 12 }}>
                {dataError}
              </p>
            )}
          </div>
        </AppCard>

        <button
          className="btn btn-outlined btn-danger btn-lg"
          onClick={() => setAskLogout(true)}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

      <AppCard>
        <h3 style={{ marginBottom: 6 }}>
          Informasi Pengguna
        </h3>

        <div className="info-grid">
          <ProfileRow
            icon={Contact}
            label="Nomor Induk Karyawan"
            value={loading ? 'Memuat...' : nim}
          />

          <ProfileRow
            icon={Mail}
            label="Email"
            value={loading ? 'Memuat...' : email}
          />

          <ProfileRow
            icon={Building2}
            label="Departemen"
            value={loading ? 'Memuat...' : department}
          />

          <ProfileRow
            icon={Briefcase}
            label="Jabatan"
            value={loading ? 'Memuat...' : position}
          />

          <ProfileRow
            icon={ShieldCheck}
            label="Role Akun"
            value={loading ? 'Memuat...' : roleLabel}
          />
        </div>
      </AppCard>

      {askLogout && (
        <Dialog
          title="Keluar dari akun?"
          onClose={() => setAskLogout(false)}
          actions={
            <>
              <button
                className="btn btn-text"
                onClick={() => setAskLogout(false)}
              >
                Batal
              </button>

              <button
                className="btn btn-filled"
                onClick={onLogout}
              >
                Logout
              </button>
            </>
          }
        >
          Anda akan kembali ke halaman login PresenTech.
        </Dialog>
      )}
    </div>
  );
}
