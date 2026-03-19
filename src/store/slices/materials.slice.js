// src/store/slices/materials.slice.js
import { INITIAL_MATERIALS, INITIAL_MAT_DIST } from '../../data/initialData';

export const createMaterialsSlice = (set) => ({
  materials: INITIAL_MATERIALS,
  matDist:   INITIAL_MAT_DIST,

  setMaterials: (v) => set((s) => ({ materials: typeof v === 'function' ? v(s.materials) : v })),
  setMatDist:   (v) => set((s) => ({ matDist:   typeof v === 'function' ? v(s.matDist)   : v })),

  addMaterial: (mat) =>
    set((s) => ({ materials: [...s.materials, mat] })),

  updateMaterial: (id, updates) =>
    set((s) => ({ materials: s.materials.map((m) => m.id === id ? { ...m, ...updates } : m) })),

  removeMaterial: (id) =>
    set((s) => ({ materials: s.materials.filter((m) => m.id !== id) })),

  addMatDist: (dist) =>
    set((s) => ({ matDist: [...s.matDist, dist] })),

  updateMatDist: (id, updates) =>
    set((s) => ({ matDist: s.matDist.map((d) => d.id === id ? { ...d, ...updates } : d) })),
});
