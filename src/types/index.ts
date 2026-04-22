export interface DailyStats {
  date: string;
  keyboardStrokes: number;
  mouseClicks: number;
  mouseDistance: number;
  scrollDistance: number;
}

export interface HourlyStats {
  hour: number;
  keyboardStrokes: number;
  mouseClicks: number;
  mouseDistance: number;
  scrollDistance: number;
}

export interface StatisticsData {
  daily: DailyStats[];
  hourly: HourlyStats[];
}
