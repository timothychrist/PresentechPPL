
import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  BookOpen,
  CheckCircle2,
  XCircle,
  Save,
  LoaderCircle,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';

import { db } from '../../firebase.js';

const EMPTY_FORM = {
  question: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  isActive: true,
};

export default function QuizManagementPage() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  // list = halaman daftar soal, form = halaman tambah/edit
  const [view, setView] = useState('list');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const questionsRef = collection(db, 'quizQuestions');

    const unsubscribe = onSnapshot(
      questionsRef,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));

        data.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() || 0;
          const bTime = b.createdAt?.toMillis?.() || 0;
          return bTime - aTime;
        });

        setQuestions(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Gagal memuat bank soal:', err);
        setError('Gagal mengambil bank soal dari Firestore.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setView('list');
    setError('');
  }

  function openAddForm() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setView('form');
    setError('');
    setSuccess('');
  }

  function openEditForm(question) {
    setForm({
      question: question.question || '',
      options:
        Array.isArray(question.options) && question.options.length === 4
          ? [...question.options]
          : ['', '', '', ''],
      correctAnswer: Number.isInteger(question.correctAnswer)
        ? question.correctAnswer
        : 0,
      isActive: question.isActive !== false,
    });

    setEditingId(question.id);
    setView('form');
    setError('');
    setSuccess('');
  }

  function updateOption(index, value) {
    setForm((current) => ({
      ...current,
      options: current.options.map((option, optionIndex) =>
        optionIndex === index ? value : option
      ),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    const questionText = form.question.trim();
    const options = form.options.map((option) => option.trim());

    if (!questionText) {
      setError('Pertanyaan tidak boleh kosong.');
      return;
    }

    if (options.some((option) => !option)) {
      setError('Semua 4 pilihan jawaban wajib diisi.');
      return;
    }

    if (
      !Number.isInteger(form.correctAnswer) ||
      form.correctAnswer < 0 ||
      form.correctAnswer > 3
    ) {
      setError('Pilih jawaban yang benar.');
      return;
    }

    const payload = {
      question: questionText,
      options,
      correctAnswer: form.correctAnswer,
      isActive: form.isActive,
      updatedAt: serverTimestamp(),
    };

    const isEditing = Boolean(editingId);

    setSaving(true);

    try {
      if (isEditing) {
        await updateDoc(doc(db, 'quizQuestions', editingId), payload);
      } else {
        await addDoc(collection(db, 'quizQuestions'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      setForm(EMPTY_FORM);
      setEditingId(null);
      setView('list');

      setSuccess(
        isEditing
          ? 'Pertanyaan berhasil diperbarui.'
          : 'Pertanyaan berhasil ditambahkan.'
      );
    } catch (err) {
      console.error('Gagal menyimpan pertanyaan:', err);
      setError(
        'Gagal menyimpan pertanyaan. Periksa koneksi dan hak akses admin.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(question) {
    setError('');
    setSuccess('');

    try {
      await updateDoc(doc(db, 'quizQuestions', question.id), {
        isActive: question.isActive === false,
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        question.isActive === false
          ? 'Pertanyaan berhasil diaktifkan.'
          : 'Pertanyaan berhasil dinonaktifkan.'
      );
    } catch (err) {
      console.error('Gagal mengubah status soal:', err);
      setError('Gagal mengubah status pertanyaan.');
    }
  }

  async function handleDelete(question) {
    const confirmed = window.confirm(
      `Hapus pertanyaan "${question.question}"? Tindakan ini tidak dapat dibatalkan.`
    );

    if (!confirmed) return;

    setDeletingId(question.id);
    setError('');
    setSuccess('');

    try {
      await deleteDoc(doc(db, 'quizQuestions', question.id));
      setSuccess('Pertanyaan berhasil dihapus.');
    } catch (err) {
      console.error('Gagal menghapus pertanyaan:', err);
      setError('Gagal menghapus pertanyaan.');
    } finally {
      setDeletingId(null);
    }
  }

  const activeCount = questions.filter(
    (question) => question.isActive !== false
  ).length;

  // HALAMAN TAMBAH / EDIT SOAL
  if (view === 'form') {
    return (
      <div className="admin-content quiz-management">
        <div className="admin-page-heading">
          <div>
            <div className="admin-eyebrow">MANAJEMEN KUIS</div>
            <h2>{editingId ? 'Edit Pertanyaan' : 'Tambah Soal'}</h2>
            <p>
              Isi pertanyaan dan pilihan jawaban untuk bank soal kuis.
            </p>
          </div>

          <button
            type="button"
            className="secondary-btn"
            onClick={resetForm}
            disabled={saving}
          >
            <ArrowLeft size={17} />
            Kembali
          </button>
        </div>

        {error && (
          <div className="admin-state admin-error" role="alert">
            <XCircle size={19} />
            {error}
          </div>
        )}

        <section className="card admin-panel quiz-editor">
          <div className="admin-panel-heading">
            <div>
              <h3>
                {editingId ? 'Edit Pertanyaan' : 'Form Tambah Pertanyaan'}
              </h3>
              <p>
                Isi pertanyaan dan empat pilihan jawaban, lalu tentukan
                jawaban yang benar.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="quiz-question">Pertanyaan</label>
              <textarea
                id="quiz-question"
                value={form.question}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    question: event.target.value,
                  }))
                }
                placeholder="Masukkan pertanyaan kuis..."
                rows={3}
                required
              />
            </div>

            <div className="form-group">
              <label>Pilihan Jawaban</label>

              <div className="quiz-option-editor">
                {form.options.map((option, index) => (
                  <div className="quiz-option-row" key={index}>
                    <span className="quiz-option-letter">
                      {String.fromCharCode(65 + index)}
                    </span>

                    <input
                      type="text"
                      value={option}
                      onChange={(event) =>
                        updateOption(index, event.target.value)
                      }
                      placeholder={`Pilihan ${String.fromCharCode(65 + index)}`}
                      required
                    />

                    <label className="quiz-correct-choice">
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={form.correctAnswer === index}
                        onChange={() =>
                          setForm((current) => ({
                            ...current,
                            correctAnswer: index,
                          }))
                        }
                      />
                      <span>Benar</span>
                    </label>
                  </div>
                ))}
              </div>

              <small className="quiz-form-hint">
                Pilih satu pilihan sebagai jawaban yang benar.
              </small>
            </div>

            <label className="quiz-active-toggle">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isActive: event.target.checked,
                  }))
                }
              />
              <span>Aktifkan pertanyaan ini</span>
            </label>

            <div className="quiz-form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
                disabled={saving}
              >
                Batal
              </button>

              <button
                type="submit"
                className="primary-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <LoaderCircle size={17} className="quiz-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    {editingId ? 'Simpan Perubahan' : 'Simpan Pertanyaan'}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  // HALAMAN DAFTAR SOAL
  return (
    <div className="admin-content quiz-management">
      <div className="admin-page-heading">
        <div>
          <div className="admin-eyebrow">MANAJEMEN KUIS</div>
          <h2>Bank Soal Kuis</h2>
          <p>
            Kelola pertanyaan yang akan dijawab karyawan sebelum melakukan
            check-in.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={openAddForm}
        >
          Tambah Soal
        </button>
      </div>

      <div className="admin-metrics quiz-summary">
        <article className="admin-metric tone-blue">
          <div className="admin-metric-top">
            <span>Total Pertanyaan</span>
            <BookOpen size={21} />
          </div>
          <div className="admin-metric-value">{questions.length}</div>
          <div className="admin-metric-note">Seluruh soal tersimpan</div>
        </article>

        <article className="admin-metric tone-green">
          <div className="admin-metric-top">
            <span>Soal Aktif</span>
            <CheckCircle2 size={21} />
          </div>
          <div className="admin-metric-value">{activeCount}</div>
          <div className="admin-metric-note">Dapat muncul dalam kuis</div>
        </article>

        <article className="admin-metric tone-red">
          <div className="admin-metric-top">
            <span>Soal Nonaktif</span>
            <XCircle size={21} />
          </div>
          <div className="admin-metric-value">
            {questions.length - activeCount}
          </div>
          <div className="admin-metric-note">Tidak digunakan dalam kuis</div>
        </article>
      </div>

      {error && (
        <div className="admin-state admin-error" role="alert">
          <XCircle size={19} />
          {error}
        </div>
      )}

      {success && (
        <div className="quiz-feedback quiz-feedback-success" role="status">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <section className="card admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Daftar Pertanyaan</h3>
            <p>
              Soal aktif akan tersedia untuk proses kuis sebelum check-in.
            </p>
          </div>

          <span className="admin-count-chip">
            {questions.length} soal
          </span>
        </div>

        {loading ? (
          <div className="admin-state">
            <span className="admin-spinner" />
            Memuat bank soal...
          </div>
        ) : questions.length === 0 ? (
          <div className="quiz-empty">
            <BookOpen size={38} />
            <strong>Belum ada pertanyaan</strong>
            <span>
              Tambahkan soal pertama untuk mulai mengisi bank soal.
            </span>
            <button
              type="button"
              className="primary-btn"
              onClick={openAddForm}
            >
              Tambah Soal
            </button>
          </div>
        ) : (
          <div className="quiz-question-list">
            {questions.map((question, index) => {
              const options = Array.isArray(question.options)
                ? question.options
                : [];

              return (
                <article className="quiz-question-card" key={question.id}>
                  <div className="quiz-question-top">
                    <div className="quiz-question-number">
                      Soal {index + 1}
                    </div>

                    <span
                      className={`admin-status ${
                        question.isActive === false
                          ? 'is-inactive'
                          : 'is-active'
                      }`}
                    >
                      <span />
                      {question.isActive === false ? 'Nonaktif' : 'Aktif'}
                    </span>
                  </div>

                  <h4>{question.question || 'Pertanyaan tanpa judul'}</h4>

                  <div className="quiz-question-options">
                    {options.map((option, optionIndex) => {
                      const isCorrect =
                        optionIndex === question.correctAnswer;

                      return (
                        <div
                          key={optionIndex}
                          className={
                            isCorrect
                              ? 'quiz-answer-correct'
                              : 'quiz-answer-option'
                          }
                        >
                          <span>
                            {String.fromCharCode(65 + optionIndex)}.
                          </span>
                          <span>{option}</span>
                          {isCorrect && <CheckCircle2 size={16} />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="quiz-question-actions">
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => handleToggle(question)}
                    >
                      {question.isActive === false ? (
                        <>
                          <ToggleLeft size={17} />
                          Aktifkan
                        </>
                      ) : (
                        <>
                          <ToggleRight size={17} />
                          Nonaktifkan
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEditForm(question)}
                      title="Edit pertanyaan"
                      aria-label="Edit pertanyaan"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      className="icon-btn danger-btn"
                      onClick={() => handleDelete(question)}
                      disabled={deletingId === question.id}
                      title="Hapus pertanyaan"
                      aria-label="Hapus pertanyaan"
                    >
                      {deletingId === question.id ? (
                        <LoaderCircle size={17} className="quiz-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
