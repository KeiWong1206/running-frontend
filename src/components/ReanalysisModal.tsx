import { useRef, useState } from 'react';
import type { RecordItem } from './ReportPreviewModal';

export interface ReanalysisFormData {
  scene: string;
  shoes: string;
  notes: string;
  videoFile: File | null;
}

interface Props {
  record: RecordItem | null;
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: ReanalysisFormData) => void;
}

const SCENE_MAP: Record<string, string> = {
  跑步机: 'treadmill',
  户外路跑: 'outdoor',
  塑胶跑道: 'track',
};

export default function ReanalysisModal({ record, visible, onClose, onSubmit }: Props) {
  const [scene, setScene] = useState('treadmill');
  const [shoes, setShoes] = useState('cushioning');
  const [notes, setNotes] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync scene from record when modal opens
  const derivedScene = record ? (SCENE_MAP[record.scene] ?? 'treadmill') : scene;

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    const allowed = ['.mp4', '.mov', '.avi'];
    const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    if (!allowed.includes(ext)) {
      alert('仅支持 MP4、MOV、AVI 格式');
      return;
    }
    setVideoFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0] ?? null;
    handleFileChange(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ scene: derivedScene, shoes, notes, videoFile });
  };

  const handleClose = () => {
    setNotes('');
    setVideoFile(null);
    onClose();
  };

  if (!visible || !record) return null;

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto">
      <div
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-2xl rounded-2xl bg-white p-8 text-left shadow-xl">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">再次分析</h3>
              <p className="text-sm text-gray-500 mt-1">基于历史记录快速创建新的分析任务</p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <i className="fa-solid fa-times text-lg" />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-5">
              {/* Preset params */}
              <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                <h4 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
                  <i className="fa-solid fa-sliders mr-2" />
                  预设参数（继承自记录 {record.id.slice(0, 8)}...）
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      跑步场景
                    </label>
                    <select
                      value={scene}
                      onChange={(e) => setScene(e.target.value)}
                      className="w-full text-sm border-gray-300 rounded shadow-sm focus:border-[#f4e4c1] focus:ring focus:ring-[#f4e4c1] focus:ring-opacity-50"
                    >
                      <option value="treadmill">跑步机</option>
                      <option value="outdoor">户外路跑</option>
                      <option value="track">塑胶跑道</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      跑鞋类型
                    </label>
                    <select
                      value={shoes}
                      onChange={(e) => setShoes(e.target.value)}
                      className="w-full text-sm border-gray-300 rounded shadow-sm focus:border-[#f4e4c1] focus:ring focus:ring-[#f4e4c1] focus:ring-opacity-50"
                    >
                      <option value="cushioning">缓震系</option>
                      <option value="stability">支撑系</option>
                      <option value="racing">竞速系</option>
                      <option value="barefoot">赤足/五指鞋</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      近期伤病史备注
                    </label>
                    <textarea
                      rows={2}
                      placeholder="无"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full text-sm border-gray-300 rounded shadow-sm focus:border-[#f4e4c1] focus:ring focus:ring-[#f4e4c1] focus:ring-opacity-50"
                    />
                  </div>
                </div>
              </div>

              {/* Optional video upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  上传新视频（可选）
                </label>
                <div
                  className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors cursor-pointer relative ${
                    isDragging
                      ? 'border-[#8b7355] bg-[#f4e4c1]/10'
                      : 'border-gray-300 hover:bg-gray-50 hover:border-[#f4e4c1]'
                  }`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".mp4,.mov,.avi"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                  />
                  <div className="space-y-1 text-center">
                    <i className="fa-solid fa-cloud-arrow-up text-3xl text-gray-400" />
                    {videoFile ? (
                      <p className="text-sm text-[#8b7355] font-medium">{videoFile.name}</p>
                    ) : (
                      <div className="flex text-sm text-gray-600 justify-center">
                        <span className="font-medium text-[#8b7355]">点击上传</span>
                        <p className="pl-1">或拖拽文件至此处</p>
                      </div>
                    )}
                    <p className="text-xs text-gray-500">支持 MP4, MOV, AVI（最大 500MB）</p>
                  </div>
                </div>
                <p className="mt-2 text-xs text-gray-500 flex items-center">
                  <i className="fa-solid fa-info-circle mr-1" />
                  若不上传新视频，将使用原视频文件进行重新计算。
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-bold text-[#8b7355] bg-[#f4e4c1] rounded shadow-sm hover:bg-[#d4c095] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#f4e4c1] transition-colors"
              >
                开始分析
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
