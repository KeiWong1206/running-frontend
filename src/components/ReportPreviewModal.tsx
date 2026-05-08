import * as echarts from 'echarts';
import { useEffect, useRef } from 'react';

export interface RecordItem {
  id: string;
  date: string;
  videoName: string;
  scene: string;
  score: number;
  status: 'completed' | 'processing' | 'failed';
}

interface Props {
  record: RecordItem | null;
  visible: boolean;
  onClose: () => void;
}

const RADAR_VALUES = [88, 76, 91, 85, 73, 82];

export default function ReportPreviewModal({ record, visible, onClose }: Props) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!visible || !record || !chartRef.current) return;

    const timer = setTimeout(() => {
      if (!chartRef.current) return;
      if (chartInstance.current) {
        chartInstance.current.dispose();
      }
      chartInstance.current = echarts.init(chartRef.current);
      chartInstance.current.setOption({
        color: ['#8b7355'],
        tooltip: {},
        radar: {
          indicator: [
            { name: '步频稳定性', max: 100 },
            { name: '着地缓冲', max: 100 },
            { name: '腾空时间', max: 100 },
            { name: '躯干姿态', max: 100 },
            { name: '膝盖负荷', max: 100 },
            { name: '摆臂协调', max: 100 },
          ],
          radius: '65%',
          splitArea: {
            areaStyle: {
              color: ['#fdfcf6', '#fdfcf6', '#fdfcf6', '#fdfcf6'],
              shadowColor: 'rgba(0,0,0,0.1)',
              shadowBlur: 10,
            },
          },
          axisLine: { lineStyle: { color: 'rgba(0,0,0,0.1)' } },
          splitLine: { lineStyle: { color: 'rgba(0,0,0,0.1)' } },
        },
        series: [
          {
            name: '体态维度得分',
            type: 'radar',
            data: [
              {
                value: RADAR_VALUES,
                name: '本次分析',
                areaStyle: {
                  color: new echarts.graphic.RadialGradient(0.1, 0.6, 1, [
                    { color: 'rgba(244,228,193,0.1)', offset: 0 },
                    { color: 'rgba(244,228,193,0.9)', offset: 1 },
                  ]),
                },
              },
            ],
          },
        ],
      });
    }, 100);

    return () => {
      clearTimeout(timer);
      if (chartInstance.current) {
        chartInstance.current.dispose();
        chartInstance.current = null;
      }
    };
  }, [visible, record]);

  if (!visible || !record) return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto">
      <div
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-4xl rounded-2xl bg-white p-8 text-left shadow-xl">
          {/* Header */}
          <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">评估报告预览</h3>
              <p className="text-sm text-gray-500 mt-1">
                分析编号: <span className="font-medium">{record.id}</span>
                <span className="mx-2">|</span>
                检测时间: <span className="font-medium">{record.date}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              <i className="fa-solid fa-times text-xl" />
            </button>
          </div>

          {/* Body */}
          <div className="grid grid-cols-12 gap-8">
            {/* Left Column */}
            <div className="col-span-5 space-y-6">
              <div className="relative rounded-lg overflow-hidden border border-gray-200 aspect-video group">
                <img
                  src="https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=400&fm=jpg&q=80"
                  alt="生物力学分析"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src =
                      'https://picsum.photos/seed/running/400/225';
                  }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                <div className="absolute bottom-2 left-2">
                  <span className="bg-black/60 backdrop-blur text-white text-xs px-2 py-1 rounded">
                    关键帧: 00:12:45
                  </span>
                </div>
              </div>

              <div className="bg-[#f4e4c1]/10 rounded-lg p-6 text-center border border-[#f4e4c1]/20">
                <p className="text-sm text-[#8b7355] font-semibold uppercase tracking-wider mb-1">
                  综合体态评分
                </p>
                <div className="text-5xl font-bold text-[#8b7355] mb-2">{record.score}</div>
                <div className="inline-flex items-center px-3 py-1 rounded-full bg-white text-xs font-bold text-[#8b7355] shadow-sm">
                  <i className="fa-solid fa-trophy mr-1.5" />
                  表现优秀
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="col-span-7">
              <h4 className="font-bold text-gray-800 mb-4 border-l-4 border-[#f4e4c1] pl-3">
                多维体态分析
              </h4>
              <div
                ref={chartRef}
                className="w-full h-[300px] border border-gray-50 rounded-lg bg-gray-50/50 mb-6"
              />
              <div>
                <h4 className="font-bold text-gray-800 mb-2 border-l-4 border-blue-400 pl-3">
                  AI 评估结论
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded text-justify">
                  基于本次跑步视频分析，您的步频稳定性保持良好（175 spm），躯干倾角在理想范围内（5-8°）。
                  但在着地缓冲阶段，检测到轻微的足外翻趋势，建议加强踝关节力量训练。膝关节最大屈曲角度正常，
                  触地时间（GCT）为210ms，属于优秀水平。
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
            >
              关闭
            </button>
            <button
              type="button"
              className="px-5 py-2 rounded bg-[#f4e4c1] text-[#8b7355] hover:bg-[#d4c095] font-bold shadow-sm flex items-center transition-colors"
            >
              <i className="fa-solid fa-download mr-2" />
              下载完整报告 (PDF)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
