// ==========================================================================
// APAG-SIS-Unified | Official 48 Academic Forms Catalog
// Matches 1:1 with public/template/*.docx
// ==========================================================================

import type { FormCatalogItem } from '../types';

export const FORM_GROUPS = [
  { id: 'ALL', label: 'Tất cả (48 mẫu)' },
  { id: 'A', label: 'Nhóm A: Học phần & Lớp' },
  { id: 'B', label: 'Nhóm B: Công nhận & Miễn giảm' },
  { id: 'C', label: 'Nhóm C: Đồ án & Khóa luận TN' },
  { id: 'D', label: 'Nhóm D: Trao đổi học kỳ' },
  { id: 'E', label: 'Nhóm E: Nghỉ học, Chuyển ngành, Cấp giấy' },
  { id: 'G', label: 'Nhóm G: Xét tốt nghiệp' },
  { id: 'H', label: 'Nhóm H: Văn bằng & Chứng nhận' },
] as const;

const DIRECT_TO_FACULTY_CODES = new Set([
  'BM-E.13',
  'BM-E.14',
  'BM-H.01',
  'BM-H.02',
  'BM-H.03',
  'BM-H.04',
]);

const RAW_FORMS: Array<{ code: string; group: FormCatalogItem['group']; title: string; fileName: string }> = [
  { code: 'BM-A.01', group: 'A', title: 'Mẫu Đơn đăng ký học phần', fileName: 'BM-A.01. Mẫu Đơn đăng ký học phần.docx' },
  { code: 'BM-A.02', group: 'A', title: 'Mẫu Đơn đăng ký học vượt chương trình', fileName: 'BM-A.02. Mẫu Đơn đăng ký học vượt chương trình.docx' },
  { code: 'BM-A.03', group: 'A', title: 'Mẫu Đơn đăng ký mở lớp học phần ít người', fileName: 'BM-A.03. Mẫu Đơn đăng ký mở lớp học phần ít người.docx' },
  { code: 'BM-A.04', group: 'A', title: 'Mẫu đơn đề nghị chuyển lớp học phần', fileName: 'BM-A.04. Mẫu đơn đề nghị chuyển lớp học phần.docx' },
  { code: 'BM-A.05', group: 'A', title: 'Mẫu Đơn đề nghị rút học phần', fileName: 'BM-A.05. Mẫu Đơn đề nghị rút học phần.docx' },
  { code: 'BM-A.06', group: 'A', title: 'Mẫu đơn đề nghị không tính điểm vào TBCTL', fileName: 'BM-A.06. Mẫu đơn đề nghị không tính điểm vào TBCTL.docx' },
  { code: 'BM-B.01', group: 'B', title: 'Mẫu Đơn đề nghị công nhận KQHT và chuyển đổi tín chỉ', fileName: 'BM-B.01. Mẫu Đơn đề nghị công nhận KQHT và chuyển đổi tín chỉ.docx' },
  { code: 'BM-B.02', group: 'B', title: 'Mẫu Đơn đề nghị miễn HP, miễn nội dung thực hành GDTC', fileName: 'BM-B.02. Mẫu Đơn đề nghị miễn HP, miễn nội dung thực hành GDTC.docx' },
  { code: 'BM-B.03', group: 'B', title: 'Mẫu Đơn đề nghị miễn, tạm hoãn học GDQP - AN', fileName: 'BM-B.03. Mẫu Đơn đề nghị miễn, tạm hoãn học GDQP - AN.docx' },
  { code: 'BM-B.04', group: 'B', title: 'Mẫu Đơn đề nghị công nhận chuẩn đầu ra', fileName: 'BM-B.04. Mẫu Đơn đề nghị công nhận chuẩn đầu ra.docx' },
  { code: 'BM-C.01', group: 'C', title: 'Mẫu đơn đăng ký xét duyệt đồ án, khóa luận tốt nghiệp', fileName: 'BM-C.01. Mẫu đơn đăng ký xét duyệt đồ án, khóa luận tốt nghiệp.docx' },
  { code: 'BM-C.02', group: 'C', title: 'Mẫu Bản nhận xét đồ án, khóa luận tốt nghiệp - GV hướng dẫn', fileName: 'BM-C.02. Mẫu Bản nhận xét đồ án, khóa luận tốt nghiệp - GV hướng dẫn.docx' },
  { code: 'BM-C.03', group: 'C', title: 'Mẫu Bản nhận xét đồ án, khóa luận tốt nghiệp - Phản biện', fileName: 'BM-C.03. Mẫu Bản nhận xét đồ án, khóa luận tốt nghiệp - Phản biện.docx' },
  { code: 'BM-C.04', group: 'C', title: 'Mẫu phiếu đánh giá đồ án, khóa luận tốt nghiệp tại Hội đồng', fileName: 'BM-C.04. Mẫu phiếu đánh giá đồ án, khóa luận tốt nghiệp tại Hội đồng.docx' },
  { code: 'BM-C.05', group: 'C', title: 'Mẫu Biên bản họp HĐ đánh giá đồ án, khóa luận tốt nghiệp', fileName: 'BM-C.05. Mẫu Biên bản họp HĐ đánh giá đồ án, khóa luận tốt nghiệp.docx' },
  { code: 'BM-C.06', group: 'C', title: 'Mẫu Bản tổng hợp KQ đồ án, khóa luận tốt nghiệp', fileName: 'BM-C.06. Mẫu Bản tổng hợp KQ đồ án, khóa luận tốt nghiệp.docx' },
  { code: 'BM-C.07', group: 'C', title: 'Mẫu Phiếu xác nhận chỉnh sửa đồ án, khóa luận tốt nghiệp', fileName: 'BM-C.07. Mẫu Phiếu xác nhận chỉnh sửa đồ án, khóa luận tốt nghiệp.docx' },
  { code: 'BM-C.08', group: 'C', title: 'Mẫu Đơn đề nghị bảo vệ lại đồ án, khóa luận tốt nghiệp', fileName: 'BM-C.08. Mẫu Đơn đề nghị bảo vệ lại đồ án, khóa luận tốt nghiệp.docx' },
  { code: 'BM-C.09', group: 'C', title: 'Mẫu Phiếu chấm đồ án, khóa luận tốt nghiệp - không tổ chức HĐ đánh giá', fileName: 'BM-C.09. Mẫu Phiếu chấm đồ án, khóa luận tốt nghiệp - không tổ chức HĐ đánh giá.docx' },
  { code: 'BM-C.10', group: 'C', title: 'Mẫu Bản tổng hợp KQ đồ án, khóa luận tốt nghiệp - Không tổ chức HĐ', fileName: 'BM-C.10. Mẫu Bản tổng hợp KQ đồ án, khóa luận tốt nghiệp - Không tổ chức HĐ.docx' },
  { code: 'BM-D.01', group: 'D', title: 'Mẫu Đơn đăng ký tham gia chương trình trao đổi học kỳ của Học viện', fileName: 'BM-D.01. Mẫu Đơn đăng ký tham gia chương trình trao đổi học kỳ của Học viện.docx' },
  { code: 'BM-D.02', group: 'D', title: 'Mẫu Đơn đăng ký tham gia chương trình trao đổi tín chỉ với Cơ sở đào tạo đối tác', fileName: 'BM-D.02. Mẫu Đơn đăng ký tham gia chương trình trao đổi tín chỉ với Cơ sở đào tạo đối tác.docx' },
  { code: 'BM-D.03', group: 'D', title: 'Mẫu Đơn đăng ký tham gia chương trình trao đổi theo thiết kế tại Cơ sở đào tạo đối tác', fileName: 'BM-D.03. Mẫu Đơn đăng ký tham gia chương trình trao đổi theo thiết kế tại Cơ sở đào tạo đối tác.docx' },
  { code: 'BM-D.04', group: 'D', title: 'Mẫu Đơn xác nhận KQHT, RL sau khi tham gia CTTĐ học kỳ của HV', fileName: 'BM-D.04. Mẫu Đơn xác nhận KQHT, RL sau khi tham gia CTTĐ học kỳ của HV.docx' },
  { code: 'BM-D.05', group: 'D', title: 'Mẫu Đơn đề nghị công nhận KQHT, RL khi tham gia CTTĐ tại cơ sở giáo dục', fileName: 'BM-D.05. Mẫu Đơn đề nghị công nhận KQHT, RL khi tham gia CTTĐ tại cơ sở giáo dục.docx' },
  { code: 'BM-E.01', group: 'E', title: 'Mẫu Đơn đề nghị nghỉ học tạm thời ngành thứ nhất', fileName: 'BM-E.01. Mẫu Đơn đề nghị nghỉ học tạm thời ngành thứ nhất.docx' },
  { code: 'BM-E.02', group: 'E', title: 'Mẫu Đơn đề nghị tiếp tục học tập ngành thứ nhất', fileName: 'BM-E.02. Mẫu Đơn đề nghị tiếp tục học tập ngành thứ nhất.docx' },
  { code: 'BM-E.03', group: 'E', title: 'Mẫu Đơn đề nghị thôi học ngành thứ nhất', fileName: 'BM-E.03. Mẫu Đơn đề nghị thôi học ngành thứ nhất.docx' },
  { code: 'BM-E.04', group: 'E', title: 'Mẫu Đơn đăng ký học cùng lúc hai CTĐT - Song bằng', fileName: 'BM-E.04. Mẫu Đơn đăng ký học cùng lúc hai CTĐT - Song bằng.docx' },
  { code: 'BM-E.05', group: 'E', title: 'Mẫu Đơn đề nghị tạm dừng học tập CTĐT thứ hai - Song bằng', fileName: 'BM-E.05. Mẫu Đơn đề nghị tạm dừng học tập CTĐT thứ hai - Song bằng.docx' },
  { code: 'BM-E.06', group: 'E', title: 'Mẫu Đơn đề nghị tiếp tục học tập CTĐT thứ hai - Song bằng', fileName: 'BM-E.06. Mẫu Đơn đề nghị tiếp tục học tập CTĐT thứ hai - Song bằng.docx' },
  { code: 'BM-E.07', group: 'E', title: 'Mẫu Đơn đề nghị thôi học CTĐT thứ hai - Song bằng', fileName: 'BM-E.07. Mẫu Đơn đề nghị thôi học CTĐT thứ hai - Song bằng.docx' },
  { code: 'BM-E.08', group: 'E', title: 'Mẫu Đơn đề nghị chuyển ngành, chuyên ngành, chương trình đào tạo', fileName: 'BM-E.08. Mẫu Đơn đề nghị chuyển ngành, chuyên ngành, chương trình đào tạo.docx' },
  { code: 'BM-E.09', group: 'E', title: 'Mẫu Đơn đề nghị chuyển địa điểm học tập', fileName: 'BM-E.09. Mẫu Đơn đề nghị chuyển địa điểm học tập.docx' },
  { code: 'BM-E.10', group: 'E', title: 'Mẫu Đơn đề nghị chuyển cơ sở đào tạo - chuyển đến HVHCQTC', fileName: 'BM-E.10. Mẫu Đơn đề nghị chuyển cơ sở đào tạo - chuyển đến HVHCQTC.docx' },
  { code: 'BM-E.11', group: 'E', title: 'Mẫu Đơn đề nghị chuyển cơ sở đào tạo - chuyển đi Cơ sở đào tạo khác', fileName: 'BM-E.11. Mẫu Đơn đề nghị chuyển cơ sở đào tạo - chuyển đi Cơ sở đào tạo khác.docx' },
  { code: 'BM-E.12', group: 'E', title: 'Mẫu Đơn đề nghị chuyển hình thức đào tạo', fileName: 'BM-E.12. Mẫu Đơn đề nghị chuyển hình thức đào tạo.docx' },
  { code: 'BM-E.13', group: 'E', title: 'Mẫu Đơn đề nghị cấp kết quả học tập', fileName: 'BM-E.13. Mẫu Đơn đề nghị cấp kết quả học tập.docx' },
  { code: 'BM-E.14', group: 'E', title: 'Mẫu Đơn đề nghị cấp lại tài khoản sinh viên', fileName: 'BM-E.14. Mẫu Đơn đề nghị cấp lại tài khoản sinh viên.docx' },
  { code: 'BM-E.15', group: 'E', title: 'Mẫu Đơn đề nghị gia hạn thời gian đào tạo - LHS', fileName: 'BM-E.15. Mẫu Đơn đề nghị gia hạn thời gian đào tạo - LHS.docx' },
  { code: 'BM-G.01', group: 'G', title: 'Mẫu Đơn đề nghị xét CN tốt nghiệp sớm, muộn dưới 6 tháng - ngành thứ nhất', fileName: 'BM-G.01. Mẫu Đơn đề nghị xét CN tốt nghiệp sớm, muộn dưới 6 tháng - ngành thứ nhất.docx' },
  { code: 'BM-G.02', group: 'G', title: 'Mẫu Đơn đề nghị xét CN tốt nghiệp muộn trên 6 tháng - ngành thứ nhất', fileName: 'BM-G.02. Mẫu Đơn đề nghị xét CN tốt nghiệp muộn trên 6 tháng - ngành thứ nhất.docx' },
  { code: 'BM-G.03', group: 'G', title: 'Mẫu Đơn đề nghị hoãn xét CN tốt nghiệp ngành thứ nhất', fileName: 'BM-G.03. Mẫu Đơn đề nghị hoãn xét CN tốt nghiệp ngành thứ nhất.docx' },
  { code: 'BM-G.04', group: 'G', title: 'Mẫu Đơn đề nghị xét tốt nghiệp CTĐT thứ hai - Song bằng', fileName: 'BM-G.04. Mẫu Đơn đề nghị xét tốt nghiệp CTĐT thứ hai - Song bằng.docx' },
  { code: 'BM-H.01', group: 'H', title: 'Mẫu Đơn đề nghị cấp GCN hoàn thành chương trình đào tạo', fileName: 'BM-H.01. Mẫu Đơn đề nghị cấp GCN hoàn thành chương trình đào tạo.docx' },
  { code: 'BM-H.02', group: 'H', title: 'Mẫu Đơn đề nghị cấp GCN tốt nghiệp tạm thời', fileName: 'BM-H.02. Mẫu Đơn đề nghị cấp GCN tốt nghiệp tạm thời.docx' },
  { code: 'BM-H.03', group: 'H', title: 'Mẫu Đơn đề nghị cấp lại Phụ lục văn bằng tốt nghiệp', fileName: 'BM-H.03. Mẫu Đơn đề nghị cấp lại Phụ lục văn bằng tốt nghiệp.docx' },
  { code: 'BM-H.04', group: 'H', title: 'Mẫu Đơn đề nghị cấp bản sao hoặc chỉnh sửa nội dung trên bằng tốt nghiệp', fileName: 'BM-H.04. Mẫu Đơn đề nghị cấp bản sao hoặc chỉnh sửa nội dung trên bằng tốt nghiệp.docx' },
];

export const INITIAL_FORMS_CATALOG: FormCatalogItem[] = RAW_FORMS.map((f) => ({
  ...f,
  requiresAdvisorReview: !DIRECT_TO_FACULTY_CODES.has(f.code),
  isActive: true,
  description: DIRECT_TO_FACULTY_CODES.has(f.code)
    ? 'Biểu mẫu 1 cấp: Gửi trực tiếp tới Văn phòng Khoa / Phòng Đào tạo xử lý.'
    : 'Biểu mẫu 2 cấp: Cố vấn học tập rà soát bước 1, sau đó chuyển Văn phòng Khoa phê duyệt.',
}));
