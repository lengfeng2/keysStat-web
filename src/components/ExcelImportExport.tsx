'use client';

import { useState, useRef } from 'react';
import { Download, Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { DailyStats } from '@/types';

interface ExcelImportExportProps {
  data: DailyStats[];
  onImport: (data: DailyStats[]) => void;
}

export const ExcelImportExport = ({ data, onImport }: ExcelImportExportProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const handleExport = () => {
    const exportData = data.map(d => ({
      '日期': d.date,
      '键盘敲击次数': d.keyboardStrokes,
      '鼠标点击次数': d.mouseClicks,
      '鼠标移动距离(米)': d.mouseDistance,
      '滚动距离': d.scrollDistance,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '统计数据');

    const today = new Date().toISOString().split('T')[0];
    XLSX.writeFile(workbook, `键盘鼠标统计数据_${today}.xlsx`);

    setImportStatus({ type: 'success', message: '数据导出成功！' });
    setTimeout(() => setImportStatus({ type: null, message: '' }), 3000);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

        if (jsonData.length === 0) {
          setImportStatus({ type: 'error', message: 'Excel文件为空' });
          return;
        }

        const parsedData: DailyStats[] = jsonData.map((row, index) => {
          const date = row['日期'] || row['date'] || row[0];
          const keyboardStrokes = row['键盘敲击次数'] || row['keyboardStrokes'] || row[1] || 0;
          const mouseClicks = row['鼠标点击次数'] || row['mouseClicks'] || row[2] || 0;
          const mouseDistance = row['鼠标移动距离(米)'] || row['mouseDistance'] || row[3] || 0;
          const scrollDistance = row['滚动距离'] || row['scrollDistance'] || row[4] || 0;

          let parsedDate: string;
          if (typeof date === 'number') {
            const excelDate = new Date((date - 25569) * 86400 * 1000);
            parsedDate = excelDate.toISOString().split('T')[0];
          } else if (date instanceof Date) {
            parsedDate = date.toISOString().split('T')[0];
          } else {
            parsedDate = String(date);
          }

          return {
            date: parsedDate,
            keyboardStrokes: Number(keyboardStrokes),
            mouseClicks: Number(mouseClicks),
            mouseDistance: Number(mouseDistance),
            scrollDistance: Number(scrollDistance),
          };
        });

        onImport(parsedData);
        setImportStatus({ type: 'success', message: `成功导入 ${parsedData.length} 条数据！` });
        setTimeout(() => setImportStatus({ type: null, message: '' }), 3000);
      } catch (error) {
        setImportStatus({ type: 'error', message: '导入失败，请检查Excel格式是否正确' });
        console.error('Import error:', error);
      }
    };

    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5" />
          数据导入导出
        </h3>
      </div>

      <div className="flex flex-wrap gap-4">
        <button
          onClick={handleImportClick}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          <Upload className="w-4 h-4" />
          导入Excel
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Download className="w-4 h-4" />
          导出Excel
        </button>
      </div>

      <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
        支持的格式：.xlsx, .xls, .csv。Excel列标题：日期、键盘敲击次数、鼠标点击次数、鼠标移动距离(米)、滚动距离
      </p>

      {importStatus.type && (
        <div className={`mt-3 flex items-center gap-2 text-sm ${
          importStatus.type === 'success' 
            ? 'text-green-600 dark:text-green-400' 
            : 'text-red-600 dark:text-red-400'
        }`}>
          {importStatus.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          {importStatus.message}
        </div>
      )}
    </div>
  );
};
