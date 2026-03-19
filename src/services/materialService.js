// src/services/materialService.js
import { validate, hasErrors, sanitizeFormData, materialSchema } from '../utils/validation';

export const GRADES = [
  'الصف الأول الثانوي',
  'الصف الثاني الثانوي',
  'الصف الثالث الثانوي',
  'الصف الأول الإعدادي',
  'الصف الثاني الإعدادي',
  'الصف الثالث الإعدادي',
];

export const SUBJECTS = [
  'رياضيات','فيزياء','كيمياء','أحياء','إنجليزية','عربي',
  'تاريخ','جغرافيا','فلسفة','حاسب','علوم','أخرى',
];

export const PAY_STATUS = {
  paid:    { label: 'مدفوع',          color: '#10b981', bg: 'rgba(16,185,129,.12)', border: 'rgba(16,185,129,.25)' },
  partial: { label: 'مدفوع جزئياً',  color: '#f59e0b', bg: 'rgba(245,158,11,.12)', border: 'rgba(245,158,11,.25)' },
  unpaid:  { label: 'غير مدفوع',     color: '#ef4444', bg: 'rgba(239,68,68,.12)',  border: 'rgba(239,68,68,.25)'  },
};

// ── Validation ──────────────────────────────────────────────
export function validateMaterial(data) {
  const errors = {};
  if (!data.name?.trim())    errors.name    = 'اسم المذكرة مطلوب';
  if (!data.subject)         errors.subject = 'اختر المادة';
  if (!data.grade)           errors.grade   = 'اختر السنة الدراسية';
  if (!data.addedAt)         errors.addedAt = 'تاريخ الإضافة مطلوب';
  if (data.price !== '' && data.price !== undefined && Number(data.price) < 0)
    errors.price = 'السعر يجب أن يكون موجباً';
  return errors;
}

// ── Create ──────────────────────────────────────────────────
export function createMaterial(data) {
  const errors = validateMaterial(data);
  if (hasErrors(errors)) throw { type: 'VALIDATION', errors };
  return {
    id:          `mat${Date.now()}`,
    name:        data.name.trim(),
    subject:     data.subject,
    teacher:     data.teacher?.trim() || '',
    grade:       data.grade,
    price:       data.price !== '' ? Number(data.price) : 0,
    addedAt:     data.addedAt,
    description: data.description?.trim() || '',
  };
}

// ── Update ──────────────────────────────────────────────────
export function updateMaterial(id, data) {
  const errors = validateMaterial(data);
  if (hasErrors(errors)) throw { type: 'VALIDATION', errors };
  return {
    id,
    name:        data.name.trim(),
    subject:     data.subject,
    teacher:     data.teacher?.trim() || '',
    grade:       data.grade,
    price:       data.price !== '' ? Number(data.price) : 0,
    addedAt:     data.addedAt,
    description: data.description?.trim() || '',
    updatedAt:   new Date().toISOString(),
  };
}

// ── Distribution stats for one material ─────────────────────
export function getMatStats(matId, dist, students) {
  const matDist       = dist.filter(d => d.matId === matId);
  const receivedDist  = matDist.filter(d => d.received);
  const paidDist      = matDist.filter(d => d.payStatus === 'paid');
  const partialDist   = matDist.filter(d => d.payStatus === 'partial');
  const unpaidDist    = matDist.filter(d => d.payStatus === 'unpaid' || !d.payStatus);
  const totalCollected= matDist.reduce((s, d) => s + (d.paidAmount || 0), 0);

  return {
    totalStudents:  matDist.length,
    received:       receivedDist.length,
    notReceived:    matDist.length - receivedDist.length,
    paid:           paidDist.length,
    partial:        partialDist.length,
    unpaid:         unpaidDist.length,
    totalCollected,
  };
}

// ── Revenue across all materials ────────────────────────────
export function getTotalRevenue(dist) {
  return dist.reduce((s, d) => s + (d.paidAmount || 0), 0);
}
