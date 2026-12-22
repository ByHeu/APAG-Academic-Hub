// ==========================================================================
// APAG-SIS-Unified | Shared Faculty & Advisor Directory
// ==========================================================================

import React, { useMemo, useState } from 'react';
import { Search, Mail, Phone, MapPin, Contact } from 'lucide-react';
import { useUnifiedStore } from '../../store/useUnifiedStore';

export const SharedDirectory: React.FC = () => {
  const contacts = useUnifiedStore((s) => s.directoryContacts);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...contacts]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .filter(
        (c) =>
          !q ||
          c.fullName.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.department.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
      );
  }, [contacts, search]);

  return (
    <div className="unified-page-stack">
      <div className="filter-card unified-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="metric-icon-box bg-primary-soft">
            <Contact size={18} />
          </div>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0 }}>Danh bạ Cố vấn &amp; Văn phòng Khoa</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: 0 }}>
              Tra cứu thông tin liên hệ trực tiếp của giảng viên cố vấn và chuyên viên đào tạo
            </p>
          </div>
        </div>
        <div style={{ position: 'relative', minWidth: '260px', flex: '0 1 340px' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '36px' }}
            placeholder="Tìm theo họ tên, chức vụ, bộ môn..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="unified-grid-2">
        {filtered.map((c) => (
          <div key={c.id} className="minimal-card" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                {c.fullName}
              </h3>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary)', margin: '2px 0 0' }}>
                {c.title}
              </p>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>
                {c.department}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.875rem' }}>
              <a href={`mailto:${c.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', textDecoration: 'none' }}>
                <Mail size={15} color="var(--primary)" />
                <span>{c.email}</span>
              </a>
              <a href={`tel:${c.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)', textDecoration: 'none' }}>
                <Phone size={15} color="var(--primary)" />
                <span>{c.phone}</span>
              </a>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                <MapPin size={15} />
                <span>{c.officeLocation}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
