// src/store/index.js
// ─────────────────────────────────────────────────────────────────────────────
// Barrel + Compatibility Shim — المرحلة 3
//
// التغيير الجوهري من المرحلة 2:
//   المرحلة 2: useApp() كان يقرأ من DataContext (useState واحد ضخم)
//              → أي تغيير في أي بيانات = re-render كل مكون يستخدم useApp()
//
//   المرحلة 3: useApp() يقرأ من Zustand store
//              → المكونات القديمة لا تزال تعمل بدون تعديل
//              → المكونات الجديدة/المحدَّثة تستخدم selectors محددة
//              → re-render مضبوط بدقة per-slice
//
// استراتيجية الـ shim:
//   useApp() يستخدم useAppStore(s => s) — يقرأ كل الـ state
//   هذا يعني مكونات useApp() تُعاد render عند أي تغيير
//   لكن هذا مقبول مؤقتاً لأن:
//   1. الـ layouts (Sidebar/Topbar) أُصلحت في المرحلة 2 — لا تستخدم useApp()
//   2. كل مكون جديد يستخدم selectors محددة
//   3. تحويل المكونات القديمة للـ selectors يحدث تدريجياً
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback }    from 'react';
import { useAppStore }    from './app.store';
import { useAuth }        from './auth.context';
import { useUI   }        from './ui.context';
import { ROUTES }         from '../constants/routes';

// Named re-exports للكود الجديد
export { useAuth, AuthProvider } from './auth.context';
export { useUI,   UIProvider   } from './ui.context';
export { useAppStore }           from './app.store';
export { useData, DataProvider } from './data.context';

// Typed data selectors — للمكونات التي تُحدَّث لاحقاً
export {
  useStudents, useGroups, usePayments, useAttendance, useAbsFollowup,
  useExams, useGrades, useHomeworks, useHwSubmissions,
  useMaterials, useMatDist, useTreasuryTxn, useTreasuryMeta,
  useActivityLogs, useStoreActions,
} from './app.store';

// ── Compatibility Shim — useApp() ─────────────────────────────────────────────
// يُحاكي AppContext القديم بالكامل
// كل مكون يستورد useApp من './context/AppContext' يستمر في العمل
export function useApp() {
  const auth  = useAuth();
  const ui    = useUI();

  // قراءة كل الـ state من Zustand
  // ملاحظة: هذا يُعيد render عند أي تغيير في الـ store
  // المكونات التي تحتاج أداء أفضل: تحوّل لاستخدام selectors محددة
  const store = useAppStore();

  const logout = useCallback(() => {
    store.addLog({
      userName:    auth.currentUser?.id,
      action:      'logout',
      module:      'auth',
      description: `تسجيل خروج: ${auth.currentUser?.name || ''}`,
    });
    auth.logout();
    ui.navigate(ROUTES.DASHBOARD);
  }, [auth, ui, store.addLog]);

  const login = useCallback(async (userId, password) => {
    const result = await auth.login(userId, password);
    if (result?.success) {
      store.addLog({
        userName:    userId,
        action:      'login',
        module:      'auth',
        description: `تسجيل دخول: ${auth.users?.find(u => u.id === userId)?.name || userId}`,
      });
    }
    return result;
  }, [auth, store.addLog]);

  const exportBackup = useCallback(() => {
    store.exportBackup(auth.currentUser?.id);
  }, [store.exportBackup, auth.currentUser]);

  return {
    // ── Auth ────────────────────────────────────────────────
    isLoggedIn:   auth.isLoggedIn,
    currentUser:  auth.currentUser,
    isAdmin:      auth.isAdmin,
    users:        auth.users,
    setUsers:     auth.setUsers,
    teachers:     auth.teachers,
    setTeachers:  auth.setTeachers,
    roles:        auth.roles,
    setRoles:     auth.setRoles,
    login,
    logout,
    canAccess:    auth.canAccess,

    // ── UI ──────────────────────────────────────────────────
    currentPage:       ui.currentPage,
    navigate:          ui.navigate,
    theme:             ui.theme,
    setTheme:          ui.setTheme,
    notifications:     ui.notifications,
    setNotifications:  ui.setNotifications,
    unreadNotifs:      ui.unreadNotifs,
    markNotifRead:     ui.markNotifRead,
    markAllNotifsRead: ui.markAllNotifsRead,

    // ── Data (من Zustand) ───────────────────────────────────
    students:           store.students,
    setStudents:        store.setStudents,
    groups:             store.groups,
    setGroups:          store.setGroups,
    payments:           store.payments,
    setPayments:        store.setPayments,
    attendance:         store.attendance,
    setAttendance:      store.setAttendance,
    absenceFollowup:    store.absenceFollowup,
    setAbsenceFollowup: store.setAbsenceFollowup,
    exams:              store.exams,
    setExams:           store.setExams,
    grades:             store.grades,
    setGrades:          store.setGrades,
    homeworks:          store.homeworks,
    setHomeworks:       store.setHomeworks,
    hwSubmissions:      store.hwSubmissions,
    setHwSubmissions:   store.setHwSubmissions,
    materials:          store.materials,
    setMaterials:       store.setMaterials,
    matDist:            store.matDist,
    setMatDist:         store.setMatDist,
    treasuryTxn:        store.treasuryTxn,
    setTreasuryTxn:     store.setTreasuryTxn,
    treasuryMeta:       store.treasuryMeta,
    setTreasuryMeta:    store.setTreasuryMeta,
    activityLogs:       store.activityLogs,
    addLog:             store.addLog,
    clearLogs:          store.clearLogs,
    exportBackup,
  };
}
