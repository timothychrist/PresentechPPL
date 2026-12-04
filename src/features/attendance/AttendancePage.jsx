
import { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  Clock,
  Heart,
  LogIn,
  LogOut,
  MapPin,
  ShieldCheck,
  StickyNote,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

import {
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore';

import { db } from '../../firebase.js';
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

function shuffleQuestions(questions) {
  const shuffled = [...questions];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[i],
    ];
  }

  return shuffled;
}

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

  const [quiz, setQuiz] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [resultPopup, setResultPopup] = useState(null);

  const isSubmitting = submitting || confirmSubmitting;
  const isBusy = isSubmitting || quizLoading;

  const closeConfirm = () => {
    if (!isSubmitting) {
      setConfirm(null);
    }
  };

  const startQuiz = async (title, action) => {
    if (isBusy || typeof action !== 'function') return;

    setQuizError('');
    setResultPopup(null);
    setSelectedAnswer(null);
    setQuizLoading(true);

    try {
      const questionsQuery = query(
        collection(db, 'quizQuestions'),
        where('isActive', '==', true)
      );

      const snapshot = await getDocs(questionsQuery);

      const activeQuestions = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      if (activeQuestions.length < 3) {
        setQuizError(
          'Bank soal belum memiliki minimal 3 pertanyaan aktif. Silakan hubungi admin.'
        );
        return;
      }

      const randomQuestions = shuffleQuestions(activeQuestions).slice(0, 3);

      setQuiz({
        title,
        action,
        questions: randomQuestions,
        currentIndex: 0,
        lives: 2,
      });
    } catch (error) {
      console.error('Gagal mengambil soal kuis:', error);

      setQuizError(
        'Gagal memuat soal kuis. Periksa koneksi internet dan hak akses akun.'
      );
    } finally {
      setQuizLoading(false);
    }
  };

  const submitQuizAnswer = () => {
    if (!quiz || selectedAnswer === null) return;

    const currentQuestion = quiz.questions[quiz.currentIndex];

    // Jawaban salah: kurangi satu nyawa.
    if (selectedAnswer !== currentQuestion.correctAnswer) {
      const remainingLives = quiz.lives - 1;

      // Jika kedua nyawa habis, presensi dinyatakan gagal.
      if (remainingLives <= 0) {
        const failedTitle = quiz.title;

        setQuiz(null);
        setSelectedAnswer(null);

        setResultPopup({
          type: 'failed',
          title: `${failedTitle} Gagal`,
          message:
            'Kamu telah menjawab salah sebanyak 2 kali. Proses presensi dibatalkan.',
        });

        return;
      }

      // Masih ada satu nyawa, lanjutkan ke soal berikutnya.
      setQuiz((current) => ({
        ...current,
        lives: remainingLives,
        currentIndex: current.currentIndex + 1,
      }));

      setSelectedAnswer(null);
      return;
    }

    // Jawaban benar pada soal terakhir.
    const isLastQuestion = quiz.currentIndex === 2;

    if (isLastQuestion) {
      setResultPopup({
        type: 'success',
        title: 'Kuis Berhasil!',
        message:
          'Selamat! Kamu berhasil menjawab 3 pertanyaan. Silakan lanjutkan proses presensi.',
        attendanceTitle: quiz.title,
        action: quiz.action,
      });

      setQuiz(null);
      setSelectedAnswer(null);
      return;
    }

    // Jawaban benar, lanjut ke pertanyaan berikutnya.
    setQuiz((current) => ({
      ...current,
      currentIndex: current.currentIndex + 1,
    }));

    setSelectedAnswer(null);
  };

  const closeQuiz = () => {
    if (quizLoading) return;

    setQuiz(null);
    setSelectedAnswer(null);
  };

  const continueToAttendance = () => {
    if (!resultPopup || resultPopup.type !== 'success') return;

    setConfirm({
      title: resultPopup.attendanceTitle,
      action: resultPopup.action,
    });

    setResultPopup(null);
  };

  const closeResultPopup = () => {
    setResultPopup(null);
  };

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

  const currentQuestion = quiz
    ? quiz.questions[quiz.currentIndex]
    : null;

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
            langsung ke Firebase setelah karyawan menyelesaikan kuis.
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

        {/* Pesan jika soal tidak dapat dimuat */}
        {quizError && (
          <div className="notice" role="alert">
            <ShieldCheck size={20} color={C.navy} />
            <span>{quizError}</span>
          </div>
        )}

        {/* Tombol check-in dan check-out */}
        <div className="stack-sm">
          <button
            type="button"
            className="btn btn-filled btn-lg"
            disabled={checkedIn || isBusy}
            onClick={() =>
              startQuiz('Check-In Masuk', onCheckIn)
            }
          >
            <LogIn size={18} />

            {quizLoading
              ? 'Memuat kuis...'
              : isSubmitting
                ? 'Memproses...'
                : checkedIn
                  ? 'Check-In Sudah Tercatat'
                  : 'Check-In Masuk'}
          </button>

          <button
            type="button"
            className="btn btn-outlined btn-lg"
            disabled={!checkedIn || checkedOut || isBusy}
            onClick={() =>
              startQuiz('Check-Out Pulang', onCheckOut)
            }
          >
            <LogOut size={18} />

            {quizLoading
              ? 'Memuat kuis...'
              : isSubmitting
                ? 'Memproses...'
                : checkedOut
                  ? 'Check-Out Sudah Tercatat'
                  : 'Check-Out Pulang'}
          </button>
        </div>
      </div>

      {/* Popup kuis */}
      {quiz && currentQuestion && (
        <div
          className="scrim"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeQuiz();
            }
          }}
        >
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Kuis presensi"
          >
            <div className="row between gap8">
              <h2>{quiz.title}</h2>

              {/* Dua ikon hati sebagai nyawa */}
              <div
                className="row gap8"
                aria-label={`${quiz.lives} nyawa tersisa`}
              >
                {[0, 1].map((index) => {
                  const isAlive = index < quiz.lives;

                  return (
                    <Heart
                      key={index}
                      size={25}
                      fill={isAlive ? '#EF4444' : 'none'}
                      color={isAlive ? '#EF4444' : '#CBD5E1'}
                      strokeWidth={2}
                    />
                  );
                })}
              </div>
            </div>

            <div
              style={{
                height: 6,
                background: '#E8EDF3',
                borderRadius: 10,
                overflow: 'hidden',
                margin: '12px 0 20px',
              }}
            >
              <div
                style={{
                  width: `${((quiz.currentIndex + 1) / 3) * 100}%`,
                  height: '100%',
                  background: C.navy,
                  borderRadius: 10,
                  transition: 'width 0.2s ease',
                }}
              />
            </div>

            <div>
              <div className="muted xs">
                PERTANYAAN {quiz.currentIndex + 1} DARI 3
              </div>

              <h3 style={{ marginTop: 8 }}>
                {currentQuestion.question}
              </h3>

              <div
                className="stack-sm"
                style={{ marginTop: 18 }}
              >
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;

                  return (
                    <button
                      key={index}
                      type="button"
                      className={
                        isSelected
                          ? 'btn btn-filled'
                          : 'btn btn-outlined'
                      }
                      style={{
                        width: '100%',
                        justifyContent: 'flex-start',
                        textAlign: 'left',
                        whiteSpace: 'normal',
                      }}
                      onClick={() => setSelectedAnswer(index)}
                    >
                      <b>
                        {String.fromCharCode(65 + index)}.
                      </b>
                      {option}
                    </button>
                  );
                })}
              </div>

              {quiz.lives === 1 && (
                <p
                  className="sm"
                  style={{
                    color: '#DC2626',
                    marginTop: 14,
                    fontWeight: 600,
                  }}
                >
                  Hati-hati! Kamu hanya memiliki 1 nyawa tersisa.
                </p>
              )}
            </div>

            <div className="dialog-actions">
              <button
                type="button"
                className="btn btn-text"
                onClick={closeQuiz}
              >
                Batalkan
              </button>

              <button
                type="button"
                className="btn btn-filled"
                onClick={submitQuizAnswer}
                disabled={selectedAnswer === null}
              >
                Jawab & Lanjut
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popup hasil kuis: berhasil atau gagal */}
      {resultPopup && (
        <div className="scrim">
          <div
            className="dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quiz-result-title"
            style={{ textAlign: 'center' }}
          >
            {resultPopup.type === 'success' ? (
              <CheckCircle2
                size={64}
                color="#16A34A"
                style={{ margin: '8px auto 16px' }}
              />
            ) : (
              <XCircle
                size={64}
                color="#DC2626"
                style={{ margin: '8px auto 16px' }}
              />
            )}

            <h2 id="quiz-result-title">
              {resultPopup.title}
            </h2>

            <p
              className="muted"
              style={{
                margin: '12px 0 20px',
                lineHeight: 1.6,
              }}
            >
              {resultPopup.message}
            </p>

            <div className="dialog-actions">
              {resultPopup.type === 'success' ? (
                <button
                  type="button"
                  className="btn btn-filled"
                  onClick={continueToAttendance}
                >
                  Lanjutkan Presensi
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-filled"
                  onClick={closeResultPopup}
                >
                  Mengerti
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dialog konfirmasi presensi setelah kuis berhasil */}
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
