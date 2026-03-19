// src/store/app.store.js
// ─────────────────────────────────────────────────────────────────────────────
// الـ Zustand Store الرئيسي — يجمع كل الـ slices في store واحد
//
// لماذا store واحد وليس stores منفصلة؟
//   store واحد بـ slices = أفضل من stores منفصلة لأن:
//   1. Actions في slice واحد يمكنها قراءة state من slice آخر عبر get()
//      مثال: addPayment يحتاج student.name من students slice
//   2. devtools تُظهر كل الـ state في مكان واحد
//   3. reset عام أسهل
//
// كيف تعمل الـ Selectors؟
//   const students = useAppStore(s => s.students);
//   ↑ المكون يُعاد render فقط عندما students تتغير
//   ↑ تغيير payments أو attendance لا يُعيد render هذا المكون
//
// Shallow selector للـ objects المتعددة:
//   import { useShallow } from 'zustand/react/shallow';
//   const { students, groups } = useAppStore(useShallow(s => ({ students: s.students, groups: s.groups })));
//   ↑ يُعيد render فقط عند تغيير students أو groups
// ─────────────────────────────────────────────────────────────────────────────
import { create }               from 'zustand';
import { devtools }             from 'zustand/middleware';
import { createStudentsSlice }  from './slices/students.slice';
import { createGroupsSlice }    from './slices/groups.slice';
import { createPaymentsSlice }  from './slices/payments.slice';
import { createAttendanceSlice } from './slices/attendance.slice';
import { createAcademicSlice }  from './slices/academic.slice';
import { createMaterialsSlice } from './slices/materials.slice';
import { createTreasurySlice }  from './slices/treasury.slice';
import { createActivitySlice }  from './slices/activity.slice';
import { storage }              from '../hooks/useErrorHandler';

// ── Store ──────────────────────────────────────────────────────────────────────
export const useAppStore = create(
  devtools(
    (set, get) => ({
      // ── Slices ──────────────────────────────────────────────────────────────
      ...createStudentsSlice(set, get),
      ...createGroupsSlice(set, get),
      ...createPaymentsSlice(set, get),
      ...createAttendanceSlice(set, get),
      ...createAcademicSlice(set, get),
      ...createMaterialsSlice(set, get),
      ...createTreasurySlice(set, get),
      ...createActivitySlice(set, get),

      // ── Backup ──────────────────────────────────────────────────────────────
      // exportBackup: تقرأ state عبر get() — لا تحتاج set()
      exportBackup: (currentUserId) => {
        const s = get();
        const data = {
          students:      s.students,
          groups:        s.groups,
          payments:      s.payments,
          attendance:    s.attendance,
          exams:         s.exams,
          grades:        s.grades,
          homeworks:     s.homeworks,
          hwSubmissions: s.hwSubmissions,
          exportedAt:    new Date().toISOString(),
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url  = URL.createObjectURL(blob);
        const a    = Object.assign(document.createElement('a'), {
          href: url,
          download: `tc-backup-${Date.now()}.json`,
        });
        a.click();
        URL.revokeObjectURL(url);
        s.addLog({
          userName:    currentUserId,
          action:      'export',
          module:      'settings',
          description: 'تصدير نسخة احتياطية',
        });
      },

      // ── Auto-backup snapshot ────────────────────────────────────────────────
      // يُستدعى مرة واحدة عند mount في AppInitializer
      saveAutoBackup: () => {
        const s = get();
        storage.set('tc_autobackup_v2', {
          savedAt: new Date().toISOString(),
          data: {
            students:   s.students,
            groups:     s.groups,
            payments:   s.payments,
            attendance: s.attendance,
            exams:      s.exams,
            grades:     s.grades,
          },
        });
      },
    }),
    { name: 'Studix — App Store' }, // اسم يظهر في Redux DevTools
  )
);

// ── Typed Selectors — للاستخدام المباشر ──────────────────────────────────────
// هذه الـ selectors الجاهزة تُقلّل الـ boilerplate في المكونات
// بدلاً من: useAppStore(s => s.students)
// استخدم:   useStudents()
//
// مهم: كل selector يُعيد render المكون فقط عند تغيير تلك القيمة المحددة

export const useStudents     = () => useAppStore((s) => s.students);
export const useGroups       = () => useAppStore((s) => s.groups);
export const usePayments     = () => useAppStore((s) => s.payments);
export const useAttendance   = () => useAppStore((s) => s.attendance);
export const useAbsFollowup  = () => useAppStore((s) => s.absenceFollowup);
export const useExams        = () => useAppStore((s) => s.exams);
export const useGrades       = () => useAppStore((s) => s.grades);
export const useHomeworks    = () => useAppStore((s) => s.homeworks);
export const useHwSubmissions= () => useAppStore((s) => s.hwSubmissions);
export const useMaterials    = () => useAppStore((s) => s.materials);
export const useMatDist      = () => useAppStore((s) => s.matDist);
export const useTreasuryTxn  = () => useAppStore((s) => s.treasuryTxn);
export const useTreasuryMeta = () => useAppStore((s) => s.treasuryMeta);
export const useActivityLogs = () => useAppStore((s) => s.activityLogs);

// ── Action Selectors — لا تسبب re-render لأن functions ثابتة ─────────────────
// functions في Zustand لا تتغير بين renders (مثل useCallback مع deps=[])
// لذا: اشتراك المكون في action فقط لا يُعيد render أبداً

export const useStoreActions = () => useAppStore((s) => ({
  // students
  addStudent:    s.addStudent,
  updateStudent: s.updateStudent,
  removeStudent: s.removeStudent,
  setStudents:   s.setStudents,
  // groups
  addGroup:      s.addGroup,
  updateGroup:   s.updateGroup,
  removeGroup:   s.removeGroup,
  setGroups:     s.setGroups,
  // payments
  addPayment:    s.addPayment,
  updatePayment: s.updatePayment,
  removePayment: s.removePayment,
  setPayments:   s.setPayments,
  // attendance
  setAttendance:         s.setAttendance,
  saveAttendanceSession: s.saveAttendanceSession,
  setAbsenceFollowup:    s.setAbsenceFollowup,
  // academic
  setExams:        s.setExams,
  setGrades:       s.setGrades,
  saveExamGrades:  s.saveExamGrades,
  setHomeworks:    s.setHomeworks,
  setHwSubmissions:s.setHwSubmissions,
  // materials
  setMaterials:  s.setMaterials,
  setMatDist:    s.setMatDist,
  // treasury — engine actions
  setTreasuryTxn:      s.setTreasuryTxn,
  setTreasuryMeta:     s.setTreasuryMeta,
  addTreasuryTxn:      s.addTreasuryTxn,
  updateTreasuryTxn:   s.updateTreasuryTxn,
  removeTreasuryTxn:   s.removeTreasuryTxn,
  reverseTreasuryTxn:  s.reverseTreasuryTxn,
  approveTreasuryTxn:  s.approveTreasuryTxn,
  rejectTreasuryTxn:   s.rejectTreasuryTxn,
  addLinkedTxn:        s.addLinkedTxn,
  reverseLinkedTxn:    s.reverseLinkedTxn,
  updateTreasuryMeta:  s.updateTreasuryMeta,
  // activity
  addLog:    s.addLog,
  clearLogs: s.clearLogs,
  // backup
  exportBackup:   s.exportBackup,
  saveAutoBackup: s.saveAutoBackup,
}));
