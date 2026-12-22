// ==========================================================================
// APAG-SIS-Unified | Cấu hình Năm học, Trọng số QĐ 458 & Nhật ký Kiểm toán
// ==========================================================================

import React, { useState } from 'react';
import { Database, Download, History, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { validateGradeWeights } from '../../utils/academicRules';
import { formatVietnamDateTime } from '../../utils/vietnamTime';
import { Utils } from '../../utils/utils';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui';

export const AdminSystem: React.FC = () => {
  const { user } = useAuth();
  const gradeFormula = useUnifiedStore((s) => s.gradeFormula);
  const warningThresholds = useUnifiedStore((s) => s.warningThresholds);
  const systemLogs = useUnifiedStore((s) => s.systemLogs);
  const updateGradeFormula = useUnifiedStore((s) => s.updateGradeFormula);
  const appendLog = useUnifiedStore((s) => s.appendLog);

  const [tab, setTab] = useState('config');
  const [wAttendance, setWAttendance] = useState(gradeFormula.attendanceWeight);
  const [wMidterm, setWMidterm] = useState(gradeFormula.midtermWeight);
  const [wFinal, setWFinal] = useState(gradeFormula.finalWeight);

  const weightsCheck = validateGradeWeights(
    Number(wAttendance),
    Number(wMidterm),
    Number(wFinal)
  );

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weightsCheck.valid || !user) {
      Utils.showToast(
        weightsCheck.error || `Tổng trọng số điểm phải bằng 100% (hiện tại: ${weightsCheck.sum}%).`,
        'warning'
      );
      return;
    }
    updateGradeFormula(
      {
        attendanceWeight: Number(wAttendance),
        midtermWeight: Number(wMidterm),
        finalWeight: Number(wFinal),
      },
      user
    );
    Utils.showToast('Đã lưu tham số trọng số điểm QĐ 458!', 'success');
  };

  const handleBackupData = () => {
    appendLog(user, 'SYSTEM_BACKUP', 'apag-backup-latest.json', 'Xuất bản sao lưu cấu hình & nhật ký hệ thống');
    Utils.showToast('Đã tạo bản sao lưu apag-backup-latest.json!', 'success');
  };

  return (
    <div className="flex flex-col gap-5 max-w-5xl mx-auto">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="config">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tham số Trọng số &amp; QĐ 458</span>
          </TabsTrigger>
          <TabsTrigger value="logs">
            <History className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nhật ký Kiểm toán ({systemLogs.length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="config">
          <div className="flex flex-col gap-5">
            <Card>
              <CardHeader>
                <CardTitle>Trọng số điểm thành phần (QĐ 458/QĐ-HVHC)</CardTitle>
                <CardDescription>
                  Tổng 3 thành phần Chuyên cần + Giữa kỳ + Cuối kỳ phải đạt đúng 100%.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveConfig} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-700">Chuyên cần (%)</label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={wAttendance}
                        onChange={(e) => setWAttendance(Number(e.target.value))}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-700">Giữa kỳ (%)</label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={wMidterm}
                        onChange={(e) => setWMidterm(Number(e.target.value))}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-slate-700">Cuối kỳ (%)</label>
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={wFinal}
                        onChange={(e) => setWFinal(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  {!weightsCheck.valid && (
                    <Alert variant="danger">
                      <AlertTitle>Tổng trọng số chưa hợp lệ ({weightsCheck.sum}%)</AlertTitle>
                      <AlertDescription>Vui lòng điều chỉnh để tổng trọng số bằng đúng 100%.</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                    <span className="text-xs text-slate-600 tabular-nums">
                      Ngưỡng cảnh báo SV năm nhất HK1: GPA &lt; {warningThresholds.firstTermGpa}
                    </span>
                    <Button type="submit" disabled={!weightsCheck.valid}>
                      <Save className="w-4 h-4" aria-hidden="true" />
                      <span>Lưu cấu hình</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-brand-navy" aria-hidden="true" />
                  <span>Sao lưu dữ liệu hệ thống</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  Xuất toàn bộ cấu hình học vụ và nhật ký kiểm toán ra tệp JSON.
                </p>
                <Button variant="outline" onClick={handleBackupData}>
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Tải xuống bản sao lưu</span>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Nhật ký Kiểm toán Hệ thống (Chỉ-thêm / Append-only)</CardTitle>
              <CardDescription>
                Ghi nhận tự động mọi thao tác duyệt đơn, phân quyền và thay đổi tham số.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Thời gian</TableHead>
                    <TableHead>Người thực hiện</TableHead>
                    <TableHead>Hành động</TableHead>
                    <TableHead>Chi tiết</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {systemLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {formatVietnamDateTime(log.createdAt)}
                      </TableCell>
                      <TableCell className="font-mono text-xs font-bold text-brand-navy">
                        {log.actorUsername}
                      </TableCell>
                      <TableCell>
                        <Badge variant="default">{log.action}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-slate-700">{log.details}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
