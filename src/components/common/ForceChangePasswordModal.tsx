// ==========================================================================
// APAG-SIS-Unified | Force Change Password Modal (First Login Enforcement)
// ==========================================================================

import React, { useState } from 'react';
import { KeyRound, ShieldAlert, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validatePasswordStrength } from '../../utils/passwordPolicy';
import { Utils } from '../../utils/utils';

export const ForceChangePasswordModal: React.FC = () => {
  const { user, changePassword, logout } = useAuth();
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!user) return null;

  const strength = validatePasswordStrength(newPwd, {
    username: user.username,
    currentPassword: currentPwd,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!strength.valid) {
      setErrorMsg(strength.errors[0] || 'Mật khẩu mới chưa đạt chuẩn bảo mật.');
      return;
    }
    if (newPwd !== confirmPwd) {
      setErrorMsg('Mật khẩu xác nhận không khớp.');
      return;
    }

    setBusy(true);
    const res = await changePassword(currentPwd, newPwd);
    setBusy(false);

    if (!res.success) {
      setErrorMsg(res.message);
      return;
    }
    Utils.showToast('Đổi mật khẩu thành công! Chào mừng bạn vào hệ thống.', 'success');
  };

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
      <div className="minimal-card" style={{ maxWidth: '460px', width: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div className="metric-icon-box bg-warning-soft">
            <ShieldAlert size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              Bắt buộc đổi mật khẩu lần đầu
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>
              Tài khoản: <strong>{user.fullName || user.username}</strong>
            </p>
          </div>
        </div>

        {errorMsg && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              background: 'var(--danger-bg)',
              border: '1px solid var(--danger-border)',
              color: 'var(--danger-text)',
              fontSize: '0.875rem',
              marginBottom: '14px',
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label className="form-label" htmlFor="force-cur-pwd">
              Mật khẩu hiện tại / mặc định
            </label>
            <input
              id="force-cur-pwd"
              type={showPwd ? 'text' : 'password'}
              className="form-control"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="form-label" htmlFor="force-new-pwd">
              Mật khẩu mới (tối thiểu 8 ký tự, chữ hoa, thường, số)
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="force-new-pwd"
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                aria-label={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="force-confirm-pwd">
              Xác nhận mật khẩu mới
            </label>
            <input
              id="force-confirm-pwd"
              type={showPwd ? 'text' : 'password'}
              className="form-control"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '8px' }}>
            <button type="button" className="btn btn-secondary" onClick={logout} disabled={busy}>
              Đăng xuất
            </button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              <KeyRound size={16} />
              <span>{busy ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
