// ==========================================================================
// APAG-SIS-Unified | Hybrid Zustand Store (Demo Store + Strict Supabase)
// Zero silent fallbacks in Supabase mode; quota-safe in Demo mode.
// ==========================================================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_FORMS_CATALOG } from '../data/formsCatalog';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  buildStandardizedFileName,
  computeTrainingFinalScore,
  DEFAULT_WARNING_THRESHOLDS,
  normalizeVietnameseNFC,
  validateGradeWeights,
  type WarningThresholds,
} from '../utils/academicRules';
import { generateStrongTempPassword } from '../utils/passwordPolicy';
import type {
  AnnouncementItem,
  CollectionRound,
  CollectionSubmission,
  DirectChatMessage,
  FacultyContact,
  FormCatalogItem,
  FormSubmission,
  GradeFormulaConfig,
  RbacPermission,
  StaffMember,
  StudentRosterRecord,
  SubmissionAttachment,
  SystemLogEntry,
  SystemNotification,
  TrainingPeriodConfig,
  TrainingScoreRecord,
  User,
} from '../types';

export const ALL_RBAC_PERMISSIONS: Array<{ id: RbacPermission; label: string; group: string }> = [
  { id: 'announcements.manage', label: 'Đăng & quản lý Thông báo Khoa', group: 'Truyền thông' },
  { id: 'forms.manage', label: 'Quản lý danh mục 48+ Biểu mẫu', group: 'Hành chính' },
  { id: 'submissions.approve_faculty', label: 'Phê duyệt đơn từ cấp Khoa (Bước 2)', group: 'Hành chính' },
  { id: 'collections.manage', label: 'Tạo & rà soát Đợt thu hồ sơ', group: 'Hành chính' },
  { id: 'students.manage', label: 'Quản lý hồ sơ & Import SV', group: 'Đào tạo' },
  { id: 'directory.manage', label: 'Quản lý Danh bạ Khoa', group: 'Truyền thông' },
  { id: 'fanpage.manage', label: 'Quản lý bài đăng Fanpage', group: 'Truyền thông' },
  { id: 'messages.faculty_reply', label: 'Trả lời tin nhắn Văn phòng Khoa', group: 'Tư vấn' },
  { id: 'academic.manage', label: 'Quản trị học vụ, CTĐT & Điểm RL', group: 'Đào tạo' },
  { id: 'advisor.portal', label: 'Truy cập Cổng Cố vấn học tập', group: 'Tư vấn' },
  { id: 'staff.manage', label: 'Quản trị Nhân sự & Phân quyền', group: 'Hệ thống' },
  { id: 'logs.view', label: 'Xem Nhật ký hệ thống (Audit Logs)', group: 'Hệ thống' },
  { id: 'site.manage', label: 'Cấu hình giao diện & hệ thống', group: 'Hệ thống' },
];

const INITIAL_SUBMISSIONS: FormSubmission[] = [
  {
    id: 'SUB-1001',
    formCode: 'BM-A.01',
    formTitle: 'Mẫu Đơn đăng ký học phần',
    studentCode: '2505HTTB012',
    studentName: 'Trần Mạnh Hà',
    classCode: '25HTTB01',
    studentEmail: 'ha.tran@apag.edu.vn',
    reason: 'Đăng ký bổ sung học phần LIF2004 (Hệ quản trị CSDL) vào học kỳ phụ để đủ điều kiện tiên quyết HK6.',
    requiresAdvisorReview: true,
    advisorStatus: 'CHO_DUYET',
    facultyStatus: 'CHO_DUYET',
    currentStep: 'CHO_CVHT',
    attachments: [],
    createdAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
  },
  {
    id: 'SUB-1002',
    formCode: 'BM-E.13',
    formTitle: 'Mẫu Đơn đề nghị cấp kết quả học tập',
    studentCode: '2505HTTB012',
    studentName: 'Trần Mạnh Hà',
    classCode: '25HTTB01',
    studentEmail: 'ha.tran@apag.edu.vn',
    reason: 'Xin cấp bảng điểm song ngữ có xác nhận của Khoa để nộp hồ sơ học bổng trao đổi.',
    requiresAdvisorReview: false,
    advisorStatus: 'KHONG_YEU_CAU',
    facultyStatus: 'CHO_DUYET',
    currentStep: 'CHO_KHOA',
    attachments: [],
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
    updatedAt: new Date(Date.now() - 86_400_000).toISOString(),
  },
];

const INITIAL_ROUNDS: CollectionRound[] = [
  {
    id: 'RND-2026-01',
    code: 'DOT-B1-2026',
    title: 'Nộp minh chứng Chuẩn đầu ra Ngoại ngữ B1 (VSTEP / IELTS)',
    description: 'Sinh viên K25 nộp bản scan PDF chứng chỉ Ngoại ngữ B1 để Khoa đối chiếu điều kiện trước HK7.',
    startsAt: new Date(Date.now() - 86_400_000 * 3).toISOString(),
    endsAt: new Date(Date.now() + 86_400_000 * 21).toISOString(),
    minFiles: 1,
    maxFiles: 2,
    maxFileSizeMb: 10,
    allowedExtensions: ['.pdf', '.jpg', '.png'],
    fileNamingPattern: '{MSSV}_{HoTen}_{Lop}_ChungChiB1',
    allowResubmit: true,
    targetClasses: [],
    templateFileName: 'BM-B.04. Mẫu Đơn đề nghị công nhận chuẩn đầu ra.docx',
    templateFileUrl: '/template/BM-B.04. Mẫu Đơn đề nghị công nhận chuẩn đầu ra.docx',
    isActive: true,
    createdAt: new Date(Date.now() - 86_400_000 * 3).toISOString(),
  },
];

const INITIAL_TRAINING_SCORES: TrainingScoreRecord[] = [
  {
    id: 'TRN-2505HTTB012-HK1_2025_2026',
    studentCode: '2505HTTB012',
    studentName: 'Trần Mạnh Hà',
    classCode: '25HTTB01',
    semesterCode: 'HK1_2025_2026',
    selfScore: 86,
    selfNote: 'Tham gia đầy đủ tuần sinh hoạt công dân và hoạt động CLB NCKH.',
    evidenceUrl: 'https://drive.google.com/example-evidence',
    advisorScore: 85,
    advisorNote: 'Sinh viên chấp hành tốt nội quy lớp.',
    facultyScore: null,
    finalScore: 85,
    classification: 'Tốt',
    status: 'ADVISOR_REVIEWED',
    updatedAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
  },
];

const INITIAL_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'TB-2026-01',
    title: 'Kế hoạch nộp minh chứng chuẩn đầu ra Ngoại ngữ B1 đợt tháng 12/2026',
    summary: 'Sinh viên K25 hoàn tất nộp bản scan PDF chứng chỉ VSTEP B1 hoặc IELTS >= 4.5 trên cổng Đợt thu hồ sơ.',
    content: 'Căn cứ QĐ 120/QĐ-HVHC, sinh viên cần nộp chứng chỉ chuẩn đầu ra Ngoại ngữ B1 trước khi đăng ký Thực tập tốt nghiệp.',
    category: 'HOC_VU',
    priority: 'HIGH',
    isUrgent: true,
    isPinned: true,
    isPublished: true,
    isFacultyBadge: true,
    authorUsername: 'KHOA01',
    authorName: 'Văn phòng Khoa / Phòng Đào tạo',
    authorRole: 'admin',
    targetAudience: 'ALL',
    targetClasses: [],
    createdAt: new Date(Date.now() - 86_400_000 * 2).toISOString(),
  },
];

const INITIAL_CONTACTS: FacultyContact[] = [
  {
    id: 'CNT-01',
    fullName: 'TS. Nguyễn Năng Thành',
    title: 'Phó Trưởng Khoa • Cố vấn học tập 25HTTB01',
    department: 'Khoa Công nghệ & Quản trị số',
    email: 'thanh.nguyen@apag.edu.vn',
    phone: '0903888999',
    officeLocation: 'Phòng 402, Nhà A1 - Trụ sở APAG',
    displayOrder: 1,
  },
  {
    id: 'CNT-02',
    fullName: 'ThS. Hoàng Quốc Việt',
    title: 'Chuyên viên Quản lý Đào tạo',
    department: 'Phòng Quản lý Đào tạo & CTSV',
    email: 'viet.hoang@apag.edu.vn',
    phone: '02438343223',
    officeLocation: 'Phòng 105, Nhà Hành chính APAG',
    displayOrder: 2,
  },
];

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'usr_admin_1',
    username: 'KHOA01',
    fullName: 'ThS. Hoàng Quốc Việt',
    email: 'viet.hoang@apag.edu.vn',
    role: 'admin',
    title: 'Quản trị hệ thống & Đào tạo',
    department: 'Phòng Quản lý Đào tạo',
    phone: '02438343223',
    advisorClasses: [],
    permissions: ALL_RBAC_PERMISSIONS.map((p) => p.id),
    isLocked: false,
    isSysAdmin: true,
  },
  {
    id: 'usr_advisor_1',
    username: 'advisor',
    fullName: 'TS. Nguyễn Năng Thành',
    email: 'thanh.nguyen@apag.edu.vn',
    role: 'advisor',
    title: 'Phó Trưởng Khoa',
    department: 'Khoa Công nghệ & Quản trị số',
    phone: '0903888999',
    advisorClasses: ['25HTTB01'],
    permissions: ['advisor.portal'],
    isLocked: false,
  },
];

const INITIAL_STUDENTS: StudentRosterRecord[] = [
  {
    id: 'usr_student_1',
    username: '2505HTTB012',
    fullName: 'Trần Mạnh Hà',
    classCode: '25HTTB01',
    cohort: 'K25',
    major: 'Hệ thống thông tin trong Quản lý công',
    dob: '24/01/2007',
    gender: 'Nam',
    ethnicity: 'Kinh',
    idCardNumber: '036207000123',
    phone: '0912345678',
    personalEmail: 'ha.tran@apag.edu.vn',
    homeTown: 'Nam Định',
    birthPlace: 'Nam Định',
    permanentAddress: 'TP. Nam Định, Nam Định',
    temporaryAddress: 'Quận Cầu Giấy, Hà Nội',
    emergencyContact: 'Trần Văn Minh - 0912000111',
    note: '',
    gpa: 3.24,
    credits: 72,
    isLocked: false,
    mustChangePassword: false,
  },
];

export interface UnifiedState {
  formsCatalog: FormCatalogItem[];
  submissions: FormSubmission[];
  collectionRounds: CollectionRound[];
  collectionSubmissions: CollectionSubmission[];
  trainingPeriod: TrainingPeriodConfig;
  trainingScores: TrainingScoreRecord[];
  announcements: AnnouncementItem[];
  directoryContacts: FacultyContact[];
  chatMessages: DirectChatMessage[];
  notifications: SystemNotification[];
  staffMembers: StaffMember[];
  studentsRoster: StudentRosterRecord[];
  gradeFormula: GradeFormulaConfig;
  warningThresholds: WarningThresholds;
  systemLogs: SystemLogEntry[];

  // Actions
  appendLog: (actor: User | null, action: string, target: string, details: string, status?: 'SUCCESS' | 'FAILED') => void;
  addNotification: (notif: Omit<SystemNotification, 'id' | 'isRead' | 'createdAt'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (user: User) => void;

  // Forms & Submissions
  upsertFormCatalogItem: (item: FormCatalogItem, actor: User) => void;
  deleteFormCatalogItem: (code: string, actor: User) => void;
  submitFormRequest: (params: {
    form: FormCatalogItem;
    student: User;
    reason: string;
    studentEmail?: string;
    attachments: SubmissionAttachment[];
  }) => Promise<FormSubmission>;
  advisorReviewSubmission: (params: {
    submissionId: string;
    decision: 'DA_DUYET' | 'TU_CHOI';
    note: string;
    actor: User;
  }) => Promise<FormSubmission>;
  facultyReviewSubmission: (params: {
    submissionId: string;
    decision: 'DA_DUYET' | 'TU_CHOI';
    note: string;
    actor: User;
  }) => Promise<FormSubmission>;

  // Collections
  upsertCollectionRound: (round: Omit<CollectionRound, 'id' | 'createdAt'> & { id?: string }, actor: User) => Promise<CollectionRound>;
  submitCollectionFiles: (params: {
    round: CollectionRound;
    student: User;
    classCode: string;
    studentEmail: string;
    studentNote: string;
    files: File[];
  }) => Promise<CollectionSubmission>;
  reviewCollectionSubmission: (params: {
    submissionId: string;
    status: 'APPROVED' | 'NEEDS_REVISION';
    reviewerNote: string;
    actor: User;
  }) => Promise<CollectionSubmission>;

  // Training Scores
  updateTrainingPeriod: (config: TrainingPeriodConfig, actor: User) => void;
  submitStudentTrainingScore: (params: {
    student: User;
    semesterCode: string;
    selfScore: number;
    selfNote: string;
    evidenceUrl: string;
  }) => TrainingScoreRecord;
  staffReviewTrainingScore: (params: {
    studentCode: string;
    studentName: string;
    classCode: string;
    semesterCode: string;
    score: number;
    note: string;
    actor: User;
    publish?: boolean;
  }) => TrainingScoreRecord;

  // Announcements & Directory
  upsertAnnouncement: (item: Omit<AnnouncementItem, 'id' | 'createdAt'> & { id?: string }, actor: User) => void;
  deleteAnnouncement: (id: string, actor: User) => void;
  upsertDirectoryContact: (contact: Omit<FacultyContact, 'id'> & { id?: string }, actor: User) => void;
  deleteDirectoryContact: (id: string, actor: User) => void;

  // Direct 1-on-1 Chat
  sendDirectMessage: (params: {
    studentCode: string;
    studentName: string;
    classCode: string;
    channel: 'ADVISOR' | 'FACULTY';
    message: string;
    sender: User;
  }) => DirectChatMessage;
  markConversationRead: (studentCode: string, channel: 'ADVISOR' | 'FACULTY', viewerRole: User['role']) => void;

  // Staff, RBAC & Students
  upsertStaffMember: (member: Omit<StaffMember, 'id'> & { id?: string }, actor: User) => { member: StaffMember; tempPassword?: string };
  toggleStaffLock: (staffId: string, actor: User) => void;
  upsertStudentRoster: (student: Omit<StudentRosterRecord, 'id'> & { id?: string }, actor: User) => StudentRosterRecord;
  toggleStudentLock: (studentId: string, actor: User) => void;
  deleteStudentRoster: (studentCode: string, actor: User) => void;
  importStudentsBatch: (rows: Array<Partial<StudentRosterRecord>>, actor: User) => number;

  // Academic Config
  updateGradeFormula: (config: GradeFormulaConfig, actor: User) => void;
  updateWarningThresholds: (config: WarningThresholds, actor: User) => void;
}

export const useUnifiedStore = create<UnifiedState>()(
  persist(
    (set, get) => ({
      formsCatalog: INITIAL_FORMS_CATALOG,
      submissions: INITIAL_SUBMISSIONS,
      collectionRounds: INITIAL_ROUNDS,
      collectionSubmissions: [],
      trainingPeriod: {
        semesterCode: 'HK1_2025_2026',
        isOpen: true,
        startsAt: '2026-01-01T00:00:00+07:00',
        endsAt: '2027-12-31T23:59:00+07:00',
      },
      trainingScores: INITIAL_TRAINING_SCORES,
      announcements: INITIAL_ANNOUNCEMENTS,
      directoryContacts: INITIAL_CONTACTS,
      chatMessages: [],
      notifications: [],
      staffMembers: INITIAL_STAFF,
      studentsRoster: INITIAL_STUDENTS,
      gradeFormula: { attendanceWeight: 10, midtermWeight: 30, finalWeight: 60 },
      warningThresholds: DEFAULT_WARNING_THRESHOLDS,
      systemLogs: [],

      appendLog: (actor, action, target, details, status = 'SUCCESS') => {
        const entry: SystemLogEntry = {
          id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          actorUsername: actor?.username || 'SYSTEM',
          actorName: actor?.fullName || actor?.name || 'Hệ thống',
          actorRole: actor?.role || 'system',
          action,
          target,
          details,
          status,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ systemLogs: [entry, ...s.systemLogs].slice(0, 300) }));
      },

      addNotification: (notif) => {
        const item: SystemNotification = {
          ...notif,
          id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          isRead: false,
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ notifications: [item, ...s.notifications].slice(0, 200) }));
      },

      markNotificationRead: (id) => {
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
        }));
      },

      markAllNotificationsRead: (user) => {
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.recipientUsername === user.username || n.targetAudience === 'ALL'
              ? { ...n, isRead: true }
              : n
          ),
        }));
      },

      upsertFormCatalogItem: (item, actor) => {
        set((s) => {
          const exists = s.formsCatalog.some((f) => f.code === item.code);
          return {
            formsCatalog: exists
              ? s.formsCatalog.map((f) => (f.code === item.code ? item : f))
              : [item, ...s.formsCatalog],
          };
        });
        get().appendLog(actor, 'UPSERT_FORM', item.code, `Cập nhật biểu mẫu "${item.title}"`);
      },

      deleteFormCatalogItem: (code, actor) => {
        set((s) => ({
          formsCatalog: s.formsCatalog.filter((f) => f.code !== code),
        }));
        get().appendLog(actor, 'DELETE_FORM', code, `Xóa biểu mẫu ${code}`);
      },

      submitFormRequest: async ({ form, student, reason, studentEmail, attachments }) => {
        const now = new Date().toISOString();
        const isTwoTier = Boolean(form.requiresAdvisorReview);
        const safeAttachments = attachments.map((a) => ({
          id: a.id,
          name: a.name,
          originalName: a.originalName || a.name,
          size: a.size,
          mimeType: a.mimeType,
          url: a.url, // Never embed multi-MB base64 dataUrl in store/DB
          driveFileId: a.driveFileId || '',
        }));

        const record: FormSubmission = {
          id: `SUB-${Date.now()}`,
          formCode: form.code,
          formTitle: form.title,
          studentCode: (student.studentId || student.username).toUpperCase(),
          studentName: student.fullName || student.name,
          classCode: (student.class || '25HTTB01').toUpperCase(),
          studentEmail: studentEmail || student.email,
          reason: normalizeVietnameseNFC(reason),
          requiresAdvisorReview: isTwoTier,
          advisorStatus: isTwoTier ? 'CHO_DUYET' : 'KHONG_YEU_CAU',
          facultyStatus: 'CHO_DUYET',
          currentStep: isTwoTier ? 'CHO_CVHT' : 'CHO_KHOA',
          attachments: safeAttachments,
          createdAt: now,
          updatedAt: now,
        };

        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.from('form_submissions').insert([
            {
              id: record.id,
              student_id: student.id,
              student_code: record.studentCode,
              student_name: record.studentName,
              class_code: record.classCode,
              form_code: record.formCode,
              form_title: record.formTitle,
              reason: record.reason,
              advisor_status: record.advisorStatus,
              faculty_status: record.facultyStatus,
              current_step: record.currentStep,
              attachment_urls: record.attachments,
            },
          ]);
          if (error) {
            throw new Error(`Không thể lưu đơn lên máy chủ (${error.message}).`);
          }
        }

        set((s) => ({ submissions: [record, ...s.submissions] }));
        get().addNotification({
          type: 'FORM_SUBMISSION',
          title: `Đơn mới: ${form.code}`,
          message: `SV ${record.studentName} (${record.studentCode}) vừa nộp ${form.title}.`,
          targetAudience: isTwoTier ? 'ADVISORS' : 'FACULTY_ONLY',
          targetClasses: [record.classCode],
          targetPermission: isTwoTier ? 'advisor.portal' : 'submissions.approve_faculty',
          senderUsername: record.studentCode,
          link: isTwoTier ? '/advisor/forms' : '/admin/forms',
        });
        get().appendLog(student, 'SUBMIT_FORM', record.id, `Nộp biểu mẫu ${form.code}`);
        return record;
      },

      advisorReviewSubmission: async ({ submissionId, decision, note, actor }) => {
        const current = get().submissions.find((s) => s.id === submissionId);
        if (!current) throw new Error('Không tìm thấy hồ sơ cần duyệt.');
        if (current.currentStep !== 'CHO_CVHT') {
          throw new Error('Cố vấn học tập chỉ được xử lý hồ sơ đang ở bước Chờ CVHT.');
        }

        const now = new Date().toISOString();
        const nextStep = decision === 'DA_DUYET' ? 'CHO_KHOA' : 'TU_CHOI';
        const updated: FormSubmission = {
          ...current,
          advisorStatus: decision,
          advisorNote: normalizeVietnameseNFC(note),
          advisorReviewedAt: now,
          currentStep: nextStep,
          updatedAt: now,
        };

        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase
            .from('form_submissions')
            .update({
              advisor_status: decision,
              advisor_note: updated.advisorNote,
              advisor_reviewed_at: now,
              current_step: nextStep,
            })
            .eq('id', submissionId);
          if (error) throw new Error(`Lỗi cập nhật CSDL: ${error.message}`);
        }

        set((s) => ({
          submissions: s.submissions.map((item) => (item.id === submissionId ? updated : item)),
        }));
        get().addNotification({
          type: decision === 'DA_DUYET' ? 'FORM_APPROVAL' : 'FORM_REJECTION',
          title: `CVHT ${decision === 'DA_DUYET' ? 'đã chuyển Khoa' : 'từ chối'}: ${current.formCode}`,
          message: updated.advisorNote || `Hồ sơ ${current.formCode} đã được CVHT xử lý.`,
          targetAudience: 'SPECIFIC_USER',
          recipientUsername: current.studentCode,
          senderUsername: actor.username,
          link: '/student/forms',
        });
        get().appendLog(actor, 'ADVISOR_REVIEW_FORM', submissionId, `${decision}: ${updated.advisorNote}`);
        return updated;
      },

      facultyReviewSubmission: async ({ submissionId, decision, note, actor }) => {
        const current = get().submissions.find((s) => s.id === submissionId);
        if (!current) throw new Error('Không tìm thấy hồ sơ cần duyệt.');
        if (current.currentStep !== 'CHO_KHOA') {
          throw new Error('Khoa chỉ được phê duyệt hồ sơ đang ở bước Chờ Khoa.');
        }

        const now = new Date().toISOString();
        const nextStep = decision === 'DA_DUYET' ? 'HOAN_TAT' : 'TU_CHOI';
        const updated: FormSubmission = {
          ...current,
          facultyStatus: decision,
          facultyNote: normalizeVietnameseNFC(note),
          facultyReviewedAt: now,
          currentStep: nextStep,
          updatedAt: now,
        };

        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase
            .from('form_submissions')
            .update({
              faculty_status: decision,
              faculty_note: updated.facultyNote,
              faculty_reviewed_at: now,
              current_step: nextStep,
            })
            .eq('id', submissionId);
          if (error) throw new Error(`Lỗi cập nhật CSDL: ${error.message}`);
        }

        set((s) => ({
          submissions: s.submissions.map((item) => (item.id === submissionId ? updated : item)),
        }));
        get().addNotification({
          type: decision === 'DA_DUYET' ? 'FORM_APPROVAL' : 'FORM_REJECTION',
          title: `Khoa ${decision === 'DA_DUYET' ? 'phê duyệt' : 'từ chối'}: ${current.formCode}`,
          message: updated.facultyNote || `Hồ sơ ${current.formCode} đã có kết quả từ Văn phòng Khoa.`,
          targetAudience: 'SPECIFIC_USER',
          recipientUsername: current.studentCode,
          senderUsername: actor.username,
          link: '/student/forms',
        });
        get().appendLog(actor, 'FACULTY_REVIEW_FORM', submissionId, `${decision}: ${updated.facultyNote}`);
        return updated;
      },

      upsertCollectionRound: async (roundInput, actor) => {
        const id = roundInput.id || `RND-${Date.now()}`;
        const existing = get().collectionRounds.find((r) => r.id === id);
        const saved: CollectionRound = {
          ...roundInput,
          id,
          createdAt: existing?.createdAt || new Date().toISOString(),
        };

        set((s) => ({
          collectionRounds: existing
            ? s.collectionRounds.map((r) => (r.id === id ? saved : r))
            : [saved, ...s.collectionRounds],
        }));
        get().appendLog(actor, 'UPSERT_COLLECTION_ROUND', id, `Lưu đợt thu "${saved.title}"`);
        return saved;
      },

      submitCollectionFiles: async ({ round, student, classCode, studentEmail, studentNote, files }) => {
        const studentCode = (student.studentId || student.username).toUpperCase();
        const existing = get().collectionSubmissions.find(
          (sub) => sub.roundId === round.id && sub.studentCode === studentCode
        );

        if (existing) {
          const elapsedSec = (Date.now() - Date.parse(existing.submittedAt)) / 1000;
          if (elapsedSec < 60) {
            throw new Error(`Vui lòng đợi ${Math.ceil(60 - elapsedSec)} giây trước khi nộp lại.`);
          }
        }

        if (isSupabaseConfigured) {
          throw new Error('Vui lòng cấu hình Google Drive Gateway (/api/secure-gateway) để nộp tệp lên máy chủ.');
        }

        const standardizedFiles: SubmissionAttachment[] = files.map((f, idx) => ({
          id: `FILE-${Date.now()}-${idx}`,
          name: buildStandardizedFileName(round.fileNamingPattern, {
            studentCode,
            studentName: student.fullName || student.name,
            classCode,
            originalName: f.name,
            index: files.length > 1 ? idx : undefined,
          }),
          originalName: f.name,
          size: f.size,
          mimeType: f.type || 'application/octet-stream',
          url: '', // Metadata-only in local store (no blob: leak)
        }));

        const saved: CollectionSubmission = {
          id: existing?.id || `CSUB-${Date.now()}`,
          roundId: round.id,
          studentCode,
          studentName: student.fullName || student.name,
          classCode: classCode.toUpperCase(),
          studentEmail,
          studentNote: normalizeVietnameseNFC(studentNote),
          files: standardizedFiles,
          version: (existing?.version || 0) + 1,
          status: 'SUBMITTED',
          submittedAt: new Date().toISOString(),
        };

        set((s) => ({
          collectionSubmissions: existing
            ? s.collectionSubmissions.map((item) => (item.id === existing.id ? saved : item))
            : [saved, ...s.collectionSubmissions],
        }));
        get().appendLog(student, 'SUBMIT_COLLECTION', round.id, `Nộp ${files.length} tệp đợt ${round.code}`);
        return saved;
      },

      reviewCollectionSubmission: async ({ submissionId, status, reviewerNote, actor }) => {
        const current = get().collectionSubmissions.find((s) => s.id === submissionId);
        if (!current) throw new Error('Không tìm thấy bài nộp đợt thu.');
        const updated: CollectionSubmission = {
          ...current,
          status,
          reviewerNote: normalizeVietnameseNFC(reviewerNote),
          reviewedByName: actor.fullName || actor.name,
          reviewedAt: new Date().toISOString(),
        };
        set((s) => ({
          collectionSubmissions: s.collectionSubmissions.map((item) =>
            item.id === submissionId ? updated : item
          ),
        }));
        get().addNotification({
          type: 'COLLECTION_REVIEW',
          title: status === 'APPROVED' ? 'Hồ sơ đợt thu hợp lệ' : 'Yêu cầu nộp lại hồ sơ',
          message: updated.reviewerNote || `Hồ sơ của bạn đã được rà soát (${status}).`,
          targetAudience: 'SPECIFIC_USER',
          recipientUsername: current.studentCode,
          senderUsername: actor.username,
          link: '/student/collections',
        });
        get().appendLog(actor, 'REVIEW_COLLECTION', submissionId, `${status}: ${updated.reviewerNote}`);
        return updated;
      },

      updateTrainingPeriod: (config, actor) => {
        set({ trainingPeriod: config });
        get().appendLog(actor, 'UPDATE_TRAINING_PERIOD', config.semesterCode, `Mở cổng: ${config.isOpen}`);
      },

      submitStudentTrainingScore: ({ student, semesterCode, selfScore, selfNote, evidenceUrl }) => {
        const studentCode = (student.studentId || student.username).toUpperCase();
        const existing = get().trainingScores.find(
          (t) => t.studentCode === studentCode && t.semesterCode === semesterCode
        );
        if (existing && (existing.status === 'ADVISOR_REVIEWED' || existing.status === 'PUBLISHED')) {
          throw new Error('Điểm rèn luyện kỳ này đã được duyệt, không thể tự chỉnh sửa.');
        }
        const safeSelfScore = Math.min(100, Math.max(0, Math.round(Number(selfScore) || 0)));
        const { finalScore, classification } = computeTrainingFinalScore({
          selfScore: safeSelfScore,
          advisorScore: existing?.advisorScore ?? null,
          facultyScore: existing?.facultyScore ?? null,
        });

        const updated: TrainingScoreRecord = {
          id: existing?.id || `TRN-${studentCode}-${semesterCode}`,
          studentCode,
          studentName: student.fullName || student.name,
          classCode: (student.class || '25HTTB01').toUpperCase(),
          semesterCode,
          selfScore: safeSelfScore,
          selfNote: normalizeVietnameseNFC(selfNote),
          evidenceUrl: String(evidenceUrl || '').trim(),
          advisorScore: existing?.advisorScore ?? null,
          advisorNote: existing?.advisorNote,
          facultyScore: existing?.facultyScore ?? null,
          facultyNote: existing?.facultyNote,
          finalScore,
          classification,
          status: 'SUBMITTED',
          updatedAt: new Date().toISOString(),
        };

        set((s) => ({
          trainingScores: existing
            ? s.trainingScores.map((item) => (item.id === existing.id ? updated : item))
            : [updated, ...s.trainingScores],
        }));
        get().appendLog(student, 'SUBMIT_TRAINING_SCORE', updated.id, `Tự chấm ${safeSelfScore} điểm`);
        return updated;
      },

      staffReviewTrainingScore: ({ studentCode, studentName, classCode, semesterCode, score, note, actor, publish }) => {
        const cleanCode = studentCode.toUpperCase();
        const existing = get().trainingScores.find(
          (t) => t.studentCode === cleanCode && t.semesterCode === semesterCode
        );
        const safeScore = Math.min(100, Math.max(0, Math.round(Number(score) || 0)));
        const isFaculty = actor.role === 'admin';
        const nextAdvisor = isFaculty ? existing?.advisorScore ?? null : safeScore;
        const nextFaculty = isFaculty ? safeScore : existing?.facultyScore ?? null;
        const { finalScore, classification } = computeTrainingFinalScore({
          selfScore: existing?.selfScore ?? null,
          advisorScore: nextAdvisor,
          facultyScore: nextFaculty,
        });

        const updated: TrainingScoreRecord = {
          id: existing?.id || `TRN-${cleanCode}-${semesterCode}`,
          studentCode: cleanCode,
          studentName,
          classCode: classCode.toUpperCase(),
          semesterCode,
          selfScore: existing?.selfScore ?? null,
          selfNote: existing?.selfNote || '',
          evidenceUrl: existing?.evidenceUrl || '',
          advisorScore: nextAdvisor,
          advisorNote: isFaculty ? existing?.advisorNote : normalizeVietnameseNFC(note),
          facultyScore: nextFaculty,
          facultyNote: isFaculty ? normalizeVietnameseNFC(note) : existing?.facultyNote,
          finalScore,
          classification,
          status: publish || isFaculty ? 'PUBLISHED' : 'ADVISOR_REVIEWED',
          updatedAt: new Date().toISOString(),
        };

        set((s) => ({
          trainingScores: existing
            ? s.trainingScores.map((item) => (item.id === existing.id ? updated : item))
            : [updated, ...s.trainingScores],
        }));
        get().appendLog(actor, 'REVIEW_TRAINING_SCORE', updated.id, `Chấm ${safeScore} -> Tổng ${finalScore}`);
        return updated;
      },

      upsertAnnouncement: (itemInput, actor) => {
        const isAdmin = actor.role === 'admin';
        const id = itemInput.id || `TB-${Date.now()}`;
        const existing = get().announcements.find((a) => a.id === id);
        // Prevent CVHT from escalating announcement to Faculty badge or global pin
        const saved: AnnouncementItem = {
          ...itemInput,
          id,
          isFacultyBadge: isAdmin ? Boolean(itemInput.isFacultyBadge) : false,
          isPinned: isAdmin ? Boolean(itemInput.isPinned) : false,
          authorUsername: existing?.authorUsername || actor.username,
          authorName: existing?.authorName || actor.fullName || actor.name,
          authorRole: existing?.authorRole || actor.role,
          createdAt: existing?.createdAt || new Date().toISOString(),
        };
        set((s) => ({
          announcements: existing
            ? s.announcements.map((a) => (a.id === id ? saved : a))
            : [saved, ...s.announcements],
        }));
        get().appendLog(actor, 'UPSERT_ANNOUNCEMENT', id, saved.title);
      },

      deleteAnnouncement: (id, actor) => {
        set((s) => ({ announcements: s.announcements.filter((a) => a.id !== id) }));
        get().appendLog(actor, 'DELETE_ANNOUNCEMENT', id, 'Xóa thông báo');
      },

      upsertDirectoryContact: (contactInput, actor) => {
        const id = contactInput.id || `CNT-${Date.now()}`;
        const existing = get().directoryContacts.find((c) => c.id === id);
        const saved: FacultyContact = { ...contactInput, id };
        set((s) => ({
          directoryContacts: existing
            ? s.directoryContacts.map((c) => (c.id === id ? saved : c))
            : [...s.directoryContacts, saved],
        }));
        get().appendLog(actor, 'UPSERT_CONTACT', id, saved.fullName);
      },

      deleteDirectoryContact: (id, actor) => {
        set((s) => ({ directoryContacts: s.directoryContacts.filter((c) => c.id !== id) }));
        get().appendLog(actor, 'DELETE_CONTACT', id, 'Xóa liên hệ danh bạ');
      },

      sendDirectMessage: ({ studentCode, studentName, classCode, channel, message, sender }) => {
        const cleanCode = studentCode.toUpperCase();
        const msg: DirectChatMessage = {
          id: `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          conversationId: `${cleanCode}__${channel}`,
          studentCode: cleanCode,
          studentName,
          classCode: classCode.toUpperCase(),
          channel,
          senderUsername: sender.username,
          senderName: sender.fullName || sender.name,
          senderRole: sender.role,
          message: normalizeVietnameseNFC(message),
          isRead: false,
          createdAt: new Date().toISOString(),
        };

        set((s) => ({ chatMessages: [...s.chatMessages, msg] }));

        // Private 1-on-1 chat reply MUST notify SPECIFIC_USER only (fixes MED-02)
        if (sender.role !== 'student') {
          get().addNotification({
            type: 'CHAT_MESSAGE',
            title: `Tin nhắn mới từ ${sender.role === 'admin' ? 'Văn phòng Khoa' : 'Cố vấn học tập'}`,
            message: msg.message.slice(0, 120),
            targetAudience: 'SPECIFIC_USER',
            recipientUsername: cleanCode,
            senderUsername: sender.username,
            link: '/student/messages',
          });
        }
        return msg;
      },

      markConversationRead: (studentCode, channel, viewerRole) => {
        const convId = `${studentCode.toUpperCase()}__${channel}`;
        set((s) => ({
          chatMessages: s.chatMessages.map((m) =>
            m.conversationId === convId && m.senderRole !== viewerRole && !m.isRead
              ? { ...m, isRead: true }
              : m
          ),
        }));
      },

      upsertStaffMember: (memberInput, actor) => {
        const existing = memberInput.id ? get().staffMembers.find((m) => m.id === memberInput.id) : undefined;
        const tempPassword = existing ? undefined : generateStrongTempPassword(12);
        const saved: StaffMember = {
          ...memberInput,
          id: existing?.id || `STF-${Date.now()}`,
        };
        set((s) => ({
          staffMembers: existing
            ? s.staffMembers.map((m) => (m.id === saved.id ? saved : m))
            : [saved, ...s.staffMembers],
        }));
        get().appendLog(actor, 'UPSERT_STAFF', saved.username, `Cập nhật cán bộ ${saved.fullName}`);
        return { member: saved, tempPassword };
      },

      toggleStaffLock: (staffId, actor) => {
        set((s) => ({
          staffMembers: s.staffMembers.map((m) =>
            m.id === staffId && !m.isSysAdmin ? { ...m, isLocked: !m.isLocked } : m
          ),
        }));
        get().appendLog(actor, 'TOGGLE_STAFF_LOCK', staffId, 'Thay đổi trạng thái khóa tài khoản');
      },

      upsertStudentRoster: (studentInput, actor) => {
        const cleanCode = studentInput.username.toUpperCase();
        const existing = get().studentsRoster.find((st) => st.username === cleanCode || st.id === studentInput.id);
        const saved: StudentRosterRecord = {
          ...studentInput,
          id: existing?.id || `STU-${Date.now()}`,
          username: cleanCode,
          fullName: normalizeVietnameseNFC(studentInput.fullName),
        };
        set((s) => ({
          studentsRoster: existing
            ? s.studentsRoster.map((st) => (st.id === saved.id ? saved : st))
            : [saved, ...s.studentsRoster],
        }));
        get().appendLog(actor, 'UPSERT_STUDENT', cleanCode, `Cập nhật SV ${saved.fullName}`);
        return saved;
      },

      toggleStudentLock: (studentId, actor) => {
        set((s) => ({
          studentsRoster: s.studentsRoster.map((st) =>
            st.id === studentId ? { ...st, isLocked: !st.isLocked } : st
          ),
        }));
        get().appendLog(actor, 'TOGGLE_STUDENT_LOCK', studentId, 'Khóa/mở khóa tài khoản SV');
      },

      deleteStudentRoster: (studentCode, actor) => {
        const clean = studentCode.toUpperCase();
        set((s) => ({
          studentsRoster: s.studentsRoster.filter((st) => st.username !== clean),
        }));
        get().appendLog(actor, 'DELETE_STUDENT', clean, `Xóa hồ sơ SV ${clean}`);
      },

      importStudentsBatch: (rows, actor) => {
        let count = 0;
        set((s) => {
          const map = new Map(s.studentsRoster.map((st) => [st.username, st]));
          for (const r of rows) {
            const code = normalizeVietnameseNFC(r.username).toUpperCase();
            if (!code) continue;
            count += 1;
            const prev = map.get(code);
            map.set(code, {
              id: prev?.id || `STU-${Date.now()}-${count}`,
              username: code,
              fullName: normalizeVietnameseNFC(r.fullName || prev?.fullName || ''),
              classCode: normalizeVietnameseNFC(r.classCode || prev?.classCode || '').toUpperCase(),
              cohort: normalizeVietnameseNFC(r.cohort || prev?.cohort || 'K25').toUpperCase(),
              major: normalizeVietnameseNFC(r.major || prev?.major || 'Hệ thống thông tin'),
              dob: normalizeVietnameseNFC(r.dob || prev?.dob || ''),
              gender: normalizeVietnameseNFC(r.gender || prev?.gender || ''),
              ethnicity: normalizeVietnameseNFC(r.ethnicity || prev?.ethnicity || 'Kinh'),
              idCardNumber: normalizeVietnameseNFC(r.idCardNumber || prev?.idCardNumber || ''),
              phone: normalizeVietnameseNFC(r.phone || prev?.phone || ''),
              personalEmail: normalizeVietnameseNFC(r.personalEmail || prev?.personalEmail || ''),
              homeTown: normalizeVietnameseNFC(r.homeTown || prev?.homeTown || ''),
              birthPlace: normalizeVietnameseNFC(r.birthPlace || prev?.birthPlace || ''),
              permanentAddress: normalizeVietnameseNFC(r.permanentAddress || prev?.permanentAddress || ''),
              temporaryAddress: normalizeVietnameseNFC(r.temporaryAddress || prev?.temporaryAddress || ''),
              emergencyContact: normalizeVietnameseNFC(r.emergencyContact || prev?.emergencyContact || ''),
              note: normalizeVietnameseNFC(r.note || prev?.note || ''),
              gpa: Number(r.gpa ?? prev?.gpa ?? 0),
              credits: Number(r.credits ?? prev?.credits ?? 0),
              isLocked: prev?.isLocked ?? false,
              mustChangePassword: prev?.mustChangePassword ?? true,
            });
          }
          return { studentsRoster: Array.from(map.values()) };
        });
        get().appendLog(actor, 'IMPORT_STUDENTS', 'BATCH', `Import ${count} sinh viên từ Excel`);
        return count;
      },

      updateGradeFormula: (config, actor) => {
        const check = validateGradeWeights(
          config.attendanceWeight,
          config.midtermWeight,
          config.finalWeight
        );
        if (!check.valid) throw new Error(check.error);
        set({ gradeFormula: config });
        get().appendLog(
          actor,
          'UPDATE_GRADE_FORMULA',
          'CONFIG',
          `Cập nhật tỷ trọng ${config.attendanceWeight}/${config.midtermWeight}/${config.finalWeight}`
        );
      },

      updateWarningThresholds: (config, actor) => {
        set({ warningThresholds: config });
        get().appendLog(actor, 'UPDATE_WARNING_THRESHOLDS', 'CONFIG', 'Cập nhật ngưỡng cảnh báo học vụ');
      },
    }),
    {
      name: 'apag_sis_unified_store_v1',
      partialize: (state) => ({
        formsCatalog: state.formsCatalog,
        submissions: state.submissions,
        collectionRounds: state.collectionRounds,
        collectionSubmissions: state.collectionSubmissions,
        trainingPeriod: state.trainingPeriod,
        trainingScores: state.trainingScores,
        announcements: state.announcements,
        directoryContacts: state.directoryContacts,
        chatMessages: state.chatMessages.slice(-200),
        notifications: state.notifications.slice(0, 100),
        staffMembers: state.staffMembers,
        studentsRoster: state.studentsRoster,
        gradeFormula: state.gradeFormula,
        warningThresholds: state.warningThresholds,
        systemLogs: state.systemLogs.slice(0, 150),
      }),
    }
  )
);
