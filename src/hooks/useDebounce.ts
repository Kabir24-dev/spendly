import { useEffect, useState } from 'react';

// Returns `value`, but only after it has stopped changing for `delay` ms
export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    // Start a timer that will copy the latest value
    const id = setTimeout(() => setDebounced(value), delay);

    // If the value changes again first, cancel the timer
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}