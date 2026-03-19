// src/modules/groups/components/GroupCard.jsx
// المرحلة 4: تحسينات الأداء
//
// المشاكل السابقة:
//   1. useApp() → re-render عند أي تغيير في الـ store
//   2. لا React.memo → يُعاد render في كل مرة تُعاد فيها render GroupsPage
//   3. getGroupStats() تُحسب في كل render حتى لو البيانات لم تتغير
//
// الحلول:
//   1. Zustand selectors → re-render فقط عند تغيير students/payments/attendance
//   2. React.memo → لا re-render إذا لم تتغير props
//   3. useMemo موجود أصلاً — يبقى كما هو
//   4. CapacityBar و StatChip مُغلَّفان بـ memo → لا re-render من parent
import { useMemo, memo }         from 'react';
import { useAppStore }           from '../../../store/app.store';
import { getGroupStats, formatDays } from '../../../services/groupService';
import { formatCurrency }            from '../../../utils/helpers';

// ── Sub-components مُغلَّفة بـ memo ─────────────────────────────────────────
// لا تُعاد render إلا إذا تغيّرت props فعلاً
const CapacityBar = memo(function CapacityBar({ pct, color, isFull, isAlmostFull }) {
  const barColor = isFull ? '#ef4444' : isAlmostFull ? '#f59e0b' : color;
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div style={{ flex:1, height:6, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
        <div style={{
          height:'100%', width:`${Math.min(pct,100)}%`,
          background:barColor, borderRadius:99,
          transition:'width .6s cubic-bezier(0.4,0,0.2,1)',
        }}/>
      </div>
      <span style={{
        fontSize:'0.68rem', fontWeight:700, color:barColor,
        fontFamily:'IBM Plex Mono,monospace', minWidth:30, textAlign:'left',
      }}>{pct}%</span>
    </div>
  );
});

const StatChip = memo(function StatChip({ label, value, color = 'var(--text2)' }) {
  return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center',
      background:'var(--surface3)', borderRadius:9, padding:'8px 10px', minWidth:56,
    }}>
      <span style={{ fontSize:'1rem', fontWeight:800, color, fontFamily:'IBM Plex Mono,monospace', lineHeight:1 }}>
        {value}
      </span>
      <span style={{ fontSize:'0.6rem', color:'var(--text3)', marginTop:3, fontWeight:600, whiteSpace:'nowrap' }}>
        {label}
      </span>
    </div>
  );
});

// ── GroupCard مُغلَّف بـ React.memo ──────────────────────────────────────────
// props من GroupsPage: group (object ثابت)، handlers (useCallback → ثابتة)
// بدون memo: يُعاد render مع كل re-render لـ GroupsPage
// مع memo: يُعاد render فقط إذا تغير group أو أحد الـ handlers
const GroupCard = memo(function GroupCard({ group, onEdit, onDelete, onViewStudents, onTransfer }) {
  // Granular selectors — كل selector مستقل
  // GroupCard يُعاد render فقط عند تغيير students أو payments أو attendance
  // تغيير exams أو homeworks أو treasury لا يُؤثر عليه
  const students   = useAppStore((s) => s.students);
  const payments   = useAppStore((s) => s.payments);
  const attendance = useAppStore((s) => s.attendance);

  const stats = useMemo(() =>
    getGroupStats(group, students, payments, attendance),
  [group, students, payments, attendance]);

  const days = useMemo(() => formatDays(group.days), [group.days]);

  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:16, overflow:'hidden',
      transition:'transform .15s, box-shadow .15s',
      cursor:'default', display:'flex', flexDirection:'column',
    }}
      onMouseOver={e  => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 8px 32px rgba(0,0,0,.25)'; }}
      onMouseOut={e   => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}
    >
      {/* Color strip */}
      <div style={{ height:5, background:group.color || 'var(--accent)', flexShrink:0 }}/>

      {/* Body */}
      <div style={{ padding:'18px 18px 14px', flex:1, display:'flex', flexDirection:'column', gap:12 }}>

        {/* Title row */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8 }}>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:'0.98rem', fontWeight:800, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginBottom:3 }}>
              {group.name}
            </div>
            <div style={{ fontSize:'0.72rem', color:'var(--text3)', display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
              <span style={{ background:'var(--surface2)', padding:'2px 8px', borderRadius:5 }}>{group.subject}</span>
              <span>{group.grade}</span>
            </div>
          </div>
          <span style={{
            fontSize:'0.62rem', fontWeight:700, padding:'3px 9px', borderRadius:99, flexShrink:0, whiteSpace:'nowrap',
            background: stats.isFull ? 'rgba(239,68,68,.12)' : stats.isAlmostFull ? 'rgba(245,158,11,.12)' : 'rgba(16,185,129,.1)',
            color:      stats.isFull ? '#ef4444' : stats.isAlmostFull ? '#f59e0b' : '#10b981',
            border:     `1px solid ${stats.isFull ? 'rgba(239,68,68,.2)' : stats.isAlmostFull ? 'rgba(245,158,11,.2)' : 'rgba(16,185,129,.2)'}`,
          }}>
            {stats.isFull ? '● ممتلئة' : stats.isAlmostFull ? '● تقترب' : '● متاحة'}
          </span>
        </div>

        {/* Schedule */}
        <div style={{ display:'flex', gap:10, fontSize:'0.76rem', color:'var(--text2)', flexWrap:'wrap' }}>
          <span style={{ display:'flex', alignItems:'center', gap:4 }}><span>🕐</span>{group.time || '—'}</span>
          <span style={{ display:'flex', alignItems:'center', gap:4 }}><span>📅</span>{days || '—'}</span>
          {group.teacher && <span style={{ display:'flex', alignItems:'center', gap:4 }}><span>👤</span>{group.teacher}</span>}
        </div>

        {/* Capacity */}
        <div>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:5, fontSize:'0.72rem' }}>
            <span style={{ color:'var(--text3)' }}>السعة</span>
            <span style={{ fontWeight:700 }}>
              <span style={{ color: stats.isFull ? '#ef4444' : 'var(--text)' }}>{stats.activeCount}</span>
              <span style={{ color:'var(--text3)' }}> / {stats.maxCount}</span>
            </span>
          </div>
          <CapacityBar
            pct={stats.fillPct} color={group.color || 'var(--accent)'}
            isFull={stats.isFull} isAlmostFull={stats.isAlmostFull}
          />
        </div>

        {/* Stats */}
        <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
          <StatChip label="السعر الشهري"  value={formatCurrency(group.price).replace(' ج.م','')} color="var(--green)"/>
          <StatChip label="حضور"          value={stats.attPct != null ? `${stats.attPct}%` : '—'} color={stats.attPct >= 80 ? '#10b981' : stats.attPct >= 60 ? '#f59e0b' : stats.attPct !== null ? '#ef4444' : 'var(--text3)'}/>
          <StatChip label="الإيراد الكلي" value={stats.totalRevenue > 0 ? `${Math.round(stats.totalRevenue/1000)}k` : '0'} color="var(--accent)"/>
          <StatChip label="دفعوا المشهر" value={stats.monthPaid}/>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display:'flex', gap:0, borderTop:'1px solid var(--border)' }}>
        {[
          { icon:'👁', label:'الطلاب',  action: onViewStudents },
          { icon:'⇄', label:'نقل',      action: onTransfer     },
          { icon:'✎', label:'تعديل',    action: onEdit         },
          { icon:'🗑', label:'حذف',     action: onDelete, danger: true },
        ].map((btn, i) => (
          <button key={i} onClick={btn.action} style={{
            flex:1, padding:'10px 4px', fontSize:'0.72rem', fontWeight:600,
            color: btn.danger ? 'var(--red)' : 'var(--text2)',
            borderRight: i < 3 ? '1px solid var(--border)' : 'none',
            transition:'all .12s', background:'transparent', fontFamily:'Cairo,sans-serif',
            display:'flex', flexDirection:'column', alignItems:'center', gap:3,
          }}
            onMouseOver={e => { e.currentTarget.style.background = btn.danger ? 'rgba(239,68,68,.08)' : 'var(--surface2)'; e.currentTarget.style.color = btn.danger ? '#ef4444' : 'var(--text)'; }}
            onMouseOut={e  => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = btn.danger ? 'var(--red)' : 'var(--text2)'; }}
          >
            <span style={{ fontSize:'0.9rem' }}>{btn.icon}</span>
            <span>{btn.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
});

export default GroupCard;
