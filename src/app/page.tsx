'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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
import { generateMockDailyData } from '@/utils';
import { saveData, loadData, clearData, shouldResetHourlyData, shouldResetDailyData } from '@/utils/storage';

interface RealtimeStats {
  keyboardStrokes: number;
  mouseClicks: number;
  mouseDistance: number;
  scrollDistance: number;
}

const PIXELS_PER_METER_ESTIMATE = 3779.527559055;

export default function Home() {
  const [dailyData, setDailyData] = useState<DailyStats[]>([]);
  const [hourlyData, setHourlyData] = useState<HourlyStats[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const realtimeStatsRef = useRef<RealtimeStats>({
    keyboardStrokes: 0,
    mouseClicks: 0,
    mouseDistance: 0,
    scrollDistance: 0,
  });

  const lastMousePosRef = useRef<{ x: number; y: number } | null>(null);
  const today = new Date().toISOString().split('T')[0];
  const currentHour = new Date().getHours();

  const initializeHourlyData = useCallback(() => {
    const data: HourlyStats[] = [];
    for (let i = 0; i <= currentHour; i++) {
      data.push({
        hour: i,
        keyboardStrokes: 0,
        mouseClicks: 0,
        mouseDistance: 0,
        scrollDistance: 0,
      });
    }
    return data;
  }, [currentHour]);

  useEffect(() => {
    const storedData = loadData();
    
    if (storedData) {
      let { dailyData: loadedDaily, hourlyData: loadedHourly, lastSavedDate, lastSavedHour } = storedData;
      
      if (shouldResetDailyData(lastSavedDate)) {
        const todayStats: DailyStats = {
          date: today,
          keyboardStrokes: 0,
          mouseClicks: 0,
          mouseDistance: 0,
          scrollDistance: 0,
        };
        
        const todayIndex = loadedDaily.findIndex(d => d.date === today);
        if (todayIndex !== -1) {
          loadedDaily[todayIndex] = todayStats;
        } else {
          loadedDaily.push(todayStats);
        }
        
        loadedDaily = loadedDaily.sort((a, b) => 
          new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        
        loadedHourly = initializeHourlyData();
      } else if (shouldResetHourlyData(lastSavedHour)) {
        loadedHourly = initializeHourlyData();
      }
      
      setDailyData(loadedDaily);
      setHourlyData(loadedHourly);
    } else {
      const initialDaily = generateMockDailyData(7);
      const initialHourly = initializeHourlyData();
      
      const todayIndex = initialDaily.findIndex(d => d.date === today);
      if (todayIndex !== -1) {
        initialDaily[todayIndex] = {
          ...initialDaily[todayIndex],
          keyboardStrokes: 0,
          mouseClicks: 0,
          mouseDistance: 0,
          scrollDistance: 0,
        };
      } else {
        initialDaily.push({
          date: today,
          keyboardStrokes: 0,
          mouseClicks: 0,
          mouseDistance: 0,
          scrollDistance: 0,
        });
      }
      
      setDailyData(initialDaily);
      setHourlyData(initialHourly);
    }
    
    setIsLoaded(true);
    setIsMonitoring(true);
  }, [today, currentHour, initializeHourlyData]);

  useEffect(() => {
    if (isLoaded && dailyData.length > 0 && hourlyData.length > 0) {
      saveData(dailyData, hourlyData);
    }
  }, [dailyData, hourlyData, isLoaded]);

  const updateStats = useCallback(() => {
    const stats = realtimeStatsRef.current;
    
    if (stats.keyboardStrokes === 0 && 
        stats.mouseClicks === 0 && 
        stats.mouseDistance === 0 && 
        stats.scrollDistance === 0) {
      return;
    }
    
    setHourlyData(prev => {
      if (prev.length === 0) return prev;
      const newData = [...prev];
      const lastIndex = newData.length - 1;
      newData[lastIndex] = {
        ...newData[lastIndex],
        keyboardStrokes: newData[lastIndex].keyboardStrokes + stats.keyboardStrokes,
        mouseClicks: newData[lastIndex].mouseClicks + stats.mouseClicks,
        mouseDistance: newData[lastIndex].mouseDistance + stats.mouseDistance,
        scrollDistance: newData[lastIndex].scrollDistance + stats.scrollDistance,
      };
      return newData;
    });

    setDailyData(prev => {
      const todayIndex = prev.findIndex(d => d.date === today);
      if (todayIndex === -1) return prev;
      
      const newData = [...prev];
      newData[todayIndex] = {
        ...newData[todayIndex],
        keyboardStrokes: newData[todayIndex].keyboardStrokes + stats.keyboardStrokes,
        mouseClicks: newData[todayIndex].mouseClicks + stats.mouseClicks,
        mouseDistance: newData[todayIndex].mouseDistance + stats.mouseDistance,
        scrollDistance: newData[todayIndex].scrollDistance + stats.scrollDistance,
      };
      return newData;
    });

    realtimeStatsRef.current = {
      keyboardStrokes: 0,
      mouseClicks: 0,
      mouseDistance: 0,
      scrollDistance: 0,
    };

    setLastUpdated(new Date());
  }, [today]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') {
      return;
    }
    realtimeStatsRef.current.keyboardStrokes++;
  }, []);

  const handleMouseDown = useCallback((e: MouseEvent) => {
    realtimeStatsRef.current.mouseClicks++;
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const lastPos = lastMousePosRef.current;
    if (lastPos) {
      const dx = e.clientX - lastPos.x;
      const dy = e.clientY - lastPos.y;
      const distancePixels = Math.sqrt(dx * dx + dy * dy);
      const distanceMeters = distancePixels / PIXELS_PER_METER_ESTIMATE;
      realtimeStatsRef.current.mouseDistance += distanceMeters;
    }
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    const scrollAmount = Math.abs(e.deltaY) + Math.abs(e.deltaX);
    realtimeStatsRef.current.scrollDistance += scrollAmount;
  }, []);

  useEffect(() => {
    if (!isMonitoring) return;

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('wheel', handleWheel, { passive: true });

    const updateInterval = setInterval(updateStats, 1000);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('wheel', handleWheel);
      clearInterval(updateInterval);
    };
  }, [isMonitoring, handleKeyDown, handleMouseDown, handleMouseMove, handleWheel, updateStats]);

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

  const handleClearData = () => {
    if (window.confirm('确定要清除所有统计数据吗？此操作不可恢复。')) {
      clearData();
      const initialDaily = generateMockDailyData(7);
      const initialHourly = initializeHourlyData();
      
      const todayIndex = initialDaily.findIndex(d => d.date === today);
      if (todayIndex !== -1) {
        initialDaily[todayIndex] = {
          ...initialDaily[todayIndex],
          keyboardStrokes: 0,
          mouseClicks: 0,
          mouseDistance: 0,
          scrollDistance: 0,
        };
      } else {
        initialDaily.push({
          date: today,
          keyboardStrokes: 0,
          mouseClicks: 0,
          mouseDistance: 0,
          scrollDistance: 0,
        });
      }
      
      setDailyData(initialDaily);
      setHourlyData(initialHourly);
    }
  };

  const todayData = dailyData[dailyData.length - 1];
  const yesterdayData = dailyData[dailyData.length - 2];

  const calculateChange = (today: number, yesterday: number) => {
    if (yesterday === 0) return 0;
    return ((today - yesterday) / yesterday) * 100;
  };

  if (!todayData || !isLoaded) {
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
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 dark:text-green-400">正在监控中</span>
                </div>
                <button
                  onClick={handleClearData}
                  className="text-sm text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                >
                  清除数据
                </button>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                最后更新: {lastUpdated.toLocaleTimeString('zh-CN')}
              </div>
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

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-8">
          <div className="flex items-start gap-3">
            <Icons.Activity className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-200">实时监控说明</h4>
              <p className="text-sm text-blue-600 dark:text-blue-300 mt-1">
                现在正在实时监控您的键盘和鼠标操作。试着按下键盘、点击鼠标、移动鼠标或滚动页面，您会看到统计数据实时更新！
                数据已自动保存到本地存储，刷新页面后仍然保留。
              </p>
            </div>
          </div>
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
