// src/modules/materials/MaterialsPage.jsx
import { useState, useMemo, useCallback } from 'react';
import { useAppStore } from '../../store/app.store';
import { useAuth }     from '../../store/auth.context';
import { SectionBoundary } from '../../components/ErrorBoundary';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import Button        from '../../components/ui/Button';
import { useToast }  from '../../components/Toast';
import { useErrorHandler } from '../../hooks/useErrorHandler';
import { createMaterial, updateMaterial, getMatStats, getTotalRevenue, PAY_STATUS, GRADES, SUBJECTS } from '../../services/materialService';
import { formatDate, formatCurrency } from '../../utils/helpers';
import MaterialForm         from './MaterialForm';
import MaterialDistribution from './MaterialDistribution';
import MaterialReports      from './MaterialReports';

const VIEWS = [
  { id:'list',     icon:'📚', label:'قائمة المذكرات'  },
  { id:'tracking', icon:'👥', label:'تتبع الاستلام'    },
  { id:'reports',  icon:'📊', label:'التقارير'          },
];

function KPI({ icon, label, value, color='var(--text)', sub }) {
  return (
    <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'16px 18px' }}>
      <div style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:8 }}>{icon} {label}</div>
      <div style={{ fontSize:'1.55rem', fontWeight:800, color, fontFamily:'IBM Plex Mono,monospace', letterSpacing:'-0.4px', lineHeight:1 }}>{value ?? '—'}</div>
      {sub && <div style={{ fontSize:'0.7rem', color:'var(--text3)', marginTop:5 }}>{sub}</div>}
    </div>
  );
}

export default function MaterialsPage() {
  const addLog               = useAppStore((s) => s.addLog);
  const matDist              = useAppStore((s) => s.matDist);
  const materials            = useAppStore((s) => s.materials);
  const setMatDist           = useAppStore((s) => s.setMatDist);
  const setMaterials         = useAppStore((s) => s.setMaterials);
  const students             = useAppStore((s) => s.students);
  const { currentUser } = useAuth();
  const toast = useToast();
  const { loading, run } = useErrorHandler(toast);

  const [view,        setView]        = useState('list');
  const [modal,       setModal]       = useState({ type:null, mat:null });
  const [distMat,     setDistMat]     = useState(null);
  const [search,      setSearch]      = useState('');
  const [filterSubj,  setFilterSubj]  = useState('');
  const [filterGrade, setFilterGrade] = useState('');

  const openAdd    = useCallback(() => setModal({ type:'add',    mat:null }), []);
  const openEdit   = useCallback(m  => setModal({ type:'edit',  mat:m }),    []);
  const openDelete = useCallback(m  => setModal({ type:'delete',mat:m }),    []);
  const closeModal = useCallback(() => setModal({ type:null, mat:null }),    []);
  const openDist   = useCallback(m  => { setDistMat(m); setView('tracking'); }, []);

  // KPIs
  const kpi = useMemo(() => {
    const total     = materials.length;
    const totalRev  = getTotalRevenue(matDist);
    const totalDist = matDist.filter(d => d.received).length;
    const unpaid    = matDist.filter(d => d.payStatus==='unpaid' && d.received).length;
    return { total, totalRev, totalDist, unpaid };
  }, [materials, matDist]);

  // Filtered
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return materials.filter(m =>
      (!filterSubj  || m.subject === filterSubj) &&
      (!filterGrade || m.grade   === filterGrade) &&
      (!q || m.name.toLowerCase().includes(q) || m.teacher?.toLowerCase().includes(q))
    ).sort((a,b) => b.addedAt.localeCompare(a.addedAt));
  }, [materials, filterSubj, filterGrade, search]);

  const subjects = useMemo(() => [...new Set(materials.map(m=>m.subject))], [materials]);
  const grades   = useMemo(() => [...new Set(materials.map(m=>m.grade))], [materials]);

  // CRUD
  const handleSave = useCallback(async (formData) => {
    await run(async () => {
      if (modal.type==='edit' && modal.mat) {
        const updated = updateMaterial(modal.mat.id, formData);
        setMaterials(prev => prev.map(m => m.id===modal.mat.id ? {...modal.mat,...updated} : m));
        addLog({ userName:currentUser?.id, action:'update', module:'materials', description:`تعديل: ${updated.name}` });
        toast.success(`تم تعديل "${updated.name}" ✓`);
      } else {
        const nm = createMaterial(formData);
        setMaterials(prev => [nm, ...prev]);
        addLog({ userName:currentUser?.id, action:'create', module:'materials', description:`إضافة: ${nm.name}` });
        toast.success(`تمت إضافة "${nm.name}" ✓`);
      }
      closeModal();
    }, { errorMsg:'فشل حفظ المذكرة' });
  }, [modal, setMaterials, run, toast, addLog, currentUser, closeModal]);

  const handleDelete = useCallback(async () => {
    const m = modal.mat;
    await run(async () => {
      setMaterials(prev => prev.filter(x => x.id!==m.id));
      setMatDist(prev => prev.filter(d => d.matId!==m.id));
      addLog({ userName:currentUser?.id, action:'delete', module:'materials', description:`حذف: ${m.name}` });
      toast.info(`تم حذف "${m.name}"`);
      closeModal();
    }, { errorMsg:'فشل حذف المذكرة' });
  }, [modal.mat, setMaterials, setMatDist, run, toast, addLog, currentUser, closeModal]);

  const hasFilters = !!(filterSubj||filterGrade||search);
  const SEL = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:9, padding:'7px 11px', color:'var(--text)', fontFamily:'Cairo,sans-serif', fontSize:'0.82rem', outline:'none', cursor:'pointer', direction:'rtl' };

  return (
    <div>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:14, padding:'0 28px', marginBottom:20 }}>
        <div>
          <h1 style={{ fontSize:'1.35rem', fontWeight:800, letterSpacing:'-0.3px', marginBottom:3 }}>إدارة المذكرات الدراسية</h1>
          <p style={{ fontSize:'0.78rem', color:'var(--text3)' }}>{filtered.length} مذكرة</p>
        </div>
        <Button variant="primary" size="sm" onClick={openAdd}>+ إضافة مذكرة</Button>
      </div>

      {/* KPIs */}
      <SectionBoundary label="Materials KPIs">
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, padding:'0 28px', marginBottom:24 }}>
          <KPI icon="📚" label="إجمالي المذكرات"   value={kpi.total}/>
          <KPI icon="✓"  label="استلموا"             value={kpi.totalDist}           color="#10b981"/>
          <KPI icon="💰" label="إجمالي الإيرادات"   value={formatCurrency(kpi.totalRev)} color="var(--green)"/>
          <KPI icon="⚠"  label="لم يدفعوا (استلموا)" value={kpi.unpaid} color={kpi.unpaid>0?'#ef4444':'#10b981'}/>
        </div>
      </SectionBoundary>

      {/* View tabs */}
      <div style={{ display:'flex', gap:2, padding:'0 28px', marginBottom:20 }}>
        {VIEWS.map(v => (
          <button key={v.id} onClick={() => { setView(v.id); if(v.id!=='tracking') setDistMat(null); }}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'9px 18px', borderRadius:10, fontSize:'0.88rem', fontWeight:view===v.id?700:500, cursor:'pointer', fontFamily:'Cairo,sans-serif', transition:'all .15s', border:`1.5px solid ${view===v.id?'var(--accent)':'var(--border)'}`, background:view===v.id?'rgba(13,148,136,.1)':'transparent', color:view===v.id?'var(--accent)':'var(--text2)' }}
            onMouseOver={e => { if(view!==v.id){e.currentTarget.style.background='var(--surface2)';e.currentTarget.style.color='var(--text)';} }}
            onMouseOut={e  => { if(view!==v.id){e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--text2)';} }}
          >
            <span>{v.icon}</span>{v.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding:'0 28px 40px', animation:'pageIn .2s ease' }}>
        <style>{`@keyframes pageIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}`}</style>

        <SectionBoundary label={`materials:${view}`}>

          {/* ── LIST ─────────────────────── */}
          {view === 'list' && (
            <>
              {/* Filters */}
              <div style={{ display:'flex', gap:10, flexWrap:'wrap', marginBottom:18 }}>
                <div style={{ flex:1, minWidth:200, display:'flex', alignItems:'center', gap:8, background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:9, padding:'0 12px' }}
                  onFocusCapture={e => e.currentTarget.style.borderColor='var(--accent)'}
                  onBlurCapture={e  => e.currentTarget.style.borderColor='var(--border)'}
                >
                  <span style={{ color:'var(--text3)' }}>🔍</span>
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث بالاسم أو المدرس..."
                    style={{ flex:1, background:'none', border:'none', outline:'none', color:'var(--text)', fontFamily:'Cairo,sans-serif', fontSize:'0.82rem', padding:'8px 0', direction:'rtl' }}/>
                  {search && <button onClick={()=>setSearch('')} style={{ color:'var(--text3)', cursor:'pointer' }}>×</button>}
                </div>
                <select style={SEL} value={filterSubj}  onChange={e => setFilterSubj(e.target.value)}>
                  <option value="">كل المواد</option>
                  {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select style={SEL} value={filterGrade} onChange={e => setFilterGrade(e.target.value)}>
                  <option value="">كل السنوات</option>
                  {grades.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                {hasFilters && <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterSubj(''); setFilterGrade(''); }}>× مسح</Button>}
              </div>

              {/* Table */}
              {filtered.length === 0 ? (
                <div style={{ textAlign:'center', padding:'60px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, color:'var(--text3)' }}>
                  <div style={{ fontSize:44, opacity:.4, marginBottom:10 }}>📚</div>
                  <div style={{ fontWeight:600 }}>{hasFilters?'لا توجد نتائج':'لا توجد مذكرات بعد'}</div>
                  {!hasFilters && <Button variant="primary" size="sm" onClick={openAdd} style={{ marginTop:12 }}>+ إضافة مذكرة</Button>}
                </div>
              ) : (
                <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>
                  <div style={{ overflowX:'auto' }}>
                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.82rem' }}>
                      <thead>
                        <tr style={{ background:'var(--surface2)' }}>
                          {['اسم المذكرة','المادة','المدرس','السنة الدراسية','السعر','تاريخ الإضافة','الاستلام','الإيراد',''].map(h => (
                            <th key={h} style={{ padding:'10px 14px', fontSize:'0.65rem', fontWeight:700, color:'var(--text3)', textAlign:'right', borderBottom:'1px solid var(--border)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(mat => {
                          const stats = getMatStats(mat.id, matDist, students);
                          const distPct = stats.totalStudents > 0 ? Math.round(stats.received/stats.totalStudents*100) : 0;
                          return (
                            <tr key={mat.id} style={{ transition:'background .12s' }}
                              onMouseOver={e => Array.from(e.currentTarget.cells).forEach(td=>td.style.background='var(--surface2)')}
                              onMouseOut={e  => Array.from(e.currentTarget.cells).forEach(td=>td.style.background='')}
                            >
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', fontWeight:700, maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                                <div>{mat.name}</div>
                                {mat.description && <div style={{ fontSize:'0.68rem', color:'var(--text3)', fontWeight:400, marginTop:2, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{mat.description}</div>}
                              </td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.78rem', color:'var(--text2)' }}>{mat.subject}</td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.78rem', color:'var(--text2)' }}>{mat.teacher||'—'}</td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.78rem', color:'var(--text2)' }}>{mat.grade}</td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color:'var(--green)' }}>{mat.price>0 ? `${mat.price} ج.م` : 'مجاني'}</td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.78rem', color:'var(--text3)' }}>{formatDate(mat.addedAt, {month:'short',day:'numeric',year:'numeric'})}</td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)' }}>
                                <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                                  <div style={{ width:55, height:5, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
                                    <div style={{ height:'100%', width:`${distPct}%`, background: distPct>=80?'#10b981':distPct>=50?'#f59e0b':'#ef4444' }}/>
                                  </div>
                                  <span style={{ fontSize:'0.7rem', fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color: distPct>=80?'#10b981':distPct>=50?'#f59e0b':'#ef4444', minWidth:32 }}>{distPct}%</span>
                                </div>
                                <div style={{ fontSize:'0.65rem', color:'var(--text3)', marginTop:3 }}>{stats.received}/{stats.totalStudents}</div>
                              </td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)', fontFamily:'IBM Plex Mono,monospace', fontWeight:700, color:'var(--green)', fontSize:'0.78rem' }}>
                                {formatCurrency(stats.totalCollected)}
                              </td>
                              <td style={{ padding:'12px 14px', borderBottom:'1px solid var(--border)' }}>
                                <div style={{ display:'flex', gap:4 }}>
                                  <button onClick={() => openDist(mat)} title="متابعة التوزيع"
                                    style={{ padding:'4px 9px', borderRadius:6, border:'1px solid var(--border)', background:'var(--surface2)', fontSize:'0.72rem', cursor:'pointer', color:'var(--text2)', fontFamily:'Cairo,sans-serif', transition:'all .12s' }}
                                    onMouseOver={e=>{e.currentTarget.style.borderColor='var(--accent)';e.currentTarget.style.color='var(--accent)';}}
                                    onMouseOut={e =>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text2)';}}>
                                    👥
                                  </button>
                                  <button onClick={() => openEdit(mat)} title="تعديل"
                                    style={{ padding:'4px 9px', borderRadius:6, border:'1px solid var(--border)', background:'var(--surface2)', fontSize:'0.72rem', cursor:'pointer', color:'var(--text2)', fontFamily:'Cairo,sans-serif', transition:'all .12s' }}
                                    onMouseOver={e=>{e.currentTarget.style.borderColor='var(--accent)';e.currentTarget.style.color='var(--accent)';}}
                                    onMouseOut={e =>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text2)';}}>
                                    ✎
                                  </button>
                                  <button onClick={() => openDelete(mat)} title="حذف"
                                    style={{ padding:'4px 9px', borderRadius:6, border:'1px solid rgba(239,68,68,.2)', background:'rgba(239,68,68,.08)', fontSize:'0.72rem', cursor:'pointer', color:'var(--red)', fontFamily:'Cairo,sans-serif', transition:'all .12s' }}
                                    onMouseOver={e=>{e.currentTarget.style.background='var(--red)';e.currentTarget.style.color='#fff';}}
                                    onMouseOut={e =>{e.currentTarget.style.background='rgba(239,68,68,.08)';e.currentTarget.style.color='var(--red)';}}>
                                    🗑
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── TRACKING ─────────────────── */}
          {view === 'tracking' && (
            distMat ? (
              <div>
                <div style={{ marginBottom:16 }}>
                  <button onClick={() => { setDistMat(null); }}
                    style={{ display:'flex', alignItems:'center', gap:6, color:'var(--text2)', fontSize:'0.82rem', fontWeight:600, padding:'6px 12px', borderRadius:8, border:'1px solid var(--border)', background:'var(--surface)', transition:'all .15s', cursor:'pointer' }}
                    onMouseOver={e => { e.currentTarget.style.background='var(--surface2)'; e.currentTarget.style.color='var(--text)'; }}
                    onMouseOut={e  => { e.currentTarget.style.background='var(--surface)';  e.currentTarget.style.color='var(--text2)'; }}
                  >
                    ← الرجوع للقائمة
                  </button>
                </div>
                <SectionBoundary label="MaterialDistribution">
                  <MaterialDistribution material={distMat} onClose={() => setDistMat(null)}/>
                </SectionBoundary>
              </div>
            ) : (
              <div>
                <div style={{ fontSize:'0.88rem', color:'var(--text3)', marginBottom:16 }}>اختر مذكرة لمتابعة التوزيع:</div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:14 }}>
                  {materials.map(mat => {
                    const stats   = getMatStats(mat.id, matDist, students);
                    const distPct = stats.totalStudents>0 ? Math.round(stats.received/stats.totalStudents*100) : 0;
                    const pctColor= distPct>=80?'#10b981':distPct>=50?'#f59e0b':'#ef4444';
                    return (
                      <div key={mat.id} onClick={() => setDistMat(mat)}
                        style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:14, padding:'16px 18px', cursor:'pointer', transition:'all .15s' }}
                        onMouseOver={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 6px 20px rgba(0,0,0,.2)'; e.currentTarget.style.borderColor='var(--accent)'; }}
                        onMouseOut={e  => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; e.currentTarget.style.borderColor='var(--border)'; }}
                      >
                        <div style={{ fontWeight:700, marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{mat.name}</div>
                        <div style={{ fontSize:'0.72rem', color:'var(--text3)', marginBottom:10, display:'flex', gap:8 }}>
                          <span>{mat.subject}</span>
                          <span>{mat.grade}</span>
                        </div>
                        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                          <div style={{ flex:1, height:6, background:'var(--surface3)', borderRadius:99, overflow:'hidden' }}>
                            <div style={{ height:'100%', width:`${distPct}%`, background:pctColor, transition:'width .5s' }}/>
                          </div>
                          <span style={{ fontSize:'0.72rem', fontWeight:800, color:pctColor, fontFamily:'IBM Plex Mono,monospace', minWidth:36 }}>{distPct}%</span>
                        </div>
                        <div style={{ fontSize:'0.68rem', color:'var(--text3)', marginTop:4 }}>
                          {stats.received}/{stats.totalStudents} استلموا · محصّل: {formatCurrency(stats.totalCollected)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )
          )}

          {/* ── REPORTS ──────────────────── */}
          {view === 'reports' && (
            <MaterialReports onDistribute={(m) => { setDistMat(m); setView('tracking'); }}/>
          )}

        </SectionBoundary>
      </div>

      {/* Modals */}
      <Modal isOpen={modal.type==='add'||modal.type==='edit'} onClose={closeModal}
        title={modal.type==='edit'?`تعديل — ${modal.mat?.name}`:'إضافة مذكرة جديدة'} size="md">
        <MaterialForm initialValues={modal.mat} editId={modal.mat?.id}
          onSubmit={handleSave} onCancel={closeModal} loading={loading}/>
      </Modal>

      <ConfirmModal isOpen={modal.type==='delete'} onClose={closeModal} onConfirm={handleDelete}
        loading={loading} title="تأكيد الحذف"
        message={`هل أنت متأكد من حذف "${modal.mat?.name}"؟\nسيتم حذف جميع سجلات التوزيع المرتبطة.`}
        confirmLabel="نعم، احذف"/>
    </div>
  );
}
