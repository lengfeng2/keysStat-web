import type { DailyStats, HourlyStats } from '@/types';

const STORAGE_KEY = 'keysStat-web-data';
const HOURLY_STORAGE_KEY = 'keysStat-web-hourly';

interface StoredData {
  dailyData: DailyStats[];
  hourlyData: HourlyStats[];
  lastSavedDate: string;
  lastSavedHour: number;
  savedAt: number;
}

export const saveData = (dailyData: DailyStats[], hourlyData: HourlyStats[]): void => {
  if (typeof window === 'undefined') return;

  const data: StoredData = {
    dailyData,
    hourlyData,
    lastSavedDate: new Date().toISOString().split('T')[0],
    lastSavedHour: new Date().getHours(),
    savedAt: Date.now(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save data to localStorage:', error);
  }
};

export const loadData = (): StoredData | null => {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;

    const data: StoredData = JSON.parse(stored);
    return data;
  } catch (error) {
    console.error('Failed to load data from localStorage:', error);
    return null;
  }
};

export const clearData = (): void => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear data from localStorage:', error);
  }
};

export const shouldResetHourlyData = (lastSavedHour: number): boolean => {
  const currentHour = new Date().getHours();
  return currentHour !== lastSavedHour;
};

export const shouldResetDailyData = (lastSavedDate: string): boolean => {
  const today = new Date().toISOString().split('T')[0];
  return lastSavedDate !== today;
};
