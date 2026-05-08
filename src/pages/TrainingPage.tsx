import { useMemo, useState } from 'react';
import AppNavbar from '../components/AppNavbar';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface TrainingItem {
  id: number;
  title: string;
  defectType: string;
  tag: string;
  description: string;
  audience: string;
  precaution: string;
  duration: string;
  hasImage: boolean;
  imageUrl: string;
}

interface CalendarTask {
  id: string;
  name: string;
  completed: boolean;
}

interface CalendarDay {
  weekday: string;
  date: string;
  isToday: boolean;
  tasks: CalendarTask[];
}

// ---------------------------------------------------------------------------
// Static mock data
// ---------------------------------------------------------------------------
const TAGS = ['全部', '膝盖保护', '脚踝稳定', '步幅提升', '核心增强', '落地缓冲'];

const TRAINING_ITEMS: TrainingItem[] = [
  {
    id: 1,
    title: '单腿深蹲稳定性训练',
    defectType: '步幅过低',
    tag: '膝盖保护',
    description: '通过单腿深蹲动作模式，强化膝关节稳定肌群，改善下肢力学对线，减少跑步时膝盖内扣趋势。',
    audience: '初级跑者',
    precaution: '膝关节不适者请降低蹲深',
    duration: '5 min',
    hasImage: true,
    imageUrl: 'https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=400&fm=jpg&q=80',
  },
  {
    id: 2,
    title: '弹力带脚踝背屈强化',
    defectType: '脚踝不稳',
    tag: '脚踝稳定',
    description: '利用弹力带增加阻力，专项强化踝关节背屈力量与稳定性，减少落地时的旋前代偿现象。',
    audience: '马拉松备赛者',
    precaution: '注意保持核心稳定，避免代偿',
    duration: '15 min',
    hasImage: false,
    imageUrl: '',
  },
  {
    id: 3,
    title: '核心抗旋力量训练',
    defectType: '摆臂不协调',
    tag: '核心增强',
    description: '针对跑步中躯干旋转稳定不足，通过抗旋动作模式加强深层核心肌群，改善摆臂效率。',
    audience: '全阶段跑者',
    precaution: '避免屏气，保持均匀呼吸',
    duration: '10 min',
    hasImage: false,
    imageUrl: '',
  },
  {
    id: 4,
    title: '高抬腿步频专项练习',
    defectType: '步频过低',
    tag: '步幅提升',
    description: '通过原地高抬腿和移动式高抬腿训练，提升神经肌肉激活速度，目标步频达到180spm。',
    audience: '初级跑者',
    precaution: '初学者先从低强度开始，循序渐进',
    duration: '9 min',
    hasImage: false,
    imageUrl: '',
  },
  {
    id: 5,
    title: '臀中肌激活与强化',
    defectType: '骨盆前倾',
    tag: '核心增强',
    description: '侧卧蚌式开合、单腿臀桥等动作激活臀中肌，提高骨盆稳定性，减少跑步中的骨盆侧倾。',
    audience: '伤痛恢复期',
    precaution: '感到臀部酸胀说明激活有效',
    duration: '20 min',
    hasImage: false,
    imageUrl: '',
  },
  {
    id: 6,
    title: '赤足草地平衡训练',
    defectType: '触地时间过长',
    tag: '落地缓冲',
    description: '赤足在软地面进行单脚站立与踝关节本体感觉训练，优化落地时的足底缓冲机制。',
    audience: '全阶段跑者',
    precaution: '避免在硬地面赤足训练',
    duration: '18 min',
    hasImage: false,
    imageUrl: '',
  },
  {
    id: 7,
    title: '弓步蹲转体控制',
    defectType: '膝盖内扣',
    tag: '膝盖保护',
    description: '在弓步蹲基础上加入上肢旋转动作，强化髋膝踝三关节协同控制能力，纠正膝内扣问题。',
    audience: '马拉松备赛者',
    precaution: '保持前膝不超过脚尖',
    duration: '14 min',
    hasImage: false,
    imageUrl: '',
  },
  {
    id: 8,
    title: '跳箱爆发力训练',
    defectType: '骨盆不稳',
    tag: '落地缓冲',
    description: '利用跳箱进行跳跃落地训练，强化下肢爆发力与落地缓冲能力，改善触地时间和地面反作用力。',
    audience: '全阶段跑者',
    precaution: '确保落地时双膝对准脚尖方向',
    duration: '13 min',
    hasImage: false,
    imageUrl: '',
  },
];

const CALENDAR_DAYS: CalendarDay[] = [
  {
    weekday: '周一',
    date: '5/4',
    isToday: false,
    tasks: [
      { id: 'c1', name: '核心激活', completed: true },
      { id: 'c2', name: '脚踝稳定性', completed: true },
    ],
  },
  {
    weekday: '周二',
    date: '5/5',
    isToday: false,
    tasks: [
      { id: 'c3', name: '臀桥3组', completed: true },
      { id: 'c4', name: '泡沫轴放松', completed: true },
    ],
  },
  {
    weekday: '周三',
    date: '5/6',
    isToday: false,
    tasks: [
      { id: 'c5', name: '3km慢跑', completed: true },
      { id: 'c6', name: '脚踝稳定性', completed: true },
    ],
  },
  {
    weekday: '周四',
    date: '5/7',
    isToday: false,
    tasks: [
      { id: 'c7', name: '核心激活', completed: true },
      { id: 'c8', name: '臀桥3组', completed: true },
    ],
  },
  {
    weekday: '周五',
    date: '5/8',
    isToday: true,
    tasks: [
      { id: 'c9',  name: '3km慢跑',   completed: true },
      { id: 'c10', name: '核心激活',   completed: false },
      { id: 'c11', name: '泡沫轴放松', completed: false },
    ],
  },
  {
    weekday: '周六',
    date: '5/9',
    isToday: false,
    tasks: [
      { id: 'c12', name: '3km慢跑',  completed: false },
      { id: 'c13', name: '核心激活', completed: false },
    ],
  },
  {
    weekday: '周日',
    date: '5/10',
    isToday: false,
    tasks: [
      { id: 'c14', name: '脚踝稳定性', completed: false },
    ],
  },
];

type PlanCycle = '1week' | '4week' | '12week';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function TrainingPage() {
  const [selectedTag, setSelectedTag] = useState('全部');
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TrainingItem | null>(null);
  const [planCycle, setPlanCycle] = useState<PlanCycle>('4week');
  const [planGoal, setPlanGoal] = useState('改善体态缺陷');
  const [planTime, setPlanTime] = useState('19:00');
  const [toast, setToast] = useState('');

  const filteredItems = useMemo(
    () =>
      selectedTag === '全部'
        ? TRAINING_ITEMS
        : TRAINING_ITEMS.filter((item) => item.tag === selectedTag),
    [selectedTag],
  );

  const openModal = (item: TrainingItem) => {
    setSelectedItem(item);
    setPlanCycle('4week');
    setPlanGoal('改善体态缺陷');
    setPlanTime('19:00');
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const confirmPlan = () => {
    setShowModal(false);
    setToast(`已将"${selectedItem?.title}"添加至训练计划`);
    setTimeout(() => setToast(''), 3000);
  };

  const cycleOptions: { value: PlanCycle; label: string }[] = [
    { value: '1week', label: '1周冲刺' },
    { value: '4week', label: '4周进阶' },
    { value: '12week', label: '12周长期' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <AppNavbar />

      <main className="max-w-[1440px] mx-auto px-8 pb-10" style={{ marginTop: '80px', paddingTop: '2rem' }}>
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">训练建议生成</h1>
          <p className="text-gray-600">根据您的步态分析结果，智能聚合专项训练方案，助您科学提升跑步表现。</p>
        </div>

        {/* Tag Filter */}
        <div className="mb-8 flex flex-wrap gap-3 items-center">
          <div className="text-gray-500 font-medium mr-2">
            <i className="fas fa-filter mr-2" />
            按标签筛选:
          </div>
          {TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors duration-200 border ${
                selectedTag === tag
                  ? 'bg-[#f4e4c1] text-gray-900 border-[#f4e4c1] shadow-sm'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Training Cards Grid */}
        <div className="grid grid-cols-3 gap-6 mb-12">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col"
            >
              {/* Card Image */}
              <div className="h-48 relative bg-gray-200 group cursor-pointer">
                {item.hasImage ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-400">
                    <i className="fas fa-dumbbell text-4xl" />
                  </div>
                )}
                {/* Play button overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110">
                    <i className="fas fa-play text-[#5c4b2b] ml-1" />
                  </div>
                </div>
                {/* Duration badge */}
                <div className="absolute bottom-3 right-3 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                  {item.duration}
                </div>
                {/* Defect type badge */}
                <div className="absolute top-3 left-3 bg-[#f4e4c1] text-gray-900 text-xs font-bold px-3 py-1 rounded-md shadow-sm border border-white">
                  {item.defectType}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">{item.title}</h3>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{item.description}</p>

                {/* Info box */}
                <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 space-y-2 mb-4">
                  <div className="flex items-start">
                    <i className="fas fa-users w-5 text-center mt-0.5 text-blue-500" />
                    <span className="ml-2 flex-1">
                      <strong className="text-gray-800">适用人群：</strong>
                      {item.audience}
                    </span>
                  </div>
                  <div className="flex items-start">
                    <i className="fas fa-exclamation-circle w-5 text-center mt-0.5 text-amber-500" />
                    <span className="ml-2 flex-1">
                      <strong className="text-gray-800">注意事项：</strong>
                      {item.precaution}
                    </span>
                  </div>
                </div>

                {/* Add button */}
                <div className="mt-auto pt-2">
                  <button
                    type="button"
                    onClick={() => openModal(item)}
                    className="w-full py-2.5 rounded-lg bg-[#f4e4c1] hover:bg-[#eaddc5] text-gray-900 font-semibold text-sm transition-colors flex items-center justify-center gap-2 border border-yellow-200"
                  >
                    <i className="fas fa-plus-circle" />
                    添加至训练计划
                  </button>
                </div>
              </div>
            </div>
          ))}

          {filteredItems.length === 0 && (
            <div className="col-span-3 text-center py-20 text-gray-400">
              <i className="fas fa-search text-4xl mb-3 block" />
              暂无该标签下的训练建议
            </div>
          )}
        </div>

        {/* Weekly Calendar Tracker */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <i className="fas fa-calendar-check text-green-600 mr-2" />
              当前训练任务追踪
            </h2>
            <div className="text-sm text-gray-500">
              <span className="mr-4">
                <i className="fas fa-check-circle text-green-500 mr-1" />已完成
              </span>
              <span>
                <i className="far fa-circle text-gray-300 mr-1" />待完成
              </span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-4">
            {CALENDAR_DAYS.map((day) => (
              <div
                key={day.date}
                className={`flex flex-col border rounded-lg p-3 transition-colors ${
                  day.isToday
                    ? 'border-[#f4e4c1] bg-[#fdf8ef]'
                    : 'border-gray-100 bg-gray-50'
                }`}
              >
                {/* Day header */}
                <div className="text-center mb-3">
                  <div className="text-xs text-gray-500 uppercase mb-1">{day.weekday}</div>
                  <div className={`text-lg font-bold ${day.isToday ? 'text-[#5c4b2b]' : 'text-gray-800'}`}>
                    {day.date}
                  </div>
                </div>

                {/* Tasks */}
                <div className="space-y-2 flex-1">
                  {day.tasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center p-2 rounded bg-white border border-gray-100 shadow-sm cursor-pointer group hover:border-blue-200"
                    >
                      <div className="flex-shrink-0 mr-2 text-lg">
                        {task.completed ? (
                          <i className="fas fa-check-circle text-green-500" />
                        ) : (
                          <i className="far fa-circle text-gray-300 group-hover:text-blue-400" />
                        )}
                      </div>
                      <div className={`text-xs truncate ${task.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                        {task.name}
                      </div>
                    </div>
                  ))}
                  {day.tasks.length === 0 && (
                    <div className="text-center py-4 text-xs text-gray-400 italic">无训练计划</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* ── Plan Modal ── */}
      {showModal && selectedItem && (
        <div className="fixed inset-0 z-[9999] overflow-y-auto" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <div className="fixed inset-0 bg-gray-900 bg-opacity-50 transition-opacity" onClick={closeModal} />

          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="relative bg-white rounded-2xl text-left overflow-hidden shadow-xl w-full max-w-lg z-10">
              {/* Modal Header */}
              <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-gray-900">定制训练计划</h3>
                <button
                  type="button"
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-500 focus:outline-none"
                >
                  <i className="fas fa-times" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="px-6 py-6">
                {/* Item preview */}
                <div className="mb-4 bg-yellow-50 border border-yellow-100 rounded-lg p-3 flex items-start gap-3">
                  <div className="w-12 h-12 rounded bg-yellow-100 flex-shrink-0 flex items-center justify-center text-yellow-600">
                    <i className="fas fa-running text-xl" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">{selectedItem.title}</h4>
                    <p className="text-xs text-gray-500 mt-1">
                      针对 <span className="font-medium">{selectedItem.defectType}</span> 问题的专项改善训练
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Goal */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">训练目标</label>
                    <select
                      value={planGoal}
                      onChange={(e) => setPlanGoal(e.target.value)}
                      className="block w-full rounded-md border-gray-300 border bg-white p-2.5 text-sm focus:border-yellow-500 focus:ring-yellow-500 focus:outline-none"
                    >
                      <option>改善体态缺陷</option>
                      <option>增强肌肉力量</option>
                      <option>提升跑步耐力</option>
                      <option>伤痛康复恢复</option>
                    </select>
                  </div>

                  {/* Cycle */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">训练周期</label>
                    <div className="grid grid-cols-3 gap-3">
                      {cycleOptions.map(({ value, label }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setPlanCycle(value)}
                          className={`cursor-pointer border rounded-md p-2 text-sm flex items-center justify-center transition-all ${
                            planCycle === value
                              ? 'border-[#f4e4c1] bg-[#fdf8ef] ring-1 ring-yellow-200 font-semibold'
                              : 'border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Reminder time */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">每日提醒时间</label>
                    <div className="relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <i className="far fa-clock text-gray-400" />
                      </div>
                      <input
                        type="time"
                        value={planTime}
                        onChange={(e) => setPlanTime(e.target.value)}
                        className="block w-full pl-10 p-2.5 border border-gray-300 rounded-md text-sm focus:ring-yellow-500 focus:border-yellow-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-gray-50 px-6 py-4 flex flex-row-reverse gap-3">
                <button
                  type="button"
                  onClick={confirmPlan}
                  className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-[#f4e4c1] text-base font-medium text-gray-900 hover:bg-yellow-200 focus:outline-none sm:text-sm"
                >
                  确认添加
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:text-sm"
                >
                  取消
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[99999] bg-gray-900 text-white text-sm px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-fade-in">
          <i className="fas fa-check-circle text-green-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
