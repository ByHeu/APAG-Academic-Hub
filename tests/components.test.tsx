import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { ConfirmDialog } from '../src/components/common/ConfirmDialog';
import { Utils } from '../src/utils/utils';

describe('Components & XSS Guards', () => {
  it('ConfirmDialog đóng được khi bấm Hủy bỏ và khóa khi busy=true (HIGH-02)', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    const { rerender } = render(
      <ConfirmDialog
        isOpen={true}
        title="Xác nhận xóa"
        description="Nội dung cảnh báo"
        onCancel={onCancel}
        onConfirm={onConfirm}
        busy={false}
      />
    );

    expect(screen.getByText('Nội dung cảnh báo')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hủy bỏ/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    rerender(
      <ConfirmDialog
        isOpen={true}
        title="Xác nhận xóa"
        description="Đang xử lý"
        onCancel={onCancel}
        onConfirm={onConfirm}
        busy={true}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Hủy bỏ/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('Utils.showToast không thực thi thẻ HTML/script (XSS fix)', () => {
    Utils.showToast('<img src=x onerror=alert(1)>', 'info', 50);
    const root = document.getElementById('toast-root');
    expect(root?.querySelector('img')).toBeNull();
    expect(root?.textContent).toContain('<img src=x onerror=alert(1)>');
  });
});
