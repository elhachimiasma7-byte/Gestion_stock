import { useEffect } from 'react';
import { IconX } from './Icons';

export default function Modal({ title, eyebrow, onClose, children }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#e5e0d7] px-6 py-4">
          <div>
            {eyebrow && <p className="eyebrow mb-0.5">{eyebrow}</p>}
            <h2 className="text-lg font-bold tracking-tight text-[#1e1d1b]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#78736b] transition hover:bg-[#efebe4] hover:text-[#1e1d1b]"
            aria-label="Fermer"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
