// src/layouts/TopBar.jsx
// ⚠️  DEPRECATED — استخدم Topbar.jsx بدلاً منه
// هذا الملف نسخة قديمة — لا يُستخدم في التطبيق الحالي
// المحدَّث: Topbar.jsx (بحرف T كبير + b صغير)
// يُحذف في الإصدار القادم

// src/layouts/TopBar.jsx
import { useApp } from '../context/AppContext';
import { NAV_SECTIONS } from '../constants/routes';

const PAGE_TITLES = NAV_SECTIONS.flatMap(s => s.items).reduce((acc, item) => {
  acc[item.id] = item.label;
  return acc;
}, {});

export default function TopBar({ onMenuClick }) {
  const { currentPage, unreadNotifs, navigate } = useApp();
  const title = PAGE_TITLES[currentPage] || 'النظام';

  return (
    <header style={{
      height: 62,
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: 14,
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      {/* Mobile hamburger */}
      <button
        onClick={onMenuClick}
        style={{
          display: 'none', // shown via CSS on mobile
          width: 36, height: 36, borderRadius: 10,
          border: '1px solid var(--border)', background: 'none',
          cursor: 'pointer', fontSize: 16, color: 'var(--text2)',
          alignItems: 'center', justifyContent: 'center',
        }}
        className="mobile-menu-btn"
      >☰</button>

      {/* Breadcrumb */}
      <div style={{ fontSize: 13, color: 'var(--text3)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ cursor: 'pointer' }} onClick={() => navigate('dashboard')}>النظام</span>
        <span style={{ opacity: 0.4 }}>›</span>
        <span style={{ color: 'var(--text)', fontWeight: 700, fontSize: 15 }}>{title}</span>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 'auto' }}>
        {/* Notifications bell */}
        <div
          style={{ position: 'relative', cursor: 'pointer' }}
          onClick={() => navigate('notifications')}
        >
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, color: 'var(--text2)',
            background: unreadNotifs > 0 ? 'rgba(var(--accent-rgb, 13,148,136), 0.08)' : 'transparent',
            transition: 'background 0.15s',
            cursor: 'pointer',
          }}>🔔</div>
          {unreadNotifs > 0 && (
            <div style={{
              position: 'absolute', top: 4, left: 5,
              width: 18, height: 18, borderRadius: '50%',
              background: 'var(--red)', color: '#fff',
              fontSize: 10, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--surface)',
            }}>{unreadNotifs > 9 ? '9+' : unreadNotifs}</div>
          )}
        </div>

        <div style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 4px' }}/>

        {/* User avatar pill */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '4px 10px 4px 4px',
          borderRadius: 99,
          cursor: 'pointer',
          transition: 'background 0.12s',
        }}
          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          onClick={() => navigate('settings')}
        >
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--accent2, var(--accent)))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 700, color: 'var(--surface)',
          }}>سك</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>سكرتيرة المركز</div>
            <div style={{ fontSize: 11, color: 'var(--text3)' }}>مدير النظام</div>
          </div>
        </div>
      </div>
    </header>
  );
}
