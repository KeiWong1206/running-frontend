import { create } from 'zustand';
import * as analysisApi from '../api/analysis';
import type {
  AnalysisResponse,
  CreateAnalysisPayload,
  RiskItem,
  StatsResponse,
} from '../types/analysis';

// 演示用静态 mock 数据（API 无数据时兜底）
const MOCK_STATS: StatsResponse = {
  total_distance: 42.5,
  avg_pace: "5'20\"",
  avg_cadence: 178,
  weekly_change: 4.2,
};

const MOCK_RISKS: RiskItem[] = [
  {
    id: 'mock_0',
    analysis_id: null,
    area: '膝关节 (外侧)',
    description: '落地瞬间膝内扣角度过大，可能导致髂胫束摩擦综合征风险增加。',
    level: 'high',
    recommendations: [
      '加强臀中肌力量训练（侧卧抬腿、弹力带横向行走）',
      '注意落地时膝盖与脚尖方向一致',
    ],
  },
  {
    id: 'mock_1',
    analysis_id: null,
    area: '躯干姿态',
    description: '跑步过程中躯干前倾角度不稳定，伴随后仰趋势，腰椎压力大。',
    level: 'medium',
    recommendations: ['保持核心收紧，身体整体前倾', '视线平视前方10-20米处'],
  },
  {
    id: 'mock_2',
    analysis_id: null,
    area: '踝关节 (右)',
    description: '右侧踝关节背屈角度不足，落地冲击力吸收效率低，足底筋膜炎隐患。',
    level: 'low',
    recommendations: ['每日进行小腿三头肌拉伸', '使用泡沫轴放松比目鱼肌'],
  },
  {
    id: 'mock_3',
    analysis_id: null,
    area: '骨盆稳定性',
    description: '支撑期对侧骨盆下沉明显，提示核心稳定性及髋外展肌群乏力。',
    level: 'low',
    recommendations: ['核心抗旋训练', '单腿硬拉练习提升髋部稳定性'],
  },
  {
    id: 'mock_4',
    analysis_id: null,
    area: '触地冲击力',
    description: '垂直地面反作用力峰值过高，跨步过大导致制动效应明显。',
    level: 'low',
    recommendations: ['适当提高步频至 180spm 以上', '缩短步幅，尝试让脚落在臀部正下方'],
  },
];

interface AnalysisState {
  stats: StatsResponse;
  risks: RiskItem[];
  analyses: AnalysisResponse[];
  statsLoading: boolean;
  risksLoading: boolean;
  fetchStats: () => Promise<void>;
  fetchRisks: (analysisId?: string) => Promise<void>;
  fetchAnalyses: () => Promise<void>;
  createAnalysis: (payload: CreateAnalysisPayload) => Promise<AnalysisResponse>;
}

export const useAnalysisStore = create<AnalysisState>()((set) => ({
  stats: MOCK_STATS,
  risks: MOCK_RISKS,
  analyses: [],
  statsLoading: false,
  risksLoading: false,

  fetchStats: async () => {
    set({ statsLoading: true });
    try {
      const stats = await analysisApi.getWeeklyStats();
      set({ stats });
    } catch {
      // 保留 mock 数据
    } finally {
      set({ statsLoading: false });
    }
  },

  fetchRisks: async (analysisId?: string) => {
    set({ risksLoading: true });
    try {
      const risks = await analysisApi.listRisks(analysisId);
      if (risks && risks.length > 0) {
        set({ risks });
      }
      // 若后端返回空，保留 mock 数据
    } catch {
      // 保留 mock 数据
    } finally {
      set({ risksLoading: false });
    }
  },

  fetchAnalyses: async () => {
    try {
      const analyses = await analysisApi.listAnalyses();
      set({ analyses });
    } catch {
      // 网络异常时不清空
    }
  },

  createAnalysis: async (payload) => {
    const analysis = await analysisApi.createAnalysis(payload);
    set((state) => ({ analyses: [analysis, ...state.analyses] }));
    return analysis;
  },
}));
