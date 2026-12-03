# PresenTech (React + Vite)

Port dari aplikasi Flutter PresenTech (Workforce Time & Attendance System), dengan layout web desktop.

## Menjalankan

```bash
npm install
npm run dev      # development
npm run build    # build produksi ke /dist
npm run preview  # preview hasil build
```

Tema UI: pixel biru. Font Rubik (teks) dan Tomorrow (judul), dibundel lewat @fontsource. Gaya border pixel ada di `src/theme.css`.

## Struktur (mengikuti folder `lib/` di Flutter)

```
src/
├── main.jsx, App.jsx           ← main.dart, app.dart
├── index.css                   ← app_theme.dart, input_styles.dart + gaya semua komponen
├── core/
│   ├── colors.js               ← app_colors.dart
│   ├── Toast.jsx               ← snackbar.dart (showAppMessage → useToast())
│   └── clock.jsx               ← live_clock.dart (jam WIB, formatJam, formatTanggal)
├── shared/                     ← shared/widgets (AppCard, StatusPill, FieldLabel, Dialog, TextInput, Logo)
└── features/
    ├── auth/        LoginPage (split-screen)
    ├── shell/       MainShell, Sidebar, Header  (navigasi + state check-in/out & filter riwayat)
    ├── home/        HomePage, StatCard, MiniHistoryCard, TimeInfo
    ├── attendance/  AttendancePage, GeofenceMap (SVG), DataChip, ConfirmDialog
    ├── history/     HistoryPage, HistoryTable, SummaryBox
    └── profile/     ProfilePage, ProfileRow
```

Ikon memakai [lucide-react](https://lucide.dev) sebagai pengganti Material Icons.
