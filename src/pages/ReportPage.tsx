import * as echarts from 'echarts';
import { useEffect, useRef, useState } from 'react';
import AppNavbar from '../components/AppNavbar';
import { useAuthStore } from '../store/useAuthStore';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type Priority = 'High' | 'Medium' | 'Low';
type SuggType = 'risk' | 'training' | 'recovery';

interface SuggestionItem {
  id: number;
  title: string;
  content: string;
  priority: Priority;
  type: SuggType;
  tags: string[];
}

// ---------------------------------------------------------------------------
// Static mock data
// ---------------------------------------------------------------------------
const OVERALL_SCORE = 86;
const REPORT_ID = 'RP-C055FSW9';
const MOCK_USER = {
  gender: '男',
  age: 32,
  height: 175,
  weight: 68,
  runningYears: 6,
};

const DEFAULT_SUGGESTIONS: SuggestionItem[] = [
  {
    id: 0,
    title: '步频优化建议',
    content:
      '监测数据显示您的平均步频为165spm，略低于理想区间（170-180spm）。建议使用节拍器辅助训练，逐步提高步频，以减少触地时间和关节冲击。',
    priority: 'Medium',
    type: 'training',
    tags: ['效率', '节奏'],
  },
  {
    id: 1,
    title: '左膝内扣风险预警',
    content:
      '在支撑期发现左膝存在约8度的内扣现象（膝外翻）。这可能是臀中肌力量不足导致的。长期如此会增加髌股关节疼痛风险。建议增加侧卧抬腿和弹力带横向行走练习。',
    priority: 'High',
    type: 'risk',
    tags: ['损伤预防', '膝关节'],
  },
  {
    id: 2,
    title: '核心肌群加强计划',
    content:
      '跑步后期躯干稳定性下降，表现为骨盆过度摆动。建议每周进行2-3次核心力量训练，包括平板支撑、死虫式等动作，以维持跑姿稳定。',
    priority: 'Low',
    type: 'training',
    tags: ['力量', '稳定性'],
  },
  {
    id: 3,
    title: '着地方式调整',
    content:
      '您的着地方式倾向于脚跟重着地，且着地点在身体重心前方过远。尝试略微前倾身体，让脚落在臀部正下方，利用足弓的自然减震功能。',
    priority: 'Low',
    type: 'training',
    tags: ['缓冲', '足部'],
  },
  {
    id: 4,
    title: '髋关节灵活性改善',
    content:
      '髋关节伸展幅度受限，影响了蹬地发力效果。建议跑前进行动态髋部拉伸，跑后坚持进行髂腰肌和股直肌的静态拉伸。',
    priority: 'Low',
    type: 'recovery',
    tags: ['柔韧性', '拉伸'],
  },
  {
    id: 5,
    title: '垂直振幅过大',
    content:
      '垂直振幅达到了10cm，垂直比过高意味着能量过多消耗在向上跳跃而非向前推进。请尝试想象头顶有天花板，保持头部高度平稳。',
    priority: 'High',
    type: 'risk',
    tags: ['能耗', '关节压力'],
  },
  {
    id: 6,
    title: '跑后放松指南',
    content:
      '根据本次测试数据，建议您关注该指标的变化趋势，并配合相应的辅助训练。保持规律的休息和营养摄入也是提升运动表现的关键。',
    priority: 'Low',
    type: 'recovery',
    tags: ['恢复', '筋膜'],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getScoreLevel(score: number) {
  if (score >= 90) return '精英跑者';
  if (score >= 80) return '优秀';
  if (score >= 70) return '良好';
  return '需改进';
}

function scoreLevelColor(score: number) {
  if (score >= 85) return 'bg-green-100 text-green-700';
  if (score >= 70) return 'bg-yellow-100 text-yellow-700';
  return 'bg-red-100 text-red-700';
}

function priorityClass(p: Priority) {
  if (p === 'High') return 'bg-red-100 text-red-600';
  if (p === 'Medium') return 'bg-yellow-100 text-yellow-600';
  return 'bg-green-100 text-green-600';
}

function priorityLabel(p: Priority) {
  if (p === 'High') return '高优先级';
  if (p === 'Medium') return '中优先级';
  return '低优先级';
}

function typeIconClass(t: SuggType) {
  if (t === 'risk') return 'bg-red-500';
  if (t === 'training') return 'bg-blue-500';
  return 'bg-green-500';
}

function typeIcon(t: SuggType) {
  if (t === 'risk') return 'fa-heart-crack';
  if (t === 'training') return 'fa-person-running';
  return 'fa-spa';
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function ReportPage() {
  const user = useAuthStore((s) => s.user);

  // ── Suggestions state ──────────────────────────────────────────────────────
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>(DEFAULT_SUGGESTIONS);

  // ── Edit modal ─────────────────────────────────────────────────────────────
  const [showEdit, setShowEdit] = useState(false);
  const [editItem, setEditItem] = useState<SuggestionItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('Medium');

  const openEdit = (item: SuggestionItem) => {
    setEditItem(item);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditPriority(item.priority);
    setShowEdit(true);
  };

  const saveEdit = () => {
    if (!editItem) return;
    setSuggestions((prev) =>
      prev.map((s) =>
        s.id === editItem.id
          ? { ...s, title: editTitle, content: editContent, priority: editPriority }
          : s,
      ),
    );
    setShowEdit(false);
  };

  // ── Export modal ───────────────────────────────────────────────────────────
  const [showExport, setShowExport] = useState(false);
  const [exportChecks, setExportChecks] = useState({
    basic: true,
    chart: true,
    detail: true,
    raw: false,
  });
  const [exportStyle, setExportStyle] = useState('standard');
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  const handleExport = () => {
    setExporting(true);
    setExportDone(false);
    setTimeout(() => {
      setExporting(false);
      setExportDone(true);
      setTimeout(() => {
        setShowExport(false);
        setExportDone(false);
      }, 800);
    }, 1500);
  };

  // ── Radar Chart ────────────────────────────────────────────────────────────
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInst = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    chartInst.current = echarts.init(chartRef.current);

    chartInst.current.setOption({
      color: ['#d4b47c', '#9ca3af'],
      tooltip: {},
      legend: { data: ['我的数据', '行业平均'], bottom: 0 },
      radar: {
        indicator: [
          { name: '步频', max: 200 },
          { name: '步幅', max: 1.5 },
          { name: '触地时间', max: 300 },
          { name: '腾空时间', max: 200 },
          { name: '垂直振幅', max: 15 },
          { name: '左右平衡', max: 100 },
        ],
        center: ['50%', '50%'],
        radius: '65%',
        splitNumber: 5,
        axisName: { color: '#666' },
        splitArea: {
          areaStyle: {
            color: ['#fdfbf6', '#fdfbf6', '#fdfbf6', '#fdfbf6'],
            shadowColor: 'rgba(0,0,0,0.1)',
            shadowBlur: 10,
          },
        },
      },
      series: [
        {
          name: '步态参数对比',
          type: 'radar',
          data: [
            {
              value: [172, 1.1, 240, 110, 9.5, 98],
              name: '我的数据',
              areaStyle: {
                color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                  { offset: 0, color: 'rgba(212,180,124,0.5)' },
                  { offset: 1, color: 'rgba(212,180,124,0.1)' },
                ]),
              },
            },
            {
              value: [160, 0.9, 260, 90, 11, 95],
              name: '行业平均',
              lineStyle: { type: 'dashed' },
            },
          ],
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
  }, []);

  // ── Render ─────────────────────────────────────────────────────────────────
  const assessmentDate = new Date().toLocaleString('zh-CN', { hour12: false });

  return (
    <div className="min-h-screen bg-gray-100">
      <AppNavbar />

      <main
        className="w-[1280px] mx-auto p-8"
        style={{ marginTop: '80px' }}
      >
        {/* ── Hero Banner ── */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6 relative">
          {/* Background image */}
          <div className="absolute inset-0 z-0">
            <img
              src="https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=1280&fm=jpg&q=80"
              alt="bg"
              className="w-full h-full object-cover opacity-10"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-transparent" />
          </div>

          <div className="relative z-10 p-8 flex justify-between items-center">
            {/* Left: User info */}
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 rounded-full border-4 border-[#f4e4c1] overflow-hidden shadow-lg flex-shrink-0 bg-gradient-to-br from-[#1E293B] to-[#334155] flex items-center justify-center">
                <i className="fa-solid fa-user text-[#E2E8F0] text-3xl" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  {user?.username || 'RunMaster'}
                </h1>
                <div className="flex space-x-6 text-gray-600 text-sm">
                  <div className="flex items-center">
                    <i className="fa-solid fa-venus-mars mr-2 w-4 text-center" />
                    {MOCK_USER.gender} / {MOCK_USER.age}岁
                  </div>
                  <div className="flex items-center">
                    <i className="fa-solid fa-ruler-vertical mr-2 w-4 text-center" />
                    {MOCK_USER.height}cm
                  </div>
                  <div className="flex items-center">
                    <i className="fa-solid fa-weight-hanging mr-2 w-4 text-center" />
                    {MOCK_USER.weight}kg
                  </div>
                  <div className="flex items-center">
                    <i className="fa-solid fa-stopwatch mr-2 w-4 text-center" />
                    跑龄: {MOCK_USER.runningYears}年
                  </div>
                </div>
                <div className="mt-3 flex items-center text-gray-500 text-xs gap-3">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    报告编号: {REPORT_ID}
                  </span>
                  <span>检测时间: {assessmentDate}</span>
                </div>
              </div>
            </div>

            {/* Right: Score circle */}
            <div className="text-center flex-shrink-0">
              <div className="relative w-32 h-32 flex items-center justify-center rounded-full border-8 border-[#f4e4c1] bg-white shadow-inner">
                <div>
                  <div className="text-4xl font-extrabold text-gray-800">{OVERALL_SCORE}</div>
                  <div className="text-xs text-gray-500 uppercase font-semibold mt-1">综合评分</div>
                </div>
              </div>
              <div
                className={`mt-2 text-sm font-medium px-3 py-1 rounded-full inline-block ${scoreLevelColor(OVERALL_SCORE)}`}
              >
                {getScoreLevel(OVERALL_SCORE)}
              </div>
            </div>
          </div>
        </div>

        {/* ── Main Grid ── */}
        <div className="grid grid-cols-12 gap-6 h-[700px]">
          {/* Left: Radar chart */}
          <div className="col-span-5 bg-white rounded-xl shadow-sm p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800 border-l-4 border-[#f4e4c1] pl-3">
                步态参数多维分析
              </h2>
              <button
                type="button"
                title="查看参数说明"
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="fa-regular fa-circle-question" />
              </button>
            </div>

            {/* Chart */}
            <div className="flex-1 relative w-full min-h-[400px]">
              <div ref={chartRef} style={{ width: '100%', height: '100%' }} />
            </div>

            {/* Observations */}
            <div className="mt-4 bg-gray-50 p-4 rounded-lg border border-gray-100 text-sm text-gray-600 space-y-2">
              <div className="flex items-start">
                <i className="fa-solid fa-chart-line mt-1 mr-2 text-[#d4b47c] flex-shrink-0" />
                <p>
                  您的<span className="font-bold text-gray-800">触地时间</span>
                  明显优于行业平均水平，说明您的跑步效率较高。
                </p>
              </div>
              <div className="flex items-start">
                <i className="fa-solid fa-triangle-exclamation mt-1 mr-2 text-orange-400 flex-shrink-0" />
                <p>
                  注意<span className="font-bold text-gray-800">垂直振幅</span>
                  略高，这可能会增加能量消耗并增加关节压力。
                </p>
              </div>
            </div>
          </div>

          {/* Right: Suggestions */}
          <div className="col-span-7 bg-white rounded-xl shadow-sm p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800 border-l-4 border-[#f4e4c1] pl-3">
                个性化改进建议
              </h2>
              <span className="px-3 py-1 bg-gray-100 text-xs text-gray-500 rounded-full">
                基于AI算法生成
              </span>
            </div>

            {/* Scrollable suggestion list */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#d4b47c] [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-track]:bg-gray-100">
              {suggestions.map((item) => (
                <div
                  key={item.id}
                  className="border rounded-lg p-5 hover:shadow-md transition-shadow duration-200 bg-white"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center">
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 text-white flex-shrink-0 ${typeIconClass(item.type)}`}
                      >
                        <i className={`fa-solid ${typeIcon(item.type)}`} />
                      </span>
                      <h3 className="font-bold text-gray-800 text-lg">{item.title}</h3>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded flex-shrink-0 ${priorityClass(item.priority)}`}
                    >
                      {priorityLabel(item.priority)}
                    </span>
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed mb-3 pl-11">
                    {item.content}
                  </p>

                  <div className="pl-11 flex justify-between items-center">
                    <div className="text-xs text-gray-400">
                      <i className="fa-solid fa-tags mr-1" />
                      {item.tags.join(', ')}
                    </div>
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="text-gray-400 hover:text-blue-600 px-3 py-1 rounded hover:bg-blue-50 transition-colors text-sm flex items-center"
                    >
                      <i className="fa-solid fa-pen-to-square mr-1" />
                      编辑
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Bottom Bar ── */}
        <div className="mt-6 bg-white p-4 rounded-xl shadow-sm flex justify-between items-center">
          <div className="text-sm text-gray-500">
            <i className="fa-solid fa-circle-info mr-2 text-blue-400" />
            本报告由 智能跑步体态分析软件 V1.0 自动生成，仅供参考。
          </div>
          <div className="flex space-x-4">
            <button
              type="button"
              className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 font-medium transition-colors flex items-center shadow-sm"
            >
              <i className="fa-solid fa-share-nodes mr-2" />
              分享报告
            </button>
            <button
              type="button"
              onClick={() => setShowExport(true)}
              className="px-6 py-2.5 rounded-lg bg-[#f4e4c1] text-[#4b3b20] hover:bg-[#eaddc0] font-bold shadow-md flex items-center transition-all hover:-translate-y-px"
            >
              <i className="fa-solid fa-file-pdf mr-2" />
              导出PDF报告
            </button>
          </div>
        </div>
      </main>

      {/* ── Edit Suggestion Modal ── */}
      {showEdit && editItem && (
        <div className="fixed inset-0 z-[9999] overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div
              className="fixed inset-0 bg-gray-500/75 transition-opacity"
              onClick={() => setShowEdit(false)}
            />
            <div className="relative bg-white rounded-lg text-left overflow-hidden shadow-xl w-full max-w-lg z-10">
              <div className="bg-white px-6 pt-6 pb-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <i className="fa-solid fa-pen text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">编辑建议内容</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          标题
                        </label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#f4e4c1] focus:border-[#f4e4c1] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          建议详情
                        </label>
                        <textarea
                          rows={4}
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#f4e4c1] focus:border-[#f4e4c1] text-sm resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          优先级
                        </label>
                        <div className="flex space-x-4">
                          {(['High', 'Medium', 'Low'] as Priority[]).map((p) => (
                            <label key={p} className="inline-flex items-center cursor-pointer">
                              <input
                                type="radio"
                                name="priority"
                                value={p}
                                checked={editPriority === p}
                                onChange={() => setEditPriority(p)}
                                className="mr-2 accent-blue-600"
                              />
                              <span className="text-sm">
                                {p === 'High' ? '高' : p === 'Medium' ? '中' : '低'}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-6 py-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  className="px-4 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={saveEdit}
                  className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
                >
                  保存修改
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Export PDF Modal ── */}
      {showExport && (
        <div className="fixed inset-0 z-[9999] overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div
              className="fixed inset-0 bg-gray-500/75 transition-opacity"
              onClick={() => !exporting && setShowExport(false)}
            />
            <div className="relative bg-white rounded-lg text-left overflow-hidden shadow-xl w-full max-w-lg z-10">
              <div className="bg-white px-6 pt-6 pb-4">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#f4e4c1] flex items-center justify-center">
                    <i className="fa-solid fa-file-export text-[#4b3b20]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">导出报告设置</h3>
                    <p className="text-sm text-gray-500 mb-4">
                      请选择需要包含在PDF报告中的内容模块：
                    </p>
                    <div className="space-y-3">
                      {(
                        [
                          { key: 'basic', label: '用户基本信息与评分' },
                          { key: 'chart', label: '步态雷达图分析' },
                          { key: 'detail', label: '详细改进建议清单' },
                          { key: 'raw', label: '原始数据附录' },
                        ] as { key: keyof typeof exportChecks; label: string }[]
                      ).map(({ key, label }) => (
                        <div key={key} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`chk-${key}`}
                            checked={exportChecks[key]}
                            onChange={() =>
                              setExportChecks((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="h-4 w-4 accent-[#d4b47c] border-gray-300 rounded"
                          />
                          <label
                            htmlFor={`chk-${key}`}
                            className="ml-3 text-sm font-medium text-gray-700 cursor-pointer"
                          >
                            {label}
                          </label>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        报告样式
                      </label>
                      <select
                        value={exportStyle}
                        onChange={(e) => setExportStyle(e.target.value)}
                        className="w-full pl-3 pr-10 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-[#f4e4c1] focus:border-[#f4e4c1]"
                      >
                        <option value="standard">标准专业版（推荐）</option>
                        <option value="minimal">极简打印版</option>
                        <option value="research">详细科研版</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-6 py-3 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowExport(false)}
                  disabled={exporting}
                  className="px-4 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={exporting || exportDone}
                  className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${
                    exportDone
                      ? 'bg-green-500 text-white'
                      : 'bg-[#f4e4c1] text-[#4b3b20] hover:bg-[#eaddc0]'
                  } disabled:opacity-75 disabled:cursor-not-allowed`}
                >
                  {exportDone ? (
                    <>
                      <i className="fa-solid fa-check" />
                      下载成功
                    </>
                  ) : exporting ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-download" />
                      确认导出
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
