import { useEffect, useState } from 'react';
import { useExpenseStore } from '../store/expenseStore';
import { useStorageStatus } from '../store/storageStatus';

export function useExpensesHydrated() {
  const [hydrated, setHydrated] = useState(() => useExpenseStore.persist.hasHydrated());

  // If loading failed, there is nothing more to wait for
  const loadFailed = useStorageStatus((state) => state.loadFailed);

  useEffect(() => {
    if (useExpenseStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }

    const unsubscribe = useExpenseStore.persist.onFinishHydration(() => setHydrated(true));

    // Last resort: never keep the splash screen forever
    const timer = setTimeout(() => setHydrated(true), 3000);

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  return hydrated || loadFailed;
}