import { useEffect, useState } from 'react';

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const two = (n) => String(n).padStart(2, '0');

// Waktu WIB (UTC+7) apa pun zona waktu perangkat. Baca pakai getter getUTC*.
const wibNow = () => new Date(Date.now() + 7 * 60 * 60 * 1000);

/** "HH:mm:ss" dari waktu WIB. */
export const formatJam = (t) => `${two(t.getUTCHours())}:${two(t.getUTCMinutes())}:${two(t.getUTCSeconds())}`;

/** "Senin, 24 Maret 2025" dari waktu WIB. */
export const formatTanggal = (t) =>
  `${HARI[(t.getUTCDay() + 6) % 7]}, ${t.getUTCDate()} ${BULAN[t.getUTCMonth()]} ${t.getUTCFullYear()}`;

/** Re-render tiap detik, tick tepat di pergantian detik. */
export function useWibClock() {
  const [now, setNow] = useState(wibNow);
  useEffect(() => {
    let timer;
    const schedule = () => {
      timer = setTimeout(() => {
        setNow(wibNow());
        schedule();
      }, 1000 - (Date.now() % 1000));
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);
  return now;
}

/** Padanan widget LiveClock (render-prop). */
export function LiveClock({ children }) {
  return children(useWibClock());
}
