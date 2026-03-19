// src/store/data.context.jsx
// ─────────────────────────────────────────────────────────────────────────────
// المرحلة 3: DataProvider لم يعد يحمل state
//
// قبل (المرحلة 2):
//   DataProvider كان يحتوي على 14 useState + useMemo ضخم
//   أي تغيير في أي slice = re-render كل مستهلكي DataContext
//
// بعد (المرحلة 3):
//   DataProvider = مجرد AppInitializer
//   يستدعي saveAutoBackup() مرة واحدة عند mount
//   كل الـ state انتقل لـ Zustand store (app.store.js)
//   لا Context value — لا Provider re-renders
//
// useData() محفوظ للتوافق — يُعيد توجيه للـ Zustand store
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, createContext, useContext } from 'react';
import { useAppStore } from './app.store';

// Context فارغ — للتوافق مع أي كود قديم يستورد DataProvider
const DataContext = createContext(null);

// ── DataProvider = App Initializer ────────────────────────────────────────────
export function DataProvider({ children }) {
  const saveAutoBackup = useAppStore((s) => s.saveAutoBackup);

  // auto-backup مرة واحدة عند mount
  useEffect(() => {
    saveAutoBackup();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // لا value، لا re-renders — هذا Provider لا يُسبب أي تغيير في React tree
  return <DataContext.Provider value={null}>{children}</DataContext.Provider>;
}

// ── useData() — للتوافق مع الكود القديم ──────────────────────────────────────
// أي مكون كان يستخدم useData() مباشرةً يستمر في العمل
// لكن الأفضل: انتقل لاستخدام useAppStore selectors مباشرةً
export function useData() {
  return useAppStore((s) => s);
}
