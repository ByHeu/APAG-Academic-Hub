// ==========================================================================
// APAG-SIS-Unified | Admin Faculty Inbox & Training Scores Approval
// ==========================================================================

import React, { useEffect, useMemo, useState } from 'react';
import { Send, Check, CheckCheck, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';
import { Utils } from '../../utils/utils';

export const MessagesAndTrainingAdmin: React.FC = () => {
  const { user } = useAuth();
  const roster = useUnifiedStore((s) => s.studentsRoster);
  const chatMessages = useUnifiedStore((s) => s.chatMessages);
  const sendDirectMessage = useUnifiedStore((s) => s.sendDirectMessage);
  const markConversationRead = useUnifiedStore((s) => s.markConversationRead);
  const trainingScores = useUnifiedStore((s) => s.trainingScores);
  const staffReviewTrainingScore = useUnifiedStore((s) => s.staffReviewTrainingScore);

  const [tab, setTab] = useState<'messages' | 'training'>('messages');
  const [selectedCode, setSelectedCode] = useState(roster[0]?.username || '');
  const [reply, setReply] = useState('');

  const activeStudent = roster.find((s) => s.username === selectedCode) || roster[0];
  const threadMessages = useMemo(
    () =>
      activeStudent
        ? chatMessages.filter((m) => m.studentCode === activeStudent.username && m.channel === 'FACULTY')
        : [],
    [chatMessages, activeStudent]
  );

  useEffect(() => {
    if (activeStudent) {
      markConversationRead(activeStudent.username, 'FACULTY', 'admin');
    }
  }, [activeStudent?.username, threadMessages.length, markConversationRead]);

  return (
    <div className="unified-page-stack">
      <div className="segmented-control" style={{ alignSelf: 'flex-start' }}>
        <button type="button" className={`segmented-btn ${tab === 'messages' ? 'active' : ''}`} onClick={() => setTab('messages')}>
          Tin nhắn Văn phòng Khoa
        </button>
        <button type="button" className={`segmented-btn ${tab === 'training' ? 'active' : ''}`} onClick={() => setTab('training')}>
          Phê duyệt Điểm rèn luyện ({trainingScores.length})
        </button>
      </div>

      {tab === 'messages' ? (
        <div className="unified-chat-shell">
          <div className="minimal-card" style={{ padding: '14px' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 10px' }}>Danh sách sinh viên</h3>
            <div className="unified-chat-thread-list">
              {roster.map((st) => (
                <button
                  key={st.username}
                  type="button"
                  className={`unified-chat-thread-btn ${activeStudent?.username === st.username ? 'active' : ''}`}
                  onClick={() => setSelectedCode(st.username)}
                >
                  <strong style={{ fontSize: '0.875rem' }}>{st.fullName}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{st.username} • {st.classCode}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="minimal-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', fontWeight: 700 }}>
              {activeStudent ? `Văn phòng Khoa ↔ ${activeStudent.fullName} (${activeStudent.username})` : 'Chọn sinh viên'}
            </div>
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '360px' }}>
              {threadMessages.map((m) => {
                const isMine = m.senderRole !== 'student';
                return (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: isMine ? 'flex-end' : 'flex-start',
                      maxWidth: '78%',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      background: isMine ? 'var(--primary)' : 'var(--surface-subtle)',
                      color: isMine ? '#FFFFFF' : 'var(--text-primary)',
                    }}
                  >
                    <div style={{ fontSize: '0.875rem' }}>{m.message}</div>
                    {isMine && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px', opacity: 0.85 }}>
                        {m.isRead ? <CheckCheck size={14} /> : <Check size={14} />}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reply.trim() || !activeStudent || !user) return;
                sendDirectMessage({
                  studentCode: activeStudent.username,
                  studentName: activeStudent.fullName,
                  classCode: activeStudent.classCode,
                  channel: 'FACULTY',
                  message: reply,
                  sender: user,
                });
                setReply('');
              }}
              style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' }}
            >
              <input type="text" className="form-control" placeholder="Nhập phản hồi..." value={reply} onChange={(e) => setReply(e.target.value)} />
              <button type="submit" className="btn btn-primary" disabled={!reply.trim()}>
                <Send size={15} />
                <span>Gửi</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="minimal-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="unified-table-wrap">
            <table className="unified-table">
              <thead>
                <tr>
                  <th>Sinh viên</th>
                  <th>Học kỳ</th>
                  <th>SV tự chấm</th>
                  <th>CVHT</th>
                  <th>Khoa chốt</th>
                  <th>Xếp loại</th>
                  <th style={{ textAlign: 'right' }}>Chốt điểm</th>
                </tr>
              </thead>
              <tbody>
                {trainingScores.map((t) => (
                  <tr key={t.id}>
                    <td><strong>{t.studentName}</strong> ({t.studentCode})</td>
                    <td>{t.semesterCode}</td>
                    <td>{t.selfScore ?? '-'}</td>
                    <td>{t.advisorScore ?? '-'}</td>
                    <td><strong>{t.facultyScore ?? '-'}</strong></td>
                    <td>{t.finalScore} ({t.classification})</td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          if (!user) return;
                          const val = window.prompt(`Nhập điểm Khoa chốt cho ${t.studentName} (0-100):`, String(t.facultyScore ?? t.advisorScore ?? t.selfScore ?? 85));
                          if (val === null) return;
                          staffReviewTrainingScore({
                            studentCode: t.studentCode,
                            studentName: t.studentName,
                            classCode: t.classCode,
                            semesterCode: t.semesterCode,
                            score: Number(val),
                            note: 'Khoa đã phê duyệt & công bố',
                            actor: user,
                            publish: true,
                          });
                          Utils.showToast('Đã chốt & công bố điểm rèn luyện!', 'success');
                        }}
                      >
                        <Award size={14} />
                        <span>Chốt &amp; Công bố</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
