// src/store/slices/activity.slice.js
// Activity log — cross-cutting concern
// يُستخدم في كل module — مناسب كـ slice لأنه منفصل تماماً عن باقي البيانات
import { storage } from '../../hooks/useErrorHandler';

const MAX_LOGS = 500;

export const createActivitySlice = (set) => ({
  activityLogs: storage.get('tc_activity_log', []),

  addLog: (entry) => {
    const newEntry = {
      id:          Date.now(),
      ts:          new Date().toISOString(),
      user:        entry.userName || 'النظام',
      action:      entry.action   || 'info',
      module:      entry.module   || '—',
      description: entry.description || '',
    };
    set((state) => {
      const updated = [newEntry, ...state.activityLogs].slice(0, MAX_LOGS);
      // persist to localStorage — خارج React state
      storage.set('tc_activity_log', updated);
      return { activityLogs: updated };
    });
  },

  clearLogs: () => {
    storage.remove('tc_activity_log');
    set({ activityLogs: [] });
  },
});
