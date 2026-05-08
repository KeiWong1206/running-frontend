import * as echarts from 'echarts';
import { useEffect, useRef, useState } from 'react';
import AppNavbar from '../components/AppNavbar';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface CycleMetrics {
  strideLength: number;
  strideChange: number;
  contactTime: number;
  contactChange: number;
  flightRatio: number;
  consistency: '优秀' | '良好' | '一般';
}
interface Cycle {
  id: string;
  focus: string;
  dateRange: string;
  metrics: CycleMetrics;
  analysis: string;
}
interface MonthlyStats {
  distance: number;
  activeDays: number;
  bestPace: string;
  tags: string[];
}
interface TrainingLog {
  id: string;
  date: string;
  type: string;
  duration: string;
  distance: number;
  pace: string;
  heartRate: number;
  feeling: number;
}
interface MonthData {
  cycles: Cycle[];
  stats: MonthlyStats;
  logs: TrainingLog[];
  scoreData: number[];
  riskData: number[];
}

// ---------------------------------------------------------------------------
// Static mock data (deterministic, no Math.random)
// ---------------------------------------------------------------------------
const MONTHS = ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02'];

function makeCycles(m: string, rows: [string, string, number, number, number, number, number, '优秀' | '良好' | '一般', string][]): Cycle[] {
  return rows.map(([focus, range, sl, sc, ct, cc, fr, cons, analysis], i) => ({
    id: `${m}-${i}`,
    focus,
    dateRange: `${m}-${range}`,
    metrics: { strideLength: sl, strideChange: sc, contactTime: ct, contactChange: cc, flightRatio: fr, consistency: cons },
    analysis,
  }));
}

const MONTH_DATA: Record<string, MonthData> = {
  '2025-09': {
    scoreData: [72, 73, 74, 76, 78, 80, 82],
    riskData: [60, 70, 50, 65, 75],
    stats: { distance: 163, activeDays: 22, bestPace: "5'49\"", tags: ['落地优化', '步频稳定', '核心增强'] },
    cycles: makeCycles('2025-09', [
      ['落地缓冲控制', '1 至 09-7', 110, 2, 260, 3, 38, '一般', '本周期着重改善前脚掌落地冲击力，步幅有所增加，相比上个周期，在长距离后的姿态保持能力有明显提升。'],
      ['步频优化专项', '8 至 09-14', 112, 3, 255, 4, 40, '良好', '步频提升至174spm，触地时间略有缩短，姿态整体趋于稳定，在长距离后的姿态保持能力有明显提升。'],
      ['核心稳定性强化', '15 至 09-21', 114, 4, 248, 5, 42, '良好', '核心肌群激活明显改善，骨盆侧倾减少，相比上个周期，在长距离后的姿态保持能力有明显提升。'],
      ['耐力与姿态维持', '22 至 09-28', 116, 5, 242, 6, 43, '优秀', '本月最后一个周期，耐力提升明显，在长距离后的姿态维持能力有显著改善。'],
    ]),
    logs: [
      { id: 'l1', date: '2025-09-28', type: 'LSD长距离', duration: '63 min', distance: 10.3, pace: "6'07\"", heartRate: 154, feeling: 4 },
      { id: 'l2', date: '2025-09-25', type: '间歇跑',    duration: '45 min', distance: 7.5,  pace: "6'00\"", heartRate: 168, feeling: 4 },
      { id: 'l3', date: '2025-09-22', type: '轻松跑',    duration: '40 min', distance: 6.2,  pace: "6'27\"", heartRate: 143, feeling: 5 },
      { id: 'l4', date: '2025-09-18', type: 'LSD长距离', duration: '87 min', distance: 13.5, pace: "6'26\"", heartRate: 158, feeling: 3 },
      { id: 'l5', date: '2025-09-12', type: '节奏跑',    duration: '50 min', distance: 8.0,  pace: "6'15\"", heartRate: 162, feeling: 4 },
      { id: 'l6', date: '2025-09-5',  type: '轻松跑',    duration: '35 min', distance: 5.5,  pace: "6'21\"", heartRate: 148, feeling: 5 },
    ],
  },
  '2025-10': {
    scoreData: [73, 75, 76, 78, 80, 82, 84],
    riskData: [55, 65, 45, 60, 70],
    stats: { distance: 142, activeDays: 19, bestPace: "5'42\"", tags: ['触地优化', '步幅提升', '核心增强'] },
    cycles: makeCycles('2025-10', [
      ['核心稳定性强化', '1 至 10-7', 113, 3, 252, 4, 41, '良好', '核心训练效果持续，骨盆控制稳定性提高，在长距离后的姿态保持能力有明显提升。'],
      ['步频优化专项', '8 至 10-14', 115, 4, 246, 5, 42, '良好', '步频稳定在175spm以上，触地时间持续缩短，在长距离后的姿态保持能力有明显提升。'],
      ['摆臂协调性训练', '15 至 10-21', 117, 5, 240, 6, 44, '优秀', '摆臂幅度改善显著，跑步经济性提升，在长距离后的姿态保持能力有明显提升。'],
      ['耐力与姿态维持', '22 至 10-28', 118, 5, 238, 6, 45, '优秀', '月末周期表现优异，各项指标均达到近期最优水平。'],
    ]),
    logs: [
      { id: 'l1', date: '2025-10-27', type: 'LSD长距离', duration: '75 min', distance: 12.0, pace: "6'15\"", heartRate: 156, feeling: 4 },
      { id: 'l2', date: '2025-10-23', type: '间歇跑',    duration: '48 min', distance: 8.2,  pace: "5'52\"", heartRate: 172, feeling: 3 },
      { id: 'l3', date: '2025-10-19', type: '轻松跑',    duration: '42 min', distance: 6.8,  pace: "6'10\"", heartRate: 145, feeling: 5 },
      { id: 'l4', date: '2025-10-14', type: 'LSD长距离', duration: '90 min', distance: 14.5, pace: "6'12\"", heartRate: 160, feeling: 3 },
      { id: 'l5', date: '2025-10-9',  type: '节奏跑',    duration: '55 min', distance: 9.0,  pace: "6'07\"", heartRate: 165, feeling: 4 },
      { id: 'l6', date: '2025-10-3',  type: '轻松跑',    duration: '38 min', distance: 6.0,  pace: "6'20\"", heartRate: 142, feeling: 5 },
    ],
  },
  '2025-11': {
    scoreData: [75, 77, 78, 80, 82, 84, 86],
    riskData: [50, 60, 40, 55, 65],
    stats: { distance: 158, activeDays: 20, bestPace: "5'35\"", tags: ['膝盖负荷降', '触地优化', '步频稳定'] },
    cycles: makeCycles('2025-11', [
      ['落地缓冲控制', '1 至 11-7', 116, 4, 244, 5, 43, '良好', '落地缓冲进一步改善，足底压力分布更均匀，在长距离后的姿态保持能力有明显提升。'],
      ['核心稳定性强化', '8 至 11-14', 118, 5, 238, 6, 44, '优秀', '深层核心肌群强化效果突出，跑步稳定性显著提升，在长距离后的姿态保持能力有明显提升。'],
      ['步频优化专项', '15 至 11-21', 119, 5, 235, 7, 45, '优秀', '步频达到178spm，接近目标值，在长距离后的姿态保持能力有明显提升。'],
      ['耐力与姿态维持', '22 至 11-28', 120, 6, 232, 7, 46, '优秀', '本月整体训练质量较高，各项指标稳步提升，状态持续向好。'],
    ]),
    logs: [
      { id: 'l1', date: '2025-11-26', type: 'LSD长距离', duration: '80 min', distance: 13.0, pace: "6'09\"", heartRate: 155, feeling: 4 },
      { id: 'l2', date: '2025-11-21', type: '间歇跑',    duration: '50 min', distance: 9.0,  pace: "5'40\"", heartRate: 170, feeling: 4 },
      { id: 'l3', date: '2025-11-17', type: '轻松跑',    duration: '45 min', distance: 7.2,  pace: "6'15\"", heartRate: 143, feeling: 5 },
      { id: 'l4', date: '2025-11-12', type: 'LSD长距离', duration: '95 min', distance: 15.5, pace: "6'07\"", heartRate: 159, feeling: 3 },
      { id: 'l5', date: '2025-11-7',  type: '节奏跑',    duration: '58 min', distance: 9.5,  pace: "6'06\"", heartRate: 164, feeling: 4 },
      { id: 'l6', date: '2025-11-2',  type: '轻松跑',    duration: '40 min', distance: 6.5,  pace: "6'09\"", heartRate: 141, feeling: 5 },
    ],
  },
  '2025-12': {
    scoreData: [77, 78, 80, 82, 84, 86, 88],
    riskData: [45, 55, 35, 50, 58],
    stats: { distance: 175, activeDays: 21, bestPace: "5'22\"", tags: ['步幅提升', '核心增强', '步频稳定'] },
    cycles: makeCycles('2025-12', [
      ['摆臂协调性训练', '1 至 12-7', 118, 5, 238, 6, 44, '优秀', '摆臂优化成效持续，上下肢协调性改善明显，在长距离后的姿态保持能力有明显提升。'],
      ['落地缓冲控制', '8 至 12-14', 120, 6, 232, 7, 45, '优秀', '落地时足部缓冲更自然，地面反作用力利用率提升，在长距离后的姿态保持能力有明显提升。'],
      ['耐力与姿态维持', '15 至 12-21', 121, 6, 229, 8, 46, '优秀', '年末冲刺训练表现亮眼，耐力显著提升，在长距离后的姿态保持能力有明显提升。'],
    ]),
    logs: [
      { id: 'l1', date: '2025-12-28', type: 'LSD长距离', duration: '85 min', distance: 14.0, pace: "6'04\"", heartRate: 153, feeling: 4 },
      { id: 'l2', date: '2025-12-22', type: '间歇跑',    duration: '52 min', distance: 9.5,  pace: "5'28\"", heartRate: 169, feeling: 4 },
      { id: 'l3', date: '2025-12-18', type: '节奏跑',    duration: '60 min', distance: 10.0, pace: "6'00\"", heartRate: 163, feeling: 5 },
      { id: 'l4', date: '2025-12-14', type: 'LSD长距离', duration: '100 min', distance: 16.5, pace: "6'04\"", heartRate: 158, feeling: 3 },
      { id: 'l5', date: '2025-12-8',  type: '轻松跑',    duration: '42 min', distance: 6.8,  pace: "6'10\"", heartRate: 140, feeling: 5 },
      { id: 'l6', date: '2025-12-3',  type: '轻松跑',    duration: '38 min', distance: 6.2,  pace: "6'08\"", heartRate: 138, feeling: 5 },
    ],
  },
  '2026-01': {
    scoreData: [79, 80, 82, 84, 86, 88, 90],
    riskData: [38, 50, 28, 43, 52],
    stats: { distance: 120, activeDays: 16, bestPace: "4'55\"", tags: ['落地优化', '膝盖负荷降', '步频稳定'] },
    cycles: makeCycles('2026-01', [
      ['核心稳定性强化', '1 至 01-7', 115, 4, 224, 7, 45, '优秀', '核心训练与跑步动作整合效果突出，姿态稳定性大幅提升，在长距离后的姿态保持能力有明显提升。'],
      ['耐力与姿态维持', '8 至 01-14', 117, 5, 220, 8, 46, '优秀', '长距离耐力测试表现优异，全程姿态保持良好，在长距离后的姿态保持能力有明显提升。'],
      ['步频优化专项', '15 至 01-21', 118, 5, 218, 8, 47, '优秀', '步频稳定在180spm，达到训练目标，在长距离后的姿态保持能力有明显提升。'],
      ['摆臂协调性训练', '22 至 01-28', 119, 6, 215, 9, 48, '优秀', '本月整体训练水平达到周期内最高点，各指标创下阶段性最优记录。'],
    ]),
    logs: [
      { id: 'l1', date: '2026-01-27', type: 'LSD长距离', duration: '73 min', distance: 12.5, pace: "5'50\"", heartRate: 152, feeling: 5 },
      { id: 'l2', date: '2026-01-22', type: '间歇跑',    duration: '55 min', distance: 10.0, pace: "5'30\"", heartRate: 167, feeling: 4 },
      { id: 'l3', date: '2026-01-18', type: '轻松跑',    duration: '44 min', distance: 7.0,  pace: "6'17\"", heartRate: 139, feeling: 5 },
      { id: 'l4', date: '2026-01-13', type: 'LSD长距离', duration: '88 min', distance: 15.0, pace: "5'52\"", heartRate: 156, feeling: 4 },
      { id: 'l5', date: '2026-01-8',  type: '节奏跑',    duration: '62 min', distance: 10.5, pace: "5'54\"", heartRate: 162, feeling: 4 },
      { id: 'l6', date: '2026-01-3',  type: '轻松跑',    duration: '40 min', distance: 6.5,  pace: "6'09\"", heartRate: 137, feeling: 5 },
    ],
  },
  '2026-02': {
    scoreData: [82, 83, 84, 86, 88, 90, 92],
    riskData: [30, 45, 20, 35, 50],
    stats: { distance: 96, activeDays: 22, bestPace: "5'49\"", tags: ['触地优化', '膝盖负荷降', '步频稳定'] },
    cycles: makeCycles('2026-02', [
      ['核心稳定性强化', '1 至 02-7', 116, 5, 224, 4, 45, '良好', '核心稳定性训练持续深化，骨盆控制精准度提高，相比上个周期，在长距离后的姿态保持能力有明显提升。'],
      ['核心稳定性强化', '8 至 02-14', 107, 5, 260, 3, 33, '良好', '本周期核心激活更为主动，配合呼吸节律改善了躯干旋转控制，在长距离后的姿态保持能力有明显提升。'],
      ['耐力与姿态维持', '15 至 02-21', 115, 5, 241, 2, 45, '一般', '耐力训练阶段性目标完成，但疲劳积累对后半程姿态影响较大，建议加强恢复，相比上个周期，在长距离后的姿态保持能力有明显提升。'],
      ['摆臂协调性训练', '22 至 02-28', 117, 3, 259, 3, 45, '优秀', '摆臂协调性本月提升明显，上下肢配合更加流畅自然，在长距离后的姿态保持能力有明显提升。'],
    ]),
    logs: [
      { id: 'l1', date: '2026-02-25', type: 'LSD长距离', duration: '56 min', distance: 13.48, pace: "5'27\"", heartRate: 160, feeling: 4 },
      { id: 'l2', date: '2026-02-25', type: 'LSD长距离', duration: '87 min', distance: 10.3, pace: "6'7\"", heartRate: 164, feeling: 4 },
      { id: 'l3', date: '2026-02-24', type: '间歇跑',    duration: '89 min', distance: 9.64,  pace: "5'36\"", heartRate: 143, feeling: 4 },
      { id: 'l4', date: '2026-02-14', type: '轻松跑',    duration: '81 min', distance: 6.33,  pace: "5'21\"", heartRate: 149, feeling: 4 },
      { id: 'l5', date: '2026-02-5',  type: 'LSD长距离', duration: '63 min', distance: 6.3,   pace: "5'22\"", heartRate: 154, feeling: 4 },
      { id: 'l6', date: '2026-02-2',  type: '节奏跑',    duration: '71 min', distance: 7.18,  pace: "6'47\"", heartRate: 161, feeling: 4 },
    ],
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function typeBadgeClass(type: string) {
  if (type === 'LSD长距离') return 'bg-blue-100 text-blue-700';
  if (type === '间歇跑') return 'bg-red-100 text-red-700';
  return 'bg-green-100 text-green-700';
}

function Stars({ n }: { n: number }) {
  return (
    <div className="flex text-yellow-400 text-xs">
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={`fa-solid fa-star ${i <= n ? '' : 'text-slate-200'}`} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function TrackingPage() {
  const [currentMonth, setCurrentMonth] = useState('2026-02');

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState<Cycle | null>(null);
  const [fatigue, setFatigue] = useState(5);
  const [pain, setPain] = useState('无不适');
  const [notes, setNotes] = useState('');
  const [toast, setToast] = useState('');

  // Chart refs
  const scoreRef = useRef<HTMLDivElement>(null);
  const riskRef  = useRef<HTMLDivElement>(null);
  const scoreInst = useRef<echarts.ECharts | null>(null);
  const riskInst  = useRef<echarts.ECharts | null>(null);

  const data = MONTH_DATA[currentMonth];

  // Init charts on mount
  useEffect(() => {
    if (!scoreRef.current || !riskRef.current) return;

    scoreInst.current = echarts.init(scoreRef.current);
    riskInst.current  = echarts.init(riskRef.current);

    const onResize = () => {
      scoreInst.current?.resize();
      riskInst.current?.resize();
    };
    window.addEventListener('resize', onResize);

    applyChartData('2026-02');

    return () => {
      window.removeEventListener('resize', onResize);
      scoreInst.current?.dispose();
      riskInst.current?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update charts when month changes
  useEffect(() => {
    applyChartData(currentMonth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMonth]);

  function applyChartData(month: string) {
    const d = MONTH_DATA[month];
    if (!d) return;

    scoreInst.current?.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      },
      yAxis: { type: 'value', min: 60, max: 100 },
      series: [
        {
          name: '步态评分',
          type: 'line',
          smooth: true,
          symbol: 'none',
          itemStyle: { color: '#d97706' },
          lineStyle: { width: 3, color: '#d97706' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(244,228,193,0.5)' },
              { offset: 1, color: 'rgba(244,228,193,0.05)' },
            ]),
          },
          data: d.scoreData,
        },
      ],
    });

    riskInst.current?.setOption({
      tooltip: {},
      radar: {
        indicator: [
          { name: '膝盖负荷', max: 100 },
          { name: '脚踝冲击', max: 100 },
          { name: '髋部稳定性', max: 100 },
          { name: '跟腱拉力', max: 100 },
          { name: '足底压力', max: 100 },
        ],
        radius: '65%',
        splitArea: { areaStyle: { color: ['#f8f9fa', '#e9ecef'] } },
      },
      series: [
        {
          name: '伤病风险指数',
          type: 'radar',
          data: [
            {
              value: d.riskData,
              name: '当前风险',
              itemStyle: { color: '#10b981' },
              areaStyle: { color: 'rgba(16,185,129,0.2)' },
            },
            {
              value: [60, 70, 50, 65, 80],
              name: '历史平均',
              itemStyle: { color: '#94a3b8' },
              lineStyle: { type: 'dashed' },
            },
          ],
        },
      ],
    });
  }

  const openModal = (cycle: Cycle) => {
    setSelectedCycle(cycle);
    setFatigue(5);
    setPain('无不适');
    setNotes('');
    setModalOpen(true);
  };

  const submitFeedback = () => {
    setModalOpen(false);
    setToast('反馈已成功提交！');
    setTimeout(() => setToast(''), 3000);
  };

  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gray-50">
      <AppNavbar />

      <main className="max-w-[1440px] mx-auto px-8 pb-10" style={{ marginTop: '80px', paddingTop: '2rem' }}>

        {/* Page Header */}
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">训练效果追踪</h1>
            <p className="text-slate-500 mt-2">基于 V1.0 智能跑步体态分析算法生成的长期改善报告</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-[#f4e4c1]" />
              <span className="text-sm font-medium">步态评分提升</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-sm font-medium">伤病风险下降</span>
            </div>
          </div>
        </div>

        {/* Top Charts Row */}
        <div className="grid grid-cols-12 gap-6 mb-8">
          {/* Score trend */}
          <div className="col-span-8 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">累计步态评分提升趋势</h3>
              <div className="px-3 py-1 bg-[#f4e4c1] rounded text-slate-800 text-sm font-bold">
                总提升 +24%
              </div>
            </div>
            <div ref={scoreRef} style={{ width: '100%', height: '300px' }} />
          </div>

          {/* Risk radar */}
          <div className="col-span-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">伤病风险评估模型</h3>
              <i className="fa-solid fa-shield-heart text-emerald-500 text-xl" />
            </div>
            <div ref={riskRef} style={{ width: '100%', height: '300px' }} />
          </div>
        </div>

        {/* Monthly Timeline */}
        <div className="mb-8 overflow-x-auto pb-2">
          <div className="flex space-x-4 min-w-max">
            {MONTHS.map((m, idx) => (
              <button
                key={m}
                type="button"
                onClick={() => setCurrentMonth(m)}
                className={`px-6 py-3 rounded-lg font-bold transition-all duration-200 flex flex-col items-center min-w-[120px] ${
                  currentMonth === m
                    ? 'bg-slate-900 text-[#f4e4c1] shadow-lg scale-105'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span className="text-lg">{m}</span>
                <span className="text-xs mt-1 font-normal opacity-80">
                  {idx === MONTHS.length - 1 ? '进行中' : '已完成'}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-12 gap-8 mb-10">
          {/* Left: Cycles */}
          <div className="col-span-9 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center">
                <i className="fa-solid fa-stopwatch mr-2 text-slate-400" />
                {currentMonth} 训练周期分析
              </h2>
              <div className="text-sm text-slate-500">显示该月内的关键训练节点数据</div>
            </div>

            {data.cycles.map((cycle, index) => (
              <div
                key={cycle.id}
                className="bg-white rounded-xl p-6 shadow-sm border-l-4 border-[#f4e4c1] hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-lg text-slate-900">
                      第 {index + 1} 周期: {cycle.focus}
                    </h4>
                    <p className="text-sm text-slate-500">{cycle.dateRange}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal(cycle)}
                    className="px-4 py-2 bg-slate-100 hover:bg-[#f4e4c1] hover:text-slate-900 text-slate-600 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <i className="fa-regular fa-pen-to-square" />
                    添加反馈
                  </button>
                </div>

                {/* Metrics grid */}
                <div className="grid grid-cols-4 gap-6">
                  <div className="p-3 bg-slate-50 rounded border border-slate-100">
                    <p className="text-xs text-slate-500 mb-1">平均步幅 (cm)</p>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-slate-800">{cycle.metrics.strideLength}</span>
                      <span className="text-xs font-bold text-emerald-600 mb-1">
                        <i className="fa-solid fa-arrow-up" /> {cycle.metrics.strideChange}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-100">
                    <p className="text-xs text-slate-500 mb-1">触地时间 (ms)</p>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-slate-800">{cycle.metrics.contactTime}</span>
                      <span className="text-xs font-bold text-emerald-600 mb-1">
                        <i className="fa-solid fa-arrow-down" /> {cycle.metrics.contactChange}%
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-100">
                    <p className="text-xs text-slate-500 mb-1">腾空比例 (%)</p>
                    <div className="flex items-end gap-2">
                      <span className="text-2xl font-bold text-slate-800">{cycle.metrics.flightRatio}</span>
                      <span className="text-xs font-bold text-slate-400 mb-1">
                        <i className="fa-solid fa-minus" /> 持平
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-100 flex items-center justify-center relative overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-10 bg-cover bg-center"
                      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=400&fm=jpg&q=80')" }}
                    />
                    <span className="relative z-10 text-slate-700 font-semibold text-sm">
                      动作一致性:{' '}
                      <span className="text-[#bfa56f]">{cycle.metrics.consistency}</span>
                    </span>
                  </div>
                </div>

                {/* Analysis */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    <span className="font-bold text-slate-900">分析结论：</span>
                    {cycle.analysis}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Right: Monthly summary */}
          <div className="col-span-3">
            <div className="bg-slate-900 text-white p-6 rounded-xl shadow-lg h-full relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-6 text-[#f4e4c1]">本月综述</h3>
                <div className="space-y-6">
                  <div>
                    <p className="text-slate-400 text-sm">总跑量</p>
                    <p className="text-3xl font-bold">{data.stats.distance} km</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">活跃训练日</p>
                    <p className="text-3xl font-bold">{data.stats.activeDays} 天</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">最佳配速</p>
                    <p className="text-3xl font-bold">{data.stats.bestPace}</p>
                  </div>
                  <hr className="border-slate-700" />
                  <div>
                    <p className="text-slate-400 text-sm mb-2">主要改进点</p>
                    <div className="flex flex-wrap gap-2">
                      {data.stats.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-slate-800 text-[#f4e4c1] text-xs rounded border border-slate-700"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              {/* Decorative glow */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-[#f4e4c1] rounded-full opacity-10 blur-3xl" />
            </div>
          </div>
        </div>

        {/* Training Log Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-lg">详细训练日志</h3>
            <button
              type="button"
              className="text-sm text-slate-500 hover:text-[#d97706] transition-colors font-medium"
            >
              导出数据 <i className="fa-solid fa-download ml-1" />
            </button>
          </div>

          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-4">日期</th>
                <th className="px-6 py-4">训练类型</th>
                <th className="px-6 py-4">时长</th>
                <th className="px-6 py-4">距离 (km)</th>
                <th className="px-6 py-4">平均配速</th>
                <th className="px-6 py-4">平均心率</th>
                <th className="px-6 py-4">体感状态</th>
                <th className="px-6 py-4 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{log.date}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${typeBadgeClass(log.type)}`}>
                      {log.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{log.duration}</td>
                  <td className="px-6 py-4 text-slate-600">{log.distance}</td>
                  <td className="px-6 py-4 text-slate-600">{log.pace}</td>
                  <td className="px-6 py-4 text-slate-600">{log.heartRate} bpm</td>
                  <td className="px-6 py-4"><Stars n={log.feeling} /></td>
                  <td className="px-6 py-4 text-right">
                    <button type="button" className="text-slate-400 hover:text-slate-700 transition-colors text-sm">
                      详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* ── Feedback Modal ── */}
      {modalOpen && selectedCycle && (
        <div className="fixed inset-0 z-[9999] overflow-y-auto" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity" onClick={() => setModalOpen(false)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl sm:max-w-lg w-full z-10">
              {/* Modal body */}
              <div className="bg-white px-6 pt-6 pb-4">
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-[#f4e4c1]">
                    <i className="fa-regular fa-comment-dots text-slate-800 text-lg" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900">添加训练反馈</h3>
                    <p className="text-sm text-slate-500 mb-5">针对周期: {selectedCycle.focus}</p>

                    <div className="space-y-5">
                      {/* Fatigue slider */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          身体疲劳度 (1-10) — 当前: {fatigue}
                        </label>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          value={fatigue}
                          onChange={(e) => setFatigue(Number(e.target.value))}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-400"
                        />
                        <div className="flex justify-between text-xs text-slate-400 mt-1">
                          <span>轻松</span>
                          <span>极度疲劳</span>
                        </div>
                      </div>

                      {/* Pain radios */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">是否有不适或伤痛?</label>
                        <div className="flex gap-5">
                          {['无不适', '轻微酸痛', '明显疼痛'].map((opt) => (
                            <label key={opt} className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="radio"
                                name="pain"
                                checked={pain === opt}
                                onChange={() => setPain(opt)}
                                className="text-amber-400 focus:ring-amber-400"
                              />
                              <span className="text-sm text-slate-600">{opt}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Notes */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">主观感受备注</label>
                        <textarea
                          rows={3}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="请记录您的训练感受、鞋具更换情况等..."
                          className="w-full rounded-md border border-slate-300 shadow-sm focus:border-[#f4e4c1] focus:ring focus:ring-[#f4e4c1] focus:ring-opacity-50 p-2 text-sm resize-none focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal footer */}
              <div className="bg-slate-50 px-6 py-4 flex flex-row-reverse gap-3">
                <button
                  type="button"
                  onClick={submitFeedback}
                  className="inline-flex justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-[#f4e4c1] shadow-sm hover:bg-slate-800"
                >
                  提交反馈
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex justify-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[99999] bg-slate-900 text-white text-sm px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3">
          <i className="fas fa-check-circle text-green-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
