// src/modules/student-report/StudentReportPage.jsx
import { useState, useMemo, useRef, useCallback } from 'react';
import { useAppStore } from '../../store/app.store';
import { SectionBoundary } from '../../components/ErrorBoundary';
import { formatDate, formatCurrency } from '../../utils/helpers';

// ── Avatar helper ────────────────────────────────────────────
const AV_PAL = [
  {bg:'rgba(59,130,246,.18)',color:'#3b82f6'},{bg:'rgba(16,185,129,.18)',color:'#10b981'},
  {bg:'rgba(245,158,11,.18)',color:'#f59e0b'},{bg:'rgba(139,92,246,.18)',color:'#8b5cf6'},
  {bg:'rgba(239,68,68,.18)', color:'#ef4444'},{bg:'rgba(6,182,212,.18)', color:'#06b6d4'},
];
const av = n => AV_PAL[((n?.charCodeAt(0)||0)+(n?.charCodeAt(1)||0))%AV_PAL.length];

// ── Score color ──────────────────────────────────────────────
const scoreColor = pct => pct===null?'var(--text3)':pct>=80?'#10b981':pct>=60?'#f59e0b':'#ef4444';
const scoreGrade = pct => pct===null?'—':pct>=90?'A+':pct>=80?'A':pct>=70?'B':pct>=60?'C':pct>=50?'D':'F';

// ── Mini donut chart ─────────────────────────────────────────
function MiniDonut({ pct, color, size=64, label }) {
  const r = (size-6)/2, circ = 2*Math.PI*r, off = circ - (Math.min(100,Math.max(0,pct))/100)*circ;
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
      <svg width={size} height={size} style={{ transform:'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--surface3)" strokeWidth={5}/>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={5}
          strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round"
          style={{ transition:'stroke-dashoffset .6s ease' }}/>
      </svg>
      {label && <span style={{ fontSize:'0.6rem', color:'var(--text3)', fontWeight:600 }}>{label}</span>}
    </div>
  );
}

// ── Spark bars ───────────────────────────────────────────────
function SparkBars({ data, color, height=40 }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d=>d.val), 1);
  return (
    <div style={{ display:'flex', gap:3, alignItems:'flex-end', height }}>
      {data.map((d,i) => (
        <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
          <div style={{ width:'100%', height:`${Math.max(3,Math.round(d.val/max*100))}%`, background:i===data.length-1?color:color+'60', borderRadius:'2px 2px 0 0', minHeight:3 }}/>
          {data.length <= 8 && <span style={{ fontSize:'0.55rem', color:'var(--text3)' }}>{d.label}</span>}
        </div>
      ))}
    </div>
  );
}

// ── Section card ─────────────────────────────────────────────
function Section({ icon, title, count, children, color='var(--accent)' }) {
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden', breakInside:'avoid', pageBreakInside:'avoid' }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, padding:'13px 18px', borderBottom:'1px solid var(--border)', background:'var(--surface2)' }}>
        <div style={{ width:32, height:32, borderRadius:9, background:`${color}20`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem' }}>{icon}</div>
        <div style={{ fontWeight:800, fontSize:'0.92rem', flex:1 }}>{title}</div>
        {count != null && <span style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--text3)', background:'var(--surface3)', padding:'2px 9px', borderRadius:99 }}>{count}</span>}
      </div>
      <div style={{ padding:'14px 18px' }}>{children}</div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
export default function StudentReportPage() {
  const attendance           = useAppStore((s) => s.attendance);
  const exams                = useAppStore((s) => s.exams);
  const grades               = useAppStore((s) => s.grades);
  const groups               = useAppStore((s) => s.groups);
  const homeworks            = useAppStore((s) => s.homeworks);
  const hwSubmissions        = useAppStore((s) => s.hwSubmissions);
  const matDist              = useAppStore((s) => s.matDist);
  const materials            = useAppStore((s) => s.materials);
  const payments             = useAppStore((s) => s.payments);
  const students             = useAppStore((s) => s.students);

  const [query,      setQuery]      = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const reportRef = useRef(null);

  // ── Search ───────────────────────────────────────────────
  const searchResults = useMemo(() => {
    if (!query || query.trim().length < 2) return [];
    const q = query.toLowerCase();
    return students.filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.code?.toLowerCase().includes(q) ||
      s.phone?.includes(query)
    ).slice(0, 8);
  }, [students, query]);

  const student = useMemo(() => students.find(s => s.id === selectedId), [students, selectedId]);
  const group   = useMemo(() => groups.find(g => g.id === student?.groupId), [groups, student]);

  // ── Build full report data ────────────────────────────────
  const report = useMemo(() => {
    if (!student) return null;

    // Attendance
    const attRecs    = attendance.filter(r => r.studentId === student.id).sort((a,b) => a.date.localeCompare(b.date));
    const attPresent = attRecs.filter(r => r.status==='present').length;
    const attAbsent  = attRecs.filter(r => r.status==='absent').length;
    const attLate    = attRecs.filter(r => r.status==='late').length;
    const attPct     = attRecs.length ? Math.round(attPresent/attRecs.length*100) : null;

    // Exams
    const examGrades = grades.filter(g => g.studentId===student.id && !g.absent && g.score!==null);
    const examRows   = examGrades.map(g => {
      const exam = exams.find(e => e.id===g.examId);
      if (!exam) return null;
      const pct = Math.round(g.score/exam.total*100);
      return { exam, score:g.score, total:exam.total, pct, absent:g.absent };
    }).filter(Boolean).sort((a,b) => a.exam.date.localeCompare(b.exam.date));
    const avgExamPct = examRows.length ? Math.round(examRows.reduce((s,r)=>s+r.pct,0)/examRows.length) : null;

    // Homeworks
    const hwRows = homeworks.map(hw => {
      const sub = hwSubmissions.find(s => s.hwId===hw.id && s.studentId===student.id);
      if (!sub && hw.groupId!==student.groupId) return null;
      return { hw, status: sub?.status||'missing', submittedAt:sub?.submittedAt, score:sub?.score };
    }).filter(Boolean).sort((a,b) => a.hw.dueDate.localeCompare(b.hw.dueDate));

    // Materials
    const matRows = matDist.filter(d => d.studentId===student.id).map(d => {
      const mat = materials.find(m => m.id===d.matId);
      return mat ? { mat, ...d } : null;
    }).filter(Boolean);

    // Payments
    const payRecs    = payments.filter(p => p.studentId===student.id).sort((a,b) => a.date.localeCompare(b.date));
    const totalPaid  = payRecs.reduce((s,p) => s+p.amount, 0);

    // Monthly attendance trend for chart
    const monthlyAtt = {};
    attRecs.forEach(r => {
      const m = r.date.slice(0,7);
      if (!monthlyAtt[m]) monthlyAtt[m] = { present:0, total:0 };
      monthlyAtt[m].total++;
      if (r.status==='present') monthlyAtt[m].present++;
    });
    const attTrend = Object.entries(monthlyAtt).sort(([a],[b])=>a.localeCompare(b))
      .map(([m,d]) => ({ label:m.slice(5), val:Math.round(d.present/d.total*100) }));

    return {
      attRecs, attPresent, attAbsent, attLate, attPct,
      examRows, avgExamPct,
      hwRows,
      matRows,
      payRecs, totalPaid,
      attTrend,
    };
  }, [student, attendance, grades, exams, homeworks, hwSubmissions, matDist, materials, payments]);

  // ── Print ────────────────────────────────────────────────
  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // ── Export PDF (print to PDF) ────────────────────────────
  const handleExportPDF = useCallback(() => {
    const style = document.createElement('style');
    style.innerHTML = `@media print{@page{size:A4;margin:15mm}body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
    document.head.appendChild(style);
    window.print();
    document.head.removeChild(style);
  }, []);

  const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  const ATT_STATUS_META = {
    present: { label:'حاضر',  color:'#10b981', bg:'rgba(16,185,129,.1)' },
    absent:  { label:'غائب',  color:'#ef4444', bg:'rgba(239,68,68,.1)'  },
    late:    { label:'متأخر', color:'#f59e0b', bg:'rgba(245,158,11,.1)' },
  };

  const PAY_STATUS_META = {
    paid:    { label:'مدفوع',         color:'#10b981' },
    partial: { label:'جزئي',          color:'#f59e0b' },
    unpaid:  { label:'غير مدفوع',    color:'#ef4444' },
  };

  const HW_STATUS_META = {
    submitted: { label:'تم التسليم', color:'#10b981', icon:'✓' },
    late:      { label:'متأخر',      color:'#f59e0b', icon:'⏱' },
    missing:   { label:'لم يُسلَّم', color:'#ef4444', icon:'✗' },
  };

  return (
    <div>
      {/* ── Toolbar ───────────────────────────── */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:14, padding:'0 28px', marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:'1.35rem', fontWeight:800, letterSpacing:'-0.3px', marginBottom:3 }}>تقرير الطالب الكامل</h1>
          <p style={{ fontSize:'0.78rem', color:'var(--text3)' }}>ابحث عن طالب لعرض تاريخه الكامل وتصدير تقريره</p>
        </div>
        {student && (
          <div style={{ display:'flex', gap:8 }}>
            <button onClick={handlePrint}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:10, border:'1px solid var(--border)', background:'var(--surface2)', color:'var(--text2)', fontSize:'0.88rem', fontWeight:600, cursor:'pointer', fontFamily:'Cairo,sans-serif', transition:'all .15s' }}
              onMouseOver={e => { e.currentTarget.style.background='var(--surface3)'; e.currentTarget.style.color='var(--text)'; }}
              onMouseOut={e  => { e.currentTarget.style.background='var(--surface2)'; e.currentTarget.style.color='var(--text2)'; }}>
              🖨 طباعة
            </button>
            <button onClick={handleExportPDF}
              style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:10, border:'none', background:'var(--accent)', color:'var(--surface)', fontSize:'0.88rem', fontWeight:700, cursor:'pointer', fontFamily:'Cairo,sans-serif', transition:'all .15s' }}
              onMouseOver={e => e.currentTarget.style.opacity='.85'}
              onMouseOut={e  => e.currentTarget.style.opacity='1'}>
              📄 تصدير PDF
            </button>
          </div>
        )}
      </div>

      {/* ── Student search ────────────────────── */}
      <div style={{ padding:'0 28px', marginBottom:24 }}>
        <div style={{ maxWidth:520, position:'relative' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10, background:'var(--surface)', border:'2px solid var(--border)', borderRadius:12, padding:'11px 16px', transition:'border-color .15s', boxShadow:'0 2px 12px rgba(0,0,0,.1)' }}
            onFocusCapture={e => e.currentTarget.style.borderColor='var(--accent)'}
            onBlurCapture={e  => e.currentTarget.style.borderColor='var(--border)'}
          >
            <span style={{ fontSize:'1.1rem', flexShrink:0 }}>🔍</span>
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); if (!e.target.value) setSelectedId(null); }}
              placeholder="ابحث بالاسم أو رقم الطالب أو الهاتف..."
              style={{ flex:1, background:'none', border:'none', outline:'none', color:'var(--text)', fontFamily:'Cairo,sans-serif', fontSize:'0.92rem', direction:'rtl' }}
              autoComplete="off"
            />
            {query && (
              <button onClick={() => { setQuery(''); setSelectedId(null); }}
                style={{ color:'var(--text3)', cursor:'pointer', fontSize:'1.1rem', background:'none', border:'none' }}>×</button>
            )}
          </div>

          {/* Dropdown results */}
          {searchResults.length > 0 && !selectedId && (
            <div style={{ position:'absolute', top:'100%', right:0, left:0, zIndex:50, background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, overflow:'hidden', boxShadow:'0 8px 32px rgba(0,0,0,.25)', marginTop:6 }}>
              {searchResults.map(s => {
                const { bg, color } = av(s.name);
                const letters = s.name.split(' ').map(w=>w[0]).slice(0,2).join('');
                const grp = groups.find(g=>g.id===s.groupId);
                return (
                  <div key={s.id}
                    onClick={() => { setSelectedId(s.id); setQuery(s.name); }}
                    style={{ display:'flex', alignItems:'center', gap:12, padding:'11px 16px', cursor:'pointer', borderBottom:'1px solid var(--border)', transition:'background .1s' }}
                    onMouseOver={e => e.currentTarget.style.background='var(--surface2)'}
                    onMouseOut={e  => e.currentTarget.style.background=''}
                  >
                    <div style={{ width:36, height:36, borderRadius:'50%', background:bg, color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.82rem', fontWeight:700, flexShrink:0 }}>{letters}</div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:700, fontSize:'0.9rem' }}>{s.name}</div>
                      <div style={{ fontSize:'0.7rem', color:'var(--text3)', display:'flex', gap:10 }}>
                        <span style={{ fontFamily:'IBM Plex Mono,monospace' }}>{s.code}</span>
                        <span>{s.grade}</span>
                        {grp && <span>{grp.name}</span>}
                      </div>
                    </div>
                    <span style={{ fontSize:'0.7rem', color:'var(--text3)', fontFamily:'IBM Plex Mono,monospace' }}>{s.phone}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Empty state ───────────────────────── */}
      {!student && (
        <div style={{ textAlign:'center', padding:'80px 20px', color:'var(--text3)' }}>
          <div style={{ fontSize:56, opacity:.3, marginBottom:16 }}>📋</div>
          <div style={{ fontWeight:700, fontSize:'1rem', marginBottom:8 }}>لا يوجد طالب محدد</div>
          <div style={{ fontSize:'0.82rem' }}>ابحث عن طالب بالأعلى لعرض تقريره الكامل</div>
        </div>
      )}

      {/* ═══ THE REPORT ═══════════════════════════════════════ */}
      {student && report && (
        <div ref={reportRef} id="student-report" style={{ padding:'0 28px 60px', animation:'pageIn .2s ease' }}>
          <style>{`
            @keyframes pageIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
            @media print {
              body { background: white !important; }
              #student-report { padding: 0 !important; }
              .no-print { display: none !important; }
              * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          `}</style>

          {/* ── Report header ─────────────────── */}
          <div style={{ background:'linear-gradient(135deg, var(--surface2) 0%, var(--surface3) 100%)', border:'1px solid var(--border)', borderRadius:16, padding:'24px 28px', marginBottom:20, display:'flex', gap:20, alignItems:'flex-start', flexWrap:'wrap' }}>
            {/* Avatar */}
            {(() => {
              const { bg, color } = av(student.name);
              const letters = student.name.split(' ').map(w=>w[0]).slice(0,2).join('');
              return (
                <div style={{ width:72, height:72, borderRadius:18, background:bg, color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.6rem', fontWeight:800, flexShrink:0 }}>{letters}</div>
              );
            })()}

            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:'1.5rem', fontWeight:900, marginBottom:6, letterSpacing:'-0.3px' }}>{student.name}</div>
              <div style={{ display:'flex', gap:14, flexWrap:'wrap', fontSize:'0.8rem', color:'var(--text3)' }}>
                {[
                  { icon:'🆔', v:student.code },
                  { icon:'📚', v:student.grade },
                  { icon:'◈',  v:group?.name||'—' },
                  { icon:'👤', v:group?.teacher||'—' },
                  { icon:'📞', v:student.phone },
                  { icon:'📅', v:`تسجيل: ${formatDate(student.enrollDate)}` },
                  { icon:'🏫', v:student.school||'—' },
                ].map((x,i) => <span key={i} style={{ display:'flex', alignItems:'center', gap:4 }}>{x.icon} {x.v}</span>)}
              </div>
            </div>

            {/* Status badge */}
            <div style={{ display:'flex', flexDirection:'column', gap:6, alignItems:'flex-end' }}>
              <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'5px 14px', borderRadius:99, fontSize:'0.78rem', fontWeight:700,
                background:student.status==='active'?'rgba(16,185,129,.15)':'rgba(239,68,68,.15)',
                color:student.status==='active'?'#10b981':'#ef4444',
                border:`1px solid ${student.status==='active'?'rgba(16,185,129,.3)':'rgba(239,68,68,.3)'}`,
              }}>
                {student.status==='active'?'✓ نشط':'✗ موقوف'}
              </span>
              <span style={{ fontSize:'0.7rem', color:'var(--text3)' }}>
                تاريخ التقرير: {formatDate(new Date().toISOString().split('T')[0])}
              </span>
            </div>
          </div>

          {/* ── KPI summary bar ────────────────── */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
            {[
              { icon:'✓',  label:'نسبة الحضور',    value:report.attPct!=null?`${report.attPct}%`:'—',   color:scoreColor(report.attPct) },
              { icon:'📝', label:'متوسط الامتحانات', value:report.avgExamPct!=null?`${report.avgExamPct}%`:'—', color:scoreColor(report.avgExamPct) },
              { icon:'💰', label:'إجمالي المدفوع',  value:formatCurrency(report.totalPaid),              color:'var(--green)' },
              { icon:'📋', label:'إجمالي الجلسات',  value:report.attRecs.length,                         color:'var(--accent)' },
            ].map(s => (
              <div key={s.label} style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:12, padding:'14px 16px', textAlign:'center' }}>
                <div style={{ fontSize:'1.4rem', fontWeight:800, color:s.color, fontFamily:'IBM Plex Mono,monospace', lineHeight:1 }}>{s.value}</div>
                <div style={{ fontSize:'0.7rem', color:'var(--text3)', marginTop:5, fontWeight:600 }}>{s.icon} {s.label}</div>
              </div>
            ))}
          </div>

          {/* ── Charts row ─────────────────────── */}
          <div style={{ display:'grid', gridTemplateColumns:'auto 1fr auto', gap:16, marginBottom:20, alignItems:'stretch' }}>
            {/* Attendance donut */}
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px 20px', display:'flex', flexDirection:'column', alignItems:'center', gap:12, minWidth:160 }}>
              <div style={{ fontWeight:700, fontSize:'0.82rem' }}>🗓 الحضور</div>
              <MiniDonut pct={report.attPct||0} color={scoreColor(report.attPct)} size={80}/>
              <div style={{ display:'flex', flexDirection:'column', gap:5, width:'100%' }}>
                {[{l:'حاضر',v:report.attPresent,c:'#10b981'},{l:'غائب',v:report.attAbsent,c:'#ef4444'},{l:'متأخر',v:report.attLate,c:'#f59e0b'}].map(x=>(
                  <div key={x.l} style={{ display:'flex', justifyContent:'space-between', fontSize:'0.72rem' }}>
                    <span style={{ display:'flex', alignItems:'center', gap:5, color:'var(--text2)' }}>
                      <span style={{ width:8, height:8, borderRadius:'50%', background:x.c }}/>
                      {x.l}
                    </span>
                    <span style={{ fontWeight:700, color:x.c, fontFamily:'IBM Plex Mono,monospace' }}>{x.v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Attendance monthly trend */}
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px 20px' }}>
              <div style={{ fontWeight:700, fontSize:'0.82rem', marginBottom:12 }}>📈 اتجاه الحضور الشهري (%)</div>
              {report.attTrend.length > 0 ? (
                <SparkBars data={report.attTrend} color="#10b981" height={70}/>
              ) : <div style={{ color:'var(--text3)', fontSize:'0.8rem', textAlign:'center', padding:'20px' }}>لا توجد بيانات</div>}
            </div>

            {/* Exam scores trend */}
            <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'18px 20px', minWidth:160 }}>
              <div style={{ fontWeight:700, fontSize:'0.82rem', marginBottom:12 }}>📊 درجات الامتحانات</div>
              {report.examRows.length > 0 ? (
                <SparkBars
                  data={report.examRows.map(r=>({ label:r.exam.subject.slice(0,3), val:r.pct }))}
                  color="#8b5cf6" height={70}/>
              ) : <div style={{ color:'var(--text3)', fontSize:'0.8rem', textAlign:'center', padding:'20px' }}>لا توجد امتحانات</div>}
            </div>
          </div>

          {/* ── 1. Attendance records ─────────── */}
          <div style={{ marginBottom:16 }}>
            <Section icon="✓" title="سجل الحضور" count={report.attRecs.length} color="#10b981">
              {report.attRecs.length === 0 ? (
                <div style={{ textAlign:'center', color:'var(--text3)', padding:'20px', fontSize:'0.82rem' }}>لا توجد سجلات حضور</div>
              ) : (
                <div style={{ overflowX:'auto', maxHeight:260, overflowY:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8rem' }}>
                    <thead style={{ position:'sticky', top:0 }}>
                      <tr style={{ background:'var(--surface2)' }}>
                        {['التاريخ','اليوم','الحالة'].map(h=>(
                          <th key={h} style={{ padding:'8px 14px', fontSize:'0.63rem', fontWeight:700, color:'var(--text3)', textAlign:'right', borderBottom:'1px solid var(--border)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {report.attRecs.map((r, i) => {
                        const meta = ATT_STATUS_META[r.status] || ATT_STATUS_META.present;
                        const dayName = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][new Date(r.date).getDay()];
                        return (
                          <tr key={i} style={{ transition:'background .1s' }}
                            onMouseOver={e=>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='var(--surface2)')}
                            onMouseOut={e =>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='')}
                          >
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontSize:'0.78rem' }}>{formatDate(r.date, {month:'short',day:'numeric',year:'2-digit'})}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', color:'var(--text3)', fontSize:'0.76rem' }}>{dayName}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                              <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'2px 9px', borderRadius:99, fontSize:'0.68rem', fontWeight:700, background:meta.bg, color:meta.color }}>
                                {meta.label}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Section>
          </div>

          {/* ── 2. Exams ──────────────────────── */}
          <div style={{ marginBottom:16 }}>
            <Section icon="📝" title="الامتحانات" count={report.examRows.length} color="#8b5cf6">
              {report.examRows.length === 0 ? (
                <div style={{ textAlign:'center', color:'var(--text3)', padding:'20px', fontSize:'0.82rem' }}>لا توجد امتحانات مسجّلة</div>
              ) : (
                <div style={{ overflowX:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8rem' }}>
                    <thead>
                      <tr style={{ background:'var(--surface2)' }}>
                        {['الامتحان','المادة','التاريخ','الدرجة','من','النسبة','التقدير','الحالة'].map(h=>(
                          <th key={h} style={{ padding:'8px 14px', fontSize:'0.63rem', fontWeight:700, color:'var(--text3)', textAlign:'right', borderBottom:'1px solid var(--border)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {report.examRows.map((r, i) => {
                        const color = scoreColor(r.pct);
                        return (
                          <tr key={i} style={{ transition:'background .1s' }}
                            onMouseOver={e=>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='var(--surface2)')}
                            onMouseOut={e =>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='')}
                          >
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontWeight:600, maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.exam.name}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', color:'var(--text2)', fontSize:'0.76rem' }}>{r.exam.subject}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontSize:'0.76rem', color:'var(--text3)' }}>{formatDate(r.exam.date, {month:'short',day:'numeric'})}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontWeight:800, color }}>{r.score}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', color:'var(--text3)', fontSize:'0.76rem' }}>{r.total}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                              <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                                <div style={{ width:50, height:5, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
                                  <div style={{ height:'100%', width:`${r.pct}%`, background:color }}/>
                                </div>
                                <span style={{ fontSize:'0.72rem', fontWeight:700, color, fontFamily:'IBM Plex Mono,monospace' }}>{r.pct}%</span>
                              </div>
                            </td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                              <span style={{ fontWeight:800, fontSize:'0.82rem', color }}>{scoreGrade(r.pct)}</span>
                            </td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                              <span style={{ display:'inline-flex', padding:'2px 9px', borderRadius:99, fontSize:'0.68rem', fontWeight:700,
                                background:r.pct>=r.exam.pass/r.exam.total*100?'rgba(16,185,129,.1)':'rgba(239,68,68,.1)',
                                color:r.pct>=r.exam.pass/r.exam.total*100?'#10b981':'#ef4444',
                              }}>{r.score>=r.exam.pass?'ناجح':'راسب'}</span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    {report.examRows.length > 1 && (
                      <tfoot>
                        <tr style={{ background:'var(--surface2)' }}>
                          <td colSpan={5} style={{ padding:'8px 14px', fontWeight:800, fontSize:'0.78rem', color:'var(--text3)' }}>المتوسط العام</td>
                          <td colSpan={3} style={{ padding:'8px 14px', fontFamily:'IBM Plex Mono,monospace', fontWeight:900, fontSize:'0.9rem', color:scoreColor(report.avgExamPct) }}>
                            {report.avgExamPct}% — {scoreGrade(report.avgExamPct)}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              )}
            </Section>
          </div>

          {/* ── 3. Homeworks ──────────────────── */}
          {report.hwRows.length > 0 && (
            <div style={{ marginBottom:16 }}>
              <Section icon="📋" title="الواجبات" count={report.hwRows.length} color="#f59e0b">
                <div style={{ overflowX:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8rem' }}>
                    <thead>
                      <tr style={{ background:'var(--surface2)' }}>
                        {['الواجب','المادة','موعد التسليم','تاريخ التسليم','الحالة','الدرجة'].map(h=>(
                          <th key={h} style={{ padding:'8px 14px', fontSize:'0.63rem', fontWeight:700, color:'var(--text3)', textAlign:'right', borderBottom:'1px solid var(--border)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {report.hwRows.map((r, i) => {
                        const meta = HW_STATUS_META[r.status] || HW_STATUS_META.missing;
                        return (
                          <tr key={i} style={{ transition:'background .1s' }}
                            onMouseOver={e=>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='var(--surface2)')}
                            onMouseOut={e =>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='')}
                          >
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontWeight:600, maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.hw.title}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', color:'var(--text2)', fontSize:'0.76rem' }}>{r.hw.subject}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontSize:'0.76rem', color:'var(--text3)' }}>{formatDate(r.hw.dueDate, {month:'short',day:'numeric'})}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontSize:'0.76rem', color:'var(--text3)' }}>{r.submittedAt ? formatDate(r.submittedAt, {month:'short',day:'numeric'}) : '—'}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                              <span style={{ display:'inline-flex', alignItems:'center', gap:4, padding:'2px 9px', borderRadius:99, fontSize:'0.68rem', fontWeight:700, background:`${meta.color}15`, color:meta.color }}>
                                {meta.icon} {meta.label}
                              </span>
                            </td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color: r.score!=null?scoreColor(r.score/r.hw.totalScore*100):'var(--text3)' }}>
                              {r.score!=null ? `${r.score}/${r.hw.totalScore||'—'}` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Section>
            </div>
          )}

          {/* ── 4. Materials ──────────────────── */}
          {report.matRows.length > 0 && (
            <div style={{ marginBottom:16 }}>
              <Section icon="📚" title="المذكرات الدراسية" count={report.matRows.length} color="#3b82f6">
                <div style={{ overflowX:'auto' }}>
                  <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8rem' }}>
                    <thead>
                      <tr style={{ background:'var(--surface2)' }}>
                        {['اسم المذكرة','المادة','السعر','الاستلام','تاريخ الاستلام','حالة الدفع','المدفوع'].map(h=>(
                          <th key={h} style={{ padding:'8px 14px', fontSize:'0.63rem', fontWeight:700, color:'var(--text3)', textAlign:'right', borderBottom:'1px solid var(--border)', textTransform:'uppercase', letterSpacing:'0.07em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {report.matRows.map((r, i) => {
                        const payMeta = PAY_STATUS_META[r.payStatus] || PAY_STATUS_META.unpaid;
                        return (
                          <tr key={i} style={{ transition:'background .1s' }}
                            onMouseOver={e=>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='var(--surface2)')}
                            onMouseOut={e =>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='')}
                          >
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontWeight:600 }}>{r.mat.name}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', color:'var(--text2)', fontSize:'0.76rem' }}>{r.mat.subject}</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color:'var(--green)' }}>{r.mat.price} ج.م</td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                              <span style={{ fontWeight:700, color:r.received?'#10b981':'#ef4444', fontSize:'0.78rem' }}>{r.received?'✓ استلم':'✗ لم يستلم'}</span>
                            </td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontSize:'0.76rem', color:'var(--text3)' }}>
                              {r.receivedAt ? formatDate(r.receivedAt, {month:'short',day:'numeric'}) : '—'}
                            </td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                              <span style={{ display:'inline-flex', padding:'2px 9px', borderRadius:99, fontSize:'0.68rem', fontWeight:700, background:`${payMeta.color}15`, color:payMeta.color }}>{payMeta.label}</span>
                            </td>
                            <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color:'var(--green)' }}>
                              {r.paidAmount > 0 ? `${r.paidAmount} ج.م` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Section>
            </div>
          )}

          {/* ── 5. Payments ───────────────────── */}
          <div style={{ marginBottom:16 }}>
            <Section icon="💰" title="سجل المدفوعات" count={report.payRecs.length} color="var(--green)">
              {report.payRecs.length === 0 ? (
                <div style={{ textAlign:'center', color:'var(--text3)', padding:'20px', fontSize:'0.82rem' }}>لا توجد مدفوعات مسجّلة</div>
              ) : (
                <>
                  <div style={{ overflowX:'auto' }}>
                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8rem' }}>
                      <thead>
                        <tr style={{ background:'var(--surface2)' }}>
                          {['تاريخ الدفع','الشهر','المبلغ','طريقة الدفع','الحالة','ملاحظات'].map(h=>(
                            <th key={h} style={{ padding:'8px 14px', fontSize:'0.63rem', fontWeight:700, color:'var(--text3)', textAlign:'right', borderBottom:'1px solid var(--border)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {report.payRecs.map((p, i) => {
                          const methodLabel = { cash:'💵 كاش', transfer:'🏦 تحويل', check:'📄 شيك' }[p.method] || p.method;
                          const statusMeta  = { paid:{l:'مدفوع',c:'#10b981'}, partial:{l:'جزئي',c:'#f59e0b'}, unpaid:{l:'غير مدفوع',c:'#ef4444'} }[p.status] || {l:p.status,c:'var(--text3)'};
                          return (
                            <tr key={i} style={{ transition:'background .1s' }}
                              onMouseOver={e=>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='var(--surface2)')}
                              onMouseOut={e =>Array.from(e.currentTarget.cells).forEach(td=>td.style.background='')}
                            >
                              <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontSize:'0.78rem' }}>{formatDate(p.date, {month:'short',day:'numeric',year:'2-digit'})}</td>
                              <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', color:'var(--text2)', fontSize:'0.76rem' }}>{MONTHS_AR[(p.month||1)-1]}</td>
                              <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontWeight:800, color:'var(--green)', fontSize:'0.88rem' }}>{formatCurrency(p.amount)}</td>
                              <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.76rem', color:'var(--text3)' }}>{methodLabel}</td>
                              <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)' }}>
                                <span style={{ display:'inline-flex', padding:'2px 9px', borderRadius:99, fontSize:'0.68rem', fontWeight:700, background:`${statusMeta.c}15`, color:statusMeta.c }}>{statusMeta.l}</span>
                              </td>
                              <td style={{ padding:'8px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.72rem', color:'var(--text3)' }}>{p.notes||'—'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr style={{ background:'var(--surface2)' }}>
                          <td colSpan={2} style={{ padding:'9px 14px', fontWeight:800, fontSize:'0.78rem' }}>الإجمالي</td>
                          <td colSpan={4} style={{ padding:'9px 14px', fontFamily:'IBM Plex Mono,monospace', fontWeight:900, fontSize:'0.92rem', color:'var(--green)' }}>
                            {formatCurrency(report.totalPaid)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </>
              )}
            </Section>
          </div>

          {/* ── Report footer ─────────────────── */}
          <div style={{ textAlign:'center', padding:'16px', color:'var(--text3)', fontSize:'0.72rem', borderTop:'1px solid var(--border)', marginTop:8 }}>
            تم إنشاء هذا التقرير في {new Date().toLocaleDateString('ar-EG', {year:'numeric',month:'long',day:'numeric'})} · Studix
          </div>
        </div>
      )}

      {/* Print styles */}
      <style>{`
        @media print {
          .sidebar, .topbar, header, nav, .no-print { display: none !important; }
          .main { margin: 0 !important; padding: 0 !important; }
          body { background: white !important; color: black !important; }
          #student-report { padding: 10mm !important; max-width: 100% !important; }
        }
      `}</style>
    </div>
  );
}
