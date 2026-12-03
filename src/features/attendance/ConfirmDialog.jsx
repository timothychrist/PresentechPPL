import Dialog from '../../shared/Dialog.jsx';

export default function ConfirmDialog({ title, onCancel, onConfirm }) {
  return (
    <Dialog
      title={title}
      onClose={onCancel}
      actions={
        <>
          <button className="btn btn-text" onClick={onCancel}>Batal</button>
          <button className="btn btn-filled btn-pill" onClick={onConfirm}>Konfirmasi</button>
        </>
      }
    >
      Lanjutkan proses presensi? Lokasi perangkat akan diperiksa oleh sistem.
    </Dialog>
  );
}
