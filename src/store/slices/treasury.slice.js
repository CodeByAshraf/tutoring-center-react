// src/store/slices/treasury.slice.js
// المرحلة 6: يستخدم Transaction Engine بدلاً من mutations مباشرة
import { INITIAL_TREASURY_TXN, INITIAL_TREASURY_META } from '../../data/initialData';
import {
  buildTxn, reverseTransaction, approveTransaction, rejectTransaction,
  migrateAllTxns, findLinkedTxn, TXN_STATUS,
} from '../../services/transactionEngine';

export const createTreasurySlice = (set, get) => ({
  // migrate on init: تضمن أن كل الـ txns القديمة تحتوي على status + history
  treasuryTxn:  migrateAllTxns(INITIAL_TREASURY_TXN),
  treasuryMeta: INITIAL_TREASURY_META,

  // ── setters للتوافق مع الكود القديم ────────────────────────
  setTreasuryTxn:  (v) => set((s) => ({
    treasuryTxn: typeof v === 'function'
      ? migrateAllTxns(v(s.treasuryTxn))
      : migrateAllTxns(v),
  })),
  setTreasuryMeta: (v) => set((s) => ({
    treasuryMeta: typeof v === 'function' ? v(s.treasuryMeta) : v,
  })),

  // ── CREATE ──────────────────────────────────────────────────
  // يستخدم buildTxn من engine — يضيف status + history تلقائياً
  addTreasuryTxn: (txnData, currentUserId) => {
    const newTxn = buildTxn(txnData, currentUserId);
    set((s) => ({ treasuryTxn: [...s.treasuryTxn, newTxn] }));
    return newTxn;
  },

  // ── UPDATE ──────────────────────────────────────────────────
  updateTreasuryTxn: (id, updates) =>
    set((s) => ({
      treasuryTxn: s.treasuryTxn.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      ),
    })),

  // ── REVERSE (بدلاً من DELETE) ────────────────────────────────
  // لا يُحذف شيء — يُعكس فقط
  reverseTreasuryTxn: (txnId, reason, currentUserId) => {
    const txns = get().treasuryTxn;
    const original = txns.find((t) => t.id === txnId);
    if (!original) throw { type: 'NOT_FOUND', message: 'العملية غير موجودة' };

    const { reversalTxn, updatedOriginal } = reverseTransaction(original, reason, currentUserId);

    set((s) => ({
      treasuryTxn: [
        ...s.treasuryTxn.map((t) => t.id === txnId ? updatedOriginal : t),
        reversalTxn,
      ],
    }));

    return { reversalTxn, updatedOriginal };
  },

  // ── SOFT DELETE (للتوافق مع الكود القديم) ───────────────────
  // يُحوّل الحذف القديم لـ reversal تلقائياً
  removeTreasuryTxn: (id) => {
    const txns = get().treasuryTxn;
    const txn  = txns.find((t) => t.id === id);
    if (!txn) return;

    // إذا كانت pending أو rejected — احذفها فعلاً (لم تُنفَّذ بعد)
    if (txn.status === TXN_STATUS.PENDING || txn.status === TXN_STATUS.REJECTED) {
      set((s) => ({ treasuryTxn: s.treasuryTxn.filter((t) => t.id !== id) }));
      return;
    }

    // إذا كانت active — اعكسها (لا تحذفها)
    try {
      const { reversalTxn, updatedOriginal } = reverseTransaction(
        txn, 'حذف يدوي', 'system'
      );
      set((s) => ({
        treasuryTxn: [
          ...s.treasuryTxn.map((t) => t.id === id ? updatedOriginal : t),
          reversalTxn,
        ],
      }));
    } catch {
      // fallback: إذا فشل الـ reversal (مثلاً مُعكوسة بالفعل) — احذف
      set((s) => ({ treasuryTxn: s.treasuryTxn.filter((t) => t.id !== id) }));
    }
  },

  // ── APPROVE ─────────────────────────────────────────────────
  approveTreasuryTxn: (txnId, currentUserId) => {
    set((s) => ({
      treasuryTxn: s.treasuryTxn.map((t) =>
        t.id === txnId ? approveTransaction(t, currentUserId) : t
      ),
    }));
  },

  // ── REJECT ──────────────────────────────────────────────────
  rejectTreasuryTxn: (txnId, reason, currentUserId) => {
    set((s) => ({
      treasuryTxn: s.treasuryTxn.map((t) =>
        t.id === txnId ? rejectTransaction(t, reason, currentUserId) : t
      ),
    }));
  },

  // ── CASCADE: إضافة txn مرتبطة بـ payment/material ────────────
  addLinkedTxn: (txnData, currentUserId) => {
    const newTxn = buildTxn({ ...txnData, skipApproval: true }, currentUserId);
    // لا تُضيف إذا كانت موجودة بالفعل
    const exists = get().treasuryTxn.some(
      (t) => t.refType === txnData.refType && t.refId === txnData.refId &&
             t.status !== TXN_STATUS.REVERSED
    );
    if (!exists) {
      set((s) => ({ treasuryTxn: [...s.treasuryTxn, newTxn] }));
    }
    return newTxn;
  },

  // ── CASCADE: عكس txn مرتبطة عند حذف payment ─────────────────
  reverseLinkedTxn: (refType, refId, reason, currentUserId) => {
    const txns   = get().treasuryTxn;
    const linked = findLinkedTxn(txns, refType, refId);
    if (!linked) return null; // لا توجد txn مرتبطة — لا مشكلة

    const { reversalTxn, updatedOriginal } = reverseTransaction(
      linked, reason, currentUserId
    );
    set((s) => ({
      treasuryTxn: [
        ...s.treasuryTxn.map((t) => t.id === linked.id ? updatedOriginal : t),
        reversalTxn,
      ],
    }));
    return reversalTxn;
  },

  updateTreasuryMeta: (updates) =>
    set((s) => ({ treasuryMeta: { ...s.treasuryMeta, ...updates } })),
});
