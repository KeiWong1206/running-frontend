import { ChangeEvent, useRef, useState } from 'react';
import { useAnalysisStore } from '../store/useAnalysisStore';
import * as analysisApi from '../api/analysis';

interface AddAnalysisModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const SHOE_TYPES = ['缓震系跑鞋', '支撑系跑鞋', '竞速碳板跑鞋', '赤足/五指鞋'];
const SURFACES = ['塑胶跑道', '柏油马路', '跑步机', '越野土路'];

export default function AddAnalysisModal({ open, onClose, onSuccess }: AddAnalysisModalProps) {
  const createAnalysis = useAnalysisStore((s) => s.createAnalysis);
  const [shoeType, setShoeType] = useState(SHOE_TYPES[0]);
  const [surface, setSurface] = useState(SURFACES[0]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setVideoFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    if (file && (file.type.startsWith('video/') || /\.(mp4|mov)$/i.test(file.name))) {
      setVideoFile(file);
    } else if (file) {
      alert('请上传 MP4 或 MOV 格式的视频文件');
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const analysis = await createAnalysis({
        shoe_type: shoeType,
        surface: surface,
        video_file: videoFile,
      });
      // 上传成功后自动触发后台分析
      await analysisApi.startAnalysis(analysis.id);
      alert('视频上传成功！正在后台进行云端计算分析...');
      onClose();
      onSuccess?.();
      setVideoFile(null);
    } catch (err) {
      alert((err as Error).message || '上传失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setVideoFile(null);
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center">
      <div
        className="bg-white w-[600px] rounded-2xl shadow-2xl p-0 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-800">新增体态分析</h3>
          <button
            type="button"
            onClick={handleClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <div className="p-6">
          {/* Video Upload */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              上传跑步视频
            </label>
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer group transition-colors ${
                dragging
                  ? 'border-[#f4e4c1] bg-[#fdf8ef]'
                  : videoFile
                  ? 'border-green-300 bg-green-50'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,.mp4,.mov"
                className="hidden"
                onChange={handleFileChange}
              />
              {videoFile ? (
                <>
                  <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="fa-solid fa-circle-check text-xl" />
                  </div>
                  <p className="text-sm text-slate-700 font-medium">{videoFile.name}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {(videoFile.size / 1024 / 1024).toFixed(1)} MB · 点击重新选择
                  </p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-[#f4e4c1] group-hover:text-slate-800 transition-colors">
                    <i className="fa-solid fa-cloud-arrow-up text-xl" />
                  </div>
                  <p className="text-sm text-slate-600 font-medium">点击上传或拖拽视频文件至此</p>
                  <p className="text-xs text-slate-400 mt-1">支持 MP4, MOV 格式 (最大 500MB)</p>
                </>
              )}
            </div>
          </div>

          {/* Selects */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">跑鞋类型</label>
              <select
                value={shoeType}
                onChange={(e) => setShoeType(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#f4e4c1] focus:ring-1 focus:ring-[#f4e4c1] text-slate-700"
              >
                {SHOE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">路面环境</label>
              <select
                value={surface}
                onChange={(e) => setSurface(e.target.value)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#f4e4c1] focus:ring-1 focus:ring-[#f4e4c1] text-slate-700"
              >
                {SURFACES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Info */}
          <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-xs flex gap-3 items-start">
            <i className="fa-solid fa-circle-info mt-0.5 flex-shrink-0" />
            <p>
              系统将自动识别视频中的人体关节点，生成生物力学模型。分析过程约需 1-2
              分钟，请确保视频光线充足且全身可见。
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 text-sm font-bold text-slate-900 bg-[#f4e4c1] hover:bg-[#ebd5a0] rounded-lg shadow-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? '上传中...' : '开始分析'}
          </button>
        </div>
      </div>
    </div>
  );
}
