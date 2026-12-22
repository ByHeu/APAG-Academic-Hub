// ==========================================================================
// APAG-SIS-Unified | Global React ErrorBoundary
// ==========================================================================

import React from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Lỗi hiển thị giao diện không xác định.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('[APAG-SIS ErrorBoundary]', error?.message, info?.componentStack?.slice(0, 300));
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--background)',
            padding: '24px',
          }}
        >
          <div className="minimal-card" style={{ maxWidth: '480px', width: '100%', textAlign: 'center' }}>
            <div className="metric-icon-box bg-danger-soft" style={{ margin: '0 auto 14px' }}>
              <AlertOctagon size={22} />
            </div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Đã xảy ra sự cố hiển thị
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: 1.55 }}>
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: '16px' }}
              onClick={() => window.location.reload()}
            >
              <RotateCcw size={16} />
              <span>Tải lại trang</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
