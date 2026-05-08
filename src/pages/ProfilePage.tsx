import { useEffect, useMemo, useState } from 'react';
import AppNavbar from '../components/AppNavbar';
import AddAnalysisModal from '../components/AddAnalysisModal';
import ReportPreviewModal, { type RecordItem } from '../components/ReportPreviewModal';
import ReanalysisModal, { type ReanalysisFormData } from '../components/ReanalysisModal';
import { listAnalyses } from '../api/analysis';
import { getProfileStats } from '../api/analysis';
import { useAuthStore } from '../store/useAuthStore';
import type { UserProfileStats } from '../types/analysis';

// ---------------------------------------------------------------------------
// 演示数据（后端无记录时使用）
// ---------------------------------------------------------------------------
const MOCK_RECORDS: RecordItem[] = [
  {
    id: '6877DCA6-3B05-5C0A-9C6A-8008C9D9F84E',
    date: 'Sun Nov 12 2023 19:15:19 GMT+0800',
    videoName: 'run_analysis_Sun_Nov_12_2023.mp4',
    scene: '跑步机',
    score: 89,
    status: 'completed',
  },
  {
    id: 'A93371DE-46C2-5817-B251-77E785F8A99D',
    date: 'Thu Oct 05 2023 04:43:09 GMT+0800',
    videoName: 'run_analysis_Thu_Oct_05_2023.mp4',
    scene: '户外路跑',
    score: 82,
    status: 'completed',
  },
  {
    id: '6D3B61F4-057C-543F-91DE-91A39FC728B6',
    date: 'Fri Sep 01 2023 16:41:21 GMT+0800',
    videoName: 'run_analysis_Fri_Sep_01_2023.mp4',
    scene: '户外路跑',
    score: 72,
    status: 'completed',
  },
  {
    id: '6343EF3D-3C64-54C9-93FA-483D011555C5',
    date: 'Sun Aug 13 2023 10:24:44 GMT+0800',
    videoName: 'run_analysis_Sun_Aug_13_2023.mp4',
    scene: '户外路跑',
    score: 84,
    status: 'completed',
  },
  {
    id: '2C99500A-9ED3-57DF-9F3E-11AC9650B589',
    date: 'Sat Jun 10 2023 02:04:02 GMT+0800',
    videoName: 'run_analysis_Sat_Jun_10_2023.mp4',
    scene: '跑步机',
    score: 0,
    status: 'processing',
  },
  {
    id: '3F9806D1-3BC6-5DC5-A9AC-3BC7BCCB98D0',
    date: 'Wed Mar 08 2023 09:03:12 GMT+0800',
    videoName: 'run_analysis_Wed_Mar_08_2023.mp4',
    scene: '户外路跑',
    score: 76,
    status: 'completed',
  },
  {
    id: '58C354E6-4A36-50E9-83F8-2C6709CE53D7',
    date: 'Wed Feb 15 2023 03:47:00 GMT+0800',
    videoName: 'run_analysis_Wed_Feb_15_2023.mp4',
    scene: '塑胶跑道',
    score: 0,
    status: 'processing',
  },
  {
    id: '373BAB81-8638-5143-93FC-282774A35852',
    date: 'Tue Jan 03 2023 21:54:13 GMT+0800',
    videoName: 'run_analysis_Tue_Jan_03_2023.mp4',
    scene: '户外路跑',
    score: 81,
    status: 'completed',
  },
];

const MOCK_STATS: UserProfileStats = { total_tests: 36, score_avg: 84, days_active: 350 };

const USER_TAGS = ['全马破3', '前掌落地', '高步频', '晨跑党', '装备控'];
const USER_BIO =
  '热爱长跑的马拉松爱好者，专注于提升步频与改善落地姿态。目标：无伤跑完六大满贯。';

function scoreColor(score: number) {
  if (score >= 85) return 'text-green-600';
  if (score >= 70) return 'text-[#8b7355]';
  return 'text-orange-500';
}

function scoreBarColor(score: number) {
  if (score >= 85) return 'bg-green-500';
  if (score >= 70) return 'bg-[#f4e4c1]';
  return 'bg-orange-400';
}

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);

  const [records, setRecords] = useState<RecordItem[]>(MOCK_RECORDS);
  const [profileStats, setProfileStats] = useState<UserProfileStats>(MOCK_STATS);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showAnalyze, setShowAnalyze] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<RecordItem | null>(null);

  // Fetch real data; fall back to mock on error / empty
  useEffect(() => {
    listAnalyses()
      .then((items) => {
        if (items.length > 0) {
          const mapped: RecordItem[] = items.map((a) => ({
            id: a.id.toUpperCase(),
            date: new Date(a.created_at).toUTCString(),
            videoName: a.video_path
              ? a.video_path.split('/').pop() ?? a.video_path
              : `run_analysis_${a.id.slice(0, 8)}.mp4`,
            scene: a.surface || '未知场景',
            score: a.score ?? 0,
            status: (a.status as RecordItem['status']) || 'processing',
          }));
          setRecords(mapped);
        }
      })
      .catch(() => {/* keep mock */});

    getProfileStats()
      .then(setProfileStats)
      .catch(() => {/* keep mock */});
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !searchText ||
        r.id.toLowerCase().includes(searchText.toLowerCase()) ||
        r.videoName.toLowerCase().includes(searchText.toLowerCase()) ||
        r.scene.includes(searchText);
      const matchStatus =
        statusFilter === 'all' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [records, searchText, statusFilter]);

  const openReport = (record: RecordItem) => {
    setCurrentRecord(record);
    setShowReport(true);
  };

  const openAnalyze = (record: RecordItem) => {
    setCurrentRecord(record);
    setShowAnalyze(true);
  };

  const handleReanalysisSubmit = (data: ReanalysisFormData) => {
    const sceneLabel =
      data.scene === 'treadmill' ? '跑步机' : data.scene === 'outdoor' ? '户外路跑' : '塑胶跑道';
    const newRecord: RecordItem = {
      id: `NEW-${Date.now().toString(16).toUpperCase()}`,
      date: new Date().toUTCString(),
      videoName: currentRecord?.videoName ?? 'run_analysis_new.mp4',
      scene: sceneLabel,
      score: 0,
      status: 'processing',
    };
    setRecords((prev) => [newRecord, ...prev]);
    setShowAnalyze(false);
    alert('分析任务已提交！我们将基于您的新设置开始计算。');
  };

  const deleteRecord = (id: string) => {
    if (window.confirm('确定要删除这条分析记录吗？此操作无法撤销。')) {
      setRecords((prev) => prev.filter((r) => r.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AppNavbar />

      <main
        className="w-full max-w-[1440px] mx-auto p-8"
        style={{ marginTop: '80px' }}
      >
        {/* Page Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">个人中心</h1>
            <p className="text-gray-500 mt-2">
              智能跑步体态分析软件 V1.0 - 管理您的个人档案与分析历史
            </p>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              className="px-4 py-2 bg-white border border-gray-300 rounded shadow-sm hover:bg-gray-50 text-gray-700"
            >
              <i className="fa-solid fa-gear mr-2" />
              账户设置
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-[#f4e4c1] text-[#8b7355] font-bold rounded shadow hover:bg-[#d4c095] transition-colors"
            >
              <i className="fa-solid fa-cloud-upload-alt mr-2" />
              上传新数据
            </button>
          </div>
        </div>

        {/* Profile Card */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#f4e4c1] opacity-20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          <div className="flex items-start gap-8 relative z-10">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="w-32 h-32 rounded-full p-1 border-2 border-[#f4e4c1] bg-white shadow-md flex items-center justify-center overflow-hidden">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#1E293B] to-[#334155] flex items-center justify-center">
                  <i className="fa-solid fa-user text-[#E2E8F0] text-4xl" />
                </div>
              </div>
            </div>

            {/* User Info */}
            <div className="flex-grow pt-2">
              <div className="flex items-center gap-4 mb-3">
                <h2 className="text-2xl font-bold text-gray-900">
                  {user?.username || 'RunMaster'}
                </h2>
                <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded border border-blue-100">
                  VIP 会员
                </span>
                <span className="text-sm text-gray-400">
                  ID: RUN-{user?.id ?? '00000'}
                </span>
              </div>
              <p className="text-gray-600 mb-4 max-w-2xl">{USER_BIO}</p>
              <div className="flex flex-wrap gap-2 mb-4">
                {USER_TAGS.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full flex items-center"
                  >
                    <i className="fa-solid fa-tag text-[#8b7355] text-xs mr-2" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-4 flex-shrink-0">
              <div className="bg-gray-50 p-4 rounded-lg w-32 text-center border border-gray-100">
                <div className="text-3xl font-bold text-[#8b7355] mb-1">
                  {profileStats.total_tests}
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">已完成检测</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg w-32 text-center border border-gray-100">
                <div className="text-3xl font-bold text-gray-800 mb-1">
                  {profileStats.score_avg}
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">平均得分</div>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg w-32 text-center border border-gray-100">
                <div className="text-3xl font-bold text-gray-800 mb-1">
                  {profileStats.days_active}
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-wide">活跃天数</div>
              </div>
            </div>
          </div>
        </section>

        {/* History Table */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 min-h-[500px]">
          {/* Table Header */}
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-xl">
            <h3 className="text-lg font-bold text-gray-800 flex items-center">
              <i className="fa-solid fa-list-check text-[#8b7355] mr-2" />
              历史分析记录
            </h3>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="搜索记录..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className="pl-9 pr-4 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-[#f4e4c1] focus:border-[#f4e4c1] outline-none w-64"
                />
                <i className="fa-solid fa-search absolute left-3 top-2.5 text-gray-400 text-sm" />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 text-sm border border-gray-300 rounded bg-white focus:outline-none hover:border-gray-400 cursor-pointer"
              >
                <option value="all">所有状态</option>
                <option value="completed">已完成</option>
                <option value="processing">分析中</option>
                <option value="failed">异常</option>
              </select>
            </div>
          </div>

          {/* Table */}
          {filteredRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider border-b border-gray-200">
                    <th className="px-6 py-4 font-semibold">分析编号 / 时间</th>
                    <th className="px-6 py-4 font-semibold">视频源文件</th>
                    <th className="px-6 py-4 font-semibold">跑步场景</th>
                    <th className="px-6 py-4 font-semibold">体态评分</th>
                    <th className="px-6 py-4 font-semibold">状态</th>
                    <th className="px-6 py-4 font-semibold text-right">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredRecords.map((record) => (
                    <tr
                      key={record.id}
                      className="hover:bg-[#f4e4c1]/5 transition-colors group"
                    >
                      {/* ID / Date */}
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 font-mono text-sm">
                          {record.id}
                        </div>
                        <div className="text-xs text-gray-500 mt-1 flex items-center">
                          <i className="fa-regular fa-clock mr-1" />
                          {record.date}
                        </div>
                      </td>

                      {/* Video */}
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-br from-gray-300 to-gray-400 rounded overflow-hidden mr-3 flex-shrink-0 relative">
                            <i className="fa-solid fa-play absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white text-[10px] opacity-80" />
                          </div>
                          <div className="text-sm text-gray-700 truncate max-w-[150px]">
                            {record.videoName}
                          </div>
                        </div>
                      </td>

                      {/* Scene */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                          {record.scene}
                        </span>
                      </td>

                      {/* Score */}
                      <td className="px-6 py-4">
                        {record.status === 'completed' ? (
                          <div className="flex items-center">
                            <div className={`text-lg font-bold mr-2 ${scoreColor(record.score)}`}>
                              {record.score}
                            </div>
                            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${scoreBarColor(record.score)}`}
                                style={{ width: `${record.score}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-sm">-</span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="px-6 py-4">
                        {record.status === 'completed' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            已完成
                          </span>
                        )}
                        {record.status === 'processing' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                            分析中
                          </span>
                        )}
                        {record.status === 'failed' && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            分析失败
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end space-x-3">
                          {record.status === 'completed' && (
                            <button
                              type="button"
                              onClick={() => openReport(record)}
                              className="text-sm font-medium text-[#8b7355] hover:text-[#6b5640] flex items-center transition-colors"
                            >
                              <i className="fa-regular fa-file-lines mr-1" />
                              查看报告
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openAnalyze(record)}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                          >
                            <i className="fa-solid fa-rotate-right mr-1" />
                            再次分析
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRecord(record.id)}
                            title="删除记录"
                            className="text-sm font-medium text-gray-400 hover:text-red-600 flex items-center transition-colors"
                          >
                            <i className="fa-regular fa-trash-can" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="inline-block p-4 rounded-full bg-gray-50 mb-4">
                <i className="fa-solid fa-inbox text-4xl text-gray-300" />
              </div>
              <p className="text-gray-500">暂无分析记录</p>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="mt-4 px-4 py-2 bg-[#f4e4c1] text-[#8b7355] font-semibold rounded hover:bg-[#d4c095]"
              >
                开始第一次分析
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Modals */}
      <AddAnalysisModal open={showAddModal} onClose={() => setShowAddModal(false)} />

      <ReportPreviewModal
        record={currentRecord}
        visible={showReport}
        onClose={() => { setShowReport(false); setCurrentRecord(null); }}
      />

      <ReanalysisModal
        record={currentRecord}
        visible={showAnalyze}
        onClose={() => { setShowAnalyze(false); setCurrentRecord(null); }}
        onSubmit={handleReanalysisSubmit}
      />
    </div>
  );
}
