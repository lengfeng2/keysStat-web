'use client';

import { useState, useEffect } from 'react';
import { 
  StatCard, 
  KeyboardChart, 
  MouseClickChart, 
  DistanceChart, 
  CombinedChart, 
  ExcelImportExport,
  Icons 
} from '@/components';
import { DailyStats, HourlyStats } from '@/types';
import { generateMockDailyData, generateMockHourlyData } from '@/utils';

export default function Home() {
  const [dailyData, setDailyData] = useState<DailyStats[]>([]);
  const [hourlyData, setHourlyData] = useState<HourlyStats[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    const initialDaily = generateMockDailyData(7);
    const initialHourly = generateMockHourlyData();
    setDailyData(initialDaily);
    setHourlyData(initialHourly);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setHourlyData(prev => {
        if (prev.length === 0) return prev;
        const lastHour = prev[prev.length - 1];
        return prev.map((h, i) => 
          i === prev.length - 1 
            ? {
                ...h,
                keyboardStrokes: h.keyboardStrokes + Math.floor(Math.random() * 10),
                mouseClicks: h.mouseClicks + Math.floor(Math.random() * 5),
                mouseDistance: h.mouseDistance + Math.floor(Math.random() * 2),
                scrollDistance: h.scrollDistance + Math.floor(Math.random() * 50),
              }
            : h
        );
      });
      setLastUpdated(new Date());
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const todayData = dailyData[dailyData.length - 1];
  const yesterdayData = dailyData[dailyData.length - 2];

  const calculateChange = (today: number, yesterday: number) => {
    if (yesterday === 0) return 0;
    return ((today - yesterday) / yesterday) * 100;
  };

  const handleImportData = (data: DailyStats[]) => {
    setDailyData(prev => {
      const merged = [...prev, ...data].sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      const unique = merged.filter((item, index, self) =>
        index === self.findIndex((t) => t.date === item.date)
      );
      return unique;
    });
  };

  if (!todayData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <Icons.Activity className="w-8 h-8 text-primary-500" />
                键盘鼠标统计面板
              </h1>
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                实时监控键盘敲击、鼠标点击、移动距离和滚动距离统计数据
              </p>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              最后更新: {lastUpdated.toLocaleTimeString('zh-CN')}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="键盘敲击次数"
            value={todayData.keyboardStrokes}
            icon={<Icons.Keyboard className="w-6 h-6 text-primary-500" />}
            color="bg-primary-100 dark:bg-primary-900/30"
            change={yesterdayData ? calculateChange(todayData.keyboardStrokes, yesterdayData.keyboardStrokes) : undefined}
          />
          <StatCard
            title="鼠标点击次数"
            value={todayData.mouseClicks}
            icon={<Icons.Mouse className="w-6 h-6 text-green-500" />}
            color="bg-green-100 dark:bg-green-900/30"
            change={yesterdayData ? calculateChange(todayData.mouseClicks, yesterdayData.mouseClicks) : undefined}
          />
          <StatCard
            title="鼠标移动距离"
            value={todayData.mouseDistance}
            unit="distance"
            icon={<Icons.Move className="w-6 h-6 text-amber-500" />}
            color="bg-amber-100 dark:bg-amber-900/30"
            change={yesterdayData ? calculateChange(todayData.mouseDistance, yesterdayData.mouseDistance) : undefined}
          />
          <StatCard
            title="滚动距离"
            value={todayData.scrollDistance}
            icon={<Icons.ScrollText className="w-6 h-6 text-purple-500" />}
            color="bg-purple-100 dark:bg-purple-900/30"
            change={yesterdayData ? calculateChange(todayData.scrollDistance, yesterdayData.scrollDistance) : undefined}
          />
        </div>

        <div className="space-y-8">
          <KeyboardChart dailyData={dailyData} hourlyData={hourlyData} />
          <MouseClickChart dailyData={dailyData} hourlyData={hourlyData} />
          <DistanceChart dailyData={dailyData} hourlyData={hourlyData} />
          <CombinedChart dailyData={dailyData} hourlyData={hourlyData} />
          <ExcelImportExport data={dailyData} onImport={handleImportData} />
        </div>

        <footer className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>键盘鼠标统计面板 © {new Date().getFullYear()}</p>
        </footer>
      </div>
    </div>
  );
}
