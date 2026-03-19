// src/modules/settings/SettingsPage.jsx
// مُحدَّث: يستخدم specific hooks بدلاً من useApp()
//   useAuth()  → currentUser
//   useUI()    → theme / setTheme
//   useData()  → exportBackup
import { useCallback } from 'react';
import { useAuth } from '../../store/auth.context';
import { useUI   } from '../../store/ui.context';
import { useAppStore } from '../../store/app.store';
import { THEMES } from '../../constants/theme';
import { PageHeader } from '../../components/shared';
import { SectionBoundary } from '../../components/ErrorBoundary';

export default function SettingsPage() {
  const { currentUser }          = useAuth();
  const { theme, setTheme }      = useUI();
  const exportFn = useAppStore((s) => s.exportBackup);

  const handleExport = useCallback(
    () => exportFn(currentUser?.id),
    [exportFn, currentUser],
  );

  return (
    <div>
      <PageHeader title="الإعدادات" subtitle="تخصيص النظام والنسخ الاحتياطية"/>

      <div style={{ padding: '0 28px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        <SectionBoundary label="Theme Settings">
          <div className="card">
            <div className="card-header"><div className="card-title">🎨 المظهر</div></div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {Object.values(THEMES).map(t => (
                  <button key={t.id} onClick={() => setTheme(t.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 16px', borderRadius: 9,
                      border: `2px solid ${theme === t.id ? t.accent : 'var(--border)'}`,
                      background: theme === t.id ? `${t.accent}18` : 'var(--surface2)',
                      color: 'var(--text)', fontFamily: 'Cairo, sans-serif',
                      fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all 0.15s',
                    }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: t.accent, flexShrink: 0 }}/>
                    {t.label}
                    {theme === t.id && <span style={{ color: t.accent }}>✓</span>}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SectionBoundary>

        <SectionBoundary label="Backup">
          <div className="card">
            <div className="card-header"><div className="card-title">💾 النسخ الاحتياطي</div></div>
            <div className="card-body">
              <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14, lineHeight: 1.7 }}>
                تصدير جميع بيانات النظام (الطلاب، المجموعات، المدفوعات، الحضور، الامتحانات) كملف JSON.
              </p>
              <button className="btn btn-primary" onClick={handleExport}>⬇ تصدير نسخة احتياطية</button>
            </div>
          </div>
        </SectionBoundary>

        <SectionBoundary label="Account Info">
          <div className="card">
            <div className="card-header"><div className="card-title">👤 معلومات الحساب</div></div>
            <div className="card-body">
              <div className="form-grid">
                {[
                  ['المعرّف',  currentUser?.id],
                  ['الاسم',    currentUser?.name],
                  ['الدور',    currentUser?.role],
                  ['الحالة',   currentUser?.active ? 'نشط' : 'غير نشط'],
                ].map(([l, v]) => (
                  <div key={l} style={{ background: 'var(--surface2)', borderRadius: 8, padding: '10px 13px' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{l}</div>
                    <div style={{ fontSize: 13.5, fontWeight: 700 }}>{v || '—'}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionBoundary>

      </div>
    </div>
  );
}
