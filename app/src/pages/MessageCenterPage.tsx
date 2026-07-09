import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Feedback } from '@shared/types';

interface Props {
  onBack: () => void;
}

export default function MessageCenterPage({ onBack }: Props) {
  const [type, setType] = useState('suggest');
  const [content, setContent] = useState('');
  const [replyContent, setReplyContent] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { currentUser, feedbacks, submitFeedback, replyFeedback } = useStore();

  const handleSubmit = () => {
    setError('');
    const result = submitFeedback(type, content);
    if (result.success) {
      setSubmitted(true);
      setContent('');
      setTimeout(() => {
        setSubmitted(false);
      }, 2000);
    } else {
      setError(result.message);
    }
  };

  const handleReply = () => {
    if (!selectedFeedback) return;
    const result = replyFeedback(selectedFeedback.id, replyContent);
    if (result.success) {
      setReplyContent('');
      setSelectedFeedback(null);
    } else {
      setError(result.message);
    }
  };

  const userId = currentUser?.id || '';
  const filteredFeedbacks = currentUser?.role === 'admin'
    ? feedbacks
    : feedbacks.filter(f => f.userId === userId);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="sticky top-0 bg-white/90 backdrop-blur-xl border-b border-gray-100 px-4 py-3 z-40 flex items-center gap-4">
        <button
          onClick={onBack}
          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-gray-700"
        >
          <span className="text-xl">←</span>
        </button>
        <span className="font-semibold text-gray-900">消息中心</span>
      </header>

      <div className="px-4 py-4">
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">发送消息</label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: 'bug', label: 'Bug', icon: '🐛' },
                { id: 'feature', label: '功能', icon: '✨' },
                { id: 'suggest', label: '建议', icon: '💡' },
                { id: 'other', label: '其他', icon: '📝' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setType(item.id)}
                  className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    type === item.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <span className="block text-lg">{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="请输入消息内容..."
            className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-3"
            rows={4}
          />

          {error && (
            <div className="mb-3 p-3 bg-red-50 text-red-600 text-sm rounded-xl">
              {error}
            </div>
          )}

          {submitted && (
            <div className="mb-3 p-3 bg-green-50 text-green-600 text-sm rounded-xl">
              ✅ 发送成功
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!content.trim()}
            className={`w-full py-3 rounded-xl text-sm font-medium transition-all ${
              content.trim()
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-400'
            }`}
          >
            发送消息
          </button>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-700">消息记录</h3>
          {filteredFeedbacks.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
              <div className="text-4xl mb-2">📭</div>
              <p className="text-gray-500 text-sm">暂无消息记录</p>
            </div>
          ) : (
            filteredFeedbacks.map((feedback) => (
              <div key={feedback.id} className="bg-white rounded-2xl shadow-sm p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm">
                      {feedback.type === 'bug' && '🐛'}
                      {feedback.type === 'feature' && '✨'}
                      {feedback.type === 'suggest' && '💡'}
                      {feedback.type === 'other' && '📝'}
                    </span>
                    <span className="text-sm font-medium text-gray-900">{feedback.username}</span>
                    {currentUser?.role === 'admin' && feedback.userId !== currentUser.id && (
                      <span className="text-xs text-gray-400">用户</span>
                    )}
                    {currentUser?.role === 'admin' && feedback.userId === currentUser.id && (
                      <span className="text-xs text-gray-400">我</span>
                    )}
                    {currentUser?.role !== 'admin' && (
                      <span className="text-xs text-gray-400">我</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(feedback.createdAt).toLocaleDateString('zh-CN')}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-3">{feedback.content}</p>

                {feedback.replies.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {feedback.replies.map((reply) => (
                      <div
                        key={reply.id}
                        className={`p-3 rounded-xl text-sm ${
                          reply.adminUsername
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-blue-50 text-blue-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-xs">
                            {reply.adminUsername ? '管理员' : reply.username}
                          </span>
                          <span className="text-xs opacity-60">
                            {new Date(reply.createdAt).toLocaleString('zh-CN')}
                          </span>
                        </div>
                        {reply.content}
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => {
                    setSelectedFeedback(feedback);
                    setError('');
                  }}
                  className="text-xs text-blue-500 hover:text-blue-600"
                >
                  回复
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {selectedFeedback && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50" onClick={() => setSelectedFeedback(null)}>
          <div className="bg-white w-full rounded-t-3xl p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm font-medium text-gray-900">回复消息</span>
              <span className="text-xs text-gray-400">
                {selectedFeedback.username}: {selectedFeedback.content.slice(0, 20)}...
              </span>
            </div>
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="输入回复内容..."
              className="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none mb-3"
              rows={3}
            />
            {error && (
              <div className="mb-3 p-3 bg-red-50 text-red-600 text-sm rounded-xl">
                {error}
              </div>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSelectedFeedback(null);
                  setReplyContent('');
                }}
                className="flex-1 py-3 rounded-xl text-sm font-medium bg-gray-100 text-gray-600"
              >
                取消
              </button>
              <button
                onClick={handleReply}
                disabled={!replyContent.trim()}
                className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                  replyContent.trim()
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-400'
                }`}
              >
                发送回复
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}