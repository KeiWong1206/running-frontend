import * as echarts from 'echarts';
import { useEffect, useMemo, useRef, useState } from 'react';
import AppNavbar from '../components/AppNavbar';
import { useAuthStore } from '../store/useAuthStore';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface RecentRecord {
  id: number;
  date: string;
  time: string;
  score: number;
  balance: number;
  verticalRatio: number;
  pace: string;
  contactTime: number;
  impactG: number;
  pronationAngle: number;
  pelvicTilt: number;
  kneeFlexion: number;
}

interface HistoryRecord {
  id: string;
  date: string;
  duration: string;
  distance: number;
  pace: string;
  score: number;
  cadence: number;
  contactTime: number;
  verticalOsc: number;
}

// ---------------------------------------------------------------------------
// Static mock data
// ---------------------------------------------------------------------------
const RECENT_RECORDS: RecentRecord[] = [
  { id: 1, date: '2023-10-15', time: '7:28',  score: 87, balance: 50.8, verticalRatio: 7.3, pace: "6'59\"", contactTime: 276, impactG: 11.2, pronationAngle: -2.1, pelvicTilt: 7.6, kneeFlexion: 142 },
  { id: 2, date: '2023-10-12', time: '5:20',  score: 87, balance: 48.3, verticalRatio: 6.5, pace: "5'20\"", contactTime: 275, impactG: 10.8, pronationAngle:  3.2, pelvicTilt: 5.4, kneeFlexion: 138 },
  { id: 3, date: '2023-10-09', time: '5:43',  score: 86, balance: 48.5, verticalRatio: 7.9, pace: "5'43\"", contactTime: 226, impactG:  9.5, pronationAngle:  4.1, pelvicTilt: 6.2, kneeFlexion: 145 },
];

const HISTORY_RECORDS: HistoryRecord[] = [
  { id: 'h1', date: '10/25/2023', duration: '46min', distance: 7.09, pace: "5'35\"", score: 75, cadence: 172, contactTime: 248, verticalOsc: 8.2 },
  { id: 'h2', date: '10/20/2023', duration: '20min', distance: 4.93, pace: "5'01\"", score: 65, cadence: 176, contactTime: 235, verticalOsc: 7.8 },
  { id: 'h3', date:  '8/9/2023', duration: '55min', distance: 9.95, pace: "5'29\"", score: 73, cadence: 168, contactTime: 265, verticalOsc: 9.1 },
  { id: 'h4', date:  '7/3/2023', duration: '38min', distance: 6.40, pace: "5'58\"", score: 88, cadence: 181, contactTime: 220, verticalOsc: 7.1 },
  { id: 'h5', date:  '6/18/2023', duration: '49min', distance: 8.12, pace: "6'02\"", score: 82, cadence: 175, contactTime: 242, verticalOsc: 8.5 },
  { id: 'h6', date:  '5/27/2023', duration: '32min', distance: 5.50, pace: "5'49\"", score: 79, cadence: 170, contactTime: 258, verticalOsc: 8.9 },
  { id: 'h7', date:  '4/15/2023', duration: '61min', distance: 10.5, pace: "5'49\"", score: 91, cadence: 183, contactTime: 215, verticalOsc: 6.8 },
  { id: 'h8', date:  '3/2/2023',  duration: '27min', distance: 4.50, pace: "6'00\"", score: 70, cadence: 165, contactTime: 272, verticalOsc: 9.6 },
];

// History trend: 30 data-points every 2 days
const TREND_DATES: string[] = [];
const TREND_SCORES: number[] = [];
{
  const base = new Date('2026-05-08');
  for (let i = 29; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(d.getDate() - i * 2);
    TREND_DATES.push(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
    const v = 82 + Math.sin(i * 0.5) * 8 + Math.sin(i * 0.2) * 5;
    TREND_SCORES.push(Math.max(65, Math.min(98, Math.round(v))));
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function scoreBadge(score: number) {
  if (score >= 85) return 'bg-green-100 text-green-800';
  if (score >= 70) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
}

const BIOMECHANICS_IMG =
  'https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=800&fm=jpg&q=80';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function ComparisonPage() {
  const user = useAuthStore((s) => s.user);

  // ── Tab ───────────────────────────────────────────────────────────────────
  const [currentTab, setCurrentTab] = useState<'recent' | 'history'>('recent');

  // ── Modals ─────────────────────────────────────────────────────────────────
  const [showDetail, setShowDetail] = useState(false);
  const [detailRecord, setDetailRecord] = useState<RecentRecord | null>(null);

  const [showCompare, setShowCompare] = useState(false);
  const [compareTarget, setCompareTarget] = useState<HistoryRecord | null>(null);
  const [compareSource, setCompareSource] = useState<HistoryRecord | null>(null);

  // ── History search ─────────────────────────────────────────────────────────
  const [histSearch, setHistSearch] = useState('');
  const filteredHistory = useMemo(
    () =>
      HISTORY_RECORDS.filter(
        (r) =>
          !histSearch ||
          r.date.includes(histSearch) ||
          r.pace.includes(histSearch),
      ),
    [histSearch],
  );

  // ── Chart refs ─────────────────────────────────────────────────────────────
  const barRef  = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const histRef = useRef<HTMLDivElement>(null);
  const barInst  = useRef<echarts.ECharts | null>(null);
  const lineInst = useRef<echarts.ECharts | null>(null);
  const histInst = useRef<echarts.ECharts | null>(null);

  // Init recent charts on mount
  useEffect(() => {
    if (!barRef.current || !lineRef.current) return;

    // Stacked bar
    barInst.current = echarts.init(barRef.current);
    barInst.current.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 0, data: ['支撑期', '腾空期'] },
      grid: { top: '10%', left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: ['第1次检测', '第2次检测', '第3次检测'] },
      yAxis: { type: 'value', name: '时间(ms)' },
      series: [
        { name: '支撑期', type: 'bar', stack: 'total', itemStyle: { color: '#f4e4c1' }, data: [240, 235, 245] },
        { name: '腾空期', type: 'bar', stack: 'total', itemStyle: { color: '#94a3b8' }, data: [110, 115, 105] },
      ],
    });

    // Dual-axis line
    lineInst.current = echarts.init(lineRef.current);
    lineInst.current.setOption({
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0, data: ['步幅', '步频'] },
      grid: { top: '10%', left: '3%', right: '4%', bottom: '15%', containLabel: true },
      xAxis: { type: 'category', data: ['第1次', '第2次', '第3次'] },
      yAxis: [
        { type: 'value', name: '步幅(cm)', position: 'left' },
        { type: 'value', name: '步频(spm)', position: 'right' },
      ],
      series: [
        { name: '步幅', type: 'line', yAxisIndex: 0, smooth: true, itemStyle: { color: '#3b82f6' }, data: [98, 102, 105] },
        { name: '步频', type: 'line', yAxisIndex: 1, smooth: true, itemStyle: { color: '#22c55e' }, data: [175, 178, 180] },
      ],
    });

    const onResize = () => {
      barInst.current?.resize();
      lineInst.current?.resize();
      histInst.current?.resize();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      barInst.current?.dispose();
      lineInst.current?.dispose();
      histInst.current?.dispose();
    };
  }, []);

  // Init history chart when tab switches
  useEffect(() => {
    if (currentTab !== 'history' || !histRef.current) return;
    if (histInst.current) {
      histInst.current.resize();
      return;
    }
    const timer = setTimeout(() => {
      if (!histRef.current) return;
      histInst.current = echarts.init(histRef.current);
      histInst.current.setOption({
        tooltip: { trigger: 'axis' },
        grid: { top: '10%', left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: { type: 'category', boundaryGap: false, data: TREND_DATES },
        yAxis: { type: 'value', min: 60, max: 100 },
        dataZoom: [
          { type: 'inside', start: 0, end: 100 },
          { start: 0, end: 100 },
        ],
        series: [
          {
            name: '综合评分',
            type: 'line',
            smooth: true,
            symbol: 'none',
            itemStyle: { color: '#d97706' },
            lineStyle: { color: '#d97706', width: 2 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(244,228,193,0.8)' },
                { offset: 1, color: 'rgba(244,228,193,0)' },
              ]),
            },
            data: TREND_SCORES,
          },
        ],
      });
    }, 100);
    return () => clearTimeout(timer);
  }, [currentTab]);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const openDetail = (record: RecentRecord) => {
    setDetailRecord(record);
    setShowDetail(true);
  };

  const openCompare = (record: HistoryRecord) => {
    setCompareTarget(record);
    const best = HISTORY_RECORDS.filter((r) => r.id !== record.id).reduce(
      (prev, cur) => (cur.score > prev.score ? cur : prev),
      HISTORY_RECORDS[0],
    );
    setCompareSource(best);
    setShowCompare(true);
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">
      <AppNavbar />

      <main className="pb-10" style={{ marginTop: '80px' }}>
        <div className="max-w-[1440px] mx-auto px-8 pt-8">
          {/* Page Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">周期对比页</h1>
              <p className="text-slate-500 mt-1">智能跑步体态分析软件 V1.0 - 数据追踪与深度对比</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="font-bold text-slate-800">{user?.username || 'RunMaster'}</div>
                <div className="text-xs text-slate-500">专业跑者</div>
              </div>
              <div className="w-10 h-10 rounded-full border-2 border-[#f4e4c1] bg-[#1E293B] flex items-center justify-center">
                <i className="fa-solid fa-user text-[#E2E8F0] text-sm" />
              </div>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="bg-white rounded-xl shadow-sm p-2 mb-6 inline-flex gap-2 border border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentTab('recent')}
              className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                currentTab === 'recent'
                  ? 'bg-[#f4e4c1] text-amber-950 shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <i className="fa-solid fa-chart-column" />
              近三次检测
            </button>
            <button
              type="button"
              onClick={() => setCurrentTab('history')}
              className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
                currentTab === 'history'
                  ? 'bg-[#f4e4c1] text-amber-950 shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <i className="fa-solid fa-clock-rotate-left" />
              历史趋势
            </button>
          </div>

          {/* ── Tab: 近三次检测 ── */}
          <div className={`space-y-6 ${currentTab === 'recent' ? '' : 'hidden'}`}>
            {/* Charts */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-slate-800">支撑期与腾空期对比</h3>
                  <span className="text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded">单位: ms</span>
                </div>
                <div ref={barRef} style={{ width: '100%', height: '320px' }} />
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-lg text-slate-800">步幅与步频变化趋势</h3>
                  <div className="flex gap-3 text-xs">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />步幅 (cm)
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500" />步频 (spm)
                    </span>
                  </div>
                </div>
                <div ref={lineRef} style={{ width: '100%', height: '320px' }} />
              </div>
            </div>

            {/* Detail Cards */}
            <h3 className="font-bold text-xl text-slate-800 mt-2">详细数据记录</h3>
            <div className="grid grid-cols-3 gap-6">
              {RECENT_RECORDS.map((item, index) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow duration-300"
                >
                  {/* Card Image */}
                  <div className="h-32 bg-slate-200 relative">
                    <img
                      src={BIOMECHANICS_IMG}
                      alt="Analysis"
                      className="w-full h-full object-cover opacity-80"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'https://picsum.photos/seed/running/400/160'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                      <div className="text-white">
                        <div className="text-xs opacity-90 mb-1">{item.date}</div>
                        <div className="font-bold text-lg">检测 #{3 - index}</div>
                      </div>
                      <div className="ml-auto text-white text-right">
                        <div className="text-2xl font-bold text-[#f4e4c1]">{item.score}</div>
                        <div className="text-xs opacity-80">综合评分</div>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-xs text-slate-500">触地平衡</div>
                        <div className="font-semibold text-slate-800">{item.balance}%</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">垂直振幅</div>
                        <div className="font-semibold text-slate-800">{item.verticalRatio} cm</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">平均配速</div>
                        <div className="font-semibold text-slate-800">{item.pace}</div>
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">触地时间</div>
                        <div className="font-semibold text-slate-800">{item.contactTime} ms</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDetail(item)}
                      className="w-full py-2.5 rounded-lg border border-[#f4e4c1] bg-[#fffbf2] text-amber-900 font-medium hover:bg-[#f4e4c1] transition-colors flex justify-center items-center gap-2"
                    >
                      <i className="fa-regular fa-eye" />
                      查看详情
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Tab: 历史趋势 ── */}
          <div className={`space-y-6 ${currentTab === 'history' ? '' : 'hidden'}`}>
            {/* Trend Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-slate-800">历史综合评分趋势（近6个月）</h3>
                <div className="flex gap-2">
                  <button type="button" className="px-3 py-1 text-xs rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">本月</button>
                  <button type="button" className="px-3 py-1 text-xs rounded border border-slate-200 bg-white text-slate-600 hover:bg-slate-50">本季</button>
                  <button type="button" className="px-3 py-1 text-xs rounded bg-slate-800 text-white">半年</button>
                </div>
              </div>
              <div ref={histRef} style={{ width: '100%', height: '350px' }} />
            </div>

            {/* History Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-lg text-slate-800">历史分析记录</h3>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="搜索日期或备注..."
                    value={histSearch}
                    onChange={(e) => setHistSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm w-64 focus:outline-none focus:border-[#f4e4c1] focus:ring-1 focus:ring-[#f4e4c1]"
                  />
                  <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">检测日期</th>
                      <th className="px-6 py-4">跑步时长</th>
                      <th className="px-6 py-4">跑步距离</th>
                      <th className="px-6 py-4">平均配速</th>
                      <th className="px-6 py-4">体态评分</th>
                      <th className="px-6 py-4 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredHistory.map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-800">{record.date}</td>
                        <td className="px-6 py-4 text-slate-600">{record.duration}</td>
                        <td className="px-6 py-4 text-slate-600">{record.distance} km</td>
                        <td className="px-6 py-4 text-slate-600">{record.pace}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${scoreBadge(record.score)}`}>
                            {record.score}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => openCompare(record)}
                            className="text-amber-700 hover:text-amber-900 font-medium text-xs border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded transition-colors"
                          >
                            <i className="fa-solid fa-scale-balanced mr-1" />
                            一键对比
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center text-sm text-slate-500">
                <span>显示 1 至 {filteredHistory.length} 共 {HISTORY_RECORDS.length} 条记录</span>
                <div className="flex gap-2">
                  <button type="button" disabled className="px-3 py-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-50">上一页</button>
                  <button type="button" className="px-3 py-1 rounded border border-slate-200 hover:bg-slate-50">下一页</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── Detail Modal ── */}
      {showDetail && detailRecord && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden">
            {/* Gold header */}
            <div className="bg-[#f4e4c1] px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-amber-950">生物力学参数详情</h3>
              <button
                type="button"
                onClick={() => setShowDetail(false)}
                className="text-amber-900 hover:text-amber-700 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/30 transition-colors"
              >
                <i className="fa-solid fa-times text-lg" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-6">
                {/* Header row */}
                <div className="flex justify-between items-end border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-sm text-slate-500">检测时间</div>
                    <div className="font-bold text-slate-800 text-lg">
                      {detailRecord.date} {detailRecord.time}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold text-amber-500">{detailRecord.score}</div>
                    <div className="text-xs text-slate-500">综合得分</div>
                  </div>
                </div>

                {/* Key metrics */}
                <div>
                  <h4 className="font-bold text-slate-800 mb-3 border-l-4 border-[#f4e4c1] pl-3">关键指标</h4>
                  <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                    {[
                      { label: '着地冲击力 (G)', value: detailRecord.impactG, max: 20, color: 'bg-blue-500' },
                      { label: '足外翻角度 (°)', value: detailRecord.pronationAngle, max: 15, color: 'bg-red-500' },
                      { label: '骨盆摆动幅度 (°)', value: detailRecord.pelvicTilt, max: 10, color: 'bg-green-500' },
                      { label: '膝关节最大屈曲 (°)', value: detailRecord.kneeFlexion, max: 150, color: 'bg-purple-500' },
                    ].map(({ label, value, max, color }) => (
                      <div key={label} className="bg-slate-50 p-3 rounded-lg">
                        <div className="flex justify-between mb-1">
                          <span className="text-slate-500 text-sm">{label}</span>
                          <span className="font-bold text-slate-800">{value}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5">
                          <div
                            className={`${color} h-1.5 rounded-full`}
                            style={{ width: `${Math.min(100, (Math.abs(value) / max) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expert advice */}
                <div>
                  <h4 className="font-bold text-slate-800 mb-3 border-l-4 border-[#f4e4c1] pl-3">专家建议</h4>
                  <div className="bg-amber-50 p-4 rounded-lg text-sm text-amber-900 leading-relaxed">
                    您的步态总体平稳，但着地时足外翻角度略大，建议加强足踝力量训练。同时，垂直振幅控制较好，有助于节省体能。下一阶段可尝试提高步频至180spm左右。
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-50 px-6 py-4 flex justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowDetail(false)}
                className="px-5 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium"
              >
                关闭
              </button>
              <button
                type="button"
                className="px-5 py-2 rounded-lg bg-[#f4e4c1] text-amber-950 font-medium hover:bg-[#ebd5a5] shadow-sm"
              >
                导出报告
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Compare Modal ── */}
      {showCompare && compareTarget && compareSource && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Dark header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-scale-balanced text-[#f4e4c1]" />
                <h3 className="text-xl font-bold">对比分析报告</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="text-slate-400 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-700 transition-colors"
              >
                <i className="fa-solid fa-times" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Comparison table */}
              <div className="grid grid-cols-3 border border-slate-200 rounded-xl overflow-hidden">
                {/* Header */}
                <div className="col-span-1 bg-slate-50 p-4 border-b border-r border-slate-200 font-bold text-slate-700 flex items-center">指标项</div>
                <div className="col-span-1 bg-white p-4 border-b border-r border-slate-200 text-center">
                  <div className="text-xs text-slate-500 mb-1">本次数据</div>
                  <div className="font-bold text-slate-800">{compareTarget.date}</div>
                  <div className="text-xs text-green-600 mt-1 font-medium">本次选择</div>
                </div>
                <div className="col-span-1 bg-slate-50/50 p-4 border-b border-slate-200 text-center">
                  <div className="text-xs text-slate-500 mb-1">对比数据</div>
                  <div className="font-bold text-slate-800">{compareSource.date}</div>
                  <div className="text-xs text-slate-400 mt-1">历史最佳</div>
                </div>

                {/* Rows */}
                {[
                  {
                    label: '综合评分',
                    a: <span className="font-bold text-lg text-slate-800">{compareTarget.score}</span>,
                    b: <span className="font-bold text-lg text-slate-500">{compareSource.score}</span>,
                  },
                  {
                    label: '平均配速 (min/km)',
                    a: <span className="font-semibold text-slate-800">{compareTarget.pace}</span>,
                    b: <span className="text-slate-600">{compareSource.pace}</span>,
                  },
                  {
                    label: '平均步频 (spm)',
                    a: (
                      <span className="font-semibold text-slate-800">
                        {compareTarget.cadence}
                        <i className={`fa-solid ml-1 text-xs ${compareTarget.cadence > compareSource.cadence ? 'fa-arrow-up text-red-500' : 'fa-arrow-down text-green-500'}`} />
                      </span>
                    ),
                    b: <span className="text-slate-600">{compareSource.cadence}</span>,
                  },
                  {
                    label: '触地时间 (ms)',
                    a: (
                      <span className="font-semibold text-slate-800">
                        {compareTarget.contactTime}
                        <i className={`fa-solid ml-1 text-xs ${compareTarget.contactTime < compareSource.contactTime ? 'fa-arrow-down text-green-500' : 'fa-arrow-up text-red-500'}`} />
                      </span>
                    ),
                    b: <span className="text-slate-600">{compareSource.contactTime}</span>,
                  },
                  {
                    label: '垂直振幅 (cm)',
                    a: <span className="font-semibold text-slate-800">{compareTarget.verticalOsc}</span>,
                    b: <span className="text-slate-600">{compareSource.verticalOsc}</span>,
                  },
                ].map(({ label, a, b }, idx, arr) => (
                  <div key={label} className="contents">
                    <div className={`col-span-1 p-4 border-r border-slate-200 font-medium text-slate-700 flex items-center ${idx < arr.length - 1 ? 'border-b' : ''}`}>
                      {label}
                    </div>
                    <div className={`col-span-1 p-4 border-r border-slate-200 text-center ${idx < arr.length - 1 ? 'border-b' : ''}`}>
                      {a}
                    </div>
                    <div className={`col-span-1 p-4 text-center ${idx < arr.length - 1 ? 'border-b border-slate-200' : ''}`}>
                      {b}
                    </div>
                  </div>
                ))}
              </div>

              {/* AI conclusion */}
              <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-5">
                <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                  <i className="fa-solid fa-lightbulb text-blue-500" />
                  AI 对比结论
                </h4>
                <p className="text-blue-800 text-sm leading-relaxed">
                  与历史最佳记录相比，本次检测的
                  <span className="font-bold">步频略有下降</span>
                  ，导致触地时间增加了约5ms。虽然垂直振幅控制稳定，但建议在后续训练中加入节拍器辅助训练，将步频重新提升至180spm以上，以优化跑步经济性。
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="button"
                className="px-5 py-2.5 rounded-lg bg-slate-900 text-white font-medium hover:bg-slate-800 shadow-lg shadow-slate-900/20"
              >
                生成对比PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
