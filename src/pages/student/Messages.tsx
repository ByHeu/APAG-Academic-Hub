// ==========================================================================
// APAG-SIS-Unified | Student Direct 1-on-1 Messages (Advisor & Faculty)
// ==========================================================================

import React, { useEffect, useMemo, useState } from 'react';
import { Send, Check, CheckCheck, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUnifiedStore } from '../../store/useUnifiedStore';

export const StudentMessages: React.FC = () => {
  const { user } = useAuth();
  const chatMessages = useUnifiedStore((s) => s.chatMessages);
  const sendDirectMessage = useUnifiedStore((s) => s.sendDirectMessage);
  const markConversationRead = useUnifiedStore((s) => s.markConversationRead);

  const [channel, setChannel] = useState<'ADVISOR' | 'FACULTY'>('ADVISOR');
  const [text, setText] = useState('');

  const myCode = (user?.studentId || user?.username || '').toUpperCase();
  const myClass = (user?.class || '25HTTB01').toUpperCase();

  const threadMessages = useMemo(
    () => chatMessages.filter((m) => m.studentCode === myCode && m.channel === channel),
    [chatMessages, myCode, channel]
  );

  useEffect(() => {
    if (myCode) {
      markConversationRead(myCode, channel, 'student');
    }
  }, [myCode, channel, threadMessages.length, markConversationRead]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    sendDirectMessage({
      studentCode: myCode,
      studentName: user.fullName || user.name,
      classCode: myClass,
      channel,
      message: text,
      sender: user,
    });
    setText('');
  };

  return (
    <div className="unified-page-stack">
      <div className="segmented-control" style={{ alignSelf: 'flex-start' }}>
        <button type="button" className={`segmented-btn ${channel === 'ADVISOR' ? 'active' : ''}`} onClick={() => setChannel('ADVISOR')}>
          Cố vấn học tập ({user?.advisorName || 'TS. Nguyễn Năng Thành'})
        </button>
        <button type="button" className={`segmented-btn ${channel === 'FACULTY' ? 'active' : ''}`} onClick={() => setChannel('FACULTY')}>
          Văn phòng Khoa / Đào tạo
        </button>
      </div>

      <div className="minimal-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px', minHeight: '460px' }}>
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '380px' }}>
          {threadMessages.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 16px' }}>
              <MessageSquare size={28} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
              <div>Chưa có tin nhắn nào. Hãy gửi câu hỏi trực tiếp tới {channel === 'ADVISOR' ? 'Cố vấn học tập' : 'Văn phòng Khoa'}.</div>
            </div>
          ) : (
            threadMessages.map((m) => {
              const isMine = m.senderRole === 'student';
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
                  <div style={{ fontSize: '0.75rem', opacity: 0.85, marginBottom: '4px', fontWeight: 600 }}>
                    {m.senderName}
                  </div>
                  <div style={{ fontSize: '0.875rem', whiteSpace: 'pre-wrap' }}>{m.message}</div>
                  {isMine && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px', opacity: 0.85 }}>
                      {m.isRead ? <CheckCheck size={14} /> : <Check size={14} />}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px', borderTop: '1px solid var(--border-subtle)', paddingTop: '12px' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Nhập tin nhắn gửi..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={!text.trim()}>
            <Send size={15} />
            <span>Gửi</span>
          </button>
        </form>
      </div>
    </div>
  );
};
