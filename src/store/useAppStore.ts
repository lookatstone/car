import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import type { FormInputs, CalculationResults, Scenario } from '../types';
import { DEFAULTS } from '../utils/constants';

interface AppState {
  inputs: FormInputs;
  setInputs: (inputs: FormInputs) => void;
  updateInputs: (partial: Partial<FormInputs>) => void;
  results: CalculationResults | null;
  setResults: (r: CalculationResults | null) => void;
  currentStep: number;
  setStep: (step: number) => void;
  scenarios: Scenario[];
  saveScenario: (name: string, inputs: FormInputs, results: CalculationResults) => void;
  deleteScenario: (id: string) => void;
  loadScenario: (id: string) => void;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      inputs: DEFAULTS,
      setInputs: (inputs: FormInputs) => set({ inputs }),
      updateInputs: (partial: Partial<FormInputs>) =>
        set((s) => ({ inputs: { ...s.inputs, ...partial } })),

      results: null,
      setResults: (results: CalculationResults | null) => set({ results }),

      currentStep: 0,
      setStep: (step: number) => set({ currentStep: step }),

      scenarios: [],
      saveScenario: (name: string, inputs: FormInputs, results: CalculationResults) =>
        set((s) => ({
          scenarios: [
            ...s.scenarios,
            { id: nanoid(), name, createdAt: new Date().toISOString(), inputs, results },
          ],
        })),
      deleteScenario: (id: string) =>
        set((s) => ({
          scenarios: s.scenarios.filter((sc) => sc.id !== id),
          compareIds: s.compareIds.filter((cid) => cid !== id),
        })),
      loadScenario: (id: string) => {
        const sc = get().scenarios.find((s) => s.id === id);
        if (sc) set({ inputs: sc.inputs, results: sc.results, currentStep: 3 });
      },
      compareIds: [],
      toggleCompare: (id: string) =>
        set((s) => ({
          compareIds: s.compareIds.includes(id)
            ? s.compareIds.filter((cid) => cid !== id)
            : [...s.compareIds.slice(-3), id],
        })),
      clearCompare: () => set({ compareIds: [] }),
    }),
    {
      name: 'ev-compare-store',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        inputs: state.inputs,
        scenarios: state.scenarios,
      }),
    }
  )
);
