// src/services/groupService.js
import { validate, hasErrors, sanitizeFormData, groupSchema, validators } from '../utils/validation';

export const DAYS_AR = {
  sat: 'السبت',
  sun: 'الأحد',
  mon: 'الاثنين',
  tue: 'الثلاثاء',
  wed: 'الأربعاء',
  thu: 'الخميس',
  fri: 'الجمعة',
};

export const ALL_DAYS = ['sat','sun','mon','tue','wed','thu','fri'];

export const SUBJECTS = [
  'رياضيات','فيزياء','كيمياء','أحياء','إنجليزية','عربي',
  'تاريخ','جغرافيا','فلسفة','علوم','حاسب','أخرى',
];

export const GRADES = [
  'الصف الأول الثانوي',
  'الصف الثاني الثانوي',
  'الصف الثالث الثانوي',
  'الصف الأول الإعدادي',
  'الصف الثاني الإعدادي',
  'الصف الثالث الإعدادي',
];

export const GROUP_COLORS = [
  '#1a56db','#059669','#7c3aed','#d97706','#0d9488',
  '#e11d48','#0891b2','#65a30d','#9333ea','#dc2626',
  '#2563eb','#16a34a',
];

// ── Validation ─────────────────────────────────────────────
export function validateGroup(data, existingGroups = [], editId = null) {
  const errors = {};

  if (!data.name?.trim())
    errors.name = 'اسم المجموعة مطلوب';
  else if (data.name.trim().length < 3)
    errors.name = 'الاسم يجب أن يكون 3 أحرف على الأقل';
  else {
    const dup = existingGroups.find(g => g.name.trim() === data.name.trim() && g.id !== editId);
    if (dup) errors.name = 'اسم المجموعة مستخدم بالفعل';
  }

  if (!data.grade)    errors.grade   = 'السنة الدراسية مطلوبة';
  if (!data.subject)  errors.subject = 'المادة مطلوبة';
  if (!data.time)     errors.time    = 'موعد الحصة مطلوب';

  if (!data.price || Number(data.price) <= 0)
    errors.price = 'السعر يجب أن يكون أكبر من صفر';

  if (!data.max || Number(data.max) < 1)
    errors.max = 'الحد الأقصى يجب أن يكون رقماً موجباً';

  if (!data.days || data.days.length === 0)
    errors.days = 'اختر يوماً واحداً على الأقل';

  return errors;
}

// ── Create ──────────────────────────────────────────────────
export function createGroup(data, existing) {
  const errors = validateGroup(data, existing);
  if (hasErrors(errors)) throw { type: 'VALIDATION', errors };
  return {
    id:      `g${Date.now()}`,
    name:    data.name.trim(),
    subject: data.subject,
    grade:   data.grade,
    teacher: data.teacher?.trim() || '',
    time:    data.time,
    days:    data.days || [],
    price:   Number(data.price),
    max:     Number(data.max),
    color:   data.color || GROUP_COLORS[existing.length % GROUP_COLORS.length],
    notes:   data.notes?.trim() || '',
    createdAt: new Date().toISOString(),
  };
}

// ── Update ──────────────────────────────────────────────────
export function updateGroup(id, data, existing) {
  const errors = validateGroup(data, existing, id);
  if (hasErrors(errors)) throw { type: 'VALIDATION', errors };
  return {
    id,
    name:    data.name.trim(),
    subject: data.subject,
    grade:   data.grade,
    teacher: data.teacher?.trim() || '',
    time:    data.time,
    days:    data.days || [],
    price:   Number(data.price),
    max:     Number(data.max),
    color:   data.color,
    notes:   data.notes?.trim() || '',
    updatedAt: new Date().toISOString(),
  };
}

// ── Group statistics ────────────────────────────────────────
export function getGroupStats(group, students, payments, attendance) {
  const groupStudents = students.filter(s => s.groupId === group.id && s.status === 'active');
  const allStudents   = students.filter(s => s.groupId === group.id);

  // Payments this month
  const now = new Date();
  const thisMonth = now.getMonth() + 1;
  const monthPaid = payments.filter(p =>
    p.groupId === group.id && p.month === thisMonth && p.status === 'paid'
  ).length;

  // Attendance average
  const groupAtt = attendance.filter(a => a.groupId === group.id);
  const attPct = groupAtt.length > 0
    ? Math.round(groupAtt.filter(a => a.status === 'present').length / groupAtt.length * 100)
    : null;

  // Revenue
  const totalRevenue = payments
    .filter(p => p.groupId === group.id)
    .reduce((sum, p) => sum + p.amount, 0);

  const fillPct = group.max > 0 ? Math.round(groupStudents.length / group.max * 100) : 0;

  return {
    activeCount: groupStudents.length,
    totalCount:  allStudents.length,
    maxCount:    group.max,
    fillPct,
    monthPaid,
    attPct,
    totalRevenue,
    isFull:      groupStudents.length >= group.max,
    isAlmostFull:groupStudents.length >= group.max * 0.8,
  };
}

// ── Format days ─────────────────────────────────────────────
export function formatDays(days = []) {
  return days.map(d => DAYS_AR[d] || d).join(' · ');
}
