// src/modules/id-cards/components/PaymentReceipt.jsx
// Prints an 80mm thermal receipt — works with any browser print dialog
// Set paper size to 80mm x auto in printer settings

import { useCallback } from 'react';
import { formatDate, formatCurrency } from '../../../utils/helpers';
import { qrToSVG }     from '../../../utils/qrcode';
import { sanitizeSVG } from '../../../utils/sanitize';

const MONTHS_AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

const PAYMENT_TYPES = {
  subscription: 'رسوم شهرية',
  material:     'مذكرة دراسية',
  exam:         'رسوم امتحان',
  extra:        'مراجعة خاصة',
  other:        'أخرى',
};

// ── Receipt preview (on-screen) ──────────────────────────────
export function ReceiptPreview({ payment, student, group, operator }) {
  const methodLabel = { cash:'نقداً', transfer:'تحويل', check:'شيك' }[payment.method] || payment.method;
  const typeLabel   = PAYMENT_TYPES[payment.payType] || payment.notes || 'دفع';
  const receiptNo   = `RCP-${payment.id?.slice(-6)?.toUpperCase() || Date.now().toString().slice(-6)}`;
  const now         = new Date();

  // Mini QR for receipt
  const qrSvg = sanitizeSVG(qrToSVG(
    JSON.stringify({ type:'receipt', receiptNo, studentId:student?.id, amount:payment.amount, date:payment.date }),
    { size:60, fg:'#000', bg:'#fff', quiet:2 }
  ));

  return (
    <div style={{
      width: 280,
      background: '#fff',
      fontFamily: 'monospace',
      fontSize: 12,
      color: '#111',
      padding: '16px 14px',
      borderRadius: 4,
      border: '1px dashed #ccc',
      lineHeight: 1.5,
    }}>
      {/* Header */}
      <div style={{ textAlign:'center', borderBottom:'1px dashed #ccc', paddingBottom:10, marginBottom:10 }}>
        <div style={{ fontFamily:'IBM Plex Mono,monospace', fontWeight:900, fontSize:18, letterSpacing:-1, marginBottom:2 }}>Studix</div>
        <div style={{ fontSize:9, color:'#666', letterSpacing:2 }}>LEARN · TRACK · SUCCEED</div>
        <div style={{ fontSize:9, color:'#999', marginTop:3 }}>إيصال دفع رسمي</div>
      </div>

      {/* Receipt number + date */}
      <div style={{ display:'flex', justifyContent:'space-between', fontSize:10, marginBottom:8, color:'#555' }}>
        <span>رقم: <strong style={{ color:'#111' }}>{receiptNo}</strong></span>
        <span>{formatDate(payment.date, {day:'numeric',month:'numeric',year:'2-digit'})}</span>
      </div>
      <div style={{ fontSize:10, color:'#666', marginBottom:10 }}>
        الوقت: {now.toLocaleTimeString('ar-EG', {hour:'2-digit',minute:'2-digit'})}
      </div>

      {/* Divider */}
      <div style={{ borderTop:'1px dashed #ccc', marginBottom:10 }}/>

      {/* Student info */}
      <div style={{ marginBottom:10 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
          <span style={{ color:'#666', fontSize:10 }}>الطالب</span>
          <strong style={{ textAlign:'left', maxWidth:160, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{student?.name || '—'}</strong>
        </div>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
          <span style={{ color:'#666', fontSize:10 }}>الكود</span>
          <span style={{ fontFamily:'IBM Plex Mono,monospace', fontSize:11 }}>{student?.code || '—'}</span>
        </div>
        {group && (
          <div style={{ display:'flex', justifyContent:'space-between' }}>
            <span style={{ color:'#666', fontSize:10 }}>المجموعة</span>
            <span style={{ fontSize:11 }}>{group.name}</span>
          </div>
        )}
      </div>

      <div style={{ borderTop:'1px dashed #ccc', marginBottom:10 }}/>

      {/* Payment details */}
      <div style={{ marginBottom:10 }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
          <span style={{ color:'#666', fontSize:10 }}>نوع الدفع</span>
          <strong>{typeLabel}</strong>
        </div>
        {payment.month && (
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
            <span style={{ color:'#666', fontSize:10 }}>الشهر</span>
            <span>{MONTHS_AR[(payment.month||1)-1]}</span>
          </div>
        )}
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:3 }}>
          <span style={{ color:'#666', fontSize:10 }}>طريقة الدفع</span>
          <span>{methodLabel}</span>
        </div>
        {operator && (
          <div style={{ display:'flex', justifyContent:'space-between' }}>
            <span style={{ color:'#666', fontSize:10 }}>الموظف</span>
            <span style={{ fontSize:11 }}>{operator}</span>
          </div>
        )}
      </div>

      <div style={{ borderTop:'1px solid #111', borderBottom:'1px solid #111', padding:'10px 0', margin:'0 0 10px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontSize:13, fontWeight:700 }}>المبلغ المدفوع</span>
        <span style={{ fontSize:18, fontWeight:900, fontFamily:'IBM Plex Mono,monospace' }}>{formatCurrency(payment.amount)}</span>
      </div>

      {/* Notes */}
      {payment.notes && (
        <div style={{ fontSize:10, color:'#666', marginBottom:10, fontStyle:'italic' }}>
          ملاحظة: {payment.notes}
        </div>
      )}

      {/* QR + signature */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-end', marginTop:6 }}>
        <div>
          <div style={{ fontSize:9, color:'#999', marginBottom:4 }}>توقيع الموظف</div>
          <div style={{ width:80, height:24, borderBottom:'1px solid #ccc' }}/>
          <div style={{ fontSize:9, color:'#999', marginTop:3 }}>{operator || '___________'}</div>
        </div>
        {qrSvg && (
          <div>
            <div dangerouslySetInnerHTML={{ __html:qrSvg }} style={{ lineHeight:0 }}/>
            <div style={{ fontSize:8, color:'#bbb', textAlign:'center', marginTop:2 }}>تحقق</div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ borderTop:'1px dashed #ccc', marginTop:10, paddingTop:8, textAlign:'center', fontSize:9, color:'#aaa', lineHeight:1.6 }}>
        شكراً لثقتك في Studix
        <br/>هذا الإيصال دليل دفع رسمي
        <br/>احتفظ به للرجوع إليه
      </div>
    </div>
  );
}

// ── Print receipt function ────────────────────────────────────
export function printReceipt(payment, student, group, operator) {
  const MONTHS_AR_L = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  const methodLabel = { cash:'نقداً', transfer:'تحويل', check:'شيك' }[payment.method] || payment.method;
  const typeLabel   = PAYMENT_TYPES[payment.payType] || payment.notes || 'دفع';
  const receiptNo   = `RCP-${payment.id?.slice(-6)?.toUpperCase() || Date.now().toString().slice(-6)}`;
  const now         = new Date();
  const timeStr     = now.toLocaleTimeString('ar-EG', {hour:'2-digit',minute:'2-digit'});
  const dateStr     = formatDate(payment.date, {day:'numeric',month:'numeric',year:'2-digit'});

  const qrSvg = sanitizeSVG(qrToSVG(
    JSON.stringify({ type:'receipt', receiptNo, studentId:student?.id, amount:payment.amount }),
    { size:56, fg:'#000', bg:'#fff', quiet:2 }
  ));

  const html = `<!DOCTYPE html><html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<title>إيصال ${receiptNo}</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&family=IBM+Plex+Mono:wght@400;700;900&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    width:80mm;
    font-family:'Cairo',sans-serif;
    font-size:11px;
    color:#111;
    padding:8mm 5mm;
    direction:rtl;
    background:#fff;
  }
  .mono{font-family:'IBM Plex Mono',monospace}
  .center{text-align:center}
  .row{display:flex;justify-content:space-between;align-items:center;margin-bottom:3px}
  .label{color:#666;font-size:9px}
  hr.dash{border:none;border-top:1px dashed #ccc;margin:8px 0}
  hr.solid{border:none;border-top:1px solid #111;margin:8px 0}
  .total-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-top:1px solid #111;border-bottom:1px solid #111;margin:8px 0}
  .footer{font-size:9px;color:#aaa;text-align:center;line-height:1.7;border-top:1px dashed #ccc;padding-top:8px;margin-top:10px}
  .sig-row{display:flex;justify-content:space-between;align-items:flex-end;margin-top:8px}
  @media print{
    @page{size:80mm auto;margin:0}
    body{padding:4mm 4mm}
    .no-print{display:none}
  }
</style>
</head>
<body>

<div class="center" style="padding-bottom:8px;border-bottom:1px dashed #ccc;margin-bottom:8px">
  <div class="mono" style="font-weight:900;font-size:18px;letter-spacing:-1px">Studix</div>
  <div style="font-size:8px;color:#888;letter-spacing:2px;margin:2px 0">LEARN · TRACK · SUCCEED</div>
  <div style="font-size:9px;color:#999">إيصال دفع رسمي</div>
</div>

<div class="row"><span>رقم الإيصال</span><strong class="mono">${receiptNo}</strong></div>
<div class="row"><span class="label">التاريخ</span><span>${dateStr}</span></div>
<div class="row"><span class="label">الوقت</span><span>${timeStr}</span></div>

<hr class="dash">

<div class="row"><span class="label">الطالب</span><strong style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left">${student?.name||'—'}</strong></div>
<div class="row"><span class="label">الكود</span><span class="mono" style="font-size:10px">${student?.code||'—'}</span></div>
${group ? `<div class="row"><span class="label">المجموعة</span><span>${group.name}</span></div>` : ''}

<hr class="dash">

<div class="row"><span class="label">نوع الدفع</span><strong>${typeLabel}</strong></div>
${payment.month ? `<div class="row"><span class="label">الشهر</span><span>${MONTHS_AR_L[(payment.month||1)-1]}</span></div>` : ''}
<div class="row"><span class="label">طريقة الدفع</span><span>${methodLabel}</span></div>
${operator ? `<div class="row"><span class="label">الموظف</span><span>${operator}</span></div>` : ''}

<div class="total-row">
  <span style="font-weight:700;font-size:13px">المبلغ المدفوع</span>
  <span class="mono" style="font-weight:900;font-size:17px">${payment.amount} ج.م</span>
</div>

${payment.notes ? `<div style="font-size:9px;color:#666;font-style:italic;margin-bottom:8px">ملاحظة: ${payment.notes}</div>` : ''}

<div class="sig-row">
  <div>
    <div class="label" style="margin-bottom:4px">توقيع الموظف</div>
    <div style="width:70px;border-bottom:1px solid #ccc;height:20px"></div>
    <div style="font-size:9px;color:#999;margin-top:3px">${operator||'___________'}</div>
  </div>
  <div style="text-align:center">
    ${qrSvg}
    <div style="font-size:8px;color:#bbb;margin-top:2px">تحقق</div>
  </div>
</div>

<div class="footer">
  شكراً لثقتك في Studix<br>
  هذا الإيصال دليل دفع رسمي<br>
  احتفظ به للرجوع إليه
</div>

<button class="no-print" onclick="window.print()" style="margin-top:12px;width:100%;padding:10px;background:#0d9488;color:#fff;border:none;border-radius:6px;font-family:Cairo,sans-serif;font-weight:700;font-size:14px;cursor:pointer">
  🖨 طباعة الإيصال
</button>

</body></html>`;

  const win = window.open('', '_blank', 'width=380,height=650');
  if (win) { win.document.write(html); win.document.close(); }
}
