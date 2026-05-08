import * as echarts from 'echarts';
import { useEffect, useMemo, useRef, useState } from 'react';
import AppNavbar from '../components/AppNavbar';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Member {
  id: string;
  name: string;
  level: string;
  participationCount: number;
  score: number;
  cadence: number;
  gct: number;
  vo: number;
  trendData: number[];
}

// ---------------------------------------------------------------------------
// Static data  (20 members)
// ---------------------------------------------------------------------------
const ALL_MEMBERS: Member[] = [
  { id: 'M01', name: 'Richard McCoy',     level: '初级跑者', participationCount: 58,  score: 85, cadence: 168, gct: 255, vo: 10.1, trendData: [78,80,79,82,83,85,85] },
  { id: 'M02', name: 'Jimmy McLaughlin',  level: '大众跑者', participationCount: 20,  score: 71, cadence: 172, gct: 265, vo: 10.1, trendData: [70,72,71,73,74,73,71] },
  { id: 'M03', name: 'Lucas Hunter',      level: '精英跑者', participationCount: 52,  score: 75, cadence: 178, gct: 240, vo: 11.2, trendData: [74,73,75,76,75,77,75] },
  { id: 'M04', name: 'Bessie Murphy',     level: '大众跑者', participationCount: 73,  score: 79, cadence: 175, gct: 248, vo: 11.3, trendData: [77,78,79,80,79,80,79] },
  { id: 'M05', name: 'Dorothy Manning',   level: '初级跑者', participationCount: 23,  score: 93, cadence: 182, gct: 225, vo: 10.1, trendData: [88,89,90,91,92,93,93] },
  { id: 'M06', name: 'Joe Munoz',         level: '精英跑者', participationCount: 94,  score: 74, cadence: 170, gct: 268, vo: 9.8,  trendData: [73,73,74,75,74,74,74] },
  { id: 'M07', name: 'Sallie Garcia',     level: '初级跑者', participationCount: 120, score: 90, cadence: 180, gct: 235, vo: 7.7,  trendData: [85,87,88,89,90,90,90] },
  { id: 'M08', name: 'Lois Black',        level: '大众跑者', participationCount: 111, score: 88, cadence: 179, gct: 238, vo: 11.5, trendData: [84,85,86,87,88,88,88] },
  { id: 'M09', name: 'Teresa Morgan',     level: '精英跑者', participationCount: 22,  score: 67, cadence: 165, gct: 275, vo: 8.5,  trendData: [66,67,68,67,67,67,67] },
  { id: 'M10', name: 'Elizabeth Holloway',level: '精英跑者', participationCount: 13,  score: 66, cadence: 163, gct: 278, vo: 11.7, trendData: [65,65,66,66,66,67,66] },
  { id: 'M11', name: 'Lina Kennedy',      level: '初级跑者', participationCount: 87,  score: 70, cadence: 169, gct: 262, vo: 9.0,  trendData: [69,70,70,71,70,70,70] },
  { id: 'M12', name: 'Douglas Joseph',    level: '初级跑者', participationCount: 67,  score: 75, cadence: 173, gct: 252, vo: 7.1,  trendData: [73,74,74,75,75,75,75] },
  { id: 'M13', name: 'Donald Gray',       level: '进阶跑者', participationCount: 10,  score: 77, cadence: 175, gct: 247, vo: 10.7, trendData: [75,76,77,78,77,77,77] },
  { id: 'M14', name: 'Darrell May',       level: '进阶跑者', participationCount: 120, score: 83, cadence: 177, gct: 243, vo: 11.7, trendData: [81,82,83,83,83,83,83] },
  { id: 'M15', name: 'Florence Lawson',   level: '大众跑者', participationCount: 79,  score: 89, cadence: 181, gct: 228, vo: 10.7, trendData: [87,88,88,89,89,89,89] },
  { id: 'M16', name: 'Marc Garner',       level: '初级跑者', participationCount: 43,  score: 76, cadence: 174, gct: 250, vo: 9.8,  trendData: [75,75,76,76,76,76,76] },
  { id: 'M17', name: 'Edwin Grant',       level: '初级跑者', participationCount: 76,  score: 65, cadence: 162, gct: 280, vo: 11.3, trendData: [64,64,65,65,65,65,65] },
  { id: 'M18', name: 'Teresa Jenkins',    level: '初级跑者', participationCount: 40,  score: 70, cadence: 168, gct: 265, vo: 10.9, trendData: [68,69,70,70,70,70,70] },
  { id: 'M19', name: 'Alta Diaz',         level: '初级跑者', participationCount: 80,  score: 88, cadence: 180, gct: 234, vo: 8.7,  trendData: [85,86,87,88,88,88,88] },
  { id: 'M20', name: 'Logan Warner',      level: '进阶跑者', participationCount: 31,  score: 90, cadence: 182, gct: 229, vo: 10.1, trendData: [87,88,89,90,90,90,90] },
];

function avatar(m: Member) {
  return `https://i.pravatar.cc/100?u=${m.id}`;
}

function groupAvg(members: Member[]) {
  if (!members.length) return 0;
  return Math.round(members.reduce((s, m) => s + m.score, 0) / members.length * 10) / 10;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function TeamPage() {
  const [groupA, setGroupA] = useState<Member[]>([...ALL_MEMBERS]);
  const [groupB, setGroupB] = useState<Member[]>([...ALL_MEMBERS]);
  const [searchQuery, setSearchQuery] = useState('');

  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [invitePhone, setInvitePhone] = useState('');
  const [inviteGroup, setInviteGroup] = useState('精英组 (Group A)');

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [toast, setToast] = useState('');

  // Dashboard chart refs
  const radarRef = useRef<HTMLDivElement>(null);
  const barRef   = useRef<HTMLDivElement>(null);
  const radarInst = useRef<echarts.ECharts | null>(null);
  const barInst   = useRef<echarts.ECharts | null>(null);

  // Trend chart ref (inside modal)
  const trendRef  = useRef<HTMLDivElement>(null);
  const trendInst = useRef<echarts.ECharts | null>(null);

  const filteredMembers = useMemo(
    () =>
      !searchQuery
        ? ALL_MEMBERS
        : ALL_MEMBERS.filter(
            (m) =>
              m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              m.level.includes(searchQuery),
          ),
    [searchQuery],
  );

  // Init dashboard charts on mount
  useEffect(() => {
    if (!radarRef.current || !barRef.current) return;

    radarInst.current = echarts.init(radarRef.current);
    barInst.current   = echarts.init(barRef.current);

    radarInst.current.setOption({
      color: ['#3b82f6', '#10b981'],
      tooltip: {},
      legend: { data: ['精英组 (A)', '进阶组 (B)'], bottom: 0 },
      radar: {
        indicator: [
          { name: '步频稳定性', max: 100 },
          { name: '触地时间',   max: 100 },
          { name: '垂直振幅',   max: 100 },
          { name: '下肢刚度',   max: 100 },
          { name: '左右对称性', max: 100 },
        ],
        radius: '65%',
        splitArea: { areaStyle: { color: ['#fff', '#fff', '#fff', '#fff'] } },
      },
      series: [{
        type: 'radar',
        data: [
          { value: [85, 90, 88, 75, 92], name: '精英组 (A)', areaStyle: { opacity: 0.2 } },
          { value: [72, 78, 65, 80, 70], name: '进阶组 (B)', areaStyle: { opacity: 0.2 } },
        ],
      }],
    });

    barInst.current.setOption({
      color: ['#ef4444', '#f59e0b', '#3b82f6'],
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 0 },
      grid: { left: '3%', right: '4%', bottom: '10%', top: '10%', containLabel: true },
      xAxis: { type: 'category', data: ['膝盖内扣', '足内旋过大', '骨盆侧倾', '着地冲击'] },
      yAxis: { type: 'value', name: '人数占比 (%)' },
      series: [
        { name: '高风险', type: 'bar', stack: 'total', data: [12, 15, 8, 20] },
        { name: '中风险', type: 'bar', stack: 'total', data: [22, 18, 25, 30] },
        { name: '低风险', type: 'bar', stack: 'total', data: [66, 67, 67, 50], itemStyle: { borderRadius: [4, 4, 0, 0] } },
      ],
    });

    const onResize = () => {
      radarInst.current?.resize();
      barInst.current?.resize();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      radarInst.current?.dispose();
      barInst.current?.dispose();
    };
  }, []);

  // Init trend chart when modal opens
  useEffect(() => {
    if (!selectedMember) {
      trendInst.current?.dispose();
      trendInst.current = null;
      return;
    }
    const timer = setTimeout(() => {
      if (!trendRef.current || !selectedMember) return;
      trendInst.current?.dispose();
      trendInst.current = echarts.init(trendRef.current);
      trendInst.current.setOption({
        color: ['#d97706'],
        grid: { top: 30, right: 20, bottom: 30, left: 40 },
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: ['7周前', '6周前', '5周前', '4周前', '3周前', '2周前', '1周前'],
          axisLine: { lineStyle: { color: '#e5e7eb' } },
          axisLabel: { color: '#6b7280' },
        },
        yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' } } },
        series: [{
          data: selectedMember.trendData,
          type: 'line',
          smooth: true,
          symbolSize: 8,
          lineStyle: { width: 3 },
          itemStyle: { borderWidth: 2, borderColor: '#fff' },
          areaStyle: {
            opacity: 0.3,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#f4e4c1' },
              { offset: 1, color: 'rgba(244,228,193,0)' },
            ]),
          },
        }],
      });
    }, 100);
    return () => clearTimeout(timer);
  }, [selectedMember]);

  // Move member A→B
  const moveToB = (m: Member) => {
    setGroupA((prev) => prev.filter((x) => x.id !== m.id));
    setGroupB((prev) => prev.find((x) => x.id === m.id) ? prev : [...prev, m]);
  };

  // Move member B→A
  const moveToA = (m: Member) => {
    setGroupB((prev) => prev.filter((x) => x.id !== m.id));
    setGroupA((prev) => prev.find((x) => x.id === m.id) ? prev : [...prev, m]);
  };

  const sendInvite = () => {
    setShowInviteModal(false);
    setInviteEmail('');
    setInvitePhone('');
    setToast('邀请发送成功！');
    setTimeout(() => setToast(''), 2500);
  };

  const avgA = groupAvg(groupA);
  const avgB = groupAvg(groupB);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" style={{ marginTop: '80px' }}>
      <AppNavbar />

      {/* Sub-header */}
      <div className="w-full bg-white shadow-sm border-b border-gray-200 h-16 flex items-center justify-between px-8 z-10 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#f4e4c1] rounded-lg flex items-center justify-center text-amber-900">
            <i className="fa-solid fa-users-viewfinder text-xl" />
          </div>
          <h1 className="text-xl font-bold text-gray-800">团队数据协作中心</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowInviteModal(true)}
          className="bg-[#f4e4c1] hover:bg-[#ebdcb9] text-amber-900 px-6 py-2 rounded-md font-medium transition-colors flex items-center gap-2 shadow-sm"
        >
          <i className="fa-solid fa-user-plus" />
          邀请新成员
        </button>
      </div>

      {/* Content area */}
      <div className="flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 80px - 64px)' }}>

        {/* Left Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col flex-shrink-0 overflow-hidden">
          {/* Search */}
          <div className="p-4 border-b border-gray-100 bg-gray-50">
            <div className="relative">
              <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜索成员..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#f4e4c1] focus:border-transparent text-sm"
              />
            </div>
          </div>

          {/* Member list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                onClick={() => setSelectedMember(member)}
                className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md hover:border-[#f4e4c1] transition-all cursor-pointer group relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#f4e4c1] opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="flex items-center gap-3">
                  <img
                    src={avatar(member)}
                    alt={member.name}
                    className="w-12 h-12 rounded-full border-2 border-white shadow-sm object-cover"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/9.x/avataaars/svg?seed=${member.id}`; }}
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-800 truncate">{member.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                      <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">{member.level}</span>
                      <span>参与 {member.participationCount} 次</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-amber-600">{member.score}</div>
                    <div className="text-[10px] text-gray-400">综合分</div>
                  </div>
                </div>
              </div>
            ))}
            {filteredMembers.length === 0 && (
              <div className="text-center py-10 text-gray-400">
                <i className="fa-solid fa-user-slash text-3xl mb-2 block" />
                未找到匹配成员
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 bg-gray-50 text-xs text-center text-gray-500">
            共 <span className="font-bold">{ALL_MEMBERS.length}</span> 位协作成员
          </div>
        </div>

        {/* Right Main */}
        <div className="flex-1 bg-gray-50 overflow-y-auto p-6">
          {/* Header */}
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">分组对比分析</h2>
              <p className="text-gray-500 text-sm mt-1">拖拽成员至不同分组，实时对比步态数据与损伤风险分布</p>
            </div>
            <div className="flex gap-3">
              <button type="button" className="px-4 py-2 bg-white border border-gray-300 rounded shadow-sm text-sm hover:bg-gray-50 text-gray-600">
                <i className="fa-solid fa-file-export mr-2" />导出报告
              </button>
              <button type="button" className="px-4 py-2 bg-[#f4e4c1] text-amber-900 rounded shadow-sm text-sm hover:bg-[#eccf9e] font-medium">
                <i className="fa-solid fa-rotate-right mr-2" />重新计算
              </button>
            </div>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-[400px]">
              <h3 className="font-bold text-gray-700 mb-4 border-l-4 border-[#f4e4c1] pl-3">步态参数多维对比</h3>
              <div ref={radarRef} style={{ width: '100%', height: '320px' }} />
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-[400px]">
              <h3 className="font-bold text-gray-700 mb-4 border-l-4 border-[#f4e4c1] pl-3">关节损伤风险分布</h3>
              <div ref={barRef} style={{ width: '100%', height: '320px' }} />
            </div>
          </div>

          {/* Group panels */}
          <div className="grid grid-cols-2 gap-6">
            {/* Group A */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-blue-50 rounded-t-xl">
                <h4 className="font-bold text-blue-800">
                  <i className="fa-solid fa-layer-group mr-2" />精英组 (Group A)
                </h4>
                <span className="bg-blue-200 text-blue-800 text-xs px-2 py-1 rounded-full font-bold">
                  平均分: {avgA.toFixed(1)}
                </span>
              </div>
              <div className="p-4 bg-gray-50/50">
                <div className="grid grid-cols-2 gap-3">
                  {groupA.map((m) => (
                    <div
                      key={m.id}
                      className="bg-white p-3 rounded border border-gray-200 shadow-sm flex items-center gap-2"
                    >
                      <img
                        src={avatar(m)}
                        alt={m.name}
                        className="w-8 h-8 rounded-full flex-shrink-0"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/9.x/avataaars/svg?seed=${m.id}`; }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{m.name}</div>
                        <div className="text-xs text-gray-400">VO: {m.vo} cm</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => moveToB(m)}
                        className="text-gray-300 hover:text-blue-500 flex-shrink-0"
                        title="移至进阶组"
                      >
                        <i className="fa-solid fa-arrow-right" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-gray-400 text-sm">
                  <i className="fa-solid fa-plus-circle mb-1 block" />
                  拖拽成员到此处
                </div>
              </div>
            </div>

            {/* Group B */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col">
              <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-green-50 rounded-t-xl">
                <h4 className="font-bold text-green-800">
                  <i className="fa-solid fa-layer-group mr-2" />进阶组 (Group B)
                </h4>
                <span className="bg-green-200 text-green-800 text-xs px-2 py-1 rounded-full font-bold">
                  平均分: {avgB.toFixed(1)}
                </span>
              </div>
              <div className="p-4 bg-gray-50/50">
                <div className="grid grid-cols-2 gap-3">
                  {groupB.map((m) => (
                    <div
                      key={m.id}
                      className="bg-white p-3 rounded border border-gray-200 shadow-sm flex items-center gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => moveToA(m)}
                        className="text-gray-300 hover:text-green-500 flex-shrink-0"
                        title="移至精英组"
                      >
                        <i className="fa-solid fa-arrow-left" />
                      </button>
                      <img
                        src={avatar(m)}
                        alt={m.name}
                        className="w-8 h-8 rounded-full flex-shrink-0"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/9.x/avataaars/svg?seed=${m.id}`; }}
                      />
                      <div className="flex-1 min-w-0 text-right">
                        <div className="text-sm font-medium truncate">{m.name}</div>
                        <div className="text-xs text-gray-400">VO: {m.vo} cm</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-gray-400 text-sm">
                  <i className="fa-solid fa-plus-circle mb-1 block" />
                  拖拽成员到此处
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Invite Modal ── */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center backdrop-blur-sm">
          <div className="bg-white w-[500px] rounded-xl shadow-2xl overflow-hidden">
            <div className="bg-[#f4e4c1] px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-amber-900">邀请团队新成员</h3>
              <button type="button" onClick={() => setShowInviteModal(false)} className="text-amber-900 hover:text-amber-700">
                <i className="fa-solid fa-times text-xl" />
              </button>
            </div>
            <div className="p-8 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">邮箱地址</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="example@company.com"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#f4e4c1] focus:border-[#f4e4c1] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">手机号码</label>
                <input
                  type="tel"
                  value={invitePhone}
                  onChange={(e) => setInvitePhone(e.target.value)}
                  placeholder="13800000000"
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#f4e4c1] focus:border-[#f4e4c1] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">分配分组</label>
                <select
                  value={inviteGroup}
                  onChange={(e) => setInviteGroup(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#f4e4c1] focus:border-[#f4e4c1] outline-none bg-white"
                >
                  <option>精英组 (Group A)</option>
                  <option>进阶组 (Group B)</option>
                  <option>待定 (Unassigned)</option>
                </select>
              </div>
              <div className="pt-2 text-sm text-gray-500">
                <i className="fa-solid fa-circle-info mr-1 text-blue-500" />
                受邀成员将收到包含激活链接的通知短信或邮件。
              </div>
            </div>
            <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="px-5 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                type="button"
                onClick={sendInvite}
                className="px-5 py-2 bg-[#f4e4c1] text-amber-900 font-bold rounded-lg hover:bg-[#eccf9e] transition-colors shadow-sm flex items-center gap-2"
              >
                <i className="fa-solid fa-paper-plane" />发送邀请
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Member Detail Modal ── */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black/60 z-[9999] flex items-center justify-center backdrop-blur-sm">
          <div className="bg-white w-[900px] h-[600px] rounded-xl shadow-2xl overflow-hidden flex flex-col">
            {/* Hero banner */}
            <div className="relative h-40 bg-gray-900 flex-shrink-0">
              <img
                src="https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=800&fm=jpg&q=80"
                alt="banner"
                className="w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-4 left-6 flex items-end gap-4">
                <img
                  src={avatar(selectedMember)}
                  alt={selectedMember.name}
                  className="w-24 h-24 rounded-full border-4 border-white shadow-lg object-cover bg-gray-200"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://api.dicebear.com/9.x/avataaars/svg?seed=${selectedMember.id}`; }}
                />
                <div className="mb-1">
                  <h2 className="text-3xl font-bold text-white">{selectedMember.name}</h2>
                  <p className="text-gray-300 text-sm flex items-center gap-2">
                    <span className="bg-[#f4e4c1] text-amber-900 px-2 py-0.5 rounded text-xs font-bold">
                      {selectedMember.level}
                    </span>
                    <span>ID: #{selectedMember.id}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 text-white hover:text-[#f4e4c1] bg-black/30 hover:bg-black/50 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
              >
                <i className="fa-solid fa-times" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-3 gap-6">
                {/* Left: metrics + tips */}
                <div className="col-span-1 space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">关键指标</h4>
                    <div className="space-y-3">
                      {[
                        { label: '步频 (SPM)',      value: selectedMember.cadence },
                        { label: '触地时间 (ms)',   value: selectedMember.gct },
                        { label: '垂直振幅 (cm)',   value: selectedMember.vo },
                        { label: '左右平衡 (%)',    value: '49.5 / 50.5' },
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between items-center">
                          <span className="text-gray-600 text-sm">{label}</span>
                          <span className="font-bold text-gray-900">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-amber-50 rounded-lg p-4 border border-amber-100">
                    <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">训练建议</h4>
                    <p className="text-sm text-amber-900 leading-relaxed">
                      该成员垂直振幅略高，建议加强核心稳定性训练，并适当提高步频以减少触地冲击力。注意膝关节外翻风险。
                    </p>
                  </div>
                </div>

                {/* Right: trend chart */}
                <div className="col-span-2">
                  <h4 className="font-bold text-gray-800 mb-4 border-l-4 border-[#f4e4c1] pl-3">近期步态趋势分析</h4>
                  <div ref={trendRef} style={{ width: '100%', height: '300px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-[10000] bg-green-500 text-white px-6 py-3 rounded shadow-lg font-medium">
          <i className="fa-solid fa-check-circle mr-2" />{toast}
        </div>
      )}
    </div>
  );
}
