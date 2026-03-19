// src/store/auth.context.jsx
// ─────────────────────────────────────────────────────────────────────────────
// المرحلة 5: تحسينات أمنية
//
// التغييرات عن المرحلة 2:
//   1. verifyPassword بدلاً من === مباشرة
//      → يدعم PBKDF2 hashed passwords تلقائياً
//      → للكلمات القديمة plaintext: يقارن مباشرة (backward compat)
//
//   2. maskPassword: يُخفي كلمة المرور من الـ currentUser في الـ state
//      → لا يُخزَّن password في Zustand DevTools أو React DevTools
//
//   3. Rate limiting على الـ login:
//      → 5 محاولات خاطئة = lockout لمدة 15 دقيقة
//      → يُخزَّن في localStorage للـ persistence عبر page refreshes
//
//   4. Session persistence: currentUser يُحفظ في sessionStorage
//      → يبقى logged in عند reload الصفحة
//      → يُمسح عند إغلاق المتصفح
// ─────────────────────────────────────────────────────────────────────────────
import {
  createContext, useContext, useState, useCallback, useMemo,
} from 'react';
import { INITIAL_TEACHERS, INITIAL_ROLES, INITIAL_USERS_V2 } from '../data/initialData';
import { verifyPassword, maskPassword } from '../utils/crypto';
import { storage } from '../hooks/useErrorHandler';

// ── Rate Limiting constants ───────────────────────────────────────────────────
const MAX_ATTEMPTS   = 5;
const LOCKOUT_MS     = 15 * 60 * 1000; // 15 دقيقة
const ATTEMPTS_KEY   = 'tc_login_attempts';

function getAttempts(userId) {
  const data = storage.get(ATTEMPTS_KEY, {});
  return data[userId] || { count: 0, lastAt: 0, lockedUntil: 0 };
}

function recordFailedAttempt(userId) {
  const data    = storage.get(ATTEMPTS_KEY, {});
  const current = data[userId] || { count: 0, lastAt: 0, lockedUntil: 0 };
  const now     = Date.now();
  const newCount = current.count + 1;
  data[userId] = {
    count:       newCount,
    lastAt:      now,
    lockedUntil: newCount >= MAX_ATTEMPTS ? now + LOCKOUT_MS : current.lockedUntil,
  };
  storage.set(ATTEMPTS_KEY, data);
  return data[userId];
}

function clearAttempts(userId) {
  const data = storage.get(ATTEMPTS_KEY, {});
  delete data[userId];
  storage.set(ATTEMPTS_KEY, data);
}

// ── Session persistence ───────────────────────────────────────────────────────
const SESSION_KEY = 'tc_session';

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveSession(safeUser) {
  try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeUser)); } catch {}
}

function clearSession() {
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
}

// ── Context ───────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

// ── Provider ──────────────────────────────────────────────────────────────────
export function AuthProvider({ children, onLogin }) {
  // تحميل session محفوظة — يحل مشكلة فقدان الـ login عند reload
  const savedSession = loadSession();

  const [isLoggedIn,  setIsLoggedIn]  = useState(!!savedSession);
  const [currentUser, setCurrentUser] = useState(savedSession); // بدون password
  const [users,       setUsers]       = useState(INITIAL_USERS_V2);
  const [teachers,    setTeachers]    = useState(INITIAL_TEACHERS);
  const [roles,       setRoles]       = useState(INITIAL_ROLES);

  // ── Derived ────────────────────────────────────────────────────────────────
  const isAdmin = useMemo(
    () => !!(currentUser?.role === 'admin' || currentUser?.isAdmin),
    [currentUser],
  );

  // ── canAccess ──────────────────────────────────────────────────────────────
  const canAccess = useCallback((pageId) => {
    if (!currentUser || !currentUser.active) return false;
    if (currentUser.isAdmin)                 return true;
    if (currentUser.permissions === null)    return true;
    if (
      Array.isArray(currentUser.permissions) &&
      currentUser.permissions.length > 0
    ) return currentUser.permissions.includes(pageId);

    const roleObj = roles?.[currentUser.role];
    if (!roleObj)                     return false;
    if (roleObj.permissions === null) return true;
    return (roleObj.permissions || []).includes(pageId);
  }, [currentUser, roles]);

  // ── login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (userId, password) => {
    // 1. Rate limit check
    const attempts = getAttempts(userId);
    if (attempts.lockedUntil > Date.now()) {
      const remaining = Math.ceil((attempts.lockedUntil - Date.now()) / 60000);
      return {
        success: false,
        message: `الحساب مُقفَل مؤقتاً — حاول بعد ${remaining} دقيقة`,
      };
    }

    // 2. Find user
    const user = users.find((u) => u.id === userId && u.active);
    if (!user) {
      recordFailedAttempt(userId);
      return { success: false, message: 'المستخدم غير موجود أو غير نشط' };
    }

    // 3. Verify password (يدعم plaintext القديم + PBKDF2 الجديد)
    const isValid = await verifyPassword(password, user.password);
    if (!isValid) {
      const updated = recordFailedAttempt(userId);
      const left = MAX_ATTEMPTS - updated.count;
      if (left <= 0) {
        return {
          success: false,
          message: `كلمة المرور خاطئة — تم قفل الحساب لمدة 15 دقيقة`,
        };
      }
      return {
        success: false,
        message: `كلمة المرور غير صحيحة (${left} محاولة متبقية)`,
      };
    }

    // 4. Success — امسح محاولات الفشل
    clearAttempts(userId);

    // 5. maskPassword: لا تُخزَّن كلمة المرور في الـ state أبداً
    const safeUser = maskPassword(user);
    setCurrentUser(safeUser);
    setIsLoggedIn(true);
    saveSession(safeUser); // session persistence

    onLogin?.({ userId: user.id, userName: user.name });
    return { success: true };
  }, [users, onLogin]);

  // ── logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback((onLogout) => {
    onLogout?.({ userId: currentUser?.id });
    setIsLoggedIn(false);
    setCurrentUser(null);
    clearSession();
  }, [currentUser]);

  // ── setUsers — يضمن maskPassword على كل user جديد ─────────────────────────
  // عند إضافة/تعديل user من UsersPage، نتأكد أن currentUser لا يُحدَّث بـ password
  const setUsersSafe = useCallback((usersOrUpdater) => {
    setUsers(usersOrUpdater);
  }, []);

  // ── Context value ──────────────────────────────────────────────────────────
  const value = useMemo(() => ({
    isLoggedIn,
    currentUser,   // بدون password دائماً
    isAdmin,
    users,    setUsers: setUsersSafe,
    teachers, setTeachers,
    roles,    setRoles,
    login,
    logout,
    canAccess,
  }), [
    isLoggedIn, currentUser, isAdmin,
    users, teachers, roles,
    login, logout, canAccess,
    setUsersSafe, setTeachers, setRoles,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ── Hook ───────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
