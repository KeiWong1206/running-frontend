import { ChangeEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResetPasswordModal from '../components/ResetPasswordModal';
import { useAuthStore } from '../store/useAuthStore';

interface LoginFormData {
  username: string;
  password: string;
  confirmPassword: string;
}

export default function Login() {
  const navigate = useNavigate();
  const loginAction = useAuthStore((s) => s.login);
  const registerAction = useAuthStore((s) => s.register);
  const fetchCurrentUser = useAuthStore((s) => s.fetchCurrentUser);

  const [isLoginMode, setIsLoginMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: '',
    confirmPassword: '',
  });

  const updateField =
    (key: keyof LoginFormData) => (e: ChangeEvent<HTMLInputElement>) =>
      setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const toggleMode = () => {
    setIsLoginMode((v) => !v);
    setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
  };

  const handleSubmit = async () => {
    if (!formData.username || !formData.password) {
      alert('请填写完整信息');
      return;
    }
    if (!isLoginMode && formData.password !== formData.confirmPassword) {
      alert('两次输入的密码不一致');
      return;
    }
    try {
      setSubmitting(true);
      if (isLoginMode) {
        await loginAction({
          username: formData.username,
          password: formData.password,
        });
        await fetchCurrentUser();
        navigate('/', { replace: true });
      } else {
        await registerAction({
          username: formData.username,
          password: formData.password,
          confirm_password: formData.confirmPassword,
        });
        alert('注册成功，请使用新账号登录');
        setIsLoginMode(true);
        setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      }
    } catch (err) {
      alert((err as Error).message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="w-full h-screen flex overflow-hidden" style={{ minHeight: '800px' }}>
      {/* 左栏：品牌展示 */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 items-center justify-center overflow-hidden">
        <img
          alt="Biomechanics Running"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
          src="https://images.unsplash.com/photo-1768644675720-2f274f84c87a?w=1200&fm=jpg&q=80"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = `https://picsum.photos/seed/${Math.floor(
              Math.random() * 6017,
            )}/1200/800/?blur=2`;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
        <div className="relative z-10 p-12 text-white max-w-2xl">
          <div className="mb-8">
            <span className="inline-block py-1 px-3 rounded-full bg-[#f4e4c1] text-slate-900 text-xs font-bold tracking-wider mb-4">
              V1.0
            </span>
            <h1 className="text-5xl font-extrabold tracking-tight leading-tight mb-4 text-white">
              智能跑步
              <br />
              体态分析软件
            </h1>
            <p className="text-lg text-slate-300 font-light border-l-4 border-[#f4e4c1] pl-4">
              基于生物力学的高精度数据分析，为您提供专业的姿态评估与训练建议。
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6 mt-12">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-lg border border-white/10">
              <i className="fa-solid fa-chart-line text-[#f4e4c1] text-2xl mb-2" />
              <h3 className="font-bold text-lg">精准追踪</h3>
              <p className="text-sm text-slate-400">毫秒级动作捕捉数据</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-lg border border-white/10">
              <i className="fa-solid fa-brain text-[#f4e4c1] text-2xl mb-2" />
              <h3 className="font-bold text-lg">AI 评估</h3>
              <p className="text-sm text-slate-400">深度学习算法模型</p>
            </div>
          </div>
        </div>
      </div>

      {/* 右栏：登录 / 注册表单 */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center items-center bg-white p-8 relative">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#f4e4c1] text-slate-900 mb-4">
              <i className="fa-solid fa-person-running text-2xl" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900">
              {isLoginMode ? '欢迎回来' : '创建新账户'}
            </h2>
            <p className="mt-2 text-slate-500 text-sm">
              {isLoginMode ? '请登录以访问您的体态分析数据' : '注册即可开始您的科学训练之旅'}
            </p>
          </div>

          <div className="mt-8 space-y-6">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="username">
                用户名 / 邮箱
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fa-regular fa-user text-slate-400" />
                </div>
                <input
                  id="username"
                  type="text"
                  value={formData.username}
                  onChange={updateField('username')}
                  placeholder="请输入您的用户名"
                  className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f4e4c1] focus:border-[#d6c090] transition-colors sm:text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="password">
                密码
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fa-solid fa-lock text-slate-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={updateField('password')}
                  placeholder="请输入您的密码"
                  className="block w-full pl-10 pr-10 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f4e4c1] focus:border-[#d6c090] transition-colors sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  <i className={showPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'} />
                </button>
              </div>
            </div>

            {!isLoginMode && (
              <div className="space-y-6 transition-opacity duration-300">
                <div className="space-y-1">
                  <label
                    className="block text-sm font-medium text-slate-700"
                    htmlFor="confirm-password"
                  >
                    确认密码
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <i className="fa-solid fa-check-double text-slate-400" />
                    </div>
                    <input
                      id="confirm-password"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={updateField('confirmPassword')}
                      placeholder="请再次输入密码"
                      className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#f4e4c1] focus:border-[#d6c090] transition-colors sm:text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {isLoginMode && (
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-[#f4e4c1] focus:ring-[#f4e4c1] border-slate-300 rounded cursor-pointer accent-[#d6c090]"
                  />
                  <label
                    htmlFor="remember-me"
                    className="ml-2 block text-sm text-slate-700 cursor-pointer select-none"
                  >
                    记住密码
                  </label>
                </div>
                <div className="text-sm">
                  <button
                    type="button"
                    onClick={() => setShowResetModal(true)}
                    className="font-medium text-slate-600 hover:text-[#d6c090] transition-colors focus:outline-none underline decoration-dotted decoration-slate-400 hover:decoration-[#d6c090]"
                  >
                    忘记密码？
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-slate-900 bg-[#f4e4c1] hover:bg-[#ebd5a0] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#f4e4c1] transition-all transform hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
            >
              <span>{submitting ? '处理中...' : isLoginMode ? '立即登录' : '立即注册'}</span>
              <i className="fa-solid fa-arrow-right ml-2 mt-0.5" />
            </button>

            <div className="relative mt-8">
              <div aria-hidden="true" className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-slate-500">
                  {isLoginMode ? '还没有账号？' : '已有账号？'}
                </span>
              </div>
            </div>

            <div className="text-center mt-2">
              <button
                type="button"
                onClick={toggleMode}
                className="text-[#bfa36a] hover:text-[#a38b58] font-bold transition-colors focus:outline-none"
              >
                <span>{isLoginMode ? '点击注册新账号' : '返回登录'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 text-center w-full">
          <p className="text-xs text-slate-400">© V1.0 智能跑步体态分析软件</p>
        </div>
      </div>

      <ResetPasswordModal open={showResetModal} onClose={() => setShowResetModal(false)} />
    </main>
  );
}
