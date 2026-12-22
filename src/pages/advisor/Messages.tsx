// ==========================================================================
// APAG-SIS-Unified | Advisor Direct 1-on-1 Messages Inbox
// ==========================================================================

import React, { useEffect, useMemo, useState } from 'react';
import { Send, Check, CheckCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';

export const AdvisorMessages: React.FC = () => {
  const { user } = useAuth();
  const roster = useUnifiedStore((s) => s.studentsRoster);
  const chatMessages = useUnifiedStore((s) => s.chatMessages);
  const sendDirectMessage = useUnifiedStore((s) => s.sendDirectMessage);
  const markConversationRead = useUnifiedStore((s) => s.markConversationRead);

  const advisorClasses = useMemo(
    () => (user?.advisorClasses && user.advisorClasses.length > 0 ? user.advisorClasses : ['25HTTB01']),
    [user?.advisorClasses]
  );

  const classStudents = useMemo(
    () => roster.filter((st) => advisorClasses.includes(st.classCode)),
    [roster, advisorClasses]
  );

  const [selectedCode, setSelectedCode] = useState(classStudents[0]?.username || '');
  const [reply, setReply] = useState('');

  const activeStudent = classStudents.find((s) => s.username === selectedCode) || classStudents[0];

  const threadMessages = useMemo(
    () =>
      activeStudent
        ? chatMessages.filter((m) => m.studentCode === activeStudent.username && m.channel === 'ADVISOR')
        : [],
    [chatMessages, activeStudent]
  );

  useEffect(() => {
    if (activeStudent) {
      markConversationRead(activeStudent.username, 'ADVISOR', 'advisor');
    }
  }, [activeStudent?.username, threadMessages.length, markConversationRead]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() || !activeStudent || !user) return;
    sendDirectMessage({
      studentCode: activeStudent.username,
      studentName: activeStudent.fullName,
      classCode: activeStudent.classCode,
      channel: 'ADVISOR',
      message: reply,
      sender: user,
    });
    setReply('');
  };

  return (
    <div className="unified-chat-shell">
      <div className="minimal-card" style={{ padding: '14px' }}>
        <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, margin: '0 0 10px' }}>Sinh viên lớp phụ trách</h3>
        <div className="unified-chat-thread-list">
          {classStudents.map((st) => {
            const unread = chatMessages.filter(
              (m) => m.studentCode === st.username && m.channel === 'ADVISOR' && m.senderRole === 'student' && !m.isRead
            ).length;
            return (
              <button
                key={st.username}
                type="button"
                className={`unified-chat-thread-btn ${activeStudent?.username === st.username ? 'active' : ''}`}
                onClick={() => setSelectedCode(st.username)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.875rem' }}>{st.fullName}</strong>
                  {unread > 0 && <span className="badge badge-danger">{unread}</span>}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{st.username} • {st.classCode}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="minimal-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', fontWeight: 700 }}>
          {activeStudent ? `Hội thoại với ${activeStudent.fullName} (${activeStudent.username})` : 'Chọn sinh viên'}
        </div>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '380px' }}>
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
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '10px' }}>
          <input type="text" className="form-control" placeholder="Nhập phản hồi..." value={reply} onChange={(e) => setReply(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={!reply.trim()}>
            <Send size={15} />
            <span>Gửi</span>
          </button>
        </form>
      </div>
    </div>
  );
};
