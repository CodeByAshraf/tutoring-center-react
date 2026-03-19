// src/modules/treasury/components/TxnForm.jsx
import { useEffect, useState } from 'react';
import { useAppStore } from '../../../store/app.store';
import useForm     from '../../../hooks/useForm';
import Button      from '../../../components/ui/Button';
import { validateTxn, INCOME_CATEGORIES, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../../../services/treasuryService';

const BASE = {
  background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:9,
  padding:'9px 12px', color:'var(--text)', fontFamily:'Cairo,sans-serif',
  fontSize:'0.875rem', outline:'none', width:'100%', direction:'rtl',
  transition:'border-color .15s, box-shadow .15s',
};
const fo = e => { e.target.style.borderColor='var(--accent)'; e.target.style.boxShadow='0 0 0 3px rgba(13,148,136,.12)'; e.target.style.background='var(--surface3)'; };
const bl = inv => e => { e.target.style.borderColor=inv?'var(--red)':'var(--border)'; e.target.style.boxShadow='none'; e.target.style.background=inv?'rgba(239,68,68,.05)':'var(--surface2)'; };

function F({ label, required, error, children }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
      <label style={{ fontSize:'0.7rem', fontWeight:700, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'0.06em' }}>
        {label}{required && <span style={{ color:'var(--red)', marginRight:3 }}>*</span>}
      </label>
      {children}
      {error && <div style={{ fontSize:'0.7rem', color:'var(--red)', display:'flex', alignItems:'center', gap:4 }}>⚠ {error}</div>}
    </div>
  );
}

const I = ({ name, value, onChange, placeholder, type='text', invalid, min }) => (
  <input name={name} type={type} value={value||''} min={min} onChange={onChange} placeholder={placeholder}
    style={{ ...BASE, borderColor:invalid?'var(--red)':'var(--border)', background:invalid?'rgba(239,68,68,.05)':'var(--surface2)' }}
    onFocus={fo} onBlur={bl(invalid)}/>
);

const S = ({ name, value, onChange, children, invalid }) => (
  <select name={name} value={value||''} onChange={onChange}
    style={{ ...BASE, cursor:'pointer', borderColor:invalid?'var(--red)':'var(--border)' }}
    onFocus={fo} onBlur={bl(invalid)}
  >{children}</select>
);

const EMPTY_INCOME = {
  date: new Date().toISOString().split('T')[0],
  category: '', description: '', amount: '', method: 'cash',
  studentId: '', party: '', notes: '',
};

const EMPTY_EXPENSE = {
  date: new Date().toISOString().split('T')[0],
  category: '', description: '', amount: '', method: 'cash',
  party: '', notes: '',
};

export default function TxnForm({ type, initialValues, editId, onSubmit, onCancel, loading }) {
  const students             = useAppStore((s) => s.students);
  const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const EMPTY = type === 'income' ? EMPTY_INCOME : EMPTY_EXPENSE;

  const { values, errors, touched, handleChange, validate, reset, setField } = useForm(EMPTY, (d) => validateTxn(d, type));

  useEffect(() => {
    if (initialValues) {
      reset({
        date:        initialValues.date        || new Date().toISOString().split('T')[0],
        category:    initialValues.category    || '',
        description: initialValues.description || '',
        amount:      initialValues.amount      != null ? String(initialValues.amount) : '',
        method:      initialValues.method      || 'cash',
        party:       initialValues.party       || '',
        studentId:   initialValues.studentId   || '',
        notes:       initialValues.notes       || '',
      });
    } else {
      reset({ ...EMPTY });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editId, type]);

  // Auto-fill student name as party when student selected
  const handleStudentChange = (e) => {
    handleChange(e);
    const s = students.find(x => x.id === e.target.value);
    if (s) setField('party', s.name);
  };

  const err  = f => touched[f] && errors[f];
  const isEr = f => !!(touched[f] && errors[f]);

  const isIncome = type === 'income';
  const accentColor = isIncome ? '#10b981' : '#ef4444';

  return (
    <div>
      {/* Type badge */}
      <div style={{ display:'inline-flex', alignItems:'center', gap:8, padding:'6px 14px', borderRadius:99, fontSize:'0.82rem', fontWeight:700, marginBottom:16,
        background: isIncome ? 'rgba(16,185,129,.12)' : 'rgba(239,68,68,.12)',
        color:      accentColor,
        border:     `1px solid ${isIncome?'rgba(16,185,129,.25)':'rgba(239,68,68,.25)'}`,
      }}>
        {isIncome ? '↑ تسجيل إيراد' : '↓ تسجيل مصروف'}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>

        <F label="التاريخ" required error={err('date')}>
          <I name="date" value={values.date} onChange={handleChange} type="date" invalid={isEr('date')}/>
        </F>

        <F label={isIncome ? 'نوع الإيراد' : 'نوع المصروف'} required error={err('category')}>
          <S name="category" value={values.category} onChange={handleChange} invalid={isEr('category')}>
            <option value="">اختر النوع...</option>
            {Object.entries(cats).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
          </S>
        </F>

        <div style={{ gridColumn:'1/-1' }}>
          <F label="وصف العملية" required error={err('description')}>
            <I name="description" value={values.description} onChange={handleChange}
              placeholder={isIncome ? 'مثال: اشتراك أحمد — مارس' : 'مثال: إيجار مارس'} invalid={isEr('description')}/>
          </F>
        </div>

        <F label="المبلغ (ج.م)" required error={err('amount')}>
          <I name="amount" value={values.amount} onChange={handleChange} type="number" min="0.01" placeholder="0.00" invalid={isEr('amount')}/>
        </F>

        <F label="طريقة الدفع">
          <S name="method" value={values.method} onChange={handleChange}>
            {Object.entries(PAYMENT_METHODS).map(([k,v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
          </S>
        </F>

        {isIncome && (
          <>
            <F label="الطالب (اختياري)">
              <S name="studentId" value={values.studentId} onChange={handleStudentChange}>
                <option value="">بدون طالب محدد</option>
                {students.filter(s=>s.status==='active').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </S>
            </F>
            <F label="الجهة / المستلم">
              <I name="party" value={values.party} onChange={handleChange} placeholder="اسم الطالب أو الجهة..."/>
            </F>
          </>
        )}

        {!isIncome && (
          <div style={{ gridColumn:'1/-1' }}>
            <F label="الجهة المستلمة">
              <I name="party" value={values.party} onChange={handleChange} placeholder="صاحب العقار، اسم المدرس..."/>
            </F>
          </div>
        )}

        <div style={{ gridColumn:'1/-1' }}>
          <F label="ملاحظات">
            <textarea name="notes" value={values.notes} onChange={handleChange}
              placeholder="ملاحظات إضافية..." rows={2}
              style={{ ...BASE, resize:'vertical', minHeight:60 }}
              onFocus={fo} onBlur={e => { e.target.style.borderColor='var(--border)'; e.target.style.boxShadow='none'; }}/>
          </F>
        </div>

      </div>

      <div style={{ display:'flex', justifyContent:'flex-end', gap:10, marginTop:20, paddingTop:16, borderTop:'1px solid var(--border)' }}>
        <Button variant="secondary" onClick={onCancel}>إلغاء</Button>
        <Button variant="primary" loading={loading}
          style={{ background:accentColor, borderColor:accentColor }}
          onClick={() => { if (validate()) onSubmit({ ...values, type }); }}>
          {isIncome ? '↑ تسجيل الإيراد' : '↓ تسجيل المصروف'}
        </Button>
      </div>
    </div>
  );
}
