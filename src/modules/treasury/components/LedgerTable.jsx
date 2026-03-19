// src/modules/treasury/components/LedgerTable.jsx
import { useState, useMemo } from 'react';
import { formatDate, formatCurrency } from '../../../utils/helpers';
import { ALL_CATEGORIES, PAYMENT_METHODS } from '../../../services/treasuryService';

export default function LedgerTable({ transactions, onEdit, onDelete, showBalance = true }) {
  const [search,    setSearch]    = useState('');
  const [typeF,     setTypeF]     = useState('');
  const [catF,      setCatF]      = useState('');
  const [dateFrom,  setDateFrom]  = useState('');
  const [dateTo,    setDateTo]    = useState('');
  const [page,      setPage]      = useState(1);
  const PAGE_SIZE = 20;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return transactions.filter(t =>
      (!typeF    || t.type     === typeF)   &&
      (!catF     || t.category === catF)    &&
      (!dateFrom || t.date     >= dateFrom) &&
      (!dateTo   || t.date     <= dateTo)   &&
      (!q || t.description.toLowerCase().includes(q) || t.party?.toLowerCase().includes(q))
    );
  }, [transactions, search, typeF, catF, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged      = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const hasFilters = !!(search || typeF || catF || dateFrom || dateTo);
  const SEL = { background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:9, padding:'6px 10px', color:'var(--text)', fontFamily:'Cairo,sans-serif', fontSize:'0.78rem', outline:'none', cursor:'pointer', direction:'rtl' };

  return (
    <div>
      {/* Filters */}
      <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:14, alignItems:'center' }}>
        <div style={{ flex:1, minWidth:180, display:'flex', alignItems:'center', gap:7, background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:9, padding:'0 10px' }}
          onFocusCapture={e => e.currentTarget.style.borderColor='var(--accent)'}
          onBlurCapture={e  => e.currentTarget.style.borderColor='var(--border)'}
        >
          <span style={{ color:'var(--text3)', fontSize:'0.85rem' }}>🔍</span>
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="بحث..."
            style={{ flex:1, background:'none', border:'none', outline:'none', color:'var(--text)', fontFamily:'Cairo,sans-serif', fontSize:'0.8rem', padding:'8px 0', direction:'rtl' }}/>
          {search && <button onClick={() => setSearch('')} style={{ color:'var(--text3)', cursor:'pointer' }}>×</button>}
        </div>

        <select style={SEL} value={typeF} onChange={e => { setTypeF(e.target.value); setPage(1); }}>
          <option value="">كل العمليات</option>
          <option value="income">إيرادات</option>
          <option value="expense">مصروفات</option>
        </select>

        <select style={SEL} value={catF} onChange={e => { setCatF(e.target.value); setPage(1); }}>
          <option value="">كل الأنواع</option>
          {Object.entries(ALL_CATEGORIES).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
        </select>

        <div style={{ display:'flex', gap:5, alignItems:'center' }}>
          <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1); }} style={SEL}/>
          <span style={{ fontSize:'0.72rem', color:'var(--text3)' }}>—</span>
          <input type="date" value={dateTo}   onChange={e => { setDateTo(e.target.value); setPage(1); }}   style={SEL}/>
        </div>

        {hasFilters && (
          <button onClick={() => { setSearch(''); setTypeF(''); setCatF(''); setDateFrom(''); setDateTo(''); setPage(1); }}
            style={{ ...SEL, color:'var(--text3)', cursor:'pointer' }}>× مسح</button>
        )}
      </div>

      {/* Results info */}
      <div style={{ fontSize:'0.72rem', color:'var(--text3)', marginBottom:8 }}>
        {filtered.length} حركة {hasFilters ? '(مفلترة)' : ''} · صفحة {page} من {totalPages}
      </div>

      {/* Table */}
      <div style={{ border:'1px solid var(--border)', borderRadius:14, overflow:'hidden' }}>
        <div style={{ overflowX:'auto', maxHeight:500, overflowY:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.82rem' }}>
            <thead style={{ position:'sticky', top:0, zIndex:1 }}>
              <tr style={{ background:'var(--surface2)' }}>
                {['التاريخ','النوع','الوصف','الجهة','المبلغ',showBalance&&'الرصيد','طريقة الدفع','مرجع',''].filter(Boolean).map(h => (
                  <th key={h} style={{ padding:'9px 14px', fontSize:'0.63rem', fontWeight:700, color:'var(--text3)', textAlign:'right', borderBottom:'1px solid var(--border)', textTransform:'uppercase', letterSpacing:'0.07em', whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr><td colSpan={8} style={{ padding:'40px', textAlign:'center', color:'var(--text3)' }}>
                  <div style={{ fontSize:32, opacity:.3, marginBottom:8 }}>📋</div>
                  لا توجد حركات مالية
                </td></tr>
              ) : paged.map(tx => {
                const catMeta = ALL_CATEGORIES[tx.category] || { icon:'💰', label:tx.category, color:'var(--text3)' };
                const isIncome  = tx.type === 'income';
                const methodMeta = PAYMENT_METHODS[tx.method] || { icon:'💰', label:tx.method };

                return (
                  <tr key={tx.id} style={{ transition:'background .1s', cursor:'pointer' }}
                    onMouseOver={e => Array.from(e.currentTarget.cells).forEach(td => td.style.background='var(--surface2)')}
                    onMouseOut={e  => Array.from(e.currentTarget.cells).forEach(td => td.style.background='')}
                  >
                    {/* Date */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.76rem', color:'var(--text3)', whiteSpace:'nowrap', fontFamily:'IBM Plex Mono,monospace' }}>
                      {formatDate(tx.date, {month:'short',day:'numeric',year:'2-digit'})}
                    </td>

                    {/* Type badge */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', whiteSpace:'nowrap' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                        <span style={{ fontSize:'0.72rem', fontWeight:700, padding:'2px 8px', borderRadius:99,
                          background: isIncome ? 'rgba(16,185,129,.12)' : 'rgba(239,68,68,.12)',
                          color:      isIncome ? '#10b981'               : '#ef4444',
                        }}>
                          {isIncome ? '↑ إيراد' : '↓ مصروف'}
                        </span>
                      </div>
                      <div style={{ fontSize:'0.68rem', color:catMeta.color, marginTop:2 }}>{catMeta.icon} {catMeta.label}</div>
                    </td>

                    {/* Description */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', fontWeight:600, maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                      {tx.description}
                      {tx.notes && <div style={{ fontSize:'0.68rem', color:'var(--text3)', fontWeight:400 }}>{tx.notes}</div>}
                    </td>

                    {/* Party */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.78rem', color:'var(--text2)' }}>
                      {tx.party || '—'}
                    </td>

                    {/* Amount */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', whiteSpace:'nowrap' }}>
                      <span style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:800, fontSize:'0.92rem',
                        color: isIncome ? '#10b981' : '#ef4444',
                      }}>
                        {isIncome ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>
                    </td>

                    {/* Balance */}
                    {showBalance && (
                      <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', whiteSpace:'nowrap' }}>
                        <span style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:700, fontSize:'0.82rem',
                          color: tx.balance >= 0 ? 'var(--text)' : '#ef4444',
                        }}>
                          {formatCurrency(tx.balance)}
                        </span>
                      </td>
                    )}

                    {/* Method */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.75rem', color:'var(--text3)' }}>
                      {methodMeta.icon} {methodMeta.label}
                    </td>

                    {/* Reference */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)', fontSize:'0.68rem', color:'var(--text3)' }}>
                      {tx.refType ? (
                        <span style={{ background:'var(--surface3)', padding:'2px 7px', borderRadius:5 }}>
                          {tx.refType === 'payment' ? '💳' : tx.refType === 'material' ? '📚' : '📝'} {tx.refType}
                        </span>
                      ) : '—'}
                    </td>

                    {/* Actions */}
                    <td style={{ padding:'10px 14px', borderBottom:'1px solid var(--border)' }}>
                      {!tx.refType && (
                        <div style={{ display:'flex', gap:4 }}>
                          {onEdit && (
                            <button onClick={e => { e.stopPropagation(); onEdit(tx); }}
                              style={{ padding:'3px 8px', borderRadius:6, border:'1px solid var(--border)', background:'var(--surface2)', fontSize:'0.7rem', cursor:'pointer', color:'var(--text2)', fontFamily:'Cairo,sans-serif', transition:'all .1s' }}
                              onMouseOver={e => { e.currentTarget.style.borderColor='var(--accent)'; e.currentTarget.style.color='var(--accent)'; }}
                              onMouseOut={e  => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text2)'; }}>
                              ✎
                            </button>
                          )}
                          {onDelete && (
                            <button onClick={e => { e.stopPropagation(); onDelete(tx); }}
                              style={{ padding:'3px 8px', borderRadius:6, border:'1px solid rgba(239,68,68,.2)', background:'rgba(239,68,68,.06)', fontSize:'0.7rem', cursor:'pointer', color:'var(--red)', fontFamily:'Cairo,sans-serif', transition:'all .1s' }}
                              onMouseOver={e => { e.currentTarget.style.background='var(--red)'; e.currentTarget.style.color='#fff'; }}
                              onMouseOut={e  => { e.currentTarget.style.background='rgba(239,68,68,.06)'; e.currentTarget.style.color='var(--red)'; }}>
                              🗑
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display:'flex', gap:6, justifyContent:'center', alignItems:'center', marginTop:14 }}>
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1}
            style={{ padding:'5px 12px', borderRadius:7, border:'1px solid var(--border)', background:'var(--surface2)', cursor:page===1?'not-allowed':'pointer', opacity:page===1?.4:1, color:'var(--text2)', fontSize:'0.78rem', fontFamily:'Cairo,sans-serif' }}>
            ‹ السابق
          </button>
          {Array.from({length:Math.min(totalPages,7)},(_,i) => {
            const p = Math.max(1, Math.min(page-3, totalPages-6)) + i;
            return p <= totalPages ? (
              <button key={p} onClick={() => setPage(p)}
                style={{ padding:'5px 10px', borderRadius:7, border:'1px solid var(--border)', background:page===p?'var(--accent)':'var(--surface2)', cursor:'pointer', color:page===p?'var(--surface)':'var(--text2)', fontSize:'0.78rem', fontFamily:'IBM Plex Mono,monospace', fontWeight:700, transition:'all .1s' }}>
                {p}
              </button>
            ) : null;
          })}
          <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page===totalPages}
            style={{ padding:'5px 12px', borderRadius:7, border:'1px solid var(--border)', background:'var(--surface2)', cursor:page===totalPages?'not-allowed':'pointer', opacity:page===totalPages?.4:1, color:'var(--text2)', fontSize:'0.78rem', fontFamily:'Cairo,sans-serif' }}>
            التالي ›
          </button>
        </div>
      )}
    </div>
  );
}
