// ==========================================================================
// APAG-SIS-Unified | Quản trị Nhân sự, Cố vấn & Phân quyền RBAC (Store-Connected)
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { KeyRound, Lock, Search, ShieldCheck, Unlock, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ALL_RBAC_PERMISSIONS, useUnifiedStore } from '../../store/useUnifiedStore';
import type { RbacPermission } from '../../types';
import { generateStrongTempPassword } from '../../utils/passwordPolicy';
import { Utils } from '../../utils/utils';
import {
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
} from '@/components/ui';

const AVAILABLE_CLASSES = ['2505HTTA', '2505HTTB', '2405QTKD', '2405NNA'];

export const AdminUsers: React.FC = () => {
  const { user } = useAuth();
  const staffMembers = useUnifiedStore((s) => s.staffMembers);
  const upsertStaffMember = useUnifiedStore((s) => s.upsertStaffMember);
  const toggleStaffLock = useUnifiedStore((s) => s.toggleStaffLock);
  const appendLog = useUnifiedStore((s) => s.appendLog);

  const [search, setSearch] = useState('');
  const [selectedStaffId, setSelectedStaffId] = useState<string>(staffMembers[0]?.id || '');

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return staffMembers;
    return staffMembers.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.username.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }, [staffMembers, search]);

  const selectedStaff = staffMembers.find((s) => s.id === selectedStaffId) || staffMembers[0];

  const handleResetStrongPassword = (username: string) => {
    const temp = generateStrongTempPassword();
    appendLog(user, 'RESET_PASSWORD', username, `Cấp mật khẩu tạm mạnh cho ${username}`);
    Utils.showToast(`Đã tạo mật khẩu tạm mạnh cho ${username}: ${temp}`, 'success');
  };

  const handleToggleClass = (classCode: string) => {
    if (!selectedStaff || !user) return;
    const exists = selectedStaff.advisorClasses.includes(classCode);
    const next = exists
      ? selectedStaff.advisorClasses.filter((c) => c !== classCode)
      : [...selectedStaff.advisorClasses, classCode];
    upsertStaffMember({ ...selectedStaff, advisorClasses: next }, user);
    Utils.showToast(`Đã cập nhật lớp phụ trách cho ${selectedStaff.fullName}`, 'success');
  };

  const handleTogglePermission = (perm: RbacPermission) => {
    if (!selectedStaff || !user || selectedStaff.isSysAdmin) return;
    const exists = selectedStaff.permissions.includes(perm);
    const next = exists
      ? selectedStaff.permissions.filter((p) => p !== perm)
      : [...selectedStaff.permissions, perm];
    upsertStaffMember({ ...selectedStaff, permissions: next }, user);
  };

  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>Nhân sự, Cố vấn Học tập &amp; Phân quyền RBAC (13 quyền)</CardTitle>
            <CardDescription>
              Quản lý tài khoản cán bộ, phân công lớp cố vấn và kiểm soát quyền hạn theo chuẩn bảo mật.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <Input
              placeholder="Tìm cán bộ, mã TK, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cán bộ / Tài khoản</TableHead>
                <TableHead>Vai trò</TableHead>
                <TableHead>Lớp phụ trách</TableHead>
                <TableHead>Trạng thái</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStaff.map((staff) => (
                <TableRow
                  key={staff.id}
                  className={selectedStaff?.id === staff.id ? 'bg-brand-navyLight/60' : undefined}
                >
                  <TableCell>
                    <div className="font-bold text-slate-900">{staff.fullName}</div>
                    <div className="text-xs text-slate-500 font-mono">
                      @{staff.username} · {staff.email}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={staff.isSysAdmin ? 'crimson' : 'default'}>
                      {staff.isSysAdmin ? 'Quản trị hệ thống' : staff.title}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {staff.advisorClasses.length === 0 ? (
                        <span className="text-xs text-slate-400">Không phụ trách lớp</span>
                      ) : (
                        staff.advisorClasses.map((cls) => (
                          <Badge key={cls} variant="secondary">
                            {cls}
                          </Badge>
                        ))
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={staff.isLocked ? 'danger' : 'success'}>
                      {staff.isLocked ? 'Đã khóa' : 'Đang hoạt động'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedStaffId(staff.id)}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Phân quyền</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleResetStrongPassword(staff.username)}
                        title="Tạo mật khẩu tạm mạnh"
                      >
                        <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                      </Button>
                      {user && (
                        <Button
                          variant={staff.isLocked ? 'secondary' : 'outline'}
                          size="sm"
                          onClick={() => toggleStaffLock(staff.id, user)}
                          title={staff.isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                        >
                          {staff.isLocked ? (
                            <Unlock className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5 text-brand-red" />
                          )}
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedStaff && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-brand-navy" aria-hidden="true" />
                <span>Phân công lớp CVHT</span>
              </CardTitle>
              <CardDescription>Cán bộ: {selectedStaff.fullName}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {AVAILABLE_CLASSES.map((cls) => {
                const active = selectedStaff.advisorClasses.includes(cls);
                return (
                  <Button
                    key={cls}
                    variant={active ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleToggleClass(cls)}
                  >
                    {cls}
                  </Button>
                );
              })}
            </CardContent>
          </Card>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Ma trận 13 Quyền RBAC</CardTitle>
              <CardDescription>
                Bật/tắt từng quyền hạn chi tiết cho {selectedStaff.fullName}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {ALL_RBAC_PERMISSIONS.map((perm) => {
                const checked = selectedStaff.isSysAdmin || selectedStaff.permissions.includes(perm.id);
                return (
                  <label
                    key={perm.id}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      checked
                        ? 'bg-brand-navyLight border-brand-navy/30 text-brand-navy'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={selectedStaff.isSysAdmin}
                      onChange={() => handleTogglePermission(perm.id)}
                      className="rounded border-slate-300 text-brand-navy focus:ring-brand-navy"
                    />
                    <span>{perm.label}</span>
                  </label>
                );
              })}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
