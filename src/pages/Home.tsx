import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import AppNavbar from '../components/AppNavbar';
import AddAnalysisModal from '../components/AddAnalysisModal';
import RiskDetailModal from '../components/RiskDetailModal';
import { useAuthStore } from '../store/useAuthStore';
import { useAnalysisStore } from '../store/useAnalysisStore';
import type { RiskItem } from '../types/analysis';

// ECharts 仪表盘指针 SVG 路径（原版保留）
const GAUGE_POINTER_PATH =
  'path://M2090.36389,615.30999 L2090.36389,615.30999 C2091.48372,615.30999 2092.40383,616.194028 2092.44859,617.312956 L2096.90698,728.755929 C2097.05155,732.369577 2094.2393,735.416212 2090.62566,735.56078 C2090.53845,735.564269 2090.45117,735.566014 2090.36389,735.566014 L2090.36389,735.566014 C2086.74736,735.566014 2083.81557,732.63423 2083.81557,729.017692 C2083.81557,728.930412 2083.81732,728.84314 2083.82081,728.755929 L2088.2792,617.312956 C2088.32396,616.194028 2089.24407,615.30999 2090.36389,615.30999 Z';

// 固定 mock 图表数据（对应近7天与10km分段）
const TREND_DATA = [82, 79, 85, 88, 84, 87, 86];
const CADENCE_DATA = [182, 179, 185, 178, 181, 183, 179, 184, 187, 178];
const STRIDE_DATA = [98, 102, 96, 105, 100, 97, 103, 99, 101, 95];
const METRICS = { leftGroundTime: 245, rightGroundTime: 252, balance: 49.2 };

const LEVEL_LABEL: Record<string, string> = {
  high: '高风险',
  medium: '中风险',
  low: '低风险',
};
const LEVEL_BADGE: Record<string, string> = {
  high: 'bg-red-100 text-red-600',
  medium: 'bg-yellow-100 text-yellow-600',
  low: 'bg-blue-100 text-blue-600',
};
const LEVEL_BAR: Record<string, string> = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-blue-500',
};

export default function Home() {
  const user = useAuthStore((s) => s.user);
  const stats = useAnalysisStore((s) => s.stats);
  const risks = useAnalysisStore((s) => s.risks);
  const fetchStats = useAnalysisStore((s) => s.fetchStats);
  const fetchRisks = useAnalysisStore((s) => s.fetchRisks);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<RiskItem | null>(null);

  // Chart DOM refs
  const scoreChartRef = useRef<HTMLDivElement>(null);
  const trendChartRef = useRef<HTMLDivElement>(null);
  const cadenceChartRef = useRef<HTMLDivElement>(null);
  const landingChartRef = useRef<HTMLDivElement>(null);
  const chartInstances = useRef<echarts.ECharts[]>([]);

  // Fetch data on mount
  useEffect(() => {
    fetchStats();
    fetchRisks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Init ECharts
  useEffect(() => {
    chartInstances.current.forEach((c) => c.dispose());
    chartInstances.current = [];

    const timer = setTimeout(() => {
      // ---- 仪表盘评分 ----
      if (scoreChartRef.current) {
        const chart = echarts.init(scoreChartRef.current);
        chartInstances.current.push(chart);
        chart.setOption({
          series: [
            {
              type: 'gauge',
              startAngle: 180,
              endAngle: 0,
              min: 0,
              max: 100,
              splitNumber: 5,
              itemStyle: {
                color: '#f4e4c1',
                shadowColor: 'rgba(0,138,255,0.45)',
                shadowBlur: 10,
                shadowOffsetX: 2,
                shadowOffsetY: 2,
              },
              progress: { show: true, roundCap: true, width: 18 },
              pointer: {
                icon: GAUGE_POINTER_PATH,
                length: '75%',
                width: 16,
                offsetCenter: [0, '5%'],
              },
              axisLine: { roundCap: true, lineStyle: { width: 18 } },
              axisTick: { splitNumber: 2, lineStyle: { width: 2, color: '#999' } },
              splitLine: { length: 12, lineStyle: { width: 3, color: '#999' } },
              axisLabel: { distance: 30, color: '#999', fontSize: 14 },
              title: { show: false },
              detail: {
                backgroundColor: '#fff',
                borderWidth: 0,
                width: '60%',
                lineHeight: 40,
                height: 40,
                borderRadius: 8,
                offsetCenter: [0, '35%'],
                valueAnimation: true,
                formatter: (value: number) => `{value|${value.toFixed(0)}}{unit|分}`,
                rich: {
                  value: { fontSize: 40, fontWeight: 'bolder', color: '#333' },
                  unit: { fontSize: 20, color: '#999', padding: [0, 0, -15, 10] },
                },
              },
              data: [{ value: 86 }],
            },
          ],
        });
      }

      // ---- 评分趋势折线 ----
      if (trendChartRef.current) {
        const chart = echarts.init(trendChartRef.current);
        chartInstances.current.push(chart);
        chart.setOption({
          grid: { top: 10, right: 10, bottom: 20, left: 30 },
          tooltip: { trigger: 'axis' },
          xAxis: {
            type: 'category',
            data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: { color: '#64748b' },
          },
          yAxis: {
            type: 'value',
            splitLine: { lineStyle: { type: 'dashed' } },
            min: 60,
          },
          series: [
            {
              data: TREND_DATA,
              type: 'line',
              smooth: true,
              symbol: 'circle',
              symbolSize: 8,
              itemStyle: { color: '#f4e4c1', borderColor: '#d97706', borderWidth: 2 },
              lineStyle: { color: '#f4e4c1', width: 3 },
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: 'rgba(244,228,193,0.5)' },
                  { offset: 1, color: 'rgba(244,228,193,0)' },
                ]),
              },
            },
          ],
        });
      }

      // ---- 步频/步幅双轴组合 ----
      if (cadenceChartRef.current) {
        const chart = echarts.init(cadenceChartRef.current);
        chartInstances.current.push(chart);
        chart.setOption({
          tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
          grid: { left: '3%', right: '3%', bottom: '3%', containLabel: true },
          xAxis: {
            type: 'category',
            data: ['1km', '2km', '3km', '4km', '5km', '6km', '7km', '8km', '9km', '10km'],
            axisPointer: { type: 'shadow' },
          },
          yAxis: [
            {
              type: 'value',
              name: '步频',
              min: 150,
              max: 200,
              axisLabel: { formatter: '{value}' },
              splitLine: { show: false },
            },
            {
              type: 'value',
              name: '步幅 (cm)',
              min: 50,
              max: 150,
              axisLabel: { formatter: '{value}' },
              splitLine: { lineStyle: { type: 'dashed', color: '#eee' } },
            },
          ],
          series: [
            {
              name: '步频',
              type: 'bar',
              itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
              barWidth: '40%',
              data: CADENCE_DATA,
            },
            {
              name: '步幅',
              type: 'line',
              yAxisIndex: 1,
              smooth: true,
              itemStyle: { color: '#f4e4c1' },
              lineStyle: { width: 3, color: '#f4e4c1' },
              data: STRIDE_DATA,
            },
          ],
        });
      }

      // ---- 着地方式饼图 ----
      if (landingChartRef.current) {
        const chart = echarts.init(landingChartRef.current);
        chartInstances.current.push(chart);
        chart.setOption({
          tooltip: { trigger: 'item' },
          legend: { bottom: '0%', left: 'center' },
          series: [
            {
              name: '着地方式',
              type: 'pie',
              radius: ['40%', '70%'],
              avoidLabelOverlap: false,
              itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
              label: { show: false, position: 'center' },
              emphasis: { label: { show: true, fontSize: 20, fontWeight: 'bold' } },
              labelLine: { show: false },
              data: [
                { value: 72, name: '前脚掌着地', itemStyle: { color: '#f4e4c1' } },
                { value: 20, name: '全脚掌着地', itemStyle: { color: '#94a3b8' } },
                { value: 8, name: '后脚跟着地', itemStyle: { color: '#cbd5e1' } },
              ],
            },
          ],
        });
      }
    }, 100);

    const handleResize = () => chartInstances.current.forEach((c) => c.resize());
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      chartInstances.current.forEach((c) => c.dispose());
    };
  }, []);

  const openDetailModal = (risk: RiskItem) => {
    setSelectedRisk(risk);
    setShowDetailModal(true);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <AppNavbar />

      <main
        className="w-[1440px] mx-auto p-8"
        style={{ marginTop: '80px', minHeight: '800px' }}
      >
        {/* ===== Header ===== */}
        <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#f4e4c1] flex items-center justify-center text-slate-800 text-2xl">
              <i className="fa-solid fa-person-running" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                智能跑步体态分析软件
                <span className="text-sm font-normal text-slate-500 bg-slate-100 px-2 py-1 rounded ml-2">
                  V1.0
                </span>
              </h1>
              <p className="text-slate-500 text-sm mt-1">实时生物力学监测与风险评估系统</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-[#f4e4c1] flex items-center justify-center text-slate-700 border-2 border-white shadow-sm">
                <i className="fa-solid fa-user text-sm" />
              </div>
              <div>
                <div className="text-sm font-semibold">{user?.username ?? 'RunMaster'}</div>
                <div className="text-xs text-slate-400">
                  专业跑者 / ID:{' '}
                  {user?.id ? `R${String(user.id).padStart(8, '0')}` : 'R20230988'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="bg-[#f4e4c1] hover:bg-[#ebd5a0] text-slate-900 font-bold py-3 px-6 rounded-xl flex items-center gap-2 transition-colors shadow-sm"
            >
              <i className="fa-solid fa-plus" />
              新增分析
            </button>
          </div>
        </div>

        {/* ===== Row 1：评分图 + 概览 ===== */}
        <div className="grid grid-cols-12 gap-6 mb-8">
          <div className="col-span-8 grid grid-cols-2 gap-6">
            {/* 综合评分 */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <i className="fa-solid fa-chart-simple text-6xl text-[#f4e4c1]" />
              </div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">跑步步态综合评分</h3>
                  <p className="text-sm text-slate-500">基于生物力学算法分析</p>
                </div>
                <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                  <i className="fa-solid fa-arrow-trend-up" />
                  <span>
                    {stats.weekly_change > 0
                      ? `+${stats.weekly_change}%`
                      : `${stats.weekly_change}%`}
                  </span>
                  本周提升
                </div>
              </div>
              <div className="flex items-center h-40">
                <div ref={scoreChartRef} style={{ width: '100%', height: '100%' }} />
              </div>
            </div>

            {/* 趋势折线 */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-slate-800">本周评分趋势</h3>
                <div className="flex gap-2">
                  <button className="text-xs bg-slate-100 px-2 py-1 rounded hover:bg-[#f4e4c1] transition-colors">
                    近7天
                  </button>
                  <button className="text-xs bg-transparent px-2 py-1 rounded hover:bg-slate-100 transition-colors text-slate-400">
                    近30天
                  </button>
                </div>
              </div>
              <div ref={trendChartRef} style={{ width: '100%', height: '160px' }} />
            </div>
          </div>

          {/* 本周训练概览 */}
          <div className="col-span-4 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col justify-between">
            <h3 className="text-lg font-bold text-slate-800 mb-4">本周训练概览</h3>
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center">
                    <i className="fa-solid fa-road" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">总里程</div>
                    <div className="text-xl font-bold text-slate-800">
                      {stats.total_distance} km
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">相比上周</div>
                  <div className="text-xs font-bold text-green-500">+12.5%</div>
                </div>
              </div>
              <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-500 flex items-center justify-center">
                    <i className="fa-solid fa-stopwatch" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">平均配速</div>
                    <div className="text-xl font-bold text-slate-800">{stats.avg_pace}/km</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">最佳配速</div>
                  <div className="text-xs font-bold text-slate-700">4'12"</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-500 flex items-center justify-center">
                    <i className="fa-solid fa-shoe-prints" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">平均步频</div>
                    <div className="text-xl font-bold text-slate-800">{stats.avg_cadence} spm</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">状态</div>
                  <div className="text-xs font-bold text-green-500">优秀</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ===== Row 2：分析图表 + 风险预警 ===== */}
        <div className="grid grid-cols-12 gap-6" style={{ minHeight: '700px' }}>
          <div className="col-span-8 grid grid-cols-2 gap-6 content-start">
            {/* 步频/步幅分析 */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 col-span-2 h-[320px]">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <i className="fa-solid fa-ruler-horizontal text-[#f4e4c1]" />
                  步频与步幅分析
                </h3>
                <div className="flex gap-4 text-xs">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    步频
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#f4e4c1]" />
                    步幅
                  </div>
                </div>
              </div>
              <div ref={cadenceChartRef} style={{ width: '100%', height: '240px' }} />
            </div>

            {/* 着地方式饼图 */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-[300px]">
              <h3 className="text-lg font-bold text-slate-800 mb-2">着地方式分布</h3>
              <div className="flex items-center justify-center h-[220px]">
                <div ref={landingChartRef} style={{ width: '100%', height: '100%' }} />
              </div>
            </div>

            {/* 支撑腾空比例 */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 h-[300px]">
              <h3 className="text-lg font-bold text-slate-800 mb-4">支撑腾空比例</h3>
              <div className="space-y-6 pt-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-500">左脚触地时间</span>
                    <span className="font-bold text-slate-700">{METRICS.leftGroundTime}ms</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div
                      className="bg-blue-500 h-2.5 rounded-full"
                      style={{ width: `${METRICS.leftGroundTime / 4}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-500">右脚触地时间</span>
                    <span className="font-bold text-slate-700">{METRICS.rightGroundTime}ms</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5">
                    <div
                      className="bg-blue-400 h-2.5 rounded-full"
                      style={{ width: `${METRICS.rightGroundTime / 4}%` }}
                    />
                  </div>
                </div>
                <div className="bg-[#f4e4c1] bg-opacity-20 p-3 rounded-lg flex items-center gap-3">
                  <i className="fa-solid fa-scale-balanced text-slate-700" />
                  <div className="text-xs text-slate-600">
                    左右平衡度：
                    <span className="font-bold text-slate-800">{METRICS.balance}%</span>
                    （正常范围）
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 风险预警中心 */}
          <div
            className="col-span-4 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex flex-col"
            style={{ minHeight: '700px' }}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <i className="fa-solid fa-triangle-exclamation text-red-500" />
                风险预警中心
              </h3>
              <span className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded font-bold">
                {risks.length} 项待关注
              </span>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
              {risks.map((risk) => (
                <div
                  key={risk.id}
                  className="border border-slate-100 rounded-xl p-4 hover:shadow-md transition-shadow bg-slate-50 relative group"
                >
                  <div
                    className={`absolute left-0 top-4 bottom-4 w-1 rounded-r ${LEVEL_BAR[risk.level] ?? 'bg-gray-400'}`}
                  />
                  <div className="pl-3">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-slate-800">{risk.area}</h4>
                      <span
                        className={`text-xs px-2 py-0.5 rounded uppercase font-bold ${LEVEL_BADGE[risk.level] ?? 'bg-gray-100 text-gray-600'}`}
                      >
                        {LEVEL_LABEL[risk.level] ?? risk.level}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                      {risk.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => openDetailModal(risk)}
                      className="text-xs w-full py-2 rounded border border-slate-200 text-slate-600 hover:bg-[#f4e4c1] hover:text-slate-900 hover:border-[#f4e4c1] transition-colors font-semibold"
                    >
                      查看详情
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 text-center">
              <a href="#" className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
                查看历史评估报告
                <i className="fa-solid fa-chevron-right text-xs ml-1" />
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* ===== 弹窗 ===== */}
      <AddAnalysisModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => fetchRisks()}
      />
      <RiskDetailModal
        open={showDetailModal}
        risk={selectedRisk}
        onClose={() => setShowDetailModal(false)}
        onDownloadReport={() => alert('报告下载功能即将上线')}
        onRequestExpert={() => alert('专家预约功能即将上线')}
      />
    </div>
  );
}
