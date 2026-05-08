import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { RiskItem } from '../types/analysis';

interface RiskDetailModalProps {
  open: boolean;
  risk: RiskItem | null;
  onClose: () => void;
  onDownloadReport?: () => void;
  onRequestExpert?: () => void;
}

const LEVEL_LABEL: Record<string, string> = {
  high: '高风险',
  medium: '中风险',
  low: '低风险',
};

const LEVEL_BADGE_CLASS: Record<string, string> = {
  high: 'bg-red-500/80',
  medium: 'bg-yellow-500/80',
  low: 'bg-blue-500/80',
};

export default function RiskDetailModal({
  open,
  risk,
  onClose,
  onDownloadReport,
  onRequestExpert,
}: RiskDetailModalProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!open || !chartRef.current) return;

    const timer = setTimeout(() => {
      if (!chartRef.current) return;

      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
      const chart = echarts.init(chartRef.current);
      chartInstance.current = chart;

      // 关节角度曲线（正弦波 + 随机噪点）
      const data: [number, number][] = [];
      for (let i = 0; i <= 100; i++) {
        data.push([i, Math.sin(i / 10) * 15 + 20 + (Math.random() * 4 - 2)]);
      }

      chart.setOption({
        grid: { top: 10, right: 10, bottom: 20, left: 30 },
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'value', show: false },
        yAxis: {
          type: 'value',
          splitLine: { lineStyle: { type: 'dashed' } },
          min: 0,
          max: 40,
        },
        series: [
          {
            data,
            type: 'line',
            smooth: true,
            showSymbol: false,
            lineStyle: { color: '#ef4444', width: 2 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(239,68,68,0.2)' },
                { offset: 1, color: 'rgba(239,68,68,0)' },
              ]),
            },
            markLine: {
              data: [{ yAxis: 30, name: '阈值' }],
              lineStyle: { color: '#333', type: 'dashed' },
              symbol: 'none',
              label: { formatter: '阈值' },
            },
          },
        ],
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [open, risk]);

  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
    };
  }, []);

  if (!open || !risk) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center">
      <div
        className="bg-white w-[900px] h-[600px] rounded-2xl shadow-2xl flex overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left panel: dark image + risk info */}
        <div className="w-1/3 relative bg-slate-900 flex-shrink-0">
          <img
            alt="Biomechanics"
            className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
            src="https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=400&fm=jpg&q=80"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src =
                'https://picsum.photos/seed/run/400/600/?blur=2';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/90" />
          <div className="absolute bottom-0 left-0 p-6 text-white">
            <div className="text-[#f4e4c1] font-bold text-sm mb-1 uppercase tracking-wider">
              Biomechanics Focus
            </div>
            <h2 className="text-2xl font-bold mb-2">{risk.area}</h2>
            <div className="flex items-center gap-2 mb-4">
              <span
                className={`px-2 py-1 rounded text-xs font-bold ${LEVEL_BADGE_CLASS[risk.level] ?? 'bg-gray-500/80'}`}
              >
                {LEVEL_LABEL[risk.level] ?? risk.level}
              </span>
            </div>
            <p className="text-sm text-slate-300 line-clamp-4">{risk.description}</p>
          </div>
        </div>

        {/* Right panel: chart + recommendations + buttons */}
        <div className="w-2/3 flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center flex-shrink-0">
            <h3 className="font-bold text-slate-800">详细分析报告</h3>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              <i className="fa-solid fa-xmark text-xl" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {/* Chart */}
            <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 uppercase mb-4">
                关节角度变化曲线 (周期)
              </h4>
              <div ref={chartRef} style={{ width: '100%', height: '200px' }} />
            </div>

            {/* Recommendations */}
            <div className="mb-6">
              <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                <i className="fa-solid fa-clipboard-check text-[#f4e4c1] text-lg" />
                改善建议
              </h4>
              <ul className="space-y-3">
                {risk.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                    <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                      {idx + 1}
                    </div>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={onDownloadReport}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold transition-colors text-center"
              >
                下载完整报告
              </button>
              <button
                type="button"
                onClick={onRequestExpert}
                className="py-3 px-4 border border-[#f4e4c1] text-slate-800 hover:bg-[#f4e4c1] rounded-lg text-sm font-bold transition-colors text-center"
              >
                预约专家解读
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
