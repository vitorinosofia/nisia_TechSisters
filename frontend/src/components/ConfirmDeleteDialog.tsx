import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDeleteDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  open,
  title,
  description,
  confirmLabel = 'Excluir conta',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cancelButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !loading) onCancel();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[100] bg-[#251823]/55 px-4 flex items-center justify-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) onCancel();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-description"
        className="w-full max-w-md rounded-[20px] border border-[#1F1F1F] bg-[#FFFDFA] p-5 sm:p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="w-11 h-11 rounded-full bg-[#FCE9EB] border border-[#8E213C]/30 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-[#8E213C]" aria-hidden="true" />
          </div>
          <button
            type="button"
            ref={cancelButtonRef}
            onClick={onCancel}
            disabled={loading}
            aria-label="Fechar confirmação"
            className="w-9 h-9 rounded-full border border-[#DACECA] inline-flex items-center justify-center text-[#57454F] disabled:opacity-50"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <h2 id="confirm-delete-title" className="mt-4 text-xl font-extrabold text-[#251823]">
          {title}
        </h2>
        <p id="confirm-delete-description" className="mt-2 text-sm leading-relaxed text-[#57454F]">
          {description}
        </p>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="nisia-btn-secondary justify-center disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="min-h-[44px] rounded-full border border-[#1F1F1F] bg-[#8E213C] px-5 text-sm font-extrabold text-white disabled:opacity-50"
          >
            {loading ? 'Excluindo...' : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}
