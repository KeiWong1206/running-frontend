import { useEffect, useRef, useState } from 'react';
import { resetPassword, sendResetCode } from '../api/auth';

interface ResetPasswordModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ResetPasswordModal({ open, onClose }: ResetPasswordModalProps) {
  const [mobile, setMobile] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [timer, setTimer] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [sending, setSending] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setMobile('');
      setCode('');
      setNewPassword('');
      setTimer(0);
      setShowPassword(false);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startTimer = () => {
    setTimer(60);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const handleSendCode = async () => {
    if (timer > 0 || sending) return;
    if (!mobile) {
      alert('请先输入手机号码');
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(mobile)) {
      alert('请输入有效的 11 位手机号码');
      return;
    }
    try {
      setSending(true);
      await sendResetCode({ mobile });
      startTimer();
      alert('验证码已发送，请注意查收');
    } catch (err) {
      alert((err as Error).message || '验证码发送失败');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async () => {
    if (!mobile || !code || !newPassword) {
      alert('请填写完整信息');
      return;
    }
    if (newPassword.length < 6) {
      alert('新密码至少 6 位');
      return;
    }
    try {
      setSubmitting(true);
      await resetPassword({ mobile, code, new_password: newPassword });
      alert('密码重置成功，请使用新密码登录');
      onClose();
    } catch (err) {
      alert((err as Error).message || '密码重置失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900 bg-opacity-75 transition-opacity"
        onClick={onClose}
      />
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-xl shadow-2xl p-0 overflow-hidden transition-all">
        <div className="bg-[#f4e4c1] px-6 py-4 flex justify-between items-center">
          <h3 id="reset-modal-title" className="text-lg font-bold text-slate-900">
            <i className="fa-solid fa-key mr-2" />
            重置密码
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-700 hover:text-slate-900 focus:outline-none"
          >
            <i className="fa-solid fa-xmark text-xl" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-6">
          <p className="text-sm text-slate-600">
            请输入您的注册手机号，我们将向您发送一条包含验证码的短信，验证通过后即可重置密码。
          </p>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">手机号码</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 text-slate-500 sm:text-sm">
                +86
              </span>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="请输入11位手机号"
                maxLength={11}
                className="flex-1 min-w-0 block w-full px-3 py-3 rounded-none rounded-r-lg border border-slate-300 focus:ring-[#f4e4c1] focus:border-[#d6c090] sm:text-sm placeholder-slate-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">短信验证码</label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="请输入6位验证码"
                maxLength={8}
                className="block w-full px-3 py-3 border border-slate-300 rounded-lg focus:ring-[#f4e4c1] focus:border-[#d6c090] sm:text-sm placeholder-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSendCode}
                disabled={timer > 0 || sending}
                className={`whitespace-nowrap px-4 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-colors w-32 ${
                  timer > 0 || sending
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-slate-800 text-white hover:bg-slate-700'
                }`}
              >
                {sending ? '发送中...' : timer > 0 ? `${timer}s后重试` : '获取验证码'}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">新密码</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fa-solid fa-lock text-slate-400" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="请输入新密码（至少 6 位）"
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
        </div>

        <div className="bg-gray-50 px-6 py-4 flex flex-row-reverse">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-[#f4e4c1] text-base font-medium text-slate-900 hover:bg-[#ebd5a0] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#f4e4c1] sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? '提交中...' : '确认重置'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="mt-3 w-full inline-flex justify-center rounded-lg border border-slate-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#f4e4c1] sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
