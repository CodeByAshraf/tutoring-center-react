// src/modules/payments/PaymentsPage.jsx
import { useState, useMemo, useCallback } from 'react';
import { useAppStore } from '../../store/app.store';
import { useAuth }     from '../../store/auth.context';
import { SectionBoundary } from '../../components/ErrorBoundary';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import Button        from '../../components/ui/Button';
import { useToast }  from '../../components/Toast';
import { useErrorHandler } from '../../hooks/useErrorHandler';
import { createPayment, MONTHS_AR, getMonthlyRevenue, getUnpaidStudents } from '../../services/paymentService';
import { formatCurrency }  from '../../utils/helpers';
import PaymentForm    from './PaymentForm';
import PaymentHistory from './PaymentHistory';
import UnpaidStudents from './UnpaidStudents';
import PaymentReports from './PaymentReports';

const VIEWS = [
  { id:'add',     icon:'💰', label:'تسجيل دفعة'   },
  { id:'history', icon:'📋', label:'سجل المدفوعات' },
  { id:'unpaid',  icon:'⚠',  label:'لم يدفعوا'     },
  { id:'reports', icon:'📊', label:'التقارير'       },
];

function KPI({ icon, label, value, color = 'var(--text)', sub, alert, onClick }) {
  return (
    <div style={{
      background:'var(--surface)', border:`1px solid ${alert ? 'rgba(239,68,68,.3)' : 'var(--border)'}`,
      borderRadius:14, padding:'16px 18px',
      cursor:onClick?'pointer':'default', transition:'transform .12s, box-shadow .12s',
    }}
      onMouseOver={e => { if (onClick) { e.currentTarget.style.transform='translateY(-1px)'; e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,.2)'; }}}
      onMouseOut={e  => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}
      onClick={onClick}
    >
      <div style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>
        {icon} {label}
      </div>
      <div style={{ fontSize:'1.55rem', fontWeight:800, color, fontFamily:'IBM Plex Mono,monospace', letterSpacing:'-0.4px', lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:'0.7rem', color:'var(--text3)', marginTop:5 }}>{sub}</div>}
    </div>
  );
}

// ────────────────────────────────────────────────────────────
export default function PaymentsPage() {
  // Zustand selectors
  const payments           = useAppStore((s) => s.payments);
  const setPayments        = useAppStore((s) => s.setPayments);
  const students           = useAppStore((s) => s.students);
  const groups             = useAppStore((s) => s.groups);
  const reverseLinkedTxn   = useAppStore((s) => s.reverseLinkedTxn);
  const addLog             = useAppStore((s) => s.addLog);
  const { currentUser }    = useAuth();
  const toast = useToast();
  const { loading, run } = useErrorHandler(toast);

  const [view,              setView]             = useState('history');
  const [addModalOpen,      setAddModalOpen]      = useState(false);
  const [deleteTarget,      setDeleteTarget]      = useState(null);
  const [prefilledStudentId,setPrefilledStudentId]= useState('');

  const currentMonth = new Date().getMonth() + 1;
  const currentYear  = new Date().getFullYear();

  // ── KPI data ──────────────────────────────────────────────
  const kpi = useMemo(() => {
    const monthRevenue = getMonthlyRevenue(payments, currentMonth, currentYear);
    const totalRevenue = payments.reduce((s, p) => s + p.amount, 0);
    const unpaidCount  = getUnpaidStudents(students, payments, currentMonth, currentYear).length;
    const todayStr     = new Date().toISOString().split('T')[0];
    const todayRevenue = payments.filter(p => p.date === todayStr).reduce((s, p) => s + p.amount, 0);
    const thisMonthCount = payments.filter(p => p.month === currentMonth).length;
    return { monthRevenue, totalRevenue, unpaidCount, todayRevenue, thisMonthCount };
  }, [payments, students, currentMonth, currentYear]);

  // ── Add payment ───────────────────────────────────────────
  const openAdd = useCallback((studentId = '') => {
    setPrefilledStudentId(studentId);
    setAddModalOpen(true);
    if (view !== 'add') setView('history');
  }, [view]);

  const closeAdd = useCallback(() => {
    setAddModalOpen(false);
    setPrefilledStudentId('');
  }, []);

  const handleSave = useCallback(async (formData) => {
    await run(async () => {
      const student = students.find(s => s.id === formData.studentId);
      const group   = groups.find(g => g.id === student?.groupId);
      const payment = createPayment(formData, student, group);
      setPayments(prev => [payment, ...prev]);
      addLog({ userName:currentUser?.id, action:'create', module:'payments', description:`دفعة: ${student?.name} — ${payment.amount} ج.م` });
      toast.success(`تم تسجيل دفعة ${student?.name} بنجاح ✓`);
      closeAdd();
    }, { errorMsg: 'فشل تسجيل الدفعة' });
  }, [students, groups, setPayments, run, toast, addLog, currentUser, closeAdd]);

  // ── Delete payment ────────────────────────────────────────
  const handleDelete = useCallback(async () => {
    const p = deleteTarget;
    await run(async () => {
      // 1. احذف الدفعة من الـ store
      setPayments(prev => prev.filter(x => x.id !== p.id));
      // 2. Cascade: اعكس القيد المرتبط في الخزنة تلقائياً
      reverseLinkedTxn('payment', p.id, `حذف دفعة ${p.id}`, currentUser?.id);
      addLog({ userName:currentUser?.id, action:'delete', module:'payments',
        description:`حذف دفعة: ${p.id} — تم عكس القيد في الخزنة تلقائياً` });
      toast.info('تم حذف الدفعة وعكس قيدها في الخزنة');
      setDeleteTarget(null);
    }, { errorMsg: 'فشل حذف الدفعة' });
  }, [deleteTarget, setPayments, reverseLinkedTxn, run, toast, addLog, currentUser]);

  return (
    <div>
      {/* ── Page header ─────────────────────── */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:14, padding:'0 28px', marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:'1.35rem', fontWeight:800, letterSpacing:'-0.3px', marginBottom:3 }}>إدارة المدفوعات</h1>
          <p style={{ fontSize:'0.78rem', color:'var(--text3)' }}>الرسوم الشهرية وتقارير الإيراد</p>
        </div>
        <Button variant="primary" size="sm" onClick={() => openAdd()}>+ تسجيل دفعة</Button>
      </div>

      {/* ── KPIs ────────────────────────────── */}
      <SectionBoundary label="Payment KPIs">
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, padding:'0 28px', marginBottom:24 }}>
          <KPI icon="💰" label={`إيراد ${MONTHS_AR[currentMonth]}`} value={formatCurrency(kpi.monthRevenue)} color="var(--green)" sub={`${kpi.thisMonthCount} دفعة`}/>
          <KPI icon="📅" label="إيراد اليوم" value={formatCurrency(kpi.todayRevenue)} color="var(--accent)"/>
          <KPI icon="📊" label="الإيراد الكلي" value={formatCurrency(kpi.totalRevenue)} color="#3b82f6"/>
          <KPI icon="⚠" label="لم يدفعوا" value={kpi.unpaidCount} color={kpi.unpaidCount>0?'#ef4444':'#10b981'} alert={kpi.unpaidCount>0}
            sub={kpi.unpaidCount>0 ? 'اضغط للمتابعة' : 'الكل دفع ✓'} onClick={() => setView('unpaid')}/>
          <KPI icon="👥" label="عدد الطلاب النشطين" value={students.filter(s=>s.status==='active').length}/>
        </div>
      </SectionBoundary>

      {/* ── View switcher ────────────────────── */}
      <div style={{ display:'flex', gap:2, padding:'0 28px', marginBottom:22 }}>
        {VIEWS.map(v => (
          <button key={v.id} onClick={() => setView(v.id)}
            style={{
              display:'flex', alignItems:'center', gap:6,
              padding:'9px 18px', borderRadius:10, fontSize:'0.88rem',
              fontWeight: view===v.id ? 700 : 500, cursor:'pointer',
              fontFamily:'Cairo,sans-serif', transition:'all .15s',
              border:`1.5px solid ${view===v.id ? 'var(--accent)' : 'var(--border)'}`,
              background: view===v.id ? 'rgba(13,148,136,.1)' : 'transparent',
              color:      view===v.id ? 'var(--accent)' : 'var(--text2)',
            }}
            onMouseOver={e => { if (view!==v.id) { e.currentTarget.style.background='var(--surface2)'; e.currentTarget.style.color='var(--text)'; }}}
            onMouseOut={e  => { if (view!==v.id) { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--text2)'; }}}
          >
            <span>{v.icon}</span>{v.label}
          </button>
        ))}
      </div>

      {/* ── Content ──────────────────────────── */}
      <div style={{ padding:'0 28px 40px', animation:'pageIn .2s ease' }}>
        <style>{`@keyframes pageIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>
        <SectionBoundary label={`payments:${view}`}>
          {view === 'add' && (
            <div style={{ maxWidth:560 }}>
              <PaymentForm onSubmit={handleSave} onCancel={() => setView('history')} loading={loading}/>
            </div>
          )}
          {view === 'history' && (
            <PaymentHistory
              onAddPayment={() => openAdd()}
              onDeletePayment={p => setDeleteTarget(p)}
            />
          )}
          {view === 'unpaid'  && <UnpaidStudents onQuickPay={(id) => openAdd(id)}/>}
          {view === 'reports' && <PaymentReports/>}
        </SectionBoundary>
      </div>

      {/* ── Add payment modal ────────────────── */}
      <Modal isOpen={addModalOpen} onClose={closeAdd} title="تسجيل دفعة جديدة" size="md">
        <PaymentForm
          onSubmit={handleSave}
          onCancel={closeAdd}
          loading={loading}
          prefilledStudentId={prefilledStudentId}
        />
      </Modal>

      {/* ── Delete confirm ───────────────────── */}
      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={loading}
        title="تأكيد حذف الدفعة"
        message="هل أنت متأكد من حذف هذه الدفعة؟ لا يمكن التراجع."
        confirmLabel="نعم، احذف"
      />
    </div>
  );
}
