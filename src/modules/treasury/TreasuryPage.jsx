// src/modules/treasury/TreasuryPage.jsx
import { useState, useMemo, useCallback, useEffect } from 'react';
import { useAppStore }          from '../../store/app.store';
import { useAuth }              from '../../store/auth.context';
import {
  createTransaction, updateTransaction, reverseTransaction,
  computeEffectiveBalance, filterVisibleTxns, TXN_STATUS, APPROVAL_THRESHOLD,
} from '../../services/transactionEngine';
import { SectionBoundary } from '../../components/ErrorBoundary';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import Button        from '../../components/ui/Button';
import { useToast }  from '../../components/Toast';
import { useErrorHandler } from '../../hooks/useErrorHandler';
import { formatCurrency, formatDate } from '../../utils/helpers';
import {
  computeRunningBalance, getCurrentBalance, getPeriodStats,
  getIncomeByCategory, getExpenseByCategory, getMonthlyStats,
  INCOME_CATEGORIES, EXPENSE_CATEGORIES, ALL_CATEGORIES, PAYMENT_METHODS,
} from '../../services/treasuryService';
import TxnForm    from './components/TxnForm';
import LedgerTable from './components/LedgerTable';

const VIEWS = [
  { id:'dashboard', icon:'🏦', label:'الخزنة'           },
  { id:'income',    icon:'↑',  label:'الإيرادات'        },
  { id:'expenses',  icon:'↓',  label:'المصروفات'        },
  { id:'ledger',    icon:'📋', label:'كشف الحركات'      },
  { id:'reports',   icon:'📊', label:'التقارير المالية'  },
];

// ── Helpers ──────────────────────────────────────────────────
const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

function KPI({ icon, label, value, color='var(--text)', sub, trend, trendUp, size='normal' }) {
  const big = size === 'big';
  return (
    <div style={{ background:'var(--surface)', border:`1px solid var(--border)`, borderRadius:14, padding: big?'20px 22px':'16px 18px', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', bottom:-16, left:-8, width:60, height:60, borderRadius:'50%', background:`${color}10` }}/>
      <div style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>{icon} {label}</div>
      <div style={{ fontSize: big?'2rem':'1.55rem', fontWeight:800, color, fontFamily:'IBM Plex Mono,monospace', letterSpacing:'-0.5px', lineHeight:1 }}>{value}</div>
      {sub && <div style={{ fontSize:'0.7rem', color:'var(--text3)', marginTop:6 }}>{sub}</div>}
      {trend && (
        <div style={{ fontSize:'0.72rem', fontWeight:700, marginTop:6, color:trendUp?'#10b981':'#ef4444' }}>{trend}</div>
      )}
    </div>
  );
}

function MiniChart({ data, income=true }) {
  if (!data?.length) return null;
  const vals = data.map(d => income ? d.income : d.expense);
  const max  = Math.max(...vals, 1);
  const color = income ? '#10b981' : '#ef4444';

  return (
    <div style={{ display:'flex', alignItems:'flex-end', gap:3, height:48 }}>
      {data.map((d, i) => {
        const pct = Math.round((vals[i] / max) * 100);
        return (
          <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center' }}>
            <div style={{ width:'100%', height:`${pct||2}%`, minHeight:2, background:i===data.length-1?color:color+'50', borderRadius:'2px 2px 0 0', transition:'height .5s' }}/>
          </div>
        );
      })}
    </div>
  );
}

// ── Dashboard view ───────────────────────────────────────────
function DashboardView({ txns, meta, openAdd }) {
  const now  = new Date();
  const year = now.getFullYear();
  const mStr = String(now.getMonth()+1).padStart(2,'0');
  const curMonthPfx = `${year}-${mStr}`;

  const balance    = getCurrentBalance(txns, meta.openingBalance);
  const allIncome  = txns.filter(t=>t.type==='income') .reduce((s,t)=>s+t.amount,0);
  const allExpense = txns.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  const thisMonthI = txns.filter(t=>t.type==='income' &&t.date.startsWith(curMonthPfx)).reduce((s,t)=>s+t.amount,0);
  const thisMonthE = txns.filter(t=>t.type==='expense'&&t.date.startsWith(curMonthPfx)).reduce((s,t)=>s+t.amount,0);
  const monthlyStats = getMonthlyStats(txns, year);

  // Recent 8 transactions
  const recent = [...txns].sort((a,b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0,8);

  const balanceColor = balance >= 0 ? 'var(--green)' : '#ef4444';

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Top KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1fr', gap:14 }}>
        <KPI icon="💰" label="الرصيد الحالي للخزنة" value={formatCurrency(balance)}
          color={balanceColor} size="big"
          sub={`رصيد افتتاحي: ${formatCurrency(meta.openingBalance)}`}/>
        <KPI icon="↑"  label="إجمالي الإيرادات"    value={formatCurrency(allIncome)}  color="#10b981"/>
        <KPI icon="↓"  label="إجمالي المصروفات"    value={formatCurrency(allExpense)} color="#ef4444"/>
        <KPI icon="📊" label="صافي الرصيد"          value={formatCurrency(allIncome-allExpense)}
          color={allIncome-allExpense >= 0?'#10b981':'#ef4444'}/>
      </div>

      {/* This month + Charts */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px 20px' }}>
          <div style={{ fontSize:'0.82rem', fontWeight:800, marginBottom:14 }}>📅 إحصائيات هذا الشهر</div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <div style={{ background:'rgba(16,185,129,.1)', borderRadius:12, padding:'14px', textAlign:'center', border:'1px solid rgba(16,185,129,.2)' }}>
              <div style={{ fontSize:'1.3rem', fontWeight:800, color:'#10b981', fontFamily:'IBM Plex Mono,monospace' }}>{formatCurrency(thisMonthI)}</div>
              <div style={{ fontSize:'0.68rem', color:'var(--text3)', marginTop:4 }}>إيرادات {MONTHS_AR[now.getMonth()]}</div>
            </div>
            <div style={{ background:'rgba(239,68,68,.1)', borderRadius:12, padding:'14px', textAlign:'center', border:'1px solid rgba(239,68,68,.2)' }}>
              <div style={{ fontSize:'1.3rem', fontWeight:800, color:'#ef4444', fontFamily:'IBM Plex Mono,monospace' }}>{formatCurrency(thisMonthE)}</div>
              <div style={{ fontSize:'0.68rem', color:'var(--text3)', marginTop:4 }}>مصروفات {MONTHS_AR[now.getMonth()]}</div>
            </div>
            <div style={{ gridColumn:'1/-1', background:'var(--surface2)', borderRadius:12, padding:'12px', textAlign:'center' }}>
              <div style={{ fontSize:'1.1rem', fontWeight:800, color: thisMonthI-thisMonthE>=0?'#10b981':'#ef4444', fontFamily:'IBM Plex Mono,monospace' }}>{formatCurrency(thisMonthI-thisMonthE)}</div>
              <div style={{ fontSize:'0.68rem', color:'var(--text3)', marginTop:4 }}>صافي الشهر</div>
            </div>
          </div>
        </div>

        {/* Monthly trend */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px 20px' }}>
          <div style={{ fontSize:'0.82rem', fontWeight:800, marginBottom:10 }}>📈 الاتجاه الشهري — {year}</div>
          <div style={{ marginBottom:8 }}>
            <div style={{ fontSize:'0.68rem', color:'#10b981', marginBottom:4, fontWeight:600 }}>الإيرادات</div>
            <MiniChart data={monthlyStats} income={true}/>
          </div>
          <div>
            <div style={{ fontSize:'0.68rem', color:'#ef4444', marginBottom:4, fontWeight:600 }}>المصروفات</div>
            <MiniChart data={monthlyStats} income={false}/>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.6rem', color:'var(--text3)', marginTop:4 }}>
            <span>يناير</span><span>ديسمبر</span>
          </div>
        </div>
      </div>

      {/* Quick add buttons */}
      <div style={{ display:'flex', gap:10 }}>
        <Button variant="primary" onClick={() => openAdd('income')} style={{ flex:1, background:'#10b981', borderColor:'#10b981' }}>
          ↑ تسجيل إيراد
        </Button>
        <Button variant="primary" onClick={() => openAdd('expense')} style={{ flex:1, background:'#ef4444', borderColor:'#ef4444' }}>
          ↓ تسجيل مصروف
        </Button>
      </div>

      {/* Recent transactions */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>
        <div style={{ padding:'14px 18px', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div style={{ fontWeight:800, fontSize:'0.88rem' }}>⏱ آخر الحركات المالية</div>
          <span style={{ fontSize:'0.72rem', color:'var(--text3)' }}>{txns.length} حركة إجمالاً</span>
        </div>
        {recent.map(tx => {
          const isIncome = tx.type === 'income';
          const catMeta  = ALL_CATEGORIES[tx.category] || { icon:'💰', color:'var(--text3)' };
          return (
            <div key={tx.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 18px', borderBottom:'1px solid var(--border)', transition:'background .12s' }}
              onMouseOver={e => e.currentTarget.style.background='var(--surface2)'}
              onMouseOut={e  => e.currentTarget.style.background=''}
            >
              <div style={{ width:36, height:36, borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:'1.1rem',
                background: isIncome?'rgba(16,185,129,.1)':'rgba(239,68,68,.1)',
              }}>
                {catMeta.icon}
              </div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:600, fontSize:'0.88rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{tx.description}</div>
                <div style={{ fontSize:'0.68rem', color:'var(--text3)', display:'flex', gap:8, marginTop:1 }}>
                  <span>{formatDate(tx.date, {month:'short',day:'numeric'})}</span>
                  {tx.party && <span>{tx.party}</span>}
                </div>
              </div>
              <div style={{ textAlign:'left', flexShrink:0 }}>
                <div style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:800, color:isIncome?'#10b981':'#ef4444', fontSize:'0.92rem' }}>
                  {isIncome?'+':'-'}{formatCurrency(tx.amount)}
                </div>
                <div style={{ fontSize:'0.68rem', color: tx.balance>=0?'var(--text3)':'#ef4444', textAlign:'left', fontFamily:'IBM Plex Mono,monospace' }}>
                  رصيد: {formatCurrency(tx.balance)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Reports view ─────────────────────────────────────────────
function ReportsView({ txns, meta }) {
  const [from, setFrom] = useState('');
  const [to,   setTo]   = useState('');
  const year = new Date().getFullYear();

  const stats    = useMemo(() => getPeriodStats(txns, from, to), [txns, from, to]);
  const incCats  = useMemo(() => getIncomeByCategory(stats.txns),  [stats]);
  const expCats  = useMemo(() => getExpenseByCategory(stats.txns), [stats]);
  const monthly  = useMemo(() => getMonthlyStats(txns, year),      [txns, year]);

  const SEL = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:9, padding:'7px 10px', color:'var(--text)', fontFamily:'Cairo,sans-serif', fontSize:'0.82rem', outline:'none', cursor:'pointer', direction:'rtl' };

  const maxMonthly = Math.max(...monthly.map(m=>Math.max(m.income,m.expense)), 1);

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
      {/* Period filter */}
      <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap', padding:'14px 16px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12 }}>
        <span style={{ fontSize:'0.8rem', fontWeight:700, color:'var(--text3)' }}>الفترة:</span>
        <input type="date" value={from} onChange={e => setFrom(e.target.value)} style={SEL}/>
        <span style={{ color:'var(--text3)' }}>—</span>
        <input type="date" value={to}   onChange={e => setTo(e.target.value)}   style={SEL}/>
        {(from||to) && <button onClick={() => { setFrom(''); setTo(''); }} style={{ ...SEL, cursor:'pointer', color:'var(--text3)' }}>× الكل</button>}
        {from||to ? <span style={{ fontSize:'0.76rem', color:'var(--text2)', marginRight:'auto' }}>{stats.count} حركة في الفترة المحددة</span> : null}
      </div>

      {/* Summary KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12 }}>
        <KPI icon="↑"  label="إجمالي الإيرادات"  value={formatCurrency(stats.totalIncome)}  color="#10b981"/>
        <KPI icon="↓"  label="إجمالي المصروفات"  value={formatCurrency(stats.totalExpense)} color="#ef4444"/>
        <KPI icon="📊" label="صافي الربح"         value={formatCurrency(stats.netProfit)}
          color={stats.netProfit>=0?'#10b981':'#ef4444'}/>
        <KPI icon="💰" label="الرصيد الحالي"       value={formatCurrency(getCurrentBalance(txns,meta.openingBalance))}
          color={getCurrentBalance(txns,meta.openingBalance)>=0?'var(--green)':'#ef4444'}/>
      </div>

      {/* Breakdown charts */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
        {/* Income by category */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px' }}>
          <div style={{ fontWeight:800, marginBottom:14, fontSize:'0.88rem' }}>↑ الإيرادات حسب النوع</div>
          {incCats.length===0 ? <div style={{ color:'var(--text3)', fontSize:'0.82rem', textAlign:'center', padding:'20px' }}>لا توجد إيرادات</div> :
            incCats.map(c => {
              const pct = stats.totalIncome > 0 ? Math.round(c.total/stats.totalIncome*100) : 0;
              return (
                <div key={c.key} style={{ marginBottom:12 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.78rem', marginBottom:5 }}>
                    <span>{c.icon} {c.label} <span style={{ color:'var(--text3)' }}>({c.count})</span></span>
                    <span style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color:'#10b981' }}>{formatCurrency(c.total)}</span>
                  </div>
                  <div style={{ height:6, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${pct}%`, background:'#10b981', borderRadius:99, transition:'width .5s' }}/>
                  </div>
                </div>
              );
            })
          }
        </div>

        {/* Expense by category */}
        <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px' }}>
          <div style={{ fontWeight:800, marginBottom:14, fontSize:'0.88rem' }}>↓ المصروفات حسب النوع</div>
          {expCats.length===0 ? <div style={{ color:'var(--text3)', fontSize:'0.82rem', textAlign:'center', padding:'20px' }}>لا توجد مصروفات</div> :
            expCats.map(c => {
              const pct = stats.totalExpense > 0 ? Math.round(c.total/stats.totalExpense*100) : 0;
              return (
                <div key={c.key} style={{ marginBottom:12 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.78rem', marginBottom:5 }}>
                    <span>{c.icon} {c.label} <span style={{ color:'var(--text3)' }}>({c.count})</span></span>
                    <span style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color:'#ef4444' }}>{formatCurrency(c.total)}</span>
                  </div>
                  <div style={{ height:6, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
                    <div style={{ height:'100%', width:`${pct}%`, background:'#ef4444', borderRadius:99, transition:'width .5s' }}/>
                  </div>
                </div>
              );
            })
          }
        </div>
      </div>

      {/* Monthly comparison chart */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px 20px' }}>
        <div style={{ fontWeight:800, marginBottom:16, fontSize:'0.88rem' }}>📈 المقارنة الشهرية — {year}</div>
        <div style={{ display:'flex', alignItems:'flex-end', gap:6, height:100 }}>
          {monthly.map((m, i) => (
            <div key={i} style={{ flex:1, display:'flex', gap:2, alignItems:'flex-end', height:'100%' }}>
              <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'flex-end' }}>
                <div style={{ width:'100%', height:`${Math.round(m.income/maxMonthly*100)}%`, minHeight:m.income>0?3:0, background:'rgba(16,185,129,.7)', borderRadius:'2px 2px 0 0' }}/>
              </div>
              <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'flex-end' }}>
                <div style={{ width:'100%', height:`${Math.round(m.expense/maxMonthly*100)}%`, minHeight:m.expense>0?3:0, background:'rgba(239,68,68,.7)', borderRadius:'2px 2px 0 0' }}/>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginTop:6 }}>
          {MONTHS_AR.map((m,i) => <span key={i} style={{ flex:1, textAlign:'center', fontSize:'0.55rem', color:'var(--text3)' }}>{m.slice(0,3)}</span>)}
        </div>
        <div style={{ display:'flex', gap:14, justifyContent:'center', marginTop:8, fontSize:'0.72rem' }}>
          <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10,height:10,borderRadius:2,background:'rgba(16,185,129,.7)',display:'inline-block' }}/>إيرادات</span>
          <span style={{ display:'flex', alignItems:'center', gap:4 }}><span style={{ width:10,height:10,borderRadius:2,background:'rgba(239,68,68,.7)',display:'inline-block' }}/>مصروفات</span>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export default function TreasuryPage() {
  // Zustand selectors — granular subscriptions
  const treasuryTxn     = useAppStore((s) => s.treasuryTxn);
  const treasuryMeta    = useAppStore((s) => s.treasuryMeta);
  const payments        = useAppStore((s) => s.payments);
  const students        = useAppStore((s) => s.students);
  const groups          = useAppStore((s) => s.groups);
  const addTreasuryTxn  = useAppStore((s) => s.addTreasuryTxn);
  const updateTreasury  = useAppStore((s) => s.updateTreasuryTxn);
  const reverseTreasury = useAppStore((s) => s.reverseTreasuryTxn);
  const addLinkedTxn    = useAppStore((s) => s.addLinkedTxn);
  const addLog          = useAppStore((s) => s.addLog);
  const { currentUser } = useAuth();
  const toast = useToast();
  const { loading, run } = useErrorHandler(toast);

  const [view,  setView]  = useState('dashboard');
  const [modal, setModal] = useState({ type:null, txnType:'income', txn:null });
  const [delModal, setDelModal] = useState({ open:false, txn:null });

  // Sync payments → treasury on mount (auto-cascade)
  // يستخدم addLinkedTxn الذي يتحقق من وجود الـ txn قبل الإضافة
  useEffect(() => {
    payments
      .filter((p) => p.status === 'paid')
      .forEach((p) => {
        const s = students.find((x) => x.id === p.studentId);
        const g = groups.find((x) => x.id === p.groupId);
        if (s && g) {
          addLinkedTxn({
            id:          `tx_pay_${p.id}`,
            date:        p.date,
            type:        'income',
            category:    'subscriptions',
            description: `اشتراك ${s.name} — ${g.name}`,
            amount:      p.amount,
            method:      p.method || 'cash',
            party:       s.name,
            notes:       p.notes || '',
            refType:     'payment',
            refId:       p.id,
          }, currentUser?.id);
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compute running balances
  const txnsWithBalance = useMemo(() =>
    computeRunningBalance(treasuryTxn, treasuryMeta.openingBalance),
  [treasuryTxn, treasuryMeta.openingBalance]);

  const incomeOnly  = useMemo(() => txnsWithBalance.filter(t=>t.type==='income'),  [txnsWithBalance]);
  const expenseOnly = useMemo(() => txnsWithBalance.filter(t=>t.type==='expense'), [txnsWithBalance]);

  const openAdd = useCallback((txnType) => {
    setModal({ type:'add', txnType, txn:null });
  }, []);

  const openEdit = useCallback((txn) => {
    setModal({ type:'edit', txnType:txn.type, txn });
  }, []);

  const handleSave = useCallback(async (formData) => {
    await run(async () => {
      if (modal.type === 'edit') {
        // updateTransaction: يُضيف entry للـ history بدلاً من overwrite
        const updated = updateTransaction(modal.txn, formData, currentUser?.id);
        updateTreasury(modal.txn.id, updated);
        addLog({ userName:currentUser?.id, action:'update', module:'treasury',
          description:`تعديل: ${updated.description} — ${formatCurrency(updated.amount)}` });
        toast.success('تم تعديل العملية ✓');
      } else {
        // createTransaction: يُنشئ txn مع status + history
        // إذا كان المصروف > APPROVAL_THRESHOLD → status: pending
        const newTxn = createTransaction(formData, currentUser?.id);
        addTreasuryTxn(newTxn);
        if (newTxn.status === TXN_STATUS.PENDING) {
          addLog({ userName:currentUser?.id, action:'create:pending', module:'treasury',
            description:`${formData.type==='income'?'إيراد':'مصروف'} (بانتظار الموافقة): ${formData.description} — ${formatCurrency(Number(formData.amount))}` });
          toast.info(`تم تسجيل المصروف — بانتظار موافقة المدير (${formatCurrency(Number(formData.amount))} يتجاوز الحد)`);
        } else {
          addLog({ userName:currentUser?.id, action:'create', module:'treasury',
            description:`${formData.type==='income'?'إيراد':'مصروف'}: ${formData.description} — ${formatCurrency(Number(formData.amount))}` });
          toast.success(`تم تسجيل ${formData.type==='income'?'الإيراد':'المصروف'} ✓`);
        }
      }
      setModal({ type:null, txnType:'income', txn:null });
    }, { errorMsg:'فشل حفظ العملية المالية' });
  }, [modal, addTreasuryTxn, updateTreasury, run, toast, addLog, currentUser]);

  const handleDelete = useCallback(async () => {
    const tx = delModal.txn;
    await run(async () => {
      // reverseTreasuryTxn: لا يحذف — يعكس العملية
      // الأصل يبقى في السجل للمراجعة
      reverseTreasury(tx.id, 'حذف من واجهة المستخدم', currentUser?.id);
      addLog({ userName:currentUser?.id, action:'reverse', module:'treasury',
        description:`عكس العملية: ${tx.description} — ${formatCurrency(tx.amount)}` });
      toast.info(`تم عكس العملية وإبطال أثرها المالي`);
      setDelModal({ open:false, txn:null });
    }, { errorMsg:'فشل عكس العملية' });
  }, [delModal.txn, reverseTreasury, run, toast, addLog, currentUser]);

  const currentBalance = useMemo(() =>
    getCurrentBalance(treasuryTxn, treasuryMeta.openingBalance),
  [treasuryTxn, treasuryMeta.openingBalance]);

  const balColor = currentBalance >= 0 ? '#10b981' : '#ef4444';

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:14, padding:'0 28px', marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:'1.35rem', fontWeight:800, letterSpacing:'-0.3px', marginBottom:3 }}>الخزنة والمالية</h1>
          <p style={{ fontSize:'0.78rem', color:'var(--text3)' }}>
            رصيد الخزنة: <span style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:800, color:balColor }}>{formatCurrency(currentBalance)}</span>
          </p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <Button variant="primary" size="sm" onClick={() => openAdd('income')}
            style={{ background:'#10b981', borderColor:'#10b981' }}>↑ إيراد</Button>
          <Button variant="primary" size="sm" onClick={() => openAdd('expense')}
            style={{ background:'#ef4444', borderColor:'#ef4444' }}>↓ مصروف</Button>
        </div>
      </div>

      {/* View tabs */}
      <div style={{ display:'flex', gap:2, padding:'0 28px', marginBottom:20, flexWrap:'wrap' }}>
        {VIEWS.map(v => (
          <button key={v.id} onClick={() => setView(v.id)}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:10, fontSize:'0.88rem', fontWeight:view===v.id?700:500, cursor:'pointer', fontFamily:'Cairo,sans-serif', transition:'all .15s', border:`1.5px solid ${view===v.id?'var(--accent)':'var(--border)'}`, background:view===v.id?'rgba(13,148,136,.1)':'transparent', color:view===v.id?'var(--accent)':'var(--text2)' }}
            onMouseOver={e => { if(view!==v.id){e.currentTarget.style.background='var(--surface2)';e.currentTarget.style.color='var(--text)';} }}
            onMouseOut={e  => { if(view!==v.id){e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--text2)';} }}
          >
            <span>{v.icon}</span>{v.label}
          </button>
        ))}
      </div>

      <div style={{ padding:'0 28px 40px', animation:'pageIn .2s ease' }}>
        <style>{`@keyframes pageIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>
        <SectionBoundary label={`treasury:${view}`}>

          {view === 'dashboard' && (
            <DashboardView txns={txnsWithBalance} meta={treasuryMeta} openAdd={openAdd}/>
          )}

          {view === 'income' && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16, flexWrap:'wrap', gap:10 }}>
                <div style={{ fontSize:'0.88rem', color:'var(--text3)' }}>
                  {incomeOnly.length} عملية إيراد · إجمالي:
                  <span style={{ color:'#10b981', fontWeight:800, fontFamily:'IBM Plex Mono,monospace', marginRight:4 }}>
                    {formatCurrency(incomeOnly.reduce((s,t)=>s+t.amount,0))}
                  </span>
                </div>
                <Button variant="primary" size="sm" onClick={() => openAdd('income')} style={{ background:'#10b981', borderColor:'#10b981' }}>↑ إيراد جديد</Button>
              </div>
              <LedgerTable transactions={incomeOnly} onEdit={openEdit} onDelete={tx => setDelModal({open:true,txn:tx})} showBalance={false}/>
            </div>
          )}

          {view === 'expenses' && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16, flexWrap:'wrap', gap:10 }}>
                <div style={{ fontSize:'0.88rem', color:'var(--text3)' }}>
                  {expenseOnly.length} عملية مصروف · إجمالي:
                  <span style={{ color:'#ef4444', fontWeight:800, fontFamily:'IBM Plex Mono,monospace', marginRight:4 }}>
                    {formatCurrency(expenseOnly.reduce((s,t)=>s+t.amount,0))}
                  </span>
                </div>
                <Button variant="primary" size="sm" onClick={() => openAdd('expense')} style={{ background:'#ef4444', borderColor:'#ef4444' }}>↓ مصروف جديد</Button>
              </div>
              <LedgerTable transactions={expenseOnly} onEdit={openEdit} onDelete={tx => setDelModal({open:true,txn:tx})} showBalance={false}/>
            </div>
          )}

          {view === 'ledger' && (
            <LedgerTable transactions={txnsWithBalance} onEdit={openEdit} onDelete={tx => setDelModal({open:true,txn:tx})} showBalance/>
          )}

          {view === 'reports' && (
            <ReportsView txns={txnsWithBalance} meta={treasuryMeta}/>
          )}

        </SectionBoundary>
      </div>

      {/* Modals */}
      <Modal isOpen={modal.type==='add'||modal.type==='edit'} onClose={() => setModal({type:null,txnType:'income',txn:null})}
        title={modal.type==='edit' ? `تعديل العملية` : (modal.txnType==='income'?'↑ تسجيل إيراد':'↓ تسجيل مصروف')}
        size="md">
        <TxnForm
          type={modal.txnType}
          initialValues={modal.txn}
          editId={modal.txn?.id}
          onSubmit={handleSave}
          onCancel={() => setModal({type:null,txnType:'income',txn:null})}
          loading={loading}
        />
      </Modal>

      <ConfirmModal
        isOpen={delModal.open}
        onClose={() => setDelModal({open:false,txn:null})}
        onConfirm={handleDelete}
        loading={loading}
        title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف العملية: "${delModal.txn?.description}"؟`}
        confirmLabel="نعم، احذف"/>
    </div>
  );
}
