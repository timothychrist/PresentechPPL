import { Bell, Building2 } from 'lucide-react';
import { C, t } from '../core/colors.js';
import { useToast } from '../core/Toast.jsx';

export default function TopBar() {
  const toast = useToast();
  return (
    <div className="row">
      <div className="avatar" style={{ width: 32, height: 32, background: '#E7EFFC' }}>
        <Building2 size={17} color={C.navy} />
      </div>
      <div className="grow" style={{ marginLeft: 8 }}>
        <div style={t(14, C.navy, 800)}>PresenTech</div>
        <div style={t(9, C.muted)}>Karyawan Portal</div>
      </div>
      <button className="icon-btn" aria-label="Notifikasi" onClick={() => toast('Tidak ada notifikasi baru.')}>
        <Bell size={21} color={C.ink} />
      </button>
    </div>
  );
}
