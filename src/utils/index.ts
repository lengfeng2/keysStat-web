import { DailyStats, HourlyStats, StatisticsData } from "@/types";

export const generateMockDailyData = (days: number = 7): DailyStats[] => {
  const data: DailyStats[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    data.push({
      date: date.toISOString().split('T')[0],
      keyboardStrokes: Math.floor(Math.random() * 5000) + 1000,
      mouseClicks: Math.floor(Math.random() * 3000) + 500,
      mouseDistance: Math.floor(Math.random() * 500) + 100,
      scrollDistance: Math.floor(Math.random() * 10000) + 2000,
    });
  }

  return data;
};

export const generateMockHourlyData = (): HourlyStats[] => {
  const data: HourlyStats[] = [];
  const now = new Date();
  const currentHour = now.getHours();

  for (let i = 0; i <= currentHour; i++) {
    data.push({
      hour: i,
      keyboardStrokes: Math.floor(Math.random() * 500) + 50,
      mouseClicks: Math.floor(Math.random() * 300) + 30,
      mouseDistance: Math.floor(Math.random() * 50) + 10,
      scrollDistance: Math.floor(Math.random() * 1000) + 200,
    });
  }

  return data;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  });
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

export const formatDistance = (meters: number): string => {
  if (meters >= 1000) {
    return (meters / 1000).toFixed(2) + ' km';
  }
  return meters.toFixed(1) + ' m';
};
