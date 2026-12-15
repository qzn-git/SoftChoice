import { useState, useContext } from 'react';
import { useStore } from '@/store/useStore';
import { DarkModeContext } from '@/App';

interface Props {
  onBack: () => void;
}

export default function ChangePasswordPage({ onBack }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const { changePassword, currentUser } = useStore();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      if (!oldPassword || !newPassword || !confirmPassword) {
        setError('请填写所有字段');
        return;
      }

      if (newPassword !== confirmPassword) {
        setError('两次输入的新密码不一致');
        return;
      }

      if (!currentUser) {
        setError('请先登录');
        return;
      }

      const result = await changePassword(oldPassword, newPassword);
      if (result.success) {
        onBack();
      } else {
        setError(result.message);
      }
    } catch (err) {
      console.error('修改密码出错:', err);
      setError('修改密码时发生错误，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen pb-20 ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <header className={`sticky top-0 backdrop-blur-xl border-b px-4 py-3 z-40 ${darkMode ? 'bg-gray-800/90 border-gray-700' : 'bg-white/90 border-gray-100'}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className={`p-2 -ml-2 rounded-lg transition-colors ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            <svg className={`w-5 h-5 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>修改密码</span>
        </div>
      </header>

      <div className="px-4 py-8">
        <div className="w-full max-w-sm mx-auto">
          <form onSubmit={handleSubmit} className={`rounded-2xl border p-6 space-y-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            {error && (
              <div className="bg-red-500/10 text-red-400 text-sm px-4 py-2.5 rounded-xl">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 text-green-400 text-sm px-4 py-2.5 rounded-xl flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {success}，正在返回...
              </div>
            )}

            <div>
              <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>原密码</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="请输入原密码"
                disabled={!!success}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 placeholder-gray-400'} ${success ? 'opacity-50 cursor-not-allowed' : ''}`}
                autoFocus
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>新密码</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="至少4个字符"
                disabled={!!success}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 placeholder-gray-400'} ${success ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>确认新密码</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入新密码"
                disabled={!!success}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 placeholder-gray-400'} ${success ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !!success}
              className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                isSubmitting || success
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-gradient-to-r from-primary-500 to-accent-500 text-white hover:shadow-lg hover:shadow-primary-500/25'
              }`}
            >
              {isSubmitting ? '修改中...' : success ? '已修改' : '确认修改'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}