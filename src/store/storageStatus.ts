import { create } from 'zustand';

type StorageStatus = {
  problem: string | null; // the message to show, if any
  loadFailed: boolean; // true if the saved data could not be read at all
  setProblem: (message: string) => void;
  markLoadFailed: (message: string) => void;
  dismiss: () => void;
};

// A small store that is NOT saved to the phone
export const useStorageStatus = create<StorageStatus>()((set) => ({
  problem: null,
  loadFailed: false,
  setProblem: (message) => set({ problem: message }),
  markLoadFailed: (message) => set({ problem: message, loadFailed: true }),
  dismiss: () => set({ problem: null }),
}));