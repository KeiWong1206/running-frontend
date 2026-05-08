import { useMemo, useState } from 'react';
import AppNavbar from '../components/AppNavbar';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface KnowledgeItem {
  id: string;
  title: string;
  categoryId: string;
  categoryName: string;
  summary: string;
  contentParagraphs: string[];
  expertTip: string;
  imageUrl: string | null;
  views: number;
  likes: number;
  rating: number;
  publishDate: string;
  authorName: string;
  authorAvatar: string;
  isFavorite: boolean;
}

interface Category {
  id: string;
  name: string;
  icon: string;
}

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------
const CATEGORIES: Category[] = [
  { id: 'all',          name: '全部知识', icon: 'fa-solid fa-layer-group' },
  { id: 'injury',       name: '常见伤病', icon: 'fa-solid fa-user-injured' },
  { id: 'gait',         name: '步态类型', icon: 'fa-solid fa-shoe-prints' },
  { id: 'training',     name: '科学训练', icon: 'fa-solid fa-stopwatch' },
  { id: 'rehab',        name: '康复方法', icon: 'fa-solid fa-heart-pulse' },
  { id: 'biomechanics', name: '生物力学', icon: 'fa-solid fa-dna' },
];

const HOT_TAGS = ['足底筋膜炎', '步频180', '前掌着地', '膝盖保护', '核心力量', '间歇跑', '心率区间', '跑鞋选择'];

const BIO_IMG = 'https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=400&fm=jpg&q=80';

const INITIAL_ITEMS: KnowledgeItem[] = [
  {
    id: 'k1',
    title: '泡沫轴放松指南：预防与治疗',
    categoryId: 'rehab',
    categoryName: '康复方法',
    summary: '适合所有水平的跑者阅读，从基础理论到实战演练，全面提升您的跑步经济性和安全性。',
    contentParagraphs: [
      '泡沫轴放松是一种自我肌筋膜松解（SMR）技术，通过在肌肉和结缔组织上施加压力来缓解紧张和酸痛。对于跑者而言，它是训练后恢复的必备工具，能有效减少延迟性肌肉酸痛（DOMS）并预防慢性损伤的积累。',
      '正确使用泡沫轴需要注意施力方向和停留时间。一般建议在痛点处停留20-30秒，待敏感度降低后再缓慢移动。施压时要避开关节和骨骼突出部位，仅在肌肉丰厚处操作，速度宜慢，每个部位反复滚动3-5次。',
      '建议在每次训练后使用，重点关注小腿（腓肠肌和比目鱼肌）、髂胫束（IT Band）、股四头肌和臀部肌群。每周至少进行3次系统性放松，可显著降低膝盖和踝关节损伤风险。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。泡沫轴不适合用于急性损伤或炎症部位，请务必在疼痛消退后再使用。',
    imageUrl: null,
    views: 4959,
    likes: 312,
    rating: 4.0,
    publishDate: '11/30/2023',
    authorName: '李明远',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=LiMY',
    isFavorite: false,
  },
  {
    id: 'k2',
    title: '高步频跑姿：完全指南',
    categoryId: 'gait',
    categoryName: '步态类型',
    summary: '适合所有水平的跑者阅读，从基础理论到实战演练，全面提升您的跑步经济性和安全性。',
    contentParagraphs: [
      '步频（Cadence）是指每分钟的步伐次数，通常以spm（steps per minute）为单位计量。精英跑者的步频普遍在175-185spm之间，而初级跑者往往偏低，仅在155-165spm区间，这直接导致步幅过大、落地点偏前，增加膝盖和关节的冲击负荷。',
      '提升步频最有效的方法是循序渐进式训练。建议使用节拍器（Metronome App）设置目标步频，每两周提升5spm，给神经肌肉系统充分的适应时间。同时配合原地跑和高抬腿练习，强化快速腿部神经激活模式。',
      '研究表明，将步频从160spm提升至175spm，可以减少约20%的垂直振幅，降低冲击力峰值，从而显著降低膝盖前侧疼痛（跑步膝）的发生概率。高步频也意味着更短的触地时间，有助于提升弹力利用率。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。提升步频是一个渐进过程，切勿操之过急，一般需要6-8周才能形成新的运动模式。',
    imageUrl: null,
    views: 4920,
    likes: 289,
    rating: 4.8,
    publishDate: '5/6/2023',
    authorName: '陈晓雪',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ChenXX',
    isFavorite: false,
  },
  {
    id: 'k3',
    title: '胫骨应力综合征：训练手册',
    categoryId: 'injury',
    categoryName: '常见伤病',
    summary: '适合所有水平的跑者阅读，从基础理论到实战演练，全面提升您的跑步经济性和安全性。',
    contentParagraphs: [
      '胫骨应力综合征（Shin Splints，医学名称为内侧胫骨应力综合征，MTSS）是跑者最常见的下肢损伤之一，约占跑步伤病的13-17%。典型症状为胫骨前侧或内侧的弥漫性疼痛，运动时加重，休息后缓解，初期只在运动结束后出现，进展后运动中也会持续疼痛。',
      '其主要成因包括训练量过度快速增加（违反10%原则）、跑鞋缓震不足或已磨损、足内翻（Overpronation）、跑步技术不当（过度前倾或后跟撞击）、以及肌肉力量失衡等。确诊需排除胫骨疲劳性骨折（X光或MRI检查），两者处理方式存在本质差异。',
      '治疗方案：急性期（1-2周）采用RICE原则（休息、冰敷、加压、抬高）。康复期进行小腿肌群偏心收缩训练、足踝灵活性训练以及臀肌激活练习。一般需要4-8周方可完全恢复，期间可用游泳或骑车维持心肺能力。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。包含3个关键动作纠正步骤和1份为期4周的强化计划。',
    imageUrl: null,
    views: 3018,
    likes: 195,
    rating: 4.5,
    publishDate: '7/24/2023',
    authorName: '王峰运',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=WangFY',
    isFavorite: false,
  },
  {
    id: 'k4',
    title: 'LSD长距离慢跑：完全指南',
    categoryId: 'training',
    categoryName: '科学训练',
    summary: '通过生物力学分析，我们发现错误的姿态是导致此类问题的根源，本指南将帮助您重塑动作模式。',
    contentParagraphs: [
      'LSD（Long Slow Distance）训练是有氧基础训练的基石，在该区间进行的训练以最大心率（MHR）的65-75%为目标配速，以"能够轻松对话"为强度判断标准。LSD的核心价值在于通过大量的慢速有氧刺激，增加线粒体密度、促进毛细血管生成并提升脂肪代谢效率，为高强度间歇训练奠定基础。',
      'MAF（Maximum Aerobic Function）180训练法是LSD的进阶应用，由菲尔·马费通提出。计算方式为180减去年龄，得到目标心率上限。在此心率以下进行有氧跑，能最大化脂肪燃烧同时避免皮质醇压力积累。初期配速可能较慢，但经过3-6个月坚持，有氧配速会显著提升。',
      '对于马拉松备赛跑者，建议每周至少1次LSD，距离逐步建立至30-35km。每3-4周进行一次"减量周"，将训练量降低30-40%以助于超量恢复。LSD期间注意补充水分和碳水化合物，全程保持姿态不崩。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。LSD最大误区是配速过快，务必佩戴心率表严格控制强度。',
    imageUrl: null,
    views: 2520,
    likes: 178,
    rating: 4.2,
    publishDate: '8/1/2023',
    authorName: '刘健维',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=LiuJW',
    isFavorite: false,
  },
  {
    id: 'k5',
    title: '垂直振幅控制：科学原理',
    categoryId: 'biomechanics',
    categoryName: '生物力学',
    summary: '通过生物力学分析，我们发现错误的姿态是导致此类问题的根源，本指南将帮助您重塑动作模式。',
    contentParagraphs: [
      '垂直振幅（Vertical Oscillation）指跑步过程中躯干在垂直方向上的上下起伏幅度，以厘米（cm）为单位。最优区间为6-10cm；超过10cm表示能量浪费严重，小于5cm则可能存在步频过低或蹬地不足。垂直振幅过大是跑步经济性差的典型标志，直接影响成绩上限。',
      '垂直振幅主要受步频、蹬地角度和核心稳定性三个因素影响。当步频较低时，跑者倾向于通过增大步幅来"追速度"，导致腾空阶段过长、落地力过大，形成类似"弹跳"的跑步风格。改善方案一：提升步频至175-180spm；改善方案二：加强核心抗伸展训练（Ab Wheel, Plank系列）。',
      '从地面反作用力（GRF）角度分析，垂直振幅越大，制动冲量（Braking Impulse）越高，这相当于给前进方向增加了持续刹车。每降低1cm的垂直振幅，可大约节省2-3%的能量消耗，在马拉松这种长距离项目中累积效益极为显著。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。垂直振幅需要结合步频、触地时间综合评估，单一指标不能说明问题。',
    imageUrl: BIO_IMG,
    views: 2419,
    likes: 164,
    rating: 4.2,
    publishDate: '2/3/2023',
    authorName: '赵思远',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ZhaoSY',
    isFavorite: false,
  },
  {
    id: 'k6',
    title: '跟腱炎：预防与治疗',
    categoryId: 'injury',
    categoryName: '常见伤病',
    summary: '本文详细阐述了该主题的科学原理，结合最新研究数据，为您提供切实可行的改善方案。',
    contentParagraphs: [
      '跟腱炎（Achilles Tendinopathy）是跑者中高发的过度使用型损伤，分为非止点型（跟腱中段，距跟骨附着点2-6cm）和止点型两类。主要症状为晨起僵硬疼痛、运动初期痛感随热身后减轻、长时间运动后复发加重。慢性化后跟腱可出现梭形增厚，触诊有结节感。',
      '跟腱炎康复的核心证据支持方案是Alfredson偏心训练方案，经过多项RCT（随机对照研究）验证有效率达80%以上。方案包括：双腿提踵上升、单腿缓慢下落，每组15次，每天3组，每周6天，持续12周。初期会有轻度疼痛，但不超过5/10属正常，疼痛过强需降低训练量。',
      '预防策略：合理安排训练量增加节奏（每周不超过10%），穿着适合足型的跑鞋，跑前进行小腿动态热身（弹弓式拉伸），并在年度训练计划中安排恢复周。足踝肌肉力量不足和小腿柔韧性差是最重要的可控风险因素。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。跟腱一旦断裂需手术治疗，切勿带伤强行训练。',
    imageUrl: null,
    views: 1263,
    likes: 98,
    rating: 4.4,
    publishDate: '6/15/2023',
    authorName: '孙维健',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=SunWJ',
    isFavorite: false,
  },
  {
    id: 'k7',
    title: '内旋过度分析：预防与治疗',
    categoryId: 'gait',
    categoryName: '步态类型',
    summary: '通过生物力学分析，我们发现错误的姿态是导致此类问题的根源，本指南将帮助您重塑动作模式。',
    contentParagraphs: [
      '足内旋（Overpronation）是最常被误解的跑步生物力学概念之一。适度内旋（Neutral Pronation）是正常的缓震机制，问题在于内旋的速度过快、幅度过大（Overpronation）。评估标准：中足落地后足跟内侧倾斜超过15°即为过度内旋。这种模式会导致膝盖内扣（Knee Valgus）和髋关节额状面应力升高。',
      '导致过度内旋的原因是多层面的：足弓塌陷（平足）、臀中肌无力、胫骨外旋角度不足、踝关节背屈受限以及跟腱紧张，都可能是触发因素。因此单纯依赖控制型跑鞋（Motion Control）并不能从根本上解决问题，需要通过肌肉激活训练改善动态足弓稳定性。',
      '训练方案重点：①臀中肌激活（蚌式开合、侧卧髋外展）；②足底内在肌强化（毛巾抓取、单足平衡）；③功能性单腿深蹲，关注膝盖对准第二脚趾；④跑步时有意识地增强髋外旋力，感受大腿"拧螺丝"的发力感。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。过度内旋的矫正需要系统评估，不建议自行更换鞋型。',
    imageUrl: null,
    views: 4792,
    likes: 276,
    rating: 4.6,
    publishDate: '6/14/2023',
    authorName: 'Nannie Bush',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=NannieBush',
    isFavorite: false,
  },
  {
    id: 'k8',
    title: '亚索800间歇跑：科学原理',
    categoryId: 'training',
    categoryName: '科学训练',
    summary: '包含3个关键动作纠正步骤和1份为期4周的强化计划，已被多位专业运动员验证有效。',
    contentParagraphs: [
      '亚索800（Yasso 800s）由Bart Yasso提出，是马拉松配速预测和速度训练的经典方法。核心规则：完成10组800m跑，每组配速时间（分:秒格式）等于目标马拉松成绩（小时:分钟格式）。例如，若目标是3小时30分完赛马拉松，则每组800m应在3分30秒内完成，组间慢跑恢复与完成时间等长。',
      '从训练生理学角度，亚索800属于VO2max训练区间（90-100%VO2max），能高效提升心肺功能上限和乳酸清除能力。研究表明，相比传统的多次4km有氧跑，800m间歇在相同时间投入下，带来更大的VO2max提升效益（约12% vs 7%）。',
      '建议每周进行1次亚索800训练，从4-5组开始逐步建立至10组，全程需要约8-10周。配合有氧基础训练和专项力量，是备战半马和全马的高效工具。注意恢复日安排，避免高强度训练连续超过2天。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。亚索800适合已有一定有氧基础的跑者，心肺功能薄弱者建议先完成4-6周有氧基础训练。',
    imageUrl: null,
    views: 509,
    likes: 45,
    rating: 4.2,
    publishDate: '10/31/2023',
    authorName: '张宇成',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ZhangYC',
    isFavorite: false,
  },
  {
    id: 'k9',
    title: '脚踝稳定性训练：科学原理',
    categoryId: 'rehab',
    categoryName: '康复方法',
    summary: '包含3个关键动作纠正步骤和1份为期4周的强化计划，已被多位专业运动员验证有效。',
    contentParagraphs: [
      '脚踝是跑步中承受冲击最大的关节之一，每次落地时要承受约3倍体重的地面反作用力。踝关节稳定性由被动系统（韧带）和主动系统（肌肉）共同维持，其中腓骨长短肌（外侧）和胫骨后肌（内侧）是最关键的主动稳定器。脚踝不稳定不仅增加扭伤风险，还会上行影响膝盖和髋关节的生物力学链。',
      '本体感觉训练是踝关节稳定性训练的核心。简单有效的入门练习包括：单脚站立30秒×3组，逐步增加难度（闭眼、不稳定平面、加入上肢动作）。研究表明，8周系统性本体感觉训练可将踝关节扭伤复发率降低47%，明显优于单纯力量训练。',
      '力量训练方面，弹力带外翻抗阻练习（Eversion with Band）、站立提踵（Calf Raises）和单腿蹲系列是最重要的三类动作。建议每周2-3次，每次10-15分钟，在跑步前进行激活性练习，跑步后进行巩固性强化练习。',
    ],
    expertTip: '建议在专业教练指导下进行相关练习，如遇疼痛请立即停止并就医。脚踝反复扭伤者请先排除韧带撕裂，必要时进行MRI检查后再开始训练。',
    imageUrl: null,
    views: 297,
    likes: 32,
    rating: 4.2,
    publishDate: '1/15/2023',
    authorName: '周敏涛',
    authorAvatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=ZhouMT',
    isFavorite: false,
  },
];

// Hot items = all sorted by views desc
const HOT_ITEMS = [...INITIAL_ITEMS].sort((a, b) => b.views - a.views);

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function KnowledgePage() {
  const [items, setItems] = useState<KnowledgeItem[]>(INITIAL_ITEMS);
  const [currentCategory, setCurrentCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<KnowledgeItem | null>(null);
  const [followedAuthors, setFollowedAuthors] = useState<Set<string>>(new Set());

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        const matchesCat = currentCategory === 'all' || item.categoryId === currentCategory;
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          !q || item.title.toLowerCase().includes(q) || item.summary.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      }),
    [items, currentCategory, searchQuery],
  );

  const categoryName = CATEGORIES.find((c) => c.id === currentCategory)?.name ?? '全部知识';

  const toggleFavorite = (targetId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === targetId ? { ...item, isFavorite: !item.isFavorite } : item,
      ),
    );
    if (selectedItem?.id === targetId) {
      setSelectedItem((prev) => prev && { ...prev, isFavorite: !prev.isFavorite });
    }
  };

  const openModal = (item: KnowledgeItem) => setSelectedItem(item);
  const closeModal = () => setSelectedItem(null);

  const toggleFollow = (authorName: string) => {
    setFollowedAuthors((prev) => {
      const next = new Set(prev);
      if (next.has(authorName)) next.delete(authorName);
      else next.add(authorName);
      return next;
    });
  };

  // Get the live version of selectedItem (to reflect isFavorite updates)
  const liveSelected = selectedItem ? (items.find((i) => i.id === selectedItem.id) ?? selectedItem) : null;

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <AppNavbar />

      <main className="max-w-[1280px] mx-auto px-8 pb-10" style={{ marginTop: '80px', paddingTop: '2rem' }}>

        {/* Page Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">跑步姿态知识库</h1>
            <p className="text-slate-500">汇聚权威步态科学，助力无伤高效跑姿</p>
          </div>
          <div className="relative w-96">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索知识库 (如: 膝盖疼痛, 步频...)"
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#f4e4c1] focus:border-transparent transition-all"
            />
            <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mb-8">
          <div className="flex space-x-2 border-b border-slate-200 pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCurrentCategory(cat.id)}
                className={`px-6 py-3 rounded-t-lg font-medium transition-colors duration-200 relative ${
                  currentCategory === cat.id
                    ? 'bg-[#f4e4c1] text-slate-900'
                    : 'bg-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100'
                }`}
              >
                <i className={`${cat.icon} mr-2`} />
                {cat.name}
                {currentCategory === cat.id && (
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-[#dcb676] rounded" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex gap-8 items-start">
          {/* Left: Card Grid */}
          <div className="w-3/4">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">{categoryName}</h2>
              <span className="text-sm text-slate-500">
                共找到 <span className="font-semibold">{filteredItems.length}</span> 条相关知识
              </span>
            </div>

            <div className="grid grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden border border-slate-100 flex flex-col"
                >
                  {/* Card image */}
                  <div className="h-40 w-full bg-slate-100 relative overflow-hidden group">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                        <i className="fa-solid fa-book-open text-4xl text-slate-300" />
                      </div>
                    )}
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded text-xs font-bold text-slate-700 shadow-sm">
                      {item.categoryName}
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="p-5 flex-1 flex flex-col">
                    <h3
                      onClick={() => openModal(item)}
                      className="text-lg font-bold text-slate-800 mb-2 line-clamp-2 hover:text-[#c4a15e] cursor-pointer"
                    >
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2 flex-1">{item.summary}</p>
                    <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-3 mt-auto">
                      <div className="flex items-center space-x-3">
                        <span className="flex items-center">
                          <i className="fa-regular fa-eye mr-1" />{item.views}
                        </span>
                        <span className="flex items-center">
                          <i className="fa-solid fa-star text-yellow-400 mr-1" />
                          {item.rating.toFixed(1)}
                        </span>
                      </div>
                      <span>{item.publishDate}</span>
                    </div>
                  </div>

                  {/* Card footer */}
                  <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.id)}
                      className={`text-sm font-medium flex items-center transition-colors ${
                        item.isFavorite ? 'text-red-500' : 'text-slate-500 hover:text-red-500'
                      }`}
                    >
                      <i className={`${item.isFavorite ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} mr-1`} />
                      {item.isFavorite ? '已收藏' : '收藏'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(item)}
                      className="text-sm font-medium text-slate-700 hover:text-[#b08d4b] flex items-center transition-colors group"
                    >
                      查看完整
                      <i className="fa-solid fa-arrow-right ml-1 transform group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              ))}

              {filteredItems.length === 0 && (
                <div className="col-span-3 py-16 text-center bg-white rounded-xl border border-dashed border-slate-300">
                  <i className="fa-solid fa-folder-open text-4xl text-slate-300 mb-3 block" />
                  <p className="text-slate-500">暂无相关知识内容，请尝试切换分类或搜索</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-1/4 space-y-6">
            {/* Hot list */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center">
                  <i className="fa-solid fa-fire text-red-500 mr-2" />
                  热门知识榜
                </h3>
                <span className="text-xs text-slate-400">本周</span>
              </div>
              <div className="space-y-4">
                {HOT_ITEMS.map((hot, idx) => (
                  <div
                    key={hot.id}
                    onClick={() => openModal(hot)}
                    className="flex items-start group cursor-pointer"
                  >
                    <div className={`flex-shrink-0 w-6 text-center font-bold text-sm mt-1 ${idx < 3 ? 'text-red-500' : 'text-slate-400'}`}>
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-slate-700 group-hover:text-[#c4a15e] transition-colors leading-snug mb-1">
                        {hot.title}
                      </h4>
                      <div className="text-xs text-slate-400 flex items-center">
                        <i className="fa-solid fa-fire-flame-curved text-orange-300 text-[10px] mr-1" />
                        {hot.views} 热度
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hot tags */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <h3 className="font-bold text-slate-400 mb-4 text-sm uppercase tracking-wider">热门标签</h3>
              <div className="flex flex-wrap gap-2">
                {HOT_TAGS.map((tag) => (
                  <span
                    key={tag}
                    onClick={() => setSearchQuery(tag)}
                    className="px-3 py-1 bg-slate-100 text-slate-600 text-xs rounded-full hover:bg-[#f4e4c1] hover:text-slate-900 cursor-pointer transition-colors"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── Detail Modal ── */}
      {liveSelected && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={closeModal}
          />

          {/* Modal panel */}
          <div
            className="relative bg-white w-[900px] max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-8 py-5 border-b border-slate-100 flex items-start justify-between bg-slate-50">
              <div className="pr-8">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="px-2 py-0.5 bg-[#f4e4c1] text-slate-800 text-xs rounded font-bold">
                    {liveSelected.categoryName}
                  </span>
                  <span className="text-slate-400 text-xs">{liveSelected.publishDate}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 leading-tight">{liveSelected.title}</h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-700 transition-colors p-2 flex-shrink-0"
              >
                <i className="fa-solid fa-xmark text-2xl" />
              </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto p-8 flex-1">
              {/* Author */}
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 rounded-full border border-slate-200 mr-3 bg-slate-100 flex items-center justify-center overflow-hidden">
                  {liveSelected.authorAvatar ? (
                    <img src={liveSelected.authorAvatar} alt={liveSelected.authorName} className="w-full h-full object-cover" />
                  ) : (
                    <i className="fa-solid fa-user text-slate-400" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-800">{liveSelected.authorName}</div>
                  <div className="text-xs text-slate-500">运动康复专家认证</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFollow(liveSelected.authorName)}
                  className={`ml-auto px-4 py-1.5 border rounded-full text-sm transition-colors ${
                    followedAuthors.has(liveSelected.authorName)
                      ? 'bg-slate-100 border-slate-200 text-slate-500'
                      : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {followedAuthors.has(liveSelected.authorName) ? (
                    <><i className="fa-solid fa-check mr-1" />已关注</>
                  ) : (
                    <><i className="fa-solid fa-plus mr-1" />关注作者</>
                  )}
                </button>
              </div>

              {/* Hero image / video placeholder */}
              <div className="mb-8 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                {liveSelected.imageUrl ? (
                  <img
                    src={liveSelected.imageUrl}
                    alt={liveSelected.title}
                    className="w-full h-[400px] object-cover"
                  />
                ) : (
                  <div className="w-full h-[300px] flex items-center justify-center bg-slate-800 text-white flex-col">
                    <i className="fa-solid fa-circle-play text-5xl mb-4 hover:scale-110 transition-transform cursor-pointer text-[#f4e4c1]" />
                    <span className="text-sm font-medium tracking-wide">观看教学演示视频</span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="prose max-w-none text-slate-700 leading-relaxed space-y-4">
                <p className="text-lg font-medium text-slate-900">{liveSelected.summary}</p>
                {liveSelected.contentParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}

                {/* Expert tip */}
                <div className="bg-[#faf6eb] p-5 rounded-lg border-l-4 border-[#dcb676] my-6">
                  <h4 className="font-bold text-[#8a6d3b] mb-2">
                    <i className="fa-solid fa-lightbulb mr-2" />
                    专家提示
                  </h4>
                  <p className="text-sm text-[#8a6d3b]">{liveSelected.expertTip}</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-4 border-t border-slate-100 bg-white flex items-center justify-between">
              <div className="flex space-x-4">
                <button type="button" className="flex items-center text-slate-500 hover:text-slate-800 transition-colors">
                  <i className="fa-regular fa-thumbs-up mr-2 text-xl" />
                  <span className="text-sm font-medium">{liveSelected.likes}</span>
                </button>
                <button type="button" className="flex items-center text-slate-500 hover:text-slate-800 transition-colors">
                  <i className="fa-regular fa-comment mr-2 text-xl" />
                  <span className="text-sm font-medium">24 评论</span>
                </button>
                <button type="button" className="flex items-center text-slate-500 hover:text-slate-800 transition-colors">
                  <i className="fa-solid fa-share-nodes mr-2 text-xl" />
                  <span className="text-sm font-medium">分享</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => toggleFavorite(liveSelected.id)}
                className={`px-6 py-2.5 rounded-lg font-bold shadow-sm transition-all active:scale-95 flex items-center ${
                  liveSelected.isFavorite
                    ? 'bg-slate-100 text-slate-600 border border-slate-200'
                    : 'bg-[#f4e4c1] text-slate-900 hover:bg-[#ebd5a5]'
                }`}
              >
                <i className={`${liveSelected.isFavorite ? 'fa-solid fa-check' : 'fa-regular fa-bookmark'} mr-2`} />
                {liveSelected.isFavorite ? '已收藏' : '加入收藏夹'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
