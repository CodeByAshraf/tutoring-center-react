// src/store/ui.context.jsx
// ─────────────────────────────────────────────────────────────────────────────
// UIContext — المسؤول الوحيد عن:
//   • التنقل بين الصفحات (currentPage / navigate)
//   • الـ Theme (dark/light)
//   • الإشعارات وعدد غير المقروءة
//
// لماذا منفصل عن Auth والـ Data؟
//   Topbar و Sidebar يحتاجان فقط: currentPage + theme + unreadNotifs.
//   قبل التقسيم: أي تغيير في students أو payments كان يُعيد render الـ Topbar
//   رغم أنه لا يقرأ أياً منهما. الآن Topbar يقرأ UIContext فقط.
//
//   مثال عملي:
//     - المستخدم يضيف طالب جديد → DataContext يتغير
//     - UIContext لم يتغير → Topbar لا يُعاد render ✓
//     - المستخدم يغير الـ theme → UIContext يتغير
//     - DataContext لم يتغير → StudentsPage لا يُعاد render ✓
// ─────────────────────────────────────────────────────────────────────────────
import {
  createContext, useContext, useState, useCallback, useMemo, useEffect,
} from 'react';
import { storage } from '../hooks/useErrorHandler';
import { DEFAULT_THEME } from '../constants/theme';
import { ROUTES }        from '../constants/routes';
import { INITIAL_NOTIFICATIONS } from '../data/initialData';

// ── Context ───────────────────────────────────────────────────────────────────
const UIContext = createContext(null);

// ── Provider ──────────────────────────────────────────────────────────────────
export function UIProvider({ children, canAccess }) {
  // canAccess تأتي من AuthContext — UIProvider لا يعرف شيئاً عن Auth مباشرةً
  // بل يستقبل الدالة كـ prop لتجنب circular dependency

  const [currentPage,    setCurrentPage]    = useState(ROUTES.DASHBOARD);
  const [theme,          setThemeState]     = useState(() => storage.get('tc_theme', DEFAULT_THEME));
  const [notifications,  setNotifications]  = useState(INITIAL_NOTIFICATIONS);

  // ── Theme side effect ──────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    storage.set('tc_theme', theme);
  }, [theme]);

  const setTheme = useCallback((t) => setThemeState(t), []);

  // ── Navigation ─────────────────────────────────────────────────────────────
  // canAccess تُمرر من الخارج — هكذا UIContext لا يعتمد على AuthContext مباشرةً
  const navigate = useCallback((pageId) => {
    if (!canAccess || canAccess(pageId)) setCurrentPage(pageId);
  }, [canAccess]);

  // ── Notifications ──────────────────────────────────────────────────────────
  const unreadNotifs = useMemo(
    () => notifications.filter(n => !n.read).length,
    [notifications],
  );

  const markNotifRead = useCallback((id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllNotifsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  // ── Context value ──────────────────────────────────────────────────────────
  const value = useMemo(() => ({
    currentPage,
    navigate,
    theme,
    setTheme,
    notifications,
    setNotifications,
    unreadNotifs,
    markNotifRead,
    markAllNotifsRead,
  }), [
    currentPage, navigate,
    theme, setTheme,
    notifications, unreadNotifs,
    markNotifRead, markAllNotifsRead,
  ]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

// ── Hook ───────────────────────────────────────────────────────────────────────
export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
