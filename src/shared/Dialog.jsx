
import { useEffect } from 'react';

export default function Dialog({
  title,
  children,
  actions,
  onClose,
  closeOnOverlay = true,
  closeOnEscape = true,
}) {
  useEffect(() => {
    if (!onClose || !closeOnEscape) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, closeOnEscape]);

  const handleOverlayClick = (event) => {
    if (
      closeOnOverlay &&
      onClose &&
      event.target === event.currentTarget
    ) {
      onClose();
    }
  };

  return (
    <div
      className="scrim"
      onClick={handleOverlayClick}
    >
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <h2>{title}</h2>

        <p>{children}</p>

        <div className="dialog-actions">
          {actions}
        </div>
      </div>
    </div>
  );
}
