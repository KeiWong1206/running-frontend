import * as echarts from 'echarts';
import { useEffect, useRef, useState } from 'react';
import AppNavbar from '../components/AppNavbar';
import { useAuthStore } from '../store/useAuthStore';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface AnomalyItem {
  id: number;
  timestamp: string;
  type: string;
  severity: 'High' | 'Medium' | 'Low';
  desc: string;
  remark: string;
}

interface KeyMoment {
  label: string;
  frame: number;
}

// ---------------------------------------------------------------------------
// Static mock data
// ---------------------------------------------------------------------------
const MOCK_ANOMALIES: AnomalyItem[] = [
  { id: 1, timestamp: '00:17:76', type: '膝关节内扣', severity: 'Low', desc: '触地瞬间膝关节内扣角度轻微超过正常范围，建议关注落地姿势', remark: '' },
  { id: 2, timestamp: '00:53:66', type: '骨盆前倾过大', severity: 'Medium', desc: '骨盆前倾角度过大，腰椎代偿增加，长期可能引发下背部疼痛', remark: '' },
  { id: 3, timestamp: '00:51:75', type: '触地时间过长', severity: 'Low', desc: '单步触地时间明显长于参考值（>280ms），影响跑步经济性', remark: '' },
  { id: 4, timestamp: '00:11:62', type: '足部过度外翻', severity: 'Low', desc: '右脚着地时外翻角度超出阈值范围，足底筋膜存在潜在风险', remark: '' },
  { id: 5, timestamp: '00:31:12', type: '摆臂幅度不对称', severity: 'Medium', desc: '左右摆臂幅度差异超过15%，影响跑步整体效率与对称性', remark: '已识别为习惯性动作模式，建议加强肩部协调训练' },
  { id: 6, timestamp: '00:43:94', type: '躯干前倾角异常', severity: 'Low', desc: '躯干前倾角度在某些步态周期内出现不稳定波动', remark: '' },
];

const KEY_MOMENTS: KeyMoment[] = [
  { label: '右脚触地 (R-HS)', frame: 45 },
  { label: '左脚离地 (L-TO)', frame: 27 },
  { label: '腾空最高点 (MS)', frame: 53 },
  { label: '左脚触地 (L-HS)', frame: 10 },
];

const BIOMECHANICS_IMG =
  'https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=800&q=80';

// ---------------------------------------------------------------------------
// Chart data factory (deterministic – no Math.random)
// ---------------------------------------------------------------------------
function buildChartY(joint: string): number[] {
  return Array.from({ length: 100 }, (_, i) => {
    switch (joint) {
      case 'left_knee':
        return +(135 + Math.sin(i / 5 + Math.PI) * 28 + Math.sin(i * 0.6) * 4).toFixed(1);
      case 'hip':
        return +(120 + Math.sin(i / 4) * 20 + Math.sin(i * 0.5) * 3).toFixed(1);
      default: // right_knee
        return +(140 + Math.sin(i / 5) * 30 + Math.sin(i * 0.7) * 5).toFixed(1);
    }
  });
}

const CHART_X = Array.from({ length: 100 }, (_, i) => i * 1);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function formatTime(frames: number): string {
  const totalSec = Math.floor(frames / 60);
  const ms = Math.floor(((frames % 60) / 60) * 100);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
}

function severityBadge(s: AnomalyItem['severity']) {
  if (s === 'High') return 'bg-red-100 text-red-700';
  if (s === 'Medium') return 'bg-yellow-100 text-yellow-700';
  return 'bg-blue-100 text-blue-700';
}

function severityLabel(s: AnomalyItem['severity']) {
  if (s === 'High') return '严重';
  if (s === 'Medium') return '警告';
  return '提示';
}

const TOTAL_FRAMES = 1200;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function BiomechanicsPage() {
  const user = useAuthStore((s) => s.user);

  // ── Video player ──────────────────────────────────────────────────────────
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(0);
  const playTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setInterval(() => {
        setCurrentFrame((f) => (f >= TOTAL_FRAMES ? 0 : f + 5));
      }, 1000 / 60);
    } else {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    }
    return () => {
      if (playTimerRef.current) clearInterval(playTimerRef.current);
    };
  }, [isPlaying]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCurrentFrame(Math.floor(pct * TOTAL_FRAMES));
  };

  const stepFrame = (step: number) => {
    setCurrentFrame((f) => Math.max(0, Math.min(TOTAL_FRAMES, f + step)));
  };

  const progressPct = (currentFrame / TOTAL_FRAMES) * 100;

  // ── Joint angle chart ─────────────────────────────────────────────────────
  const [selectedJoint, setSelectedJoint] = useState('right_knee');
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInst = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    if (chartInst.current) chartInst.current.dispose();

    chartInst.current = echarts.init(chartRef.current);
    const yData = buildChartY(selectedJoint);

    chartInst.current.setOption({
      color: ['#c4a968'],
      grid: { top: 20, right: 20, bottom: 20, left: 40, containLabel: true },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: CHART_X,
        boundaryGap: false,
        axisLine: { lineStyle: { color: '#cbd5e1' } },
        axisLabel: { color: '#64748b', fontSize: 10 },
      },
      yAxis: {
        type: 'value',
        name: '角度(°)',
        min: 100,
        splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } },
        axisLine: { show: false },
        axisLabel: { color: '#64748b', fontSize: 10 },
      },
      series: [
        {
          data: yData,
          type: 'line',
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 3, color: '#c4a968' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(244,228,193,0.6)' },
              { offset: 1, color: 'rgba(244,228,193,0)' },
            ]),
          },
        },
      ],
    });

    const onResize = () => chartInst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      chartInst.current?.dispose();
      chartInst.current = null;
    };
  }, [selectedJoint]);

  // ── Anomaly table ─────────────────────────────────────────────────────────
  const [anomalies, setAnomalies] = useState<AnomalyItem[]>(MOCK_ANOMALIES);

  // ── Export modal ──────────────────────────────────────────────────────────
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportChecked, setExportChecked] = useState<Record<number, boolean>>(
    Object.fromEntries(KEY_MOMENTS.map((_, i) => [i, true])),
  );

  const toggleExport = (i: number) =>
    setExportChecked((prev) => ({ ...prev, [i]: !prev[i] }));

  // ── Remark modal ──────────────────────────────────────────────────────────
  const [showRemarkModal, setShowRemarkModal] = useState(false);
  const [remarkTarget, setRemarkTarget] = useState<AnomalyItem | null>(null);
  const [remarkText, setRemarkText] = useState('');

  const openRemark = (item: AnomalyItem) => {
    setRemarkTarget(item);
    setRemarkText(item.remark);
    setShowRemarkModal(true);
  };

  const saveRemark = () => {
    if (!remarkTarget) return;
    setAnomalies((prev) =>
      prev.map((a) => (a.id === remarkTarget.id ? { ...a, remark: remarkText } : a)),
    );
    setShowRemarkModal(false);
  };

  const highCount = anomalies.filter((a) => a.severity === 'High').length;
  const medCount = anomalies.filter((a) => a.severity === 'Medium').length;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      <AppNavbar />

      <main
        className="min-h-screen p-6 max-w-[1600px] mx-auto"
        style={{ marginTop: '80px' }}
      >
        {/* Page Header */}
        <div className="mb-6 flex justify-between items-end border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">生物力学详情页</h1>
            <p className="text-slate-500 mt-2 text-sm">
              用户：
              <span className="font-semibold text-slate-700">
                {user?.username || 'RunMaster'}
              </span>
              {' '}| ID: {user?.id ?? '—'} | 分析日期:{' '}
              <span>{new Date().toUTCString()}</span>
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              type="button"
              className="px-4 py-2 bg-white border border-gray-300 rounded shadow-sm text-sm font-medium hover:bg-gray-50 flex items-center gap-2"
            >
              <i className="fa-solid fa-file-pdf text-red-500" />
              下载源视频
            </button>
            <button
              type="button"
              className="px-4 py-2 bg-[#f4e4c1] hover:bg-[#e3d3b0] text-slate-900 rounded shadow-sm text-sm font-bold flex items-center gap-2 transition-colors"
            >
              <i className="fa-solid fa-share-nodes" />
              分享报告
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-12 gap-6 mb-6">
          {/* ── Left: Video Player ── */}
          <div className="col-span-7 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            {/* Card header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h2 className="font-bold text-lg text-slate-700 flex items-center gap-2">
                <i className="fa-solid fa-person-running text-[#8a7a5a]" />
                姿态骨骼叠加视图
              </h2>
              <span className="text-xs font-mono bg-slate-200 px-2 py-1 rounded text-slate-600">
                FPS: 60 | 1080P
              </span>
            </div>

            {/* Video area */}
            <div className="relative bg-black w-full aspect-video group">
              <img
                src={BIOMECHANICS_IMG}
                alt="Running Analysis"
                className="w-full h-full object-cover opacity-80"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    'https://picsum.photos/seed/biomechanics/800/450';
                }}
              />

              {/* Skeleton SVG overlay */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 800 450"
              >
                <g
                  fill="none"
                  stroke="#f4e4c1"
                  strokeLinecap="round"
                  strokeWidth="3"
                  className="drop-shadow-md"
                >
                  <path d="M400,100 L400,200 L380,300 L390,400" />
                  <path d="M400,200 L420,300 L400,380" opacity="0.7" />
                  <path d="M400,130 L370,220 L350,280" />
                  <path d="M400,130 L430,220 L450,260" opacity="0.7" />
                  <circle cx="400" cy="80" r="25" fill="#f4e4c1" fillOpacity="0.3" stroke="#fff" strokeWidth="2" />
                  <circle cx="400" cy="130" r="5" fill="#fff" />
                  <circle cx="400" cy="200" r="5" fill="#fff" />
                  <circle cx="380" cy="300" r="5" fill="#fff" />
                  <circle cx="390" cy="400" r="5" fill="#fff" />
                </g>
              </svg>

              {/* Timestamp overlay */}
              <div className="absolute top-4 left-4 bg-black/60 text-white px-3 py-1 rounded text-xs font-mono backdrop-blur-sm">
                Time: {formatTime(currentFrame)}
              </div>

              {/* Play button overlay */}
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 bg-[#f4e4c1]/90 rounded-full flex items-center justify-center shadow-lg backdrop-blur-sm">
                    <i className="fa-solid fa-play text-slate-800 text-2xl ml-1" />
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <div className="p-4 bg-slate-800 text-white">
              {/* Progress row */}
              <div className="flex items-center gap-4 mb-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((v) => !v)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-700 hover:bg-[#f4e4c1] hover:text-slate-900 transition-colors"
                >
                  <i className={`fa-solid ${isPlaying ? 'fa-pause' : 'fa-play'}`} />
                </button>

                {/* Seek bar */}
                <div
                  className="flex-1 relative h-2 bg-slate-600 rounded-full cursor-pointer group"
                  onClick={handleSeek}
                >
                  <div
                    className="absolute h-full bg-[#f4e4c1] rounded-full transition-none"
                    style={{ width: `${progressPct}%` }}
                  />
                  <div
                    className="absolute h-4 w-4 bg-white rounded-full shadow top-1/2 -translate-y-1/2 -translate-x-1/2 group-hover:scale-125 transition-transform"
                    style={{ left: `${progressPct}%` }}
                  />
                </div>

                <span className="text-xs font-mono text-slate-300 w-24 text-right">
                  {currentFrame} / {TOTAL_FRAMES} FR
                </span>
              </div>

              {/* Frame step row */}
              <div className="flex justify-between text-xs text-slate-400">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => stepFrame(-1)}
                    className="hover:text-white px-2 py-1 rounded hover:bg-slate-700"
                  >
                    <i className="fa-solid fa-backward-step mr-1" />
                    上一帧
                  </button>
                  <button
                    type="button"
                    onClick={() => stepFrame(1)}
                    className="hover:text-white px-2 py-1 rounded hover:bg-slate-700"
                  >
                    下一帧
                    <i className="fa-solid fa-forward-step ml-1" />
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    className="hover:text-[#f4e4c1] transition-colors px-2 py-1"
                  >
                    <i className="fa-solid fa-expand mr-1" />
                    全屏
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right: Chart + Key Moments ── */}
          <div className="col-span-5 flex flex-col gap-6">
            {/* Joint Angle Chart */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-700">
                  <i className="fa-solid fa-chart-line text-[#8a7a5a] mr-2" />
                  关节角度波形图
                </h3>
                <select
                  value={selectedJoint}
                  onChange={(e) => setSelectedJoint(e.target.value)}
                  className="text-xs border-gray-300 rounded shadow-sm focus:border-[#f4e4c1] focus:ring focus:ring-[#f4e4c1] focus:ring-opacity-50"
                >
                  <option value="right_knee">右膝关节 (Knee R)</option>
                  <option value="left_knee">左膝关节 (Knee L)</option>
                  <option value="hip">髋关节 (Hip)</option>
                </select>
              </div>
              <div ref={chartRef} className="w-full flex-1 min-h-[220px]" />
            </div>

            {/* Key Moments */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-slate-700">
                  <i className="fa-solid fa-camera text-[#8a7a5a] mr-2" />
                  关键时刻
                </h3>
                <button
                  type="button"
                  onClick={() => setShowExportModal(true)}
                  className="text-xs bg-slate-800 text-white px-3 py-1.5 rounded hover:bg-slate-700 transition-colors flex items-center gap-2"
                >
                  <i className="fa-solid fa-download" />
                  导出截图
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {KEY_MOMENTS.map((shot, idx) => (
                  <div
                    key={idx}
                    className="relative group cursor-pointer border rounded-lg overflow-hidden border-gray-200 hover:border-[#f4e4c1] transition-colors"
                  >
                    <img
                      src={`${BIOMECHANICS_IMG}&frame=${shot.frame}`}
                      alt={shot.label}
                      className="w-full h-16 object-cover bg-gray-100"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          `https://picsum.photos/seed/frame${shot.frame}/200/150`;
                      }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[10px] px-1 py-0.5 text-center truncate">
                      {shot.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Anomaly Detection Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h2 className="font-bold text-lg text-slate-700 flex items-center gap-2">
              <i className="fa-solid fa-triangle-exclamation text-yellow-500" />
              异常检测明细
            </h2>
            <div className="flex gap-2">
              <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-600 font-semibold">
                严重: {highCount}
              </span>
              <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-600 font-semibold">
                警告: {medCount}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-slate-500 font-medium border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3">时间点</th>
                  <th className="px-6 py-3">异常类型</th>
                  <th className="px-6 py-3">严重程度</th>
                  <th className="px-6 py-3">描述信息</th>
                  <th className="px-6 py-3">状态</th>
                  <th className="px-6 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {anomalies.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-slate-600">{item.timestamp}</td>
                    <td className="px-6 py-4 font-semibold text-slate-800">{item.type}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold inline-flex items-center gap-1 ${severityBadge(item.severity)}`}
                      >
                        <i className="fa-solid fa-circle text-[8px]" />
                        {severityLabel(item.severity)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{item.desc}</td>
                    <td className="px-6 py-4">
                      {item.remark ? (
                        <span className="text-green-600 flex items-center gap-1 text-xs">
                          <i className="fa-solid fa-check-circle" />
                          已标记
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">未处理</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openRemark(item)}
                        className="text-slate-600 hover:text-[#c4a968] font-medium text-xs border border-gray-300 px-3 py-1.5 rounded hover:border-[#f4e4c1] hover:bg-orange-50 transition-all"
                      >
                        <i className="fa-solid fa-pen-to-square mr-1" />
                        标记已知问题
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* ── Export Modal ── */}
      {showExportModal && (
        <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-2xl w-[600px] max-w-full overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-slate-800">导出关键帧截图</h3>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fa-solid fa-xmark text-xl" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-500 mb-4">
                请选择需要导出的关键时刻截图（支持多选）：
              </p>
              <div className="grid grid-cols-2 gap-4 mb-6">
                {KEY_MOMENTS.map((shot, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-orange-50 hover:border-[#f4e4c1] transition-all"
                  >
                    <input
                      type="checkbox"
                      checked={!!exportChecked[idx]}
                      onChange={() => toggleExport(idx)}
                      className="mt-1 w-4 h-4 accent-[#c4a968] border-gray-300 rounded"
                    />
                    <div className="flex gap-3">
                      <img
                        src={`${BIOMECHANICS_IMG}&frame=${shot.frame}`}
                        alt={shot.label}
                        className="w-16 h-12 object-cover rounded bg-gray-200"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            `https://picsum.photos/seed/frame${shot.frame}/200/150`;
                        }}
                      />
                      <div>
                        <div className="text-sm font-bold text-slate-700">{shot.label}</div>
                        <div className="text-xs text-slate-500 mt-1">Frame: {shot.frame}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2 mb-6 p-3 bg-blue-50 rounded text-blue-700 text-sm">
                <i className="fa-solid fa-circle-info" />
                <span>导出文件将打包为 ZIP 格式，包含原始分辨率图片及 CSV 数据表。</span>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowExportModal(false)}
                  className="px-5 py-2 text-slate-600 font-medium hover:bg-gray-100 rounded"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={() => { setShowExportModal(false); alert('导出请求已提交'); }}
                  className="px-5 py-2 bg-slate-800 text-[#f4e4c1] font-bold rounded shadow hover:bg-slate-900 flex items-center gap-2"
                >
                  <i className="fa-solid fa-download" />
                  确认导出
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Remark Modal ── */}
      {showRemarkModal && remarkTarget && (
        <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-2xl w-[500px] max-w-full overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-slate-800">标记已知问题</h3>
              <button
                type="button"
                onClick={() => setShowRemarkModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fa-solid fa-xmark text-xl" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  关联异常项
                </label>
                <div className="p-3 bg-gray-50 rounded border border-gray-200 text-sm text-slate-600 flex items-center gap-3">
                  <span className="font-bold text-slate-800">{remarkTarget.type}</span>
                  <span className="text-gray-400">|</span>
                  <span>{remarkTarget.timestamp}</span>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  问题说明及建议
                  <span className="text-red-500 ml-1">*</span>
                </label>
                <textarea
                  rows={5}
                  value={remarkText}
                  onChange={(e) => setRemarkText(e.target.value)}
                  placeholder="请输入具体的生物力学分析备注或改进训练建议..."
                  className="w-full p-3 border border-gray-300 rounded focus:border-[#f4e4c1] focus:ring focus:ring-[#f4e4c1] focus:ring-opacity-50 text-sm resize-none"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRemarkModal(false)}
                  className="px-5 py-2 text-slate-600 font-medium hover:bg-gray-100 rounded"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={saveRemark}
                  className="px-5 py-2 bg-[#f4e4c1] text-slate-900 font-bold rounded shadow hover:bg-[#e3d3b0] flex items-center gap-2"
                >
                  <i className="fa-solid fa-floppy-disk" />
                  保存备注
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
