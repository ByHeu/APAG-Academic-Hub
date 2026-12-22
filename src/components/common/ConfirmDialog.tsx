// ==========================================================================
// APAG-SIS-Unified | Strictly Typed ConfirmDialog
// ==========================================================================

import React from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy bỏ',
  variant = 'danger',
  busy = false,
  onConfirm,
  onCancel,
}) => {
  const btnClass =
    variant === 'warning'
      ? 'btn btn-warning'
      : variant === 'primary'
        ? 'btn btn-primary'
        : 'btn btn-danger';

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={onCancel}
      disableClose={busy}
      titleId="apag-confirm-dialog-title"
      maxWidth="460px"
    >
      <div style={{ padding: '22px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
          <div
            className={`metric-icon-box ${
              variant === 'warning'
                ? 'bg-warning-soft'
                : variant === 'primary'
                  ? 'bg-primary-soft'
                  : 'bg-danger-soft'
            }`}
          >
            <AlertTriangle size={20} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3
              id="apag-confirm-dialog-title"
              style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}
            >
              {title}
            </h3>
            <p
              style={{
                marginTop: '8px',
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.55,
                whiteSpace: 'pre-line',
              }}
            >
              {description}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Đóng hộp thoại xác nhận"
            className="btn btn-ghost btn-sm"
            style={{ padding: '6px', minWidth: '34px' }}
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            marginTop: '20px',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <button type="button" className="btn btn-secondary" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={btnClass} disabled={busy} onClick={onConfirm}>
            {busy && <Loader2 size={15} className="spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </ModalDialog>
  );
};
