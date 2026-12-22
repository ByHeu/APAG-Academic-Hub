// ==========================================================================
// APAG SIS | Hệ thống cố vấn thông minh - Domain Models & Interfaces
// ==========================================================================

export type UserRole = 'student' | 'advisor' | 'admin';

export type RbacPermission =
  | 'announcements.manage'
  | 'forms.manage'
  | 'submissions.approve_faculty'
  | 'collections.manage'
  | 'students.manage'
  | 'directory.manage'
  | 'fanpage.manage'
  | 'messages.faculty_reply'
  | 'academic.manage'
  | 'advisor.portal'
  | 'staff.manage'
  | 'logs.view'
  | 'site.manage';

export interface User {
  id: string;
  username: string;
  name: string;
  fullName?: string;
  email: string;
  role: UserRole;
  avatar?: string;
  studentId?: string;
  cohort?: string;
  class?: string;
  advisorClasses?: string[];
  major?: string;
  faculty?: string;
  dob?: string;
  hometown?: string;
  gender?: string;
  ethnicity?: string;
  trainingType?: string;
  phone?: string;
  advisorId?: string;
  advisorName?: string;
  gpa?: number;
  credits?: number;
  totalCredits?: number;
  progress?: number;
  status?: string;
  title?: string;
  department?: string;
  office?: string;
  assignedStudents?: number;
  mustChangePassword?: boolean;
  isLocked?: boolean;
  isSysAdmin?: boolean;
  permissions?: RbacPermission[];
}

export interface Course {
  id: string;
  code: string;
  name: string;
  nameEn?: string;
  credits: number;
  theoryCredits?: number;
  practicalCredits?: number;
  department?: string;
  instructor?: string;
  prerequisites?: string[];
  parallelCourses?: string[];
  semester?: number;
  type?: 'compulsory' | 'elective' | 'condition';
  knowledgeBlock?: string;
  description?: string;
  status?: string;
  midGrade?: number | string;
  finalGrade?: number | string;
}

export interface EnrolledCourse {
  code: string;
  name: string;
  credits: number;
  midGrade?: number | string;
  instructor?: string;
  status: string;
}

export interface KnowledgeBlock {
  id: string;
  name: string;
  completedCredits: number;
  totalCredits: number;
  percentage: number;
}

export interface GpaRecord {
  semester: string;
  semesterGpa: number;
  cumulativeGpa: number;
  creditsEarned: number;
}

export interface StudentAlert {
  id: string;
  studentId: string;
  studentName?: string;
  type: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  date: string;
  resolved: boolean;
  resolutionNote?: string;
  actionRequired?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  category: 'academic' | 'system' | 'advisor' | 'deadline';
  date: string;
  read: boolean;
  link?: string;
  severity?: 'info' | 'warning' | 'danger' | 'success';
}

export interface WhatIfCandidate {
  code: string;
  name: string;
  credits: number;
  block: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface AcademicDeadline {
  id: string;
  title: string;
  date: string;
  timeRemaining: string;
  type: string;
}

export interface ClassPerformanceItem {
  id: number;
  name: string;
  students: number;
  gpa: number;
  gpaPrev: number;
  passRate: number;
  passCount: number;
  alertRate: number;
  alertCount: number;
  completionRate: number;
}

// ==========================================================================
// Merged Administrative, Forms, Collections, Training & Governance Models
// ==========================================================================

export interface FormCatalogItem {
  code: string;
  group: 'A' | 'B' | 'C' | 'D' | 'E' | 'G' | 'H';
  title: string;
  fileName: string;
  requiresAdvisorReview: boolean;
  isActive: boolean;
  description?: string;
}

export interface SubmissionAttachment {
  id: string;
  name: string;
  originalName?: string;
  size: number;
  mimeType: string;
  url: string;
  driveFileId?: string;
}

export type FormStep = 'CHO_CVHT' | 'CHO_KHOA' | 'HOAN_TAT' | 'TU_CHOI';
export type ReviewStatus = 'CHO_DUYET' | 'DA_DUYET' | 'TU_CHOI' | 'KHONG_YEU_CAU';

export interface FormSubmission {
  id: string;
  formCode: string;
  formTitle: string;
  studentCode: string;
  studentName: string;
  classCode: string;
  studentEmail?: string;
  reason: string;
  requiresAdvisorReview: boolean;
  advisorStatus: ReviewStatus;
  advisorNote?: string;
  advisorReviewedAt?: string;
  facultyStatus: ReviewStatus;
  facultyNote?: string;
  facultyReviewedAt?: string;
  currentStep: FormStep;
  attachments: SubmissionAttachment[];
  lastEmailStatus?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CollectionRound {
  id: string;
  code: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string;
  minFiles: number;
  maxFiles: number;
  maxFileSizeMb: number;
  allowedExtensions: string[];
  fileNamingPattern: string;
  allowResubmit: boolean;
  targetClasses: string[]; // Empty = All classes
  templateFileName?: string;
  templateFileUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CollectionSubmission {
  id: string;
  roundId: string;
  studentCode: string;
  studentName: string;
  classCode: string;
  studentEmail: string;
  studentNote?: string;
  files: SubmissionAttachment[];
  version: number;
  status: 'SUBMITTED' | 'APPROVED' | 'NEEDS_REVISION';
  reviewerNote?: string;
  reviewedByName?: string;
  reviewedAt?: string;
  submittedAt: string;
}

export interface TrainingScoreRecord {
  id: string;
  studentCode: string;
  studentName: string;
  classCode: string;
  semesterCode: string;
  selfScore: number | null;
  selfNote: string;
  evidenceUrl: string;
  advisorScore: number | null;
  advisorNote?: string;
  facultyScore: number | null;
  facultyNote?: string;
  finalScore: number;
  classification: string;
  status: 'DRAFT' | 'SUBMITTED' | 'ADVISOR_REVIEWED' | 'PUBLISHED';
  updatedAt: string;
}

export interface TrainingPeriodConfig {
  semesterCode: string;
  isOpen: boolean;
  startsAt: string;
  endsAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: 'HOC_VU' | 'KHAO_THI' | 'HOC_BONG' | 'CANH_BAO';
  priority: 'NORMAL' | 'HIGH';
  isUrgent: boolean;
  isPinned: boolean;
  isPublished: boolean;
  isFacultyBadge: boolean;
  authorUsername: string;
  authorName: string;
  authorRole: UserRole;
  targetAudience: 'ALL' | 'STUDENTS' | 'SPECIFIC_CLASSES' | 'ADVISORS' | 'FACULTY_ONLY';
  targetClasses: string[];
  createdAt: string;
}

export interface FacultyContact {
  id: string;
  fullName: string;
  title: string;
  department: string;
  email: string;
  phone: string;
  officeLocation: string;
  displayOrder: number;
}

export interface DirectChatMessage {
  id: string;
  conversationId: string;
  studentCode: string;
  studentName: string;
  classCode: string;
  channel: 'ADVISOR' | 'FACULTY';
  senderUsername: string;
  senderName: string;
  senderRole: UserRole;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  targetAudience: 'ALL' | 'STUDENTS' | 'SPECIFIC_CLASSES' | 'ADVISORS' | 'FACULTY_ONLY' | 'SPECIFIC_USER';
  targetClasses?: string[];
  recipientUsername?: string;
  targetPermission?: RbacPermission;
  senderUsername?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface SystemLogEntry {
  id: string;
  actorUsername: string;
  actorName: string;
  actorRole: string;
  action: string;
  target: string;
  details: string;
  status: 'SUCCESS' | 'FAILED';
  createdAt: string;
}

export interface StaffMember {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: 'advisor' | 'admin';
  title: string;
  department: string;
  phone: string;
  advisorClasses: string[];
  permissions: RbacPermission[];
  isLocked: boolean;
  isSysAdmin?: boolean;
}

export interface StudentRosterRecord {
  id: string;
  username: string; // MSSV
  fullName: string;
  classCode: string;
  cohort: string;
  major: string;
  dob: string;
  gender: string;
  ethnicity: string;
  idCardNumber: string;
  phone: string;
  personalEmail: string;
  homeTown: string;
  birthPlace: string;
  permanentAddress: string;
  temporaryAddress: string;
  emergencyContact: string;
  note: string;
  gpa: number;
  credits: number;
  isLocked: boolean;
  mustChangePassword: boolean;
}

export interface GradeFormulaConfig {
  attendanceWeight: number;
  midtermWeight: number;
  finalWeight: number;
}
