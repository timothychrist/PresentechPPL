
import Dialog from '../../shared/Dialog.jsx';

export default function ConfirmDialog({
  title,
  onCancel,
  onConfirm,
  submitting = false,
}) {
  return (
    <Dialog
      title={title}
      onClose={submitting ? undefined : onCancel}
      closeOnOverlay={!submitting}
      closeOnEscape={!submitting}
      actions={
        <>
          <button
            type="button"
            className="btn btn-text"
            onClick={onCancel}
            disabled={submitting}
          >
            Batal
          </button>

          <button
            type="button"
            className="btn btn-filled"
            onClick={onConfirm}
            disabled={submitting}
          >
            {submitting ? 'Memproses...' : 'Konfirmasi'}
          </button>
        </>
      }
    >
      Lanjutkan proses presensi? Waktu kehadiran akan
      disimpan ke Firebase tanpa pemeriksaan GPS atau
      validasi geofence.
    </Dialog>
  );
}
