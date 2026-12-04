
import { useState } from 'react';

import {
  Calendar,
  ChevronDown,
  Clock,
  LogIn,
  LogOut,
  MapPin,
  ShieldCheck,
  StickyNote,
} from 'lucide-react';

import { C } from '../../core/colors.js';

import {
  LiveClock,
  formatJam,
  formatTanggal,
} from '../../core/clock.jsx';

import AppCard from '../../shared/AppCard.jsx';
import StatusPill from '../../shared/StatusPill.jsx';
import TextInput from '../../shared/TextInput.jsx';

import GeofenceMap from './GeofenceMap.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';

export default function AttendancePage({
  checkedIn,
  checkedOut,
  onCheckIn,
  onCheckOut,
  submitting = false,
}) {
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [confirmSubmitting, setConfirmSubmitting] = useState(false);

  // Menggabungkan status proses dari MainShell dan dialog.
  const isSubmitting = submitting || confirmSubmitting;

  const closeConfirm = () => {
    if (!isSubmitting) {
      setConfirm(null);
    }
  };

  // Menjalankan check-in/check-out tanpa pemeriksaan GPS.
  const runConfirm = async () => {
    if (!confirm || isSubmitting) return;

    const action = confirm.action;
    const attendanceNote = note.trim();

    if (typeof action !== 'function') {
      setConfirm(null);
      return;
    }

    setConfirmSubmitting(true);

    try {
      await action(null, attendanceNote);
      setNote('');
      setConfirm(null);
    } catch (error) {
      console.error('Proses presensi gagal:', error);
    } finally {
      setConfirmSubmitting(false);
    }
  };

  return (
    <div className="two-col wide-left">
      <div className="stack">
        {/* Jam dan tanggal */}
        <AppCard>
          <LiveClock>
            {(now) => (
              <div className="row between wrap gap16">
                <div>
                  <div className="row gap8 strong">
                    <Calendar size={16} color={C.muted} />
                    {formatTanggal(now)}
                  </div>

                  <div
                    className="muted sm"
                    style={{ marginTop: 4 }}
                  >
                    Zona Waktu: Asia/Jakarta (WIB)
                  </div>
                </div>

                <div className="clock-box">
                  <span className="clock">
                    {formatJam(now)}
                  </span>

                  <span className="clock-zone">
                    WIB
                  </span>
                </div>
              </div>
            )}
          </LiveClock>
        </AppCard>

        {/* Informasi lokasi kantor */}
        <AppCard>
          <GeofenceMap height={320} />

          <div
            className="row gap12"
            style={{
              alignItems: 'flex-start',
              margin: '16px 0',
            }}
          >
            <MapPin
              size={20}
              color={C.navy}
              style={{ marginTop: 2 }}
            />

            <div className="grow">
              <div className="strong">
                Gedung Utama Lt. 3, Kampus Esa Unggul
              </div>

              <div className="muted sm">
                Jl. Arjuna Utara No. 9, Kebon Jeruk,
                Jakarta Barat 11510
              </div>
            </div>
          </div>

          <div className="grid2">
            <div className="data-chip">
              <div className="muted xs">
                LOKASI KANTOR
              </div>

              <div className="strong sm">
                Esa Unggul
              </div>
            </div>

            <div className="data-chip">
              <div className="muted xs">
                VALIDASI LOKASI
              </div>

              <div className="strong sm">
                Tidak digunakan
              </div>
            </div>
          </div>
        </AppCard>
      </div>

      <div className="stack">
        {/* Jadwal kerja */}
        <AppCard>
          <div className="row gap8">
            <Clock size={17} color={C.muted} />

            <h3 className="grow">
              Jadwal Shift Kerja
            </h3>

            <StatusPill
              text="Sesuai Roster"
              color={C.green}
            />
          </div>

          <div className="select-fake">
            <span>
              Shift Reguler (08:00 - 17:00 WIB)
            </span>

            <ChevronDown size={18} color={C.muted} />
          </div>
        </AppCard>

        {/* Catatan kehadiran */}
        <AppCard>
          <div className="row gap8">
            <StickyNote size={17} color={C.navy} />

            <h3>
              Catatan / Keterangan Kehadiran (Opsional)
            </h3>
          </div>

          <p
            className="muted sm"
            style={{ margin: '6px 0 12px' }}
          >
            Tambahkan catatan jika WFH, dinas luar, atau ada
            kendala kehadiran.
          </p>

          <TextInput
            multiline
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Tambah catatan kehadiran..."
          />
        </AppCard>

        {/* Informasi proses presensi */}
        <div className="notice">
          <ShieldCheck size={20} color={C.navy} />

          <span>
            Presensi dilakukan tanpa pemeriksaan GPS atau
            validasi geofence. Waktu kehadiran disimpan
            langsung ke Firebase.
          </span>
        </div>

        <AppCard>
          <div className="row gap8">
            <MapPin size={18} color={C.navy} />

            <b className="grow">
              Informasi Lokasi Kantor
            </b>

            <StatusPill
              text="Informasi Saja"
              color={C.muted}
            />
          </div>

          <p
            className="muted sm"
            style={{ marginTop: 10 }}
          >
            Lokasi kantor ditampilkan sebagai informasi.
            Lokasi perangkat tidak diperiksa ketika melakukan
            presensi.
          </p>
        </AppCard>

        {/* Tombol check-in dan check-out */}
        <div className="stack-sm">
          <button
            type="button"
            className="btn btn-filled btn-lg"
            disabled={checkedIn || isSubmitting}
            onClick={() =>
              setConfirm({
                title: 'Check-In Masuk',
                action: onCheckIn,
              })
            }
          >
            <LogIn size={18} />

            {isSubmitting
              ? 'Memproses...'
              : checkedIn
                ? 'Check-In Sudah Tercatat'
                : 'Check-In Masuk'}
          </button>

          <button
            type="button"
            className="btn btn-outlined btn-lg"
            disabled={!checkedIn || checkedOut || isSubmitting}
            onClick={() =>
              setConfirm({
                title: 'Check-Out Pulang',
                action: onCheckOut,
              })
            }
          >
            <LogOut size={18} />

            {isSubmitting
              ? 'Memproses...'
              : checkedOut
                ? 'Check-Out Sudah Tercatat'
                : 'Check-Out Pulang'}
          </button>
        </div>
      </div>

      {/* Dialog konfirmasi */}
      {confirm && (
        <ConfirmDialog
        title={confirm.title}
        onCancel={closeConfirm}
        onConfirm={runConfirm}
        submitting={isSubmitting}
        />
      )}
    </div>
  );
}
