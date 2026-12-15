import { useState, useContext } from 'react';
import { useStore } from '@/store/useStore';
import { DarkModeContext } from '@/App';

interface Props {
  onBack: () => void;
  onSuccess: () => void;
}

export default function RegisterPage({ onBack, onSuccess }: Props) {
  const { darkMode } = useContext(DarkModeContext);
  const { register, currentUser } = useStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (currentUser) {
    onSuccess();
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim() || !password || !confirmPassword) {
      setError('请填写所有字段');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    const result = await register(username.trim(), password);
    if (result.success) {
      setSuccess(result.message);
      setTimeout(() => onSuccess(), 1500);
    } else {
      setError(result.message);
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
          <span className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>注册</span>
        </div>
      </header>

      <div className="px-4 py-8">
        <div className="w-full max-w-sm mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl font-bold">S</span>
            </div>
            <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>注册 SoftChoice</h1>
            <p className={`mt-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>创建账号以开始使用</p>
          </div>

          <form onSubmit={handleSubmit} className={`rounded-2xl border p-6 space-y-4 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
            {error && (
              <div className="bg-red-500/10 text-red-400 text-sm px-4 py-2.5 rounded-xl">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 text-green-400 text-sm px-4 py-2.5 rounded-xl">
                {success}，正在跳转登录页...
              </div>
            )}

            <div>
              <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>用户名</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="至少3个字符"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 placeholder-gray-400'}`}
                autoFocus
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>密码</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="至少4个字符"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 placeholder-gray-400'}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-1.5 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>确认密码</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入密码"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                         transition-all duration-200 ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-200 placeholder-gray-400'}`}
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 text-white
                       rounded-xl text-sm font-medium hover:shadow-lg hover:shadow-primary-500/25
                       transition-all duration-300"
            >
              注册
            </button>

            <div className={`text-center text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              已有账号？
              <button
                type="button"
                onClick={onBack}
                className="text-primary-500 hover:text-primary-400 font-medium ml-1"
              >
                立即登录
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}