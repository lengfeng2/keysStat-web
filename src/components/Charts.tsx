'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';
import { DailyStats, HourlyStats } from '@/types';
import { formatDate } from '@/utils';

interface ChartProps {
  dailyData: DailyStats[];
  hourlyData: HourlyStats[];
}

export const KeyboardChart = ({ dailyData, hourlyData }: ChartProps) => {
  const formattedDailyData = dailyData.map(d => ({
    ...d,
    dateLabel: formatDate(d.date),
  }));

  const formattedHourlyData = hourlyData.map(h => ({
    ...h,
    hourLabel: `${h.hour}:00`,
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">键盘敲击统计</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">每日趋势</h4>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={formattedDailyData}>
              <defs>
                <linearGradient id="colorKeyboard" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="dateLabel" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="keyboardStrokes" 
                stroke="#3b82f6" 
                fillOpacity={1} 
                fill="url(#colorKeyboard)" 
                name="键盘敲击次数"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">今日实时</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={formattedHourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="hourLabel" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }} 
              />
              <Bar dataKey="keyboardStrokes" fill="#3b82f6" name="键盘敲击次数" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const MouseClickChart = ({ dailyData, hourlyData }: ChartProps) => {
  const formattedDailyData = dailyData.map(d => ({
    ...d,
    dateLabel: formatDate(d.date),
  }));

  const formattedHourlyData = hourlyData.map(h => ({
    ...h,
    hourLabel: `${h.hour}:00`,
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">鼠标点击统计</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">每日趋势</h4>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={formattedDailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="dateLabel" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }} 
              />
              <Line 
                type="monotone" 
                dataKey="mouseClicks" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={{ fill: '#10b981', strokeWidth: 2 }}
                name="鼠标点击次数"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">今日实时</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={formattedHourlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="hourLabel" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }} 
              />
              <Bar dataKey="mouseClicks" fill="#10b981" name="鼠标点击次数" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const DistanceChart = ({ dailyData, hourlyData }: ChartProps) => {
  const formattedDailyData = dailyData.map(d => ({
    ...d,
    dateLabel: formatDate(d.date),
  }));

  const formattedHourlyData = hourlyData.map(h => ({
    ...h,
    hourLabel: `${h.hour}:00`,
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">移动与滚动距离统计</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">鼠标移动距离 (米)</h4>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={formattedDailyData}>
              <defs>
                <linearGradient id="colorMove" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="dateLabel" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }} 
              />
              <Area 
                type="monotone" 
                dataKey="mouseDistance" 
                stroke="#f59e0b" 
                fillOpacity={1} 
                fill="url(#colorMove)" 
                name="移动距离(米)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">滚动距离 (单位)</h4>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={formattedDailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="dateLabel" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }} 
              />
              <Line 
                type="monotone" 
                dataKey="scrollDistance" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', strokeWidth: 2 }}
                name="滚动距离"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export const CombinedChart = ({ dailyData }: ChartProps) => {
  const formattedData = dailyData.map(d => ({
    ...d,
    dateLabel: formatDate(d.date),
  }));

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">综合统计对比</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={formattedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="dateLabel" stroke="#6b7280" fontSize={12} />
          <YAxis yAxisId="left" stroke="#6b7280" fontSize={12} />
          <YAxis yAxisId="right" orientation="right" stroke="#6b7280" fontSize={12} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              border: '1px solid #e5e7eb',
              borderRadius: '8px'
            }} 
          />
          <Legend />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="keyboardStrokes" 
            stroke="#3b82f6" 
            strokeWidth={2}
            name="键盘敲击"
          />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="mouseClicks" 
            stroke="#10b981" 
            strokeWidth={2}
            name="鼠标点击"
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="mouseDistance" 
            stroke="#f59e0b" 
            strokeWidth={2}
            name="移动距离(米)"
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="scrollDistance" 
            stroke="#8b5cf6" 
            strokeWidth={2}
            name="滚动距离"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
