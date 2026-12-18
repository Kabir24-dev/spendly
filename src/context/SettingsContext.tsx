import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { currencyInfo, formatMoney, type CurrencyCode } from '../utils/format';

const STORAGE_KEY = 'spendly-settings';
const SETTINGS_VERSION = 1;
export const DEFAULT_BUDGET = 20000;

type Saved = { version: number; name: string; currency: CurrencyCode; budget: number };

type Settings = {
  ready: boolean; // true once the saved settings are loaded
  name: string;
  currency: CurrencyCode;
  budget: number;
  symbol: string;
  setName: (name: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
  setBudget: (budget: number) => void;
  resetSettings: () => void;
  money: (amount: number) => string;
};

const SettingsContext = createContext<Settings | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [budget, setBudget] = useState(DEFAULT_BUDGET);

  // LOAD: once, when the app starts
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const saved = JSON.parse(raw) as Partial<Saved>;

          // Use each saved value only if it looks right
          if (saved.version === SETTINGS_VERSION) {
            if (typeof saved.name === 'string') setName(saved.name);
            if (saved.currency && saved.currency in currencyInfo) setCurrency(saved.currency);
            if (typeof saved.budget === 'number' && saved.budget > 0) setBudget(saved.budget);
          }
        }
      } catch (error) {
        console.warn('Could not load settings', error);
      } finally {
        if (active) setReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // SAVE: whenever a setting changes, but only AFTER loading.
  // Saving the defaults before loading would overwrite the real saved data.
  useEffect(() => {
    if (!ready) return;

    const data: Saved = { version: SETTINGS_VERSION, name, currency, budget };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch((error) =>
      console.warn('Could not save settings', error)
    );
  }, [ready, name, currency, budget]);

  const resetSettings = useCallback(() => {
    setName('');
    setCurrency('INR');
    setBudget(DEFAULT_BUDGET);
  }, []);

  const money = useCallback((amount: number) => formatMoney(amount, currency), [currency]);

  const value = useMemo(
    () => ({
      ready,
      name,
      currency,
      budget,
      symbol: currencyInfo[currency].symbol,
      setName,
      setCurrency,
      setBudget,
      resetSettings,
      money,
    }),
    [ready, name, currency, budget, resetSettings, money]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used inside <SettingsProvider>');
  }
  return context;
}