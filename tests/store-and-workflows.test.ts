import { describe, it, expect } from 'vitest';
import { useUnifiedStore } from '../src/store/useUnifiedStore';
import { INITIAL_FORMS_CATALOG } from '../src/data/formsCatalog';
import type { User } from '../src/types';

const studentUser: User = {
  id: 'usr_student_1',
  username: '2505HTTB012',
  studentId: '2505HTTB012',
  name: 'Trần Mạnh Hà',
  fullName: 'Trần Mạnh Hà',
  email: 'ha.tran@apag.edu.vn',
  role: 'student',
  class: '25HTTB01',
};

const advisorUser: User = {
  id: 'usr_advisor_1',
  username: 'advisor',
  name: 'Nguyễn Năng Thành',
  fullName: 'Nguyễn Năng Thành',
  email: 'thanh.nguyen@apag.edu.vn',
  role: 'advisor',
  advisorClasses: ['25HTTB01'],
};

const adminUser: User = {
  id: 'usr_admin_1',
  username: 'KHOA01',
  name: 'Hoàng Quốc Việt',
  fullName: 'Hoàng Quốc Việt',
  email: 'viet.hoang@apag.edu.vn',
  role: 'admin',
  isSysAdmin: true,
};

describe('Unified Store Workflows', () => {
  it('có đủ 48 biểu mẫu chính thức', () => {
    expect(INITIAL_FORMS_CATALOG).toHaveLength(48);
  });

  it('luồng đơn 2 cấp chặn Khoa duyệt tắt khi đang ở CHO_CVHT và duyệt đúng thứ tự (HIGH-09)', async () => {
    const store = useUnifiedStore.getState();
    const form2Tier = store.formsCatalog.find((f) => f.code === 'BM-A.01')!;
    const sub = await store.submitFormRequest({
      form: form2Tier,
      student: studentUser,
      reason: 'Xin đăng ký bổ sung học phần',
      attachments: [],
    });
    expect(sub.currentStep).toBe('CHO_CVHT');

    await expect(
      store.facultyReviewSubmission({ submissionId: sub.id, decision: 'DA_DUYET', note: 'Duyệt tắt', actor: adminUser })
    ).rejects.toThrow();

    const afterAdv = await store.advisorReviewSubmission({
      submissionId: sub.id,
      decision: 'DA_DUYET',
      note: 'CVHT đồng ý',
      actor: advisorUser,
    });
    expect(afterAdv.currentStep).toBe('CHO_KHOA');

    const afterFac = await store.facultyReviewSubmission({
      submissionId: sub.id,
      decision: 'DA_DUYET',
      note: 'Khoa phê duyệt',
      actor: adminUser,
    });
    expect(afterFac.currentStep).toBe('HOAN_TAT');
  });

  it('tin nhắn chat 1-1 gửi thông báo SPECIFIC_USER và cập nhật trạng thái đã đọc (MED-02, MED-05)', () => {
    const store = useUnifiedStore.getState();
    const msg = store.sendDirectMessage({
      studentCode: '2505HTTB012',
      studentName: 'Trần Mạnh Hà',
      classCode: '25HTTB01',
      channel: 'FACULTY',
      message: 'Khoa đã tiếp nhận hồ sơ của em.',
      sender: adminUser,
    });
    expect(msg.isRead).toBe(false);

    const latestNotif = useUnifiedStore.getState().notifications[0];
    expect(latestNotif.targetAudience).toBe('SPECIFIC_USER');
    expect(latestNotif.recipientUsername).toBe('2505HTTB012');

    store.markConversationRead('2505HTTB012', 'FACULTY', 'student');
    const updated = useUnifiedStore.getState().chatMessages.find((m) => m.id === msg.id);
    expect(updated?.isRead).toBe(true);
  });
});
